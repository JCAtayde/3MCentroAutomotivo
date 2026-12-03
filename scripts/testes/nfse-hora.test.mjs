// Nota de serviço: a hora vai com 2 minutos de folga (E0008) e nunca muda o dia.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { horaDPS } from '../../functions/_lib/nfse.js';

test('Hora da nota de serviço: 2 minutos antes, sem voltar de dia', () => {
  const em = (s) => horaDPS(Date.parse(s));
  assert.equal(em('2026-12-03T15:39:50-03:00'), '2026-12-03T15:37:50-03:00');
  assert.equal(em('2026-12-01T00:01:00-03:00'), '2026-12-01T00:00:00-03:00');
  assert.equal(em('2026-12-31T23:59:59-03:00'), '2026-12-31T23:57:59-03:00');
});
