// Permissões conferidas no servidor (functions/_lib/permissoes.js).
// Roda junto com os outros testes antes de cada publicação.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { carregar } from './carregar-gestao.mjs';
import {
  PERFIS_PADRAO, TODAS_FLAGS, modoMecRestrito, perfisDe, permissoes, filtrarEstado,
  conferirGravacao, podeExcluir, conferirConfig,
} from '../../functions/_lib/permissoes.js';

const tela = carregar(['FLAGS_TELAS', 'FLAGS_ACOES', 'FLAGS_MIDIA', 'TODAS_FLAGS', 'flagsAll', 'PERFIS_PADRAO', 'modoMecRestrito']);

test('Servidor e tela usam as mesmas permissões e os mesmos perfis padrão', () => {
  assert.deepEqual([...TODAS_FLAGS].sort(), [...tela.TODAS_FLAGS].sort());
  for (const p of tela.PERFIS_PADRAO) {
    const s = PERFIS_PADRAO.find(x => x.id === p.id);
    assert.ok(s, 'perfil ' + p.id + ' falta no servidor');
    assert.deepEqual({ ...s.flags }, { ...p.flags }, 'perfil ' + p.id + ' diferente');
  }
  for (const v of [null, undefined, '', '1', '1.0', 'true', 'sim', '0', '0.0', 'false', 'nao', 'off', 0, 1, false, true, 'x'])
    assert.equal(modoMecRestrito(v), tela.modoMecRestrito(v), 'modo_mec ' + JSON.stringify(v));
});

const perfis = perfisDe('');
const adm = { id: 'u1', nome: 'Dono', papel: 'admin' };
const atend = { id: 'u2', nome: 'Atendente', papel: 'operador', perfil: 'atendente' };
const semPerfil = { id: 'u3', nome: 'Antiga', papel: 'operador', perfil: null };
const mecA = { id: 'u4', nome: 'Mecânico A', papel: 'operador', perfil: 'mecanico', mecanico_id: 'mA', modo_mec: '1' };
const mecLegado = { id: 'u5', nome: 'Mecânico legado', papel: 'operador', perfil: null, mecanico_id: 'mB', modo_mec: '1.0' };

test('Quem é quem: administrador, atendente, cadastro antigo e mecânicos', () => {
  assert.equal(permissoes(adm, perfis).admin, true);
  const a = permissoes(atend, perfis); assert.equal(a.restrito, false); assert.equal(a.flags.receber, true); assert.equal(a.flags.excluir, false);
  const s = permissoes(semPerfil, perfis); assert.equal(s.restrito, false); assert.equal(s.flags.financeiro, true); // sem perfil = atendente
  const m = permissoes(mecA, perfis); assert.equal(m.restrito, true); assert.equal(m.mecanicoId, 'mA');
  const l = permissoes(mecLegado, perfis); assert.equal(l.restrito, true); assert.equal(l.flags.modo_mec, true);
  // ligado a um mecânico sócio sem perfil = gestor (vê saldos), não fica restrito
  const socio = permissoes({ ...mecLegado, modo_mec: '0' }, perfis, [{ id: 'mB', socio: '1' }]);
  assert.equal(socio.restrito, false); assert.equal(socio.flags.saldos, true);
  assert.equal(permissoes(null, perfis).restrito, true);
});

const estado = () => ({
  ordens: [
    { id: 'o1', veiculo_id: 'v1', mecanico_id: 'mA', maodeobra: [] },
    { id: 'o2', veiculo_id: 'v2', mecanico_id: 'mB', maodeobra: [{ mecanico_id: 'mA', valor: 50 }] }, // A fez uma linha
    { id: 'o3', veiculo_id: 'v3', mecanico_id: 'mB', maodeobra: [] },
  ],
  veiculos: [{ id: 'v1', cliente_id: 'c1', placa: 'AAA1A11' }, { id: 'v2', cliente_id: 'c2' }, { id: 'v3', cliente_id: 'c3' }],
  clientes: [{ id: 'c1', nome: 'Cliente 1', cpf: '111', telefone1: '6299', rua: 'Rua X', categoria: 'revenda' }, { id: 'c2', nome: 'Cliente 2' }, { id: 'c3', nome: 'Cliente 3' }],
  mecanicos: [{ id: 'mA', nome: 'A', salario: 3000, folha_mensal: { x: 1 }, percentual: 40, ativo: 1 }],
  usuarios: [{ id: 'u1', nome: 'Dono', email: 'dono@exemplo.test', reset: '' }, { id: 'u4', nome: 'Mecânico A', email: 'a@exemplo.test' }],
  caixa: [{ id: 'k1', valor: 100 }], fornecedores: [{ id: 'f1' }], pecas: [{ id: 'p1', nome: 'Óleo', preco: 40, custo: 25 }],
  logs: [{ id: 'l1', quem: 'u1' }, { id: 'l2', quem: 'u4' }],
  config: { metas_json: '{}', perfis_json: '[]', msg: 'Olá' },
});

