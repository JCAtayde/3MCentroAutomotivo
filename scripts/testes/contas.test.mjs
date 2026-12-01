// Conferência automática das contas do /gestao. Roda com:  node --test scripts/testes/
// Cada número esperado foi calculado à mão e está escrito no comentário ao lado.
// Se o sistema der outro número, o teste falha e a publicação (git push) é cancelada.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { carregar } from './carregar-gestao.mjs';

const BASE = ['parseISO', 'toISO', 'addDiasISO', 'moneyParse', 'r2', 'getCliente', 'getVeiculo', 'getOS',
  'pecasTotal', 'pecasCusto', 'tercCusto', 'mdoMecanicoId', 'osMdoProprio', 'osLucro', 'osLucroPct', 'itemLucro',
  'osMdoTotal', 'descontoTotal', 'descontoMdoLinha', 'osTotalBruto', 'osTotal', 'osStatus',
  'pagamentosOS', 'pagoOS', 'restanteOS', 'descontoAlvo'];
const G = () => carregar(BASE);
const centavos = (v) => Math.round(v * 100);

// ---------------------------------------------------------------- valores digitados
test('valor digitado: milhar com ponto, vírgula decimal, formatos comuns', () => {
  const { moneyParse: p } = G();
  assert.equal(p('1.500'), 1500);          // "1.500" é mil e quinhentos, não 1,5
  assert.equal(p('1.247'), 1247);          // caso real de 17/08/2026 (líquido do cartão)
  assert.equal(p('12.345.678'), 12345678);
  assert.equal(p('1.500,50'), 1500.5);
  assert.equal(p('R$ 1.234.567,89'), 1234567.89);
  assert.equal(p('1500,5'), 1500.5);
  assert.equal(p('189,90'), 189.9);
  assert.equal(p('0,10'), 0.1);
  assert.equal(p('-50,00'), -50);
  assert.equal(p('1.5'), 1.5);             // um ponto com 1 ou 2 casas continua sendo decimal
  assert.equal(p('42.50'), 42.5);
  assert.equal(p(''), 0);
  assert.equal(p(null), 0);
  assert.equal(p('abc'), 0);
  assert.equal(p(12.345), 12.345);         // número que já é número não é reinterpretado
});

// ---------------------------------------------------------------- OS
const osExemplo = () => ({
  id: 'os1', status: 'executado', data: '2026-11-10',
  itens: [
    { id: 'i1', nome: 'Pastilha', qtde: 2, valor: 189.9, custo: 120 },   // 379,80 · custo 240,00
    { id: 'i2', nome: 'Óleo 5W30', qtde: 4, valor: 42.5, custo: 30 },    // 170,00 · custo 120,00
  ],
  maodeobra: [
    { id: 'm1', desc: 'Troca de pastilha', valor: 250, mecanico_id: 'mecA' },
    { id: 'm2', desc: 'Alinhamento', valor: 80, terc: true, custo: 50 },
  ],
  descontos: [{ id: 'd1', tipo: 'total', valor: 20 }],
});

test('OS: peças, mão de obra, desconto, total e lucro', () => {
  const g = G(); const o = osExemplo();
  assert.equal(g.pecasTotal(o), 549.8);   // 379,80 + 170,00
  assert.equal(g.pecasCusto(o), 360);     // 240 + 120
  assert.equal(g.osMdoTotal(o), 330);     // 250 + 80
  assert.equal(g.osMdoProprio(o), 250);   // terceirizado fora
  assert.equal(g.tercCusto(o), 50);
  assert.equal(g.osTotalBruto(o), 879.8);
  assert.equal(g.descontoTotal(o), 20);
  assert.equal(g.osTotal(o), 859.8);      // 879,80 − 20
  assert.equal(g.osLucro(o), 449.8);      // 859,80 − 360 − 50
  assert.equal(g.osLucroPct(o), 52);      // 449,80 ÷ 859,80 = 52,3%
  assert.equal(g.itemLucro(o.itens[0]), 139.8); // (189,90 − 120) × 2
});

