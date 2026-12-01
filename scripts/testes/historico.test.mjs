// Histórico gravado pelo servidor (functions/_lib/historico.js): o que conta como mudança e como junta.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { diffLinha, mesclar, resumo } from '../../functions/_lib/historico.js';

const JSON_OS = ['itens', 'maodeobra', 'descontos', 'midias', 'pecas_prev', 'faltou'];

test('Histórico: campos simples mudam de → para; 10 e "10" não é mudança; atualizado é ignorado', () => {
  const antes = { id: 'o1', status: 'andamento', km: 50000, obs_mecanico: '', atualizado: 1, itens: '[]' };
  const depois = { id: 'o1', status: 'liberado', km: '50000', obs_mecanico: 'Bucha gasta', atualizado: 2, itens: [] };
  assert.deepEqual(diffLinha(antes, depois, JSON_OS), [
    { campo: 'status', de: 'andamento', para: 'liberado' },
    { campo: 'obs_mecanico', de: '', para: 'Bucha gasta' },
  ]);
  assert.deepEqual(diffLinha(antes, { ...antes }, JSON_OS), []);
});

test('Histórico: peças e mão de obra comparadas item a item (mão de obra casa pelo nome)', () => {
  const antes = {
    itens: JSON.stringify([{ id: 'i1', nome: 'Pastilha', qtde: 2, valor: 189.9 }, { id: 'i2', nome: 'Filtro', qtde: 1, valor: 30 }]),
    maodeobra: JSON.stringify([{ id: 'x1', desc: 'Troca de pastilha', valor: 250 }]),
  };
  const depois = {
    itens: [{ id: 'i1', nome: 'Pastilha', qtde: 2, valor: 199.9 }, { id: 'i3', nome: 'Óleo 5W30', qtde: 4, valor: 42.5 }],
    maodeobra: [{ id: 'novo-id', desc: 'Troca de pastilha', valor: 250 }], // o editor gera id novo a cada vez
  };
  const m = diffLinha(antes, depois, JSON_OS);
  assert.equal(m.length, 1); // mão de obra igual não aparece
  assert.deepEqual(m[0], { campo: 'itens', lista: { add: ['Óleo 5W30'], rem: ['Filtro'], alt: [{ nome: 'Pastilha', campos: { valor: ['189.9', '199.9'] } }] } });
  assert.equal(resumo(m), 'Peças: + Óleo 5W30 · − Filtro · Pastilha (Valor 189.9 → 199.9)');
});

test('Histórico: alterações seguidas juntam numa linha; o que volta ao que era some', () => {
  const a = [{ campo: 'obs_mecanico', de: '', para: 'Buc' }];
  const b = mesclar(a, [{ campo: 'obs_mecanico', de: 'Buc', para: 'Bucha gasta' }, { campo: 'status', de: 'andamento', para: 'liberado' }]);
  assert.deepEqual(b, [{ campo: 'obs_mecanico', de: '', para: 'Bucha gasta', lista: undefined }, { campo: 'status', de: 'andamento', para: 'liberado' }]);
  // voltou ao status de antes: some do registro
  assert.deepEqual(mesclar(b, [{ campo: 'status', de: 'liberado', para: 'andamento' }]).map(m => m.campo), ['obs_mecanico']);
  // peça incluída e depois tirada: some
  const l1 = [{ campo: 'itens', lista: { add: ['Óleo'], rem: [], alt: [] } }];
  assert.deepEqual(mesclar(l1, [{ campo: 'itens', lista: { add: [], rem: ['Óleo'], alt: [] } }]), []);
  // valor mudado duas vezes: guarda o primeiro "de" e o último "para"
  const v1 = [{ campo: 'itens', lista: { add: [], rem: [], alt: [{ nome: 'Pastilha', campos: { valor: ['189.9', '195'] } }] } }];
  const v2 = mesclar(v1, [{ campo: 'itens', lista: { add: [], rem: [], alt: [{ nome: 'Pastilha', campos: { valor: ['195', '199.9'] } }] } }]);
  assert.deepEqual(v2[0].lista.alt[0].campos.valor, ['189.9', '199.9']);
});
