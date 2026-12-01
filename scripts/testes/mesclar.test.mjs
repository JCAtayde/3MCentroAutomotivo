// Dois aparelhos na mesma OS (functions/_lib/mesclar.js): o servidor junta campo a campo.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mesclarLinha, precisaMesclar, chave } from '../../functions/_lib/mesclar.js';

const COLS = ['id', 'status', 'obs_mecanico', 'itens', 'maodeobra', 'km', 'atualizado', 'versao'];
const JSON_OS = ['itens', 'maodeobra'];
const pecas = (v) => [{ id: 'i1', nome: 'Pastilha', qtde: 2, valor: v }];

// Como a OS estava quando os dois aparelhos a receberam
const base = { id: 'o1', status: 'andamento', obs_mecanico: '', itens: pecas(189.9), maodeobra: [], km: 50000, atualizado: 1, versao: 3 };

test('Mecânico salva o laudo depois que a atendente mudou o preço: os dois ficam', () => {
  // no banco já está a gravação da atendente (preço novo), versão 4
  const banco = { ...base, itens: JSON.stringify(pecas(199.9)), maodeobra: '[]', atualizado: 5, versao: 4 };
  // o celular do mecânico ainda tem o preço antigo e manda a linha inteira com o laudo
  const meu = { ...base, obs_mecanico: 'Bucha gasta', atualizado: 6, _base: base };
  assert.equal(precisaMesclar(banco, meu), true);
  const r = mesclarLinha(banco, meu, base, COLS, JSON_OS);
  assert.equal(r.linha.obs_mecanico, 'Bucha gasta');          // laudo do mecânico entra
  assert.deepEqual(r.linha.itens, pecas(199.9));              // preço da atendente não volta
  assert.deepEqual(r.doServidor, { itens: pecas(199.9) });    // o celular recebe o preço novo
  assert.deepEqual(r.conflitos, []);
  assert.equal(r.linha.atualizado, 6);
});

test('Os dois mudaram o mesmo campo: fica o de quem gravou primeiro e é avisado', () => {
  const banco = { ...base, status: 'liberado', itens: JSON.stringify(base.itens), versao: 4 };
  const meu = { ...base, status: 'executado', _base: base };
  const r = mesclarLinha(banco, meu, base, COLS, JSON_OS);
  assert.equal(r.linha.status, 'liberado');
  assert.deepEqual(r.conflitos, [{ campo: 'status', mantido: 'liberado', descartado: 'executado' }]);
  assert.deepEqual(r.doServidor, { status: 'liberado' });
});

test('Os dois chegaram ao mesmo valor: não é conflito', () => {
  const banco = { ...base, status: 'liberado', itens: JSON.stringify(base.itens), versao: 4 };
  const r = mesclarLinha(banco, { ...base, status: 'liberado', _base: base }, base, COLS, JSON_OS);
  assert.deepEqual(r.conflitos, []); assert.deepEqual(r.doServidor, {});
});

test('Ninguém gravou no meio tempo, ou aparelho com sistema antigo: vale o que veio (como antes)', () => {
  const banco = { ...base, itens: JSON.stringify(base.itens), versao: 3 };
  assert.equal(precisaMesclar(banco, { ...base, status: 'liberado', _base: base }), false);
  assert.equal(precisaMesclar({ ...banco, versao: 9 }, { ...base, status: 'liberado' }), false); // sem _base
  assert.equal(precisaMesclar(null, { ...base, _base: base }), false);                           // linha nova
});

test('Vazio, nulo, [] e {} são iguais; 10 e "10" também (o aparelho completa campos vazios)', () => {
  assert.equal(chave(null), chave(''));
  assert.equal(chave('[]', true), chave([], true));
  assert.equal(chave(null, true), chave({}, true));
  assert.equal(chave('50000'), chave(50000));
  assert.notEqual(chave('189.9'), chave('199.9'));
  // banco com lista nula e aparelho com [] sem mexer: nada muda, nada é avisado
  const banco = { ...base, itens: null, maodeobra: null, versao: 4 };
  const b2 = { ...base, maodeobra: [] };
  const r = mesclarLinha(banco, { ...b2, obs_mecanico: 'x', _base: b2 }, b2, COLS, JSON_OS);
  assert.deepEqual(r.conflitos, []);
  assert.equal(r.linha.obs_mecanico, 'x');
});
