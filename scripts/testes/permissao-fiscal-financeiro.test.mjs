// Permissão "Fiscal" e movimentação financeira só para quem tem autorização.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PERFIS_PADRAO, permissoes, filtrarEstado, precisaPermFiscal } from '../../functions/_lib/permissoes.js';

const usuario = (perfil) => ({ id: 'u1', papel: 'usuario', perfil, mecanico_id: '' });
const flagsDe = (id) => ({ ...PERFIS_PADRAO.find(p => p.id === id).flags });

test('Fiscal: atendente não tem, gestor tem; perfil gravado antes da permissão segue o padrão', () => {
  assert.equal(permissoes(usuario('atendente'), PERFIS_PADRAO).flags.fiscal, false);
  assert.equal(permissoes(usuario('gestor'), PERFIS_PADRAO).flags.fiscal, true);
  const antigos = ['atendente', 'gestor'].map(id => { const f = flagsDe(id); delete f.fiscal; return { id, flags: f }; });
  assert.equal(permissoes(usuario('atendente'), antigos).flags.fiscal, false);
  assert.equal(permissoes(usuario('gestor'), antigos).flags.fiscal, true);
  const ligado = [{ id: 'atendente', flags: { ...flagsDe('atendente'), fiscal: true } }];
  assert.equal(permissoes(usuario('atendente'), ligado).flags.fiscal, true);
});

test('Fiscal: rotas de configuração exigem a permissão; emitir nota e notas de compra não', () => {
  assert.equal(precisaPermFiscal('GET', 'certificado'), true);
  assert.equal(precisaPermFiscal('POST', 'regra'), true);
  for (const [m, a] of [['POST', 'emitir'], ['POST', 'nfse_emitir'], ['GET', 'saidas'], ['GET', 'notas'], ['GET', 'empresa'], ['GET', 'alertas']]) assert.equal(precisaPermFiscal(m, a), false, a);
});

test('Financeiro: sem permissão, recebe só os pagamentos das OS', () => {
  const caixa = [{ id: 'k1', ordem_id: 'o1', tipo: 'entrada', valor: 100 }, { id: 'k2', ordem_id: '', tipo: 'saida', valor: 50, descricao: 'Aluguel' }, { id: 'k3', tipo: 'entrada', valor: 9 }];
  const sem = { ...flagsDe('atendente'), financeiro: false, boletos: false, folha: false };
  const p = permissoes(usuario('x'), [{ id: 'x', flags: sem }]);
  assert.deepEqual(filtrarEstado({ caixa: caixa.slice(), usuarios: [] }, p, 'u1').caixa.map(m => m.id), ['k1']);
  const com = permissoes(usuario('atendente'), PERFIS_PADRAO);
  assert.equal(filtrarEstado({ caixa: caixa.slice(), usuarios: [] }, com, 'u1').caixa.length, 3);
  const adm = permissoes({ id: 'a', papel: 'admin' }, PERFIS_PADRAO);
  assert.equal(filtrarEstado({ caixa: caixa.slice(), usuarios: [] }, adm, 'a').caixa.length, 3);
});

test('Emitir nota: permissão própria; atendente e gestor já vêm com ela, inclusive perfis gravados antes', async () => {
  const { ROTAS_EMITIR_NOTA } = await import('../../functions/_lib/permissoes.js');
  assert.deepEqual([...ROTAS_EMITIR_NOTA].sort(), ['cancelar_nota', 'devolver', 'emitir', 'nfse_cancelar', 'nfse_emitir']);
  assert.equal(permissoes(usuario('atendente'), PERFIS_PADRAO).flags.emitir_nota, true);
  assert.equal(permissoes(usuario('mecanico'), PERFIS_PADRAO).flags.emitir_nota, false);
  const antigo = flagsDe('atendente'); delete antigo.emitir_nota;
  assert.equal(permissoes(usuario('atendente'), [{ id: 'atendente', flags: antigo }]).flags.emitir_nota, true);
  assert.equal(permissoes(usuario('atendente'), [{ id: 'atendente', flags: { ...antigo, emitir_nota: false } }]).flags.emitir_nota, false);
});
