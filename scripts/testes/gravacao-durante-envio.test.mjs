// Mudança feita enquanto a gravação anterior ainda vai ao servidor: tem de subir na rodada seguinte.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { carregar } from './carregar-gestao.mjs';

function montar() {
  const enviados = [];
  const g = carregar(['deepCopy', 'diffTabela', 'enviarMudancas', 'aplicarRespostaUpsert', 'aplicarRespostaNaFoto'], {
    syncing: false, syncPend: false, syncAgendado: false,
    setSync: () => {}, atualizarTelaSeLivre: () => {}, avisarConflitos: () => {}, cacheSave: () => {},
    normOrdem: (o) => o, normCliente: (c) => c, normVeiculo: (v) => v,
  });
  g.agendarSync = () => { g.syncAgendado = true; };
  const os = { id: 'o1', itens: [], versao: 1 };
  g.state = { ordens: [os], config: {} };
  g.lastSnapshot = g.deepCopy(g.state);
  let mexerDurante = null;
  g.apiPost = async (rota, corpo) => {
    if (rota !== 'upsert') return {};
    enviados.push(JSON.parse(JSON.stringify(corpo.rows)));
    if (mexerDurante) { const f = mexerDurante; mexerDurante = null; f(); } // a pessoa aperta Enter de novo enquanto a gravação vai
    return { versoes: Object.fromEntries(corpo.rows.map((r) => [r.id, (r.versao || 0) + 1])) };
  };
  return { g, os, enviados, durante: (f) => { mexerDurante = f; } };
}

test('Peça incluída durante a gravação da anterior não se perde', async () => {
  const { g, os, enviados, durante } = montar();
  os.itens.push({ id: 'i1', nome: 'Pastilha' });
  durante(() => { os.itens.push({ id: 'i2', nome: 'Disco' }); g.syncPend = true; });
  await g.enviarMudancas();
  assert.equal(enviados.length, 1);
  assert.deepEqual(enviados[0][0].itens.map((i) => i.id), ['i1']);
  assert.equal(g.syncAgendado, true, 'agenda a próxima rodada');
  await g.enviarMudancas();
  assert.equal(enviados.length, 2, 'a segunda peça sobe');
  assert.deepEqual(enviados[1][0].itens.map((i) => i.id), ['i1', 'i2']);
  assert.equal(enviados[1][0]._base.versao, 2, 'base com a versão que o servidor devolveu');
  await g.enviarMudancas();
  assert.equal(enviados.length, 2, 'nada pendente: não reenvia');
});

test('Sem mudança no meio: a versão nova da resposta não gera reenvio', async () => {
  const { g, os, enviados } = montar();
  os.itens.push({ id: 'i1', nome: 'Pastilha' });
  await g.enviarMudancas();
  await g.enviarMudancas();
  assert.equal(enviados.length, 1);
  assert.equal(g.lastSnapshot.ordens[0].versao, 2);
  assert.equal(os.versao, 2);
});
