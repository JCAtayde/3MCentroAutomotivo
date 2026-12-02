// Sistema de TESTE da oficina: um banco só no seu computador, com dados inventados.
//
// Uso:  node scripts/teste/criar-banco-teste.mjs     (apaga o banco de teste e cria de novo)
// Depois: abrir o "gestao-teste" do .claude/launch.json (wrangler pages dev na porta 8788)
//         e entrar em http://localhost:8788/gestao/ com o usuário  teste  e a senha  teste1234
//
// NUNCA toca na Cloudflare: o banco fica em .wrangler/teste (fora do Git). O banco de verdade
// (oficina-3m) não é lido nem gravado. A estrutura vem de estrutura.sql (só tabelas, sem dados;
// para atualizar: npx wrangler d1 export oficina-3m --remote --no-data --output=scripts/teste/estrutura.sql).
// Notas fiscais não saem do teste: a ponte fiscal não está ligada nele.

import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { hashNovo } from '../../functions/_lib/auth-gestao.js';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const PROJETO = path.resolve(AQUI, '..', '..');
const ESTADO = path.join(PROJETO, '.wrangler', 'teste');
const CONFIG = path.join(AQUI, 'wrangler.teste.jsonc');

const DIA = 86400000;
const hoje = new Date(); hoje.setHours(12, 0, 0, 0);
const iso = (d) => new Date(d).toISOString().slice(0, 10);
const diasAtras = (n) => hoje.getTime() - n * DIA;
const q = (v) => v == null ? 'NULL' : typeof v === 'number' ? String(v) : `'${String(typeof v === 'object' ? JSON.stringify(v) : v).replace(/'/g, "''")}'`;
const ins = (tab, o) => `INSERT INTO ${tab} (${Object.keys(o).join(',')}) VALUES (${Object.values(o).map(q).join(',')});`;

const linhas = [];
const agora = Date.now();

// Usuários: administrador, atendente e um mecânico (perfil restrito) para testar permissões.
const adm = await hashNovo('teste1234');
const mec = await hashNovo('teste1234');
linhas.push(ins('usuarios', { id: 'u-teste', nome: 'Usuário Teste', login: 'teste', email: 'teste@exemplo.test', senha_hash: adm.senha_hash, salt: adm.salt, status: 'ativo', papel: 'admin', perfil: 'admin', perms: '', criado: agora, atualizado: agora }));
linhas.push(ins('usuarios', { id: 'u-mec', nome: 'Mecânico Teste', login: 'mecanico', email: 'mecanico@exemplo.test', senha_hash: mec.senha_hash, salt: mec.salt, status: 'ativo', papel: 'operador', perfil: 'mecanico', perms: '', mecanico_id: 'm1', modo_mec: '1', criado: agora, atualizado: agora }));
const atd = await hashNovo('teste1234');
linhas.push(ins('usuarios', { id: 'u-atd', nome: 'Atendente Teste', login: 'atendente', email: 'atendente@exemplo.test', senha_hash: atd.senha_hash, salt: atd.salt, status: 'ativo', papel: 'operador', perfil: 'atendente', perms: '', criado: agora, atualizado: agora }));

// Equipe
[['m1', 'Mecânico Alfa', 40], ['m2', 'Mecânico Beta', 35], ['m3', 'Auxiliar Gama', 20]].forEach(([id, nome, perc]) =>
  linhas.push(ins('mecanicos', { id, nome, percentual: perc, ativo: 1, salario: 1800, funcao: 'Mecânico', criado: agora, atualizado: agora })));

// Clientes e veículos (nomes, telefones e placas inventados)
const clientes = [
  ['c1', 'Cliente Teste Ana', '62900000001', 'TST1A11', 'Gol 1.0', '2015'],
  ['c2', 'Cliente Teste Bruno', '62900000002', 'TST2B22', 'Onix 1.4', '2019'],
  ['c3', 'Cliente Teste Carla', '62900000003', 'TST3C33', 'HB20 1.6', '2021'],
  ['c4', 'Transportadora Fictícia Ltda', '62900000004', 'TST4D44', 'Strada 1.4', '2018'],
  ['c5', 'Cliente Teste Diego', '62900000005', 'TST5E55', 'Corolla 2.0', '2017'],
  ['c6', 'Cliente Teste Elisa', '62900000006', 'TST6F66', 'Kwid 1.0', '2022'],
];
clientes.forEach(([id, nome, fone, placa, modelo, ano], i) => {
  linhas.push(ins('clientes', { id, nome, telefone1: fone, tipo: 'Preventiva', cidade: 'Goiânia', estado: 'GO', criado: diasAtras(90 - i), atualizado: agora }));
  linhas.push(ins('veiculos', { id: 'v' + id.slice(1), cliente_id: id, placa, modelo, ano, cor: 'Prata', km_atual: 40000 + i * 9000, media_km_mes: 1000, criado: diasAtras(90 - i), atualizado: agora }));
});

