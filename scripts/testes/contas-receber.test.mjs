// Boletos a receber pelas notas emitidas (functions/_lib/contas-receber.js).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lerPrazo, sugerirParcelas, dividirIss, podeReceberNota } from '../../functions/_lib/contas-receber.js';

const c = (v) => Math.round(v * 100);
test('Prazo: 30/60/90 vira três datas; texto errado é recusado', () => {
  assert.deepEqual(lerPrazo('30/60/90'), [30, 60, 90]); assert.deepEqual(lerPrazo(' 28, 56 '), [28, 56]); assert.deepEqual(lerPrazo(''), []);
  for (const r of ['abc', '60/30', '30//60', '-30', '400', '30/30']) assert.equal(lerPrazo(r), null);
});

test('Sugestão: falta receber menos o ISS, sem perder centavo, com as datas contadas da emissão', () => {
  const p = sugerirParcelas(5299, 32.16, [30, 60, 90], '2026-11-11');
  assert.deepEqual(p.map(x => x.venc), ['2026-12-11', '2027-01-10', '2027-02-09']);
  assert.equal(p.reduce((s, x) => s + c(x.valor), 0), 526684); assert.deepEqual(p.map(x => x.valor), [1755.61, 1755.61, 1755.62]);
  assert.deepEqual(sugerirParcelas(100, 0, [], '2026-11-11'), [{ valor: 100, venc: '' }]); // sem prazo: a pessoa informa a data
});

test('ISS: a soma das parcelas + ISS quita a OS exatamente e o líquido é só o boleto', () => {
  for (const [total, iss, n] of [[5299, 32.16, 3], [5270, 32.36, 7], [2015, 15.48, 1], [100, 0, 4], [10, 0.01, 3]]) {
    const ps = sugerirParcelas(total, iss, Array.from({ length: n }, (_, i) => 30 * (i + 1)), '2026-11-11'), l = dividirIss(ps, iss);
    assert.equal(l.reduce((s, x) => s + c(x.bruto), 0), c(total)); assert.equal(l.reduce((s, x) => s + c(x.taxa), 0), c(iss));
    l.forEach(x => { assert.equal(c(x.bruto) - c(x.taxa), c(x.valor)); assert.ok(x.taxa >= 0); });
  }
});

test('Quem dá o ok: administrador ou quem recebe e vê valores; mecânico não', () => {
  assert.ok(podeReceberNota({ admin: true, flags: {} })); assert.ok(podeReceberNota({ flags: { receber: true, valores: true } }));
  assert.ok(!podeReceberNota({ flags: { receber: true } })); assert.ok(!podeReceberNota({ semDados: true, flags: { receber: true, valores: true } }));
});
