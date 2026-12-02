// Painel do dia (resumoDoDia em gestao/index.html): cada número conferido à mão.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { carregar } from './carregar-gestao.mjs';

const NOMES = ['r2', 'parseISO', 'toISO', 'addDiasISO', 'diasEntre', 'osStatus', 'pecasTotal', 'osMdoTotal', 'descontoTotal', 'osTotalBruto', 'osTotal',
  'pagamentosOS', 'pagoOS', 'restanteOS', 'aPagarList', 'contaMov', 'ehEspecie', 'osExecMes', 'resumoDoDia'];

function montar(restrito = false) {
  const g = carregar(NOMES, {
    soDoMec: (l) => restrito ? l.filter(o => o.mecanico_id === 'm1') : l,
    calcMeta: () => ({ metaMO: 20000, metaPEC: 15000 }), metaPrefill: () => ({}),
  });
  const os = (id, status, extra = {}) => ({ id, status, itens: [], maodeobra: [], descontos: [], ...extra });
  g.state.ordens = [
    os('a1', 'aguardando', { data: '2026-11-27' }),                       // parado há 4 dias
    os('a2', 'aguardando', { data: '2026-11-30' }),                       // só 1 dia: não conta como parado
    os('a3', 'aguardando', { data: '2026-11-29', mecanico_id: 'm1' }),    // parado há 2 dias
    os('n1', 'andamento', { data: '2026-11-30', mecanico_id: 'm1' }),
    os('l1', 'liberado', { itens: [{ valor: 500, qtde: 1 }], maodeobra: [{ valor: 300 }] }), // 800, pago 300 → falta 500
    os('l2', 'liberado', { maodeobra: [{ valor: 120 }] }),                                     // 120, nada pago
    os('g1', 'agendamento', { agenda_data: '2026-12-01', agenda_hora: '14:00' }),
    os('g2', 'agendamento', { agenda_data: '2026-12-01', agenda_hora: '08:30' }),
    os('g3', 'agendamento', { agenda_data: '2026-12-02' }),
    os('g4', 'agendamento', { agenda_data: '2026-11-28' }),                 // passou e ninguém deu baixa
    os('e1', 'executado', { data: '2026-12-01', itens: [{ valor: 100, qtde: 2 }], maodeobra: [{ valor: 350 }] }), // 550 em dezembro
    os('e2', 'executado', { data: '2026-11-30', maodeobra: [{ valor: 999 }] }),                                   // novembro: fora
  ];
  g.state.caixa = [
    { id: 'k1', tipo: 'entrada', ordem_id: 'l1', valor: 300 },
    { id: 'p1', tipo: 'saida', forma: 'boleto', vencimento: '2026-11-25', valor: 400 },   // vencida
    { id: 'p2', tipo: 'saida', forma: 'boleto', vencimento: '2026-12-05', valor: 250.5 }, // vence em 4 dias
    { id: 'p3', tipo: 'saida', forma: 'boleto', vencimento: '2026-12-20', valor: 900 },   // fora dos 7 dias
    { id: 'p4', tipo: 'saida', forma: 'boleto', vencimento: '2026-12-03', valor: 80, pagamento: '2026-11-30' }, // já paga
  ];
  return g;
}

test('Painel do dia: carros, entregas, agenda, orçamentos parados', () => {
  const r = montar().resumoDoDia('2026-12-01');
  assert.equal(r.naOficina, 4);          // 3 aguardando + 1 em andamento
  assert.equal(r.aguardando, 3); assert.equal(r.andamento, 1);
  assert.equal(r.liberados, 2);
  assert.equal(r.aReceberLiberados, 620); // 500 + 120
  assert.deepEqual([...r.agendaHoje.map(o => o.id)], ['g2', 'g1']); // em ordem de hora
  assert.equal(r.agendaAmanha, 1);
  assert.equal(r.agendaAtrasada, 1);
  assert.equal(r.parados, 2);            // a1 (4 dias) e a3 (2 dias)
  assert.equal(r.maisAntigoDias, 4);
});

test('Painel do dia: contas dos próximos 7 dias e faturamento do mês', () => {
  const r = montar().resumoDoDia('2026-12-01');
  assert.equal(r.contas7, 2);            // vencida + a de 05/12 (a de 20/12 e a paga ficam fora)
  assert.equal(r.totalContas7, 650.5);   // 400 + 250,50
  assert.equal(r.vencidas, 1); assert.equal(r.totalVencidas, 400);
  assert.equal(r.faturadoMes, 550);      // só a OS executada em dezembro: 2 × 100 + 350
  assert.equal(r.osMes, 1);
  assert.equal(r.metaMes, 35000);        // mão de obra 20.000 + peças 15.000
});

test('Painel do dia: o mecânico só conta as OS dele', () => {
  const r = montar(true).resumoDoDia('2026-12-01');
  assert.equal(r.naOficina, 2); assert.equal(r.aguardando, 1); assert.equal(r.andamento, 1); assert.equal(r.liberados, 0);
});

test('Executados: a data que vale é a do fechamento (OS de lojista não some no meio da lista)', async () => {
  const { carregar } = await import('./carregar-gestao.mjs'); const g = carregar(['dataListaExecutado']);
  const l = [{ id: 'a', data: '2026-11-20', fechado_em: '2026-11-20' }, { id: 'urban', data: '2026-11-03', fechado_em: '2026-11-25' }, { id: 'velha', data: '2026-10-01' }];
  const ord = [...l].sort((x, y) => g.dataListaExecutado(y).localeCompare(g.dataListaExecutado(x))).map(x => x.id);
  if (ord.join() !== 'urban,a,velha') throw new Error(ord.join());
});

test('Contas a pagar: conta de uma parcela só (sem grupo) abre para pagar e não pega outra', async () => {
  const { carregar } = await import('./carregar-gestao.mjs'); const g = carregar(['contaDoGrupo']);
  const ok = (a, b) => { if (a !== b) throw new Error('esperado ' + b); };
  ok(g.contaDoGrupo({ id: 'a' }, '_a'), true); ok(g.contaDoGrupo({ id: 'a' }, 'a'), true); ok(g.contaDoGrupo({ id: 'b' }, '_a'), false);
  ok(g.contaDoGrupo({ id: 'a', parcela_grupo: 'g1' }, 'g1'), true); ok(g.contaDoGrupo({ id: 'a', parcela_grupo: 'g1' }, 'g2'), false);
});