test('OS: centavos sempre exatos (sem 0,30000000000000004)', () => {
  const g = G();
  const o = { itens: [{ valor: 0.1, qtde: 3, custo: 0.07 }, { valor: 0.2, qtde: 1 }], maodeobra: [{ valor: 0.1 }, { valor: 0.2 }], descontos: [] };
  assert.equal(g.pecasTotal(o), 0.5);     // 0,30 + 0,20
  assert.equal(g.pecasCusto(o), 0.21);    // 0,07 × 3
  assert.equal(g.osMdoTotal(o), 0.3);     // 0,10 + 0,20
  assert.equal(g.osTotal(o), 0.8);
  assert.equal(g.osLucro(o), 0.59);       // 0,80 − 0,21
});

test('OS: desconto maior que o valor não deixa total negativo', () => {
  const g = G();
  assert.equal(g.osTotal({ itens: [{ valor: 100, qtde: 1 }], maodeobra: [], descontos: [{ valor: 150 }] }), 0);
});

test('OS: quantidade vazia conta como 1', () => {
  const g = G();
  assert.equal(g.pecasTotal({ itens: [{ valor: 35, qtde: '' }, { valor: 10 }] }), 45);
});

test('OS paga: o que falta receber zera mesmo com conta quebrada', () => {
  const g = G();
  // Caso real (OS 47U3C2): o total somado dava 1669,1100000000001 e o pago 1669,11.
  const o = { id: 'osX', itens: [{ valor: 1015.71, qtde: 1 }, { valor: 653.4, qtde: 1 }], maodeobra: [], descontos: [] };
  g.state.caixa = [{ ordem_id: 'osX', tipo: 'entrada', valor: 1000 }, { ordem_id: 'osX', tipo: 'entrada', valor: 669.11 },
    { ordem_id: 'osX', tipo: 'saida', valor: 999 }]; // saída não conta como pagamento
  assert.equal(g.osTotal(o), 1669.11);
  assert.equal(g.pagoOS('osX'), 1669.11);
  assert.equal(g.restanteOS(o), 0);
  g.state.caixa.pop(); g.state.caixa.pop();
  assert.equal(g.restanteOS(o), 669.11);  // 1669,11 − 1000
});

// ---------------------------------------------------------------- comissão
test('Comissão: % da mão de obra própria fechada no mês, sem terceirizado', () => {
  const g = carregar([...BASE, 'dataFechamentoOS', 'osEhLojista', 'osFinalizadaComissao', 'comissaoFunc'], { ehRevenda: () => false });
  const o = { ...osExemplo(), fechado_em: '2026-11-12', mecanico_id: 'mecA', veiculo_id: 'v1' };
  const fora = { ...osExemplo(), id: 'os2', fechado_em: '2026-12-01', veiculo_id: 'v1' };         // outro mês
  const aberta = { ...osExemplo(), id: 'os3', status: 'andamento', fechado_em: '2026-11-15', veiculo_id: 'v1' }; // não finalizada
  g.state.ordens = [o, fora, aberta];
  g.state.veiculos = [{ id: 'v1', cliente_id: 'c1' }]; g.state.clientes = [{ id: 'c1' }];
  g.state.mecanicos = [{ id: 'mecA', percentual: 40 }, { id: 'mecB', percentual: 0 }];
  assert.equal(g.comissaoFunc('mecA', '2026-11'), 100); // 40% de 250 (o alinhamento terceirizado não entra)
  assert.equal(g.comissaoFunc('mecB', '2026-11'), 0);
  assert.equal(g.comissaoFunc('mecA', '2026-12'), 100); // a OS fechada em 01/12 entra em dezembro
});

