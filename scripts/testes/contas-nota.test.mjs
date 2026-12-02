// Contas a pagar pela nota (functions/_lib/contas-nota.js): leitura das parcelas, busca de repetidas e conferência antes do ok.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lerCobranca, parecidas, conferirParcelas, dataValida, podeContaNota, decidirContaNota } from '../../functions/_lib/contas-nota.js';

const dup = (v, d) => `<dup><nDup>1</nDup>${d ? `<dVenc>${d}</dVenc>` : ''}<vDup>${v}</vDup></dup>`;
const pag = (...c) => '<pag>' + c.map(x => `<detPag><tPag>${x}</tPag></detPag>`).join('') + '</pag><infAdic>';
const base = { valor: 1292.19, dh_emi: '2026-12-01T08:00:00-03:00', tp_nf: '1', numero: '1585756', fornecedor_id: 'f1' };
const PPL = { ...base, cobr: '<cobr>' + [['258.43', '2026-12-31'], ['258.43', '2027-01-15'], ['258.43', '2027-01-30'], ['258.43', '2027-02-14'], ['258.47', '2027-03-01']].map(x => dup(...x)).join('') + '</cobr><pag>', pag: pag('15') };

test('Boleto: quantidade, valores e vencimentos iguais aos da nota', () => {
  const c = lerCobranca(PPL);
  assert.equal(c.parcelas.length, 5); assert.deepEqual(c.parcelas[4], { valor: 258.47, venc: '2027-03-01' });
  assert.equal(c.soma, 1292.19); assert.equal(c.difere, false); assert.deepEqual(c.formas, ['Boleto']);
});

test('Pix e à vista viram uma conta no dia da nota; a combinar fica sem data; sem pagamento e devolução não entram', () => {
  for (const f of ['01', '17', '20', '99']) assert.deepEqual(lerCobranca({ ...base, cobr: '', pag: pag(f) }).parcelas, [{ valor: 1292.19, venc: '2026-12-01' }]);
  for (const f of ['91', '05', '15']) assert.equal(lerCobranca({ ...base, cobr: '', pag: pag(f) }).parcelas[0].venc, '');
  assert.ok(lerCobranca({ ...base, cobr: '', pag: pag('90') }).semCobranca);
  assert.ok(lerCobranca({ ...base, tp_nf: '0' }).devolucao); assert.ok(lerCobranca({ ...base, fin: '<finNFe>4</finNFe>' }).devolucao); assert.ok(!lerCobranca(PPL).devolucao);
});

test('Parcela sem data ou com data impossível fica em branco; soma diferente do total avisa', () => {
  const c = lerCobranca({ ...base, cobr: '<cobr>' + dup('100.00') + dup('200.10', '2026-02-31') + '</cobr>', pag: pag('15') });
  assert.deepEqual(c.parcelas.map(p => p.venc), ['', '']); assert.equal(c.soma, 300.1); assert.ok(c.difere);
  assert.ok(dataValida('2028-02-29')); assert.ok(!dataValida('2027-02-29')); assert.ok(!dataValida(''));
});

test('Repetidas: acha pelo número, pelas parcelas e pelo valor perto da data; não confunde com outra nota', () => {
  const c = lerCobranca(PPL), s = (o) => ({ id: 'x', valor: 1292.19, data: '2026-12-05', nota: '', ...o });
  assert.equal(parecidas(PPL, c, [s({ nota: '001585756', valor: 5 })])[0].por, 'número da nota');
  assert.equal(parecidas(PPL, c, [s({ nota: '1585756', fornecedor_id: 'outro' })]).length, 0);  // mesmo número, outro fornecedor
  assert.equal(parecidas(PPL, c, [s({})])[0].por, 'mesmo valor e data próxima');
  assert.equal(parecidas(PPL, c, [s({ nota: '777' })]).length, 0);                              // já é de outra nota
  assert.equal(parecidas(PPL, c, [s({ data: '2026-10-01' })]).length, 0); assert.equal(parecidas(PPL, c, [s({ valor: 1292.2 })]).length, 0);
  assert.equal(parecidas(PPL, c, [s({})], new Set(['x'])).length, 0);                            // já ligada
  const ps = c.parcelas.map((p, i) => ({ id: 'p' + i, valor: p.valor, data: '2026-12-02', vencimento: p.venc, nota: '' }));
  assert.equal(parecidas(PPL, c, ps).length, 5); assert.equal(parecidas(PPL, c, ps.slice(1)).length, 0);
});

test('Antes do ok: valor e data de cada parcela são conferidos no servidor', () => {
  assert.deepEqual(conferirParcelas([{ valor: 10.005, venc: '2026-12-31' }]).parcelas, [{ valor: 10.01, venc: '2026-12-31' }]);
  for (const ruim of [[], null, [{ valor: 0, venc: '2026-12-31' }], [{ valor: -5, venc: '2026-12-31' }], [{ valor: 'abc', venc: '2026-12-31' }], [{ valor: 5, venc: '' }], [{ valor: 5, venc: '2026-13-01' }], Array(25).fill({ valor: 1, venc: '2026-12-31' })]) assert.ok(conferirParcelas(ruim).erro);
});

test('Quem dá o ok: administrador ou quem vê valores e cuida do financeiro; mecânico não', () => {
  assert.ok(podeContaNota({ admin: true, flags: {} })); assert.ok(podeContaNota({ flags: { valores: true, financeiro: true } }));
  assert.ok(!podeContaNota({ flags: { valores: true } })); assert.ok(!podeContaNota({ semDados: true, flags: { valores: true, financeiro: true } })); assert.ok(!podeContaNota({ flags: {} }));
});

test('Regra do dono: a nota SEMPRE entra a pagar, nunca como paga (nem Pix, nem dinheiro, nem se o aparelho pedir)', async () => {
  for (const forma of ['01', '15', '17', '20', '91', '99']) {
    const gravadas = [];
    const DB = { prepare: (sql) => { const s = { sql, v: [], bind(...v) { return { ...s, v, bind: s.bind }; },
      first: async () => (/FROM nfe_entrada/.test(sql) ? { ...base, chave: 'k', status: 'completa', cobr: '', pag: pag(forma) } : null), run: async () => ({}), all: async () => ({ results: [] }) }; return s; },
      batch: async (l) => { l.forEach(s => { if (/INSERT INTO caixa/.test(s.sql)) gravadas.push(s); }); return []; } };
    const r = await decidirContaNota(DB, { id: 'u', nome: 'Teste' }, { chave: 'k', acao: 'lancar', pagamento: '2026-12-01', forma: 'pix', parcelas: [{ valor: 5, venc: '2026-12-01', pagamento: '2026-12-01', forma: 'pix' }] });
    assert.equal(r.ok, true); assert.equal(gravadas.length, 1);
    const cols = gravadas[0].sql.match(/\(([^)]*)\)/)[1].split(','), marcas = gravadas[0].sql.match(/VALUES \(([^)]*)\)/)[1].split(',');
    const de = (c) => marcas[cols.indexOf(c)];
    assert.equal(de('pagamento'), "''"); assert.equal(de('forma'), "'boleto'"); assert.equal(de('tipo'), "'saida'");
  }
});
