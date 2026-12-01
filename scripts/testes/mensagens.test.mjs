// Mensagens do dia (filaMensagens em gestao/app.js): quem entra na fila e quando sai.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { carregar } from './carregar-gestao.mjs';

const AGORA = Date.parse('2026-12-01T12:00:00');
const DIA = 864e5;
function montar(logs = []) {
  const g = carregar(['osStatus', 'MSG_PRAZO', 'mensagemJaEnviada', 'filaMensagens'], {
    construirRetornos: () => [
      { veiculo: { id: 'v1' }, regra: { id: 'r1' }, st: { tipo: 'vencida', dias: -10 } },
      { veiculo: { id: 'v2' }, regra: { id: 'r1' }, st: { tipo: 'proxima', dias: 5 } },
      { veiculo: { id: 'v3' }, regra: { id: 'r1' }, st: { tipo: 'proxima', dias: 20 } },  // longe: fora
    ],
    clientesParaReativar: () => [{ c: { id: 'c9' }, meses: 5 }],
  });
  g.state.ordens = [
    { id: 'l1', codigo: 'A1', status: 'liberado' }, { id: 'l2', codigo: 'A2', status: 'liberado' },
    { id: 'g1', status: 'aguardando' }, { id: 'g2', status: 'aguardando' }, { id: 'g3', status: 'andamento' },
  ];
  g.state.orcamentos = [
    { ordem_id: 'g1', criado: AGORA - 3 * DIA, total: 100 },                    // 3 dias sem resposta: entra
    { ordem_id: 'g2', criado: AGORA - 1 * DIA, total: 100 },                    // só 1 dia: ainda não
    { ordem_id: 'g3', criado: AGORA - 5 * DIA, total: 100 },                    // OS já em andamento: fora
  ];
  g.state.logs = logs;
  return g;
}
const ids = (l, k) => [...l].map(k);

test('Mensagens do dia: carro pronto, orçamento parado, revisão perto e cliente sumido', () => {
  const f = montar().filaMensagens('2026-12-01', AGORA);
  assert.deepEqual(ids(f.prontos, x => x.o.id), ['l1', 'l2']);
  assert.deepEqual(ids(f.orcamentos, x => x.o.id), ['g1']); assert.equal(f.orcamentos[0].dias, 3);
  assert.deepEqual(ids(f.revisoes, x => x.chave), ['rev:v1:r1', 'rev:v2:r1']);
  assert.deepEqual(ids(f.reativar, x => x.chave), ['reat:c9']);
  assert.equal(f.total, 6);
});

test('Mensagens do dia: o que já foi enviado sai da fila pelo prazo do tipo', () => {
  const logs = [
    { acao: 'Mensagem enviada', detalhe: 'pronto:l1', quando: AGORA - 10 * DIA },          // carro pronto: uma vez só
    { acao: 'Avisou cliente — carro pronto', alvo: 'OS A2', quando: AGORA - DIA },         // aviso feito pela tela da OS também conta
    { acao: 'Mensagem enviada', detalhe: 'orc:g1', quando: AGORA - 1 * DIA },              // lembrete de orçamento: 3 dias
    { acao: 'Mensagem enviada', detalhe: 'rev:v1:r1', quando: AGORA - 40 * DIA },          // revisão: 30 dias → já pode de novo
    { acao: 'Mensagem enviada', detalhe: 'rev:v2:r1', quando: AGORA - 2 * DIA },
  ];
  const f = montar(logs).filaMensagens('2026-12-01', AGORA);
  assert.equal(f.prontos.length, 0);
  assert.equal(f.orcamentos.length, 0);
  assert.deepEqual(ids(f.revisoes, x => x.chave), ['rev:v1:r1']);
  // o lembrete de orçamento volta depois de 3 dias
  const f2 = montar([{ acao: 'Mensagem enviada', detalhe: 'orc:g1', quando: AGORA - 4 * DIA }]).filaMensagens('2026-12-01', AGORA);
  assert.equal(f2.orcamentos.length, 1);
});