// ---------------------------------------------------------------- caixa
test('Caixa e banco: entradas, saídas, cartão pelo líquido, boleto só quando pago', () => {
  const g = carregar(['r2', 'parseISO', 'toISO', 'addDiasISO', 'ehEspecie', 'contaMov', 'valorBanco', 'dispMov', 'saldoCaixa', 'saldoBanco',
    'dataCaixa', 'caixaPeriodo', 'entradasPeriodo', 'saidasPeriodo']);
  g.state.caixa = [
    { tipo: 'entrada', forma: 'dinheiro', data: '2026-11-03', valor: 300 },
    { tipo: 'entrada', forma: 'pix', data: '2026-11-04', valor: 1200.5 },
    { tipo: 'entrada', forma: 'cartao', data: '2026-11-05', valor: 1360, taxa: 113, liquido: 1247 },
    { tipo: 'saida', forma: 'dinheiro', data: '2026-11-06', valor: 45.9 },
    { tipo: 'saida', forma: 'pix', data: '2026-11-07', valor: 800 },
    { tipo: 'saida', forma: 'boleto', data: '2026-11-08', vencimento: '2026-11-20', valor: 500 },              // não pago
    { tipo: 'saida', forma: 'boleto', data: '2026-11-08', vencimento: '2026-11-10', valor: 250, pagamento: '2026-11-10' },
  ];
  assert.equal(g.saldoCaixa('2026-11-30'), 254.1);   // 300 − 45,90
  assert.equal(g.saldoBanco('2026-11-30'), 1397.5);  // 1200,50 + 1247 (líquido) − 800 − 250
  assert.equal(g.entradasPeriodo('2026-11-01', '2026-11-30'), 2860.5); // 300 + 1200,50 + 1360
  assert.equal(g.saidasPeriodo('2026-11-01', '2026-11-30'), 1095.9);   // 45,90 + 800 + 250 (boleto aberto fora)
});

// ---------------------------------------------------------------- custo das peças pelas notas
test('Custo da peça pelas notas de compra', () => {
  const g = carregar(['custoItemPelasNotas', 'nfeCustoComFrete', 'nfeCustoItem']);
  // 3 unidades: 2 da nota a R$ 10,00 e 1 sem nota pelo custo do orçamento R$ 16,00 → (20 + 16) ÷ 3 = 12
  assert.equal(g.custoItemPelasNotas({ qtde: 3, origens: [{ qtde: 2, custo: 10 }], custo_orcado: 16 }), 12);
  assert.equal(g.custoItemPelasNotas({ qtde: 1 }), null);
  // custo da nota 12,3456 com frete rateado de 1,20 por unidade → 11,1456 sem o frete
  assert.equal(g.nfeCustoItem({ custo_unit: 12.3456, valor_unit: 11, frete_un: 1.2 }), 11.1456);
});

// ---------------------------------------------------------------- meta do mês
test('Meta do mês', () => {
  const g = carregar(['calcMeta']);
  const r = g.calcMeta({ fixos: 9000, variaveis: 0, extras: 0, prolabore: 0, reserva: 0, pct_mo: 60, pct_pec: 40, comissao: 45, margem: 30, dias: 20 });
  // sobra por real vendido = 0,55 × 0,60 + 0,30 × 0,40 = 0,45 → faturamento = 9000 ÷ 0,45 = 20.000
  assert.equal(centavos(r.F), 2000000);
  assert.equal(centavos(r.metaMO), 1200000);   // 60% de 20.000
  assert.equal(centavos(r.metaPEC), 800000);   // 40%
  assert.equal(centavos(r.moDia), 60000);      // 12.000 ÷ 20 dias
});

// ---------------------------------------------------------------- notas fiscais da OS
const ctxNota = () => carregar([...BASE, 'linhasNotaDaOS', 'mdoDaNota', 'rateioCentavos', 'descontoGeralPorLinha'], {
  notasCompra: { notas: [] }, fiscalRegras: [],
  simplesRegrasDoItem: () => [{ frac: 1, regra: { ncm: '87083090', cfop: '5405', csosn: '500', pis_cst: '04', origem: '0' } }],
});