// OS em todas as fases, com peças (valor e custo) e mão de obra
const item = (id, nome, qtde, valor, custo) => ({ id, nome, qtde, valor, custo });
const mdo = (id, desc, mecanico_id, valor) => ({ id, desc, mecanico_id, valor });
const ordens = [
  { id: 'o1', codigo: 'T001', veiculo_id: 'v1', status: 'executado', d: 20, mec: 'm1', itens: [item('i1', 'Óleo 5W30', 4, 45, 28), item('i2', 'Filtro de óleo', 1, 40, 22)], mdo: [mdo('d1', 'Troca de óleo', 'm1', 60)] },
  { id: 'o2', codigo: 'T002', veiculo_id: 'v2', status: 'executado', d: 12, mec: 'm2', itens: [item('i3', 'Pastilha de freio dianteira', 1, 180, 95), item('i4', 'Disco de freio', 2, 160, 88)], mdo: [mdo('d2', 'Troca de freios dianteiros', 'm2', 220)] },
  { id: 'o3', codigo: 'T003', veiculo_id: 'v3', status: 'liberado', d: 3, mec: 'm1', itens: [item('i5', 'Correia dentada (kit)', 1, 420, 260)], mdo: [mdo('d3', 'Troca de correia dentada', 'm1', 350)] },
  { id: 'o4', codigo: 'T004', veiculo_id: 'v4', status: 'andamento', d: 1, mec: 'm2', itens: [item('i6', 'Amortecedor dianteiro', 2, 390, 240)], mdo: [mdo('d4', 'Troca de amortecedores', 'm2', 280)] },
  { id: 'o5', codigo: 'T005', veiculo_id: 'v5', status: 'aguardando', d: 0, mec: '', itens: [item('i7', 'Velas de ignição', 4, 38, 21)], mdo: [mdo('d5', 'Revisão de ignição', 'm1', 120)] },
  { id: 'o6', codigo: 'T006', veiculo_id: 'v6', status: 'agendamento', d: -2, mec: '', itens: [], mdo: [], agenda: true },
  { id: 'o7', codigo: 'T007', veiculo_id: 'v1', status: 'rejeitado', d: 30, mec: '', itens: [item('i8', 'Bateria 60Ah', 1, 520, 350)], mdo: [], motivo: 'Cliente achou caro' },
];
for (const o of ordens) {
  const data = iso(diasAtras(Math.max(o.d, 0)));
  linhas.push(ins('ordens', {
    id: o.id, codigo: o.codigo, veiculo_id: o.veiculo_id, status: o.status, data, km: 50000, reclamacao: 'OS de teste', mecanico_id: o.mec,
    itens: o.itens, maodeobra: o.mdo, midias: [], pecas_prev: [], descontos: [], motivo_rejeicao: o.motivo || '',
    agenda_data: o.agenda ? iso(diasAtras(o.d)) : null, agenda_hora: o.agenda ? '09:00' : null,
    fechado_em: o.status === 'executado' ? data : '', criado: diasAtras(Math.max(o.d, 0)), atualizado: agora,
  }));
}

// Caixa: recebimentos das OS fechadas, uma conta a pagar e uma despesa paga
const total = (o) => o.itens.reduce((s, i) => s + i.qtde * i.valor, 0) + o.mdo.reduce((s, m) => s + m.valor, 0);
ordens.filter((o) => o.status === 'executado').forEach((o, i) => linhas.push(ins('caixa', {
  id: 'cx' + (i + 1), tipo: 'entrada', data: iso(diasAtras(o.d)), valor: total(o), forma: i ? 'pix' : 'dinheiro', taxa: 0, liquido: total(o),
  descricao: 'OS (final) ' + o.codigo, ordem_id: o.id, conta: i ? 'banco' : 'caixa', parcelas: 1, vencimento: '', pagamento: '', criado: diasAtras(o.d), atualizado: agora })));
linhas.push(ins('caixa', { id: 'cx9', tipo: 'saida', data: iso(diasAtras(5)), valor: 350, forma: 'pix', taxa: 0, liquido: 350, descricao: 'Aluguel (teste)', categoria: 'aluguel', conta: 'banco', vencimento: iso(diasAtras(5)), pagamento: iso(diasAtras(5)), parcelas: 1, criado: diasAtras(5), atualizado: agora }));
linhas.push(ins('caixa', { id: 'cx10', tipo: 'saida', data: iso(diasAtras(-10)), valor: 890, forma: 'boleto', taxa: 0, liquido: 890, descricao: 'Fornecedor de peças (teste)', categoria: 'fornecedor', conta: 'banco', vencimento: iso(diasAtras(-10)), pagamento: '', parcelas: 1, criado: agora, atualizado: agora }));

