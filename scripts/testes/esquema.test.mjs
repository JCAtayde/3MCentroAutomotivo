// Estrutura do banco conferida uma vez (functions/_lib/esquema.js): repetir a cada pedido causou o erro 503 de 02/12/2026.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { umaVez, coluna } from '../../functions/_lib/esquema.js';

test('Coluna: lê a estrutura uma vez, cria só o que falta e tenta de novo se a criação falhar', async () => {
  let leituras = 0, falhar = true; const alters = [];
  const DB = { prepare: (q) => ({ all: async () => { leituras++; return { results: [{ t: 'a', c: 'x' }] }; }, run: async () => { alters.push(q); if (falhar) throw new Error('banco ocupado'); } }) };
  await Promise.all([coluna(DB, 'a', 'x TEXT'), coluna(DB, 'a', 'x TEXT')]);
  assert.equal(leituras, 1); assert.equal(alters.length, 0);
  await assert.rejects(coluna(DB, 'a', 'y TEXT')); falhar = false; await coluna(DB, 'a', 'y TEXT'); await coluna(DB, 'a', 'y TEXT');
  assert.deepEqual(alters, ['ALTER TABLE a ADD COLUMN y TEXT', 'ALTER TABLE a ADD COLUMN y TEXT']); // falhou, refez, e depois não repete
});

test('umaVez: não repete, mas tenta de novo se falhou', async () => {
  let n = 0; await assert.rejects(umaVez('t', async () => { n++; throw new Error('x'); }));
  await umaVez('t', async () => { n++; }); await umaVez('t', async () => { n++; }); assert.equal(n, 2);
});

test('Nenhuma função do servidor cria coluna por fora (ALTER TABLE só em esquema.js)', () => {
  const raiz = path.resolve('functions'), achados = [];
  const ver = (d) => fs.readdirSync(d, { withFileTypes: true }).forEach(e => { const p = path.join(d, e.name); if (e.isDirectory()) ver(p); else if (e.name.endsWith('.js') && e.name !== 'esquema.js' && /ALTER TABLE/.test(fs.readFileSync(p, 'utf8'))) achados.push(p); });
  ver(raiz); assert.deepEqual(achados, []);
});
