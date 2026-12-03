// Melhorar com IA: só a administração usa, nada é gravado e falha da IA não estraga o texto.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dividirTrechos, melhorarTexto, montarPartes, podeMelhorarIA, pontosParaConferir, textoDaResposta } from '../../functions/_lib/melhorar-texto.js';
import { carregar } from './carregar-gestao.mjs';
import { permissoes, PERFIS_PADRAO } from '../../functions/_lib/permissoes.js';

const admin = permissoes({ papel: 'admin' }, []);
const op = (perfil, flags, extra = {}) => permissoes({ papel: 'operador', perfil, ...extra }, PERFIS_PADRAO.map(p => p.id === perfil ? { ...p, flags: { ...p.flags, ...flags } } : p));
const ia = (r) => ({ run: async () => { if (r instanceof Error) throw r; return r; } });
const corpo = { campo: 'obs_mecanico', texto: 'correia ruim 60000 km' };

test('Quem pode: administrador e perfil liberado; mecânico nunca', async () => {
  assert.equal(podeMelhorarIA(admin), true);
  assert.equal(podeMelhorarIA(op('atendente', { melhorar_ia: undefined })), true); // perfil gravado antes da permissão
  assert.equal(podeMelhorarIA(op('atendente', { melhorar_ia: false })), false);
  assert.equal(podeMelhorarIA(op('mecanico', { melhorar_ia: undefined })), false);
  assert.equal(podeMelhorarIA(op('atendente', { melhorar_ia: true })), true);
  assert.equal(podeMelhorarIA(op('mecanico', { melhorar_ia: true })), false);
  assert.equal(podeMelhorarIA(permissoes(null)), false);
  let chamou = false;
  const r = await melhorarTexto({ run: async () => { chamou = true; } }, op('mecanico', {}), corpo);
  assert.equal(r.status, 403); assert.equal(chamou, false);
});
test('Entrada e falhas', async () => {
  assert.equal((await melhorarTexto(ia({ response: 'x' }), admin, { campo: 'obs_admin', texto: 'abcdefgh' })).status, 400);
  assert.equal((await melhorarTexto(ia({ response: 'x' }), admin, { campo: 'obs_geral', texto: ' ' })).status, 400);
  assert.equal((await melhorarTexto(ia({ response: 'x' }), admin, { campo: 'obs_geral', texto: 'a'.repeat(1901) })).status, 400);
  assert.equal((await melhorarTexto(null, admin, corpo)).status, 503);
  assert.equal((await melhorarTexto(ia(new Error('fora')), admin, corpo)).status, 502);
  assert.equal((await melhorarTexto(ia({ response: '' }), admin, corpo)).status, 502);
  const r = await melhorarTexto(ia({ response: '1| Correia ruim aos 60.000 km.' }), admin, corpo);
  assert.equal(r.status, 200); assert.deepEqual(r.corpo.partes[0].conferir, ['apareceu 60.000', 'sumiu 60000']);
});
test('Aviso de números e formatos de resposta', () => {
  assert.deepEqual(pontosParaConferir('troca oleo', 'Foi realizada troca de óleo.'), ['apareceu "foi"', 'apareceu "realizada"']);
  assert.deepEqual(dividirTrechos('oleo 2.5 l. freio ok\npneu'), ['oleo 2.5 l.', 'freio ok', 'pneu']);
  assert.deepEqual(dividirTrechos('1. Freios\n• bucha ruim, trocar'), ['1. Freios', '• bucha ruim, trocar']);
  assert.deepEqual(pontosParaConferir('barulho na roda', 'Foi identificado ruído na roda.'), []);
  assert.deepEqual(pontosParaConferir('trocamos as velas', 'As velas foram substituídas.'), []);
  assert.deepEqual(montarPartes(['• Diagnóstico: bucha ruim', '1. Freios'], '1| Bucha desgastada.\n2| Freios').map(p => p.sugestao), ['• Diagnóstico: Bucha desgastada.', '1. Freios']);
  assert.deepEqual(montarPartes(['a', 'b'], '2| B.\nlixo').map(p => p.sugestao), ['', 'B.']);
  assert.equal(textoDaResposta({ choices: [{ message: { content: ' a **b** ' } }] }), 'a b');
  assert.equal(textoDaResposta({ output: [{ type: 'reasoning', content: [{ text: 'z' }] }, { type: 'message', content: [{ text: 'ok' }] }] }), 'ok');
});
test('Carregar só o trecho escolhido, voltar atrás e respeitar edição à mão', () => {
  const g = carregar(['trocarTrechoIA']);
  const p = [{ original: 'oleo', sugestao: 'Óleo.' }, { original: 'oleo', sugestao: 'Óleo novo.' }];
  let t = g.trocarTrechoIA('oleo\noleo', p, new Set(), 1, true); assert.equal(t, 'oleo\nÓleo novo.');
  t = g.trocarTrechoIA(t, p, new Set([1]), 0, true); assert.equal(t, 'Óleo.\nÓleo novo.');
  assert.equal(g.trocarTrechoIA(t, p, new Set([0, 1]), 1, false), 'Óleo.\noleo');
  assert.equal(g.trocarTrechoIA('mudei', p, new Set(), 0, true), null);
});