test('Mecânico recebe só as OS dele, sem caixa, salário, fornecedor nem dados do cliente', () => {
  const d = filtrarEstado(estado(), permissoes(mecA, perfis), 'u4');
  assert.deepEqual(d.ordens.map(o => o.id), ['o1', 'o2']);
  assert.equal(d.veiculos.length, 3); // todos os carros, para o "Nova OS" achar pela placa
  assert.deepEqual(d.clientes, [{ id: 'c1', nome: 'Cliente 1', categoria: 'revenda' }, { id: 'c2', nome: 'Cliente 2' }, { id: 'c3', nome: 'Cliente 3' }]);
  assert.deepEqual(d.caixa, []); assert.deepEqual(d.fornecedores, []);
  assert.equal(d.mecanicos[0].salario, undefined); assert.equal(d.mecanicos[0].folha_mensal, undefined);
  assert.deepEqual(d.usuarios.map(u => u.id), ['u4']); assert.equal(d.usuarios[0].email, undefined);
  assert.deepEqual(d.logs.map(l => l.id), ['l2']);
  assert.equal(d.config.metas_json, undefined); assert.equal(d.config.msg, 'Olá');
  assert.deepEqual(d.pecas, [{ id: 'p1', nome: 'Óleo', preco: 40 }]);
});

test('Atendente recebe tudo, menos e-mail dos outros usuários; administrador recebe tudo', () => {
  const d = filtrarEstado(estado(), permissoes(atend, perfis), 'u2');
  assert.equal(d.caixa.length, 1); assert.equal(d.ordens.length, 3); assert.equal(d.clientes[0].cpf, '111');
  assert.ok(d.usuarios.every(u => u.email === ''));
  const a = filtrarEstado(estado(), permissoes(adm, perfis), 'u1');
  assert.equal(a.usuarios[1].email, 'a@exemplo.test');
});

test('Gravação: cada um só grava o que pode', () => {
  const pm = permissoes(mecA, perfis), pa = permissoes(atend, perfis), pd = permissoes(adm, perfis);
  // caixa: atendente sim, mecânico não
  assert.equal(conferirGravacao('caixa', [{ id: 'k9' }], pa).linhas.length, 1);
  assert.equal(conferirGravacao('caixa', [{ id: 'k9' }], pm).linhas.length, 0);
  // OS: o mecânico grava as dele e OS nova; a de outro mecânico é descartada
  const existentes = new Map([['o1', { id: 'o1', mecanico_id: 'mA', maodeobra: [] }], ['o3', { id: 'o3', mecanico_id: 'mB', maodeobra: [] }]]);
  const r = conferirGravacao('ordens', [{ id: 'o1' }, { id: 'o3' }, { id: 'nova' }], pm, existentes);
  assert.deepEqual(r.linhas.map(o => o.id), ['o1', 'nova']);
  // cliente pelo mecânico: só as colunas que ele recebe (CPF, telefone e endereço ficam como estão)
  assert.deepEqual(conferirGravacao('clientes', [{ id: 'c1' }], pm).colunas, ['id', 'nome', 'tipo', 'categoria', 'razao']);
  // veículo: grava (km atual ao salvar a OS)
  assert.equal(conferirGravacao('veiculos', [{ id: 'v1' }, { id: 'vNovo' }], pm).linhas.length, 2);
  // folha/salário e usuários: mecânico não; usuários nem a atendente
  assert.equal(conferirGravacao('mecanicos', [{ id: 'mA' }], pm).linhas.length, 0);
  assert.equal(conferirGravacao('usuarios', [{ id: 'u2' }], pa).linhas.length, 0);
  assert.equal(conferirGravacao('usuarios', [{ id: 'u2' }], pd).linhas.length, 1);
  assert.equal(conferirGravacao('tabela_inventada', [{ id: 'x' }], pa).ok, false);
});

test('Excluir: só com a permissão "Excluir registros"; mecânico nunca', () => {
  const pa = permissoes(atend, perfis), pm = permissoes(mecA, perfis), pd = permissoes(adm, perfis);
  assert.equal(podeExcluir('clientes', pa), false);
  assert.equal(podeExcluir('ordens', pm), false);
  assert.equal(podeExcluir('clientes', pd), true);
  const comExcluir = permissoes({ ...atend, perfil: 'px' }, [{ id: 'px', flags: { editar: true, excluir: true } }]);
  assert.equal(podeExcluir('caixa', comExcluir), true);
  assert.equal(podeExcluir('usuarios', comExcluir), false);
});

test('Configurações: mecânico não grava; perfis só o administrador', () => {
  const cfg = { msg: 'oi', perfis_json: '[]' };
  assert.deepEqual(conferirConfig(cfg, permissoes(mecA, perfis)), {});
  assert.deepEqual(conferirConfig(cfg, permissoes(atend, perfis)), { msg: 'oi' });
  assert.deepEqual(conferirConfig(cfg, permissoes(adm, perfis)), cfg);
});

test('Ligado a mecânico mas com perfil que recebe pagamento: continua recebendo e vendo o caixa', () => {
  const paulo = { id: 'u6', nome: 'Recebe', papel: 'operador', perfil: null, mecanico_id: 'mC', modo_mec: '0' }; // vira atendente
  const p = permissoes(paulo, perfis);
  assert.equal(p.restrito, true); assert.equal(p.semDados, false);
  assert.equal(filtrarEstado(estado(), p, 'u6').caixa.length, 1);
  assert.equal(conferirGravacao('caixa', [{ id: 'k1' }], p).linhas.length, 1);
  assert.equal(conferirGravacao('ordens', [{ id: 'o3' }], p).linhas.length, 1);
  assert.equal(permissoes(null, perfis).semDados, true);
  assert.equal(permissoes({ id: 'agendador', papel: 'sistema' }, perfis).semDados, false); // busca automática de notas segue
});
