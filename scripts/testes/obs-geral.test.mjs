// Observação geral da OS: sai na impressão; a interna nunca sai; aparelho com a versão antiga não apaga.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { carregar } from './carregar-gestao.mjs';

test('Impressão: mostra a observação geral, protege o HTML e esconde a interna', () => {
  const g = carregar(['obsGeralImpressa'], { esc: (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;') });
  const h = g.obsGeralImpressa({ obs_geral: 'Cliente ciente do pneu\n<b>volta dia 10</b>', obs_admin: 'SEGREDO' });
  assert.match(h, /Cliente ciente do pneu\n&lt;b>volta/); assert.ok(!h.includes('SEGREDO'));
  assert.equal(g.obsGeralImpressa({ obs_geral: '  ' }), ''); assert.equal(g.obsGeralImpressa({}), '');
});