// Notas de compra inventadas, para testar as contas a pagar pela nota
linhas.push(ins('fornecedores', { id: 'f1', nome: 'Distribuidora Fictícia', cnpj: '11.111.111/0001-11', criado: agora, atualizado: agora }));
const nota = (n, dias, valor, cobr, pag, extra = {}) => { const { fin = '1', ...colunas } = extra; linhas.push(ins('nfe_entrada', { chave: String(n).padStart(44, '9'), status: 'completa', numero: String(n), serie: '1', cnpj_emit: '11111111000111', nome_emit: 'Distribuidora Fictícia', fornecedor_id: 'f1',
  dh_emi: iso(diasAtras(dias)) + 'T10:00:00-03:00', valor, tp_nf: '1', historico: 0, rateio_un: 1, criado: agora, atualizado: agora,
  xml: `<nfeProc><NFe><infNFe><ide><finNFe>${fin}</finNFe></ide>${cobr ? '<cobr>' + cobr + '</cobr>' : ''}<pag>${pag}</pag></infNFe></NFe></nfeProc>`, ...colunas })); };
const dup = (i, dias, v) => `<dup><nDup>00${i}</nDup><dVenc>${iso(diasAtras(-dias))}</dVenc><vDup>${v.toFixed(2)}</vDup></dup>`;
const tp = (c) => `<detPag><tPag>${c}</tPag><vPag>1</vPag></detPag>`;
nota(9001, 0, 1292.19, [258.43, 258.43, 258.43, 258.43, 258.47].map((v, i) => dup(i + 1, 30 + 15 * i, v)).join(''), tp('15')); // 5 parcelas
nota(9002, 0, 195, '', tp('17'));                       // Pix
nota(9003, 0, 300, dup(1, 30, 250), tp('15'));          // parcelas não somam o total
nota(9004, 0, 350, dup(1, 10, 350), tp('15'));          // parecida com uma saída lançada à mão
nota(9005, 0, 80, '', tp('91'));                        // pagamento a combinar (sem data)
nota(9006, 0, 99, '', tp('90'), { fin: '4', tp_nf: '0', devolucao_forn: 1 }); // devolução: não gera conta
nota(9007, 0, 120, dup(1, 20, 120), tp('15'), { status: 'cancelada' });
nota(9008, 45, 410, dup(1, -15, 410), tp('15'));        // antiga
// Notas emitidas inventadas: cliente c4, OS liberada com nota de peças e de serviço (ISS retido)
linhas.push(ins('ordens', { id: 'o8', codigo: 'T008', veiculo_id: 'v4', status: 'liberado', data: iso(diasAtras(2)), km: 1, reclamacao: 'teste boletos', mecanico_id: 'm1', itens: [item('i9', 'Motor de partida', 1, 3699, 2000)], maodeobra: [mdo('d9', 'Serviço', 'm1', 1600)], midias: [], pecas_prev: [], descontos: [], criado: diasAtras(2), atualizado: agora }));
linhas.push(ins('nfe_saida', { id: 'ns1', ordem_id: 'o8', modelo: '55', serie: '1', numero: 357, tp_amb: 1, status: 'autorizada', dh_emi: iso(hoje) + 'T10:00:00-03:00', valor: 3699, criado: agora }));
linhas.push(ins('nfse_saida', { id: 'nv1', ordem_id: 'o8', tp_amb: 1, numero: '2', status: 'autorizada', valor: 1600, desconto: 0, iss_retido: 1, xml: '<valores><vISSQN>32.16</vISSQN><vTotalRet>32.16</vTotalRet></valores><dhEmi>' + iso(hoje) + 'T15:00:00-03:00</dhEmi>', criado: agora }));
linhas.push(ins('caixa', { id: 'cx11', tipo: 'saida', data: iso(diasAtras(0)), valor: 350, forma: 'pix', taxa: 0, liquido: 350, descricao: 'peça lançada à mão', categoria: 'fornecedor', conta: 'banco', vencimento: '', pagamento: '', nota: '', parcelas: 1, criado: agora, atualizado: agora }));

// ---------- grava ----------
fs.rmSync(ESTADO, { recursive: true, force: true });
const arqDados = path.join(ESTADO, 'dados-ficticios.sql');
fs.mkdirSync(ESTADO, { recursive: true });
fs.writeFileSync(arqDados, linhas.join('\n') + '\n', 'utf8');

function executar(arq) {
  const r = spawnSync('npx', ['--yes', 'wrangler', 'd1', 'execute', 'oficina-3m-teste', '--local', `--config="${CONFIG}"`, `--persist-to="${ESTADO}"`, `--file="${arq}"`, '--yes'],
    { cwd: PROJETO, shell: true, encoding: 'utf8' });
  if (r.status !== 0) { console.error(r.stdout, r.stderr); process.exit(1); }
}
executar(path.join(AQUI, 'estrutura.sql'));
executar(arqDados);
console.log(`Banco de teste criado em ${ESTADO}: ${clientes.length} clientes, ${ordens.length} OS, usuário "teste" / senha "teste1234" (e "mecanico" e "atendente", mesma senha).`);