test('Notas da OS: desconto geral dividido sem sobrar nem faltar centavo', () => {
  const g = ctxNota();
  // 3 peças de R$ 10,00 + mão de obra de R$ 10,00 e desconto geral de R$ 10,00:
  // R$ 2,50 para cada linha. Com R$ 10,00 entre 3 peças sem mão de obra seria 3,34 + 3,33 + 3,33.
  const o = { id: 'n1', itens: ['a', 'b', 'c'].map(id => ({ id, nome: 'Peça ' + id, qtde: 1, valor: 10 })), maodeobra: [], descontos: [{ tipo: 'total', valor: 10 }] };
  const ls = g.linhasNotaDaOS(o);
  assert.deepEqual([...ls.map(l => l.desconto)].sort(), [3.33, 3.33, 3.34]);
  assert.equal(centavos(ls.reduce((s, l) => s + l.desconto, 0)), 1000);
  // Com mão de obra: peças (NF-e) + serviço (NFS-e) somam exatamente o desconto da OS
  const o2 = { ...o, maodeobra: [{ id: 'm1', valor: 10 }, { id: 'm2', valor: 0.01 }], descontos: [{ tipo: 'total', valor: 7.77 }, { tipo: 'peca', ref: 'a', valor: 1 }] };
  const pecas = g.linhasNotaDaOS(o2).reduce((s, l) => s + centavos(l.desconto), 0);
  const serv = centavos(g.mdoDaNota(o2).desconto);
  assert.equal(pecas + serv, 877); // 7,77 + 1,00
});

test('Notas da OS: valor das notas bate com o total da OS', () => {
  const g = ctxNota();
  const o = osExemplo(); // total 859,80
  const pecas = g.linhasNotaDaOS(o).reduce((s, l) => s + centavos(l.qtde * l.valorUnit) - centavos(l.desconto), 0);
  const m = g.mdoDaNota(o); const serv = centavos(m.valor) - centavos(m.desconto);
  assert.equal(pecas + serv, 85980);
});

// ---------------------------------------------------------------- cartão: valor que cai na conta
test('Cartão: pergunta antes de gravar taxa absurda ou líquido maior que o valor', async () => {
  const perguntas = [];
  const g = carregar(['r2', 'moneyParse', 'moneyFmt', 'cartaoLiquidoConferido'], { perguntar: async (m) => { perguntas.push(m); return false; } });
  assert.equal(await g.cartaoLiquidoConferido(1360, '1.247'), true);    // taxa de 113 (8,3%) em 4x: normal, não pergunta
  assert.equal(await g.cartaoLiquidoConferido(1360, '1247,00'), true);
  assert.equal(await g.cartaoLiquidoConferido(500, ''), true);           // sem líquido = sem taxa, não pergunta
  assert.equal(perguntas.length, 0);
  assert.equal(await g.cartaoLiquidoConferido(1360, '1,25'), false);     // o erro de agosto: cairia R$ 1,25
  assert.match(perguntas[0], /Taxa: R\$\s?1\.358,75/);
  assert.equal(await g.cartaoLiquidoConferido(100, '150'), false);       // líquido maior que o valor
  assert.equal(perguntas.length, 2);
});

test('Rateio em centavos: soma sempre igual ao total', () => {
  const g = carregar(['rateioCentavos']);
  assert.deepEqual([...g.rateioCentavos(1000, [1, 1, 1])], [334, 333, 333]);
  assert.deepEqual([...g.rateioCentavos(1, [5, 5])], [1, 0]);
  assert.deepEqual([...g.rateioCentavos(0, [1, 2])], [0, 0]);
  for (let t = 0; t < 2000; t += 37) { const r = g.rateioCentavos(t, [3.3, 7.1, 0.01, 12]); assert.equal(r.reduce((s, v) => s + v, 0), t); }
});
