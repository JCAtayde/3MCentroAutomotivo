// Termo de serviço com fotos (functions/_lib/termo.js, termo-rotas.js e a trava da rota pública de mídia).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { cpfValido, confereCpf, problemaFoto, situacaoTermo, montarTexto, camposErrados, MODELO_PADRAO, sha256 } from '../../functions/_lib/termo.js';
import { rotaTermo } from '../../functions/_lib/termo-rotas.js';
import { filtrarEstado } from '../../functions/_lib/permissoes.js';
import { onRequest as midia } from '../../functions/gestao/api/midia/[[path]].js';

test('CPF: dígitos conferidos e comparação com o cadastro', () => {
  assert.ok(cpfValido('529.982.247-25')); assert.ok(!cpfValido('529.982.247-24')); assert.ok(!cpfValido('11111111111')); assert.ok(!cpfValido(''));
  assert.equal(confereCpf('52998224725', '529.982.247-25'), 1); assert.equal(confereCpf('52998224725', '111.444.777-35'), 0);
  assert.equal(confereCpf('52998224725', ''), null); assert.equal(confereCpf('52998224725', '49958723000197'), null); // CNPJ não compara
});

test('Foto: só JPEG de verdade, de tamanho razoável', () => {
  const jpg = (n) => { const b = new Uint8Array(n); b.set([0xff, 0xd8, 0xff]); return b; };
  assert.equal(problemaFoto(jpg(50000)), ''); assert.ok(problemaFoto(new Uint8Array(50000))); assert.ok(problemaFoto(jpg(10))); assert.ok(problemaFoto(jpg(4e6))); assert.ok(problemaFoto(null));
});

test('Link do termo: um aceite, no prazo, com a OS aberta e o serviço igual', () => {
  const t = { expira: 2000, impressao: 'a' }, os = { status: 'andamento' };
  assert.equal(situacaoTermo(t, os, 'a', 1000), '');
  assert.match(situacaoTermo({ ...t, aceito_em: 1 }, os, 'a', 1000), /já foi aceito/);
  assert.match(situacaoTermo({ ...t, cancelado: 1 }, os, 'a', 1000), /cancelado/);
  assert.match(situacaoTermo(t, os, 'a', 3000), /venceu/);
  assert.match(situacaoTermo(t, os, 'b', 1000), /atualizado/);
  for (const status of ['executado', 'rejeitado', 'agendamento', 'faltou']) assert.match(situacaoTermo(t, { status }, 'a', 1000), /aberto/);
  assert.ok(situacaoTermo(t, null, 'a', 1000)); assert.ok(situacaoTermo(null, os, 'a', 1000));
});

test('Texto: troca todos os campos, esconde parte do CPF e usa o total com desconto', () => {
  const txt = montarTexto(MODELO_PADRAO, { os: { codigo: 'T1', itens: [{ nome: 'Pastilha', qtde: 2, valor: 100 }], maodeobra: [{ desc: 'Troca', valor: 50 }], descontos: [{ valor: 30 }], reclamacao: 'Freio {cpf}' },
    veiculo: { modelo: 'Gol', placa: 'ABC1D23' }, cliente: { nome: 'Fulano $& Teste', cpf: '52998224725' }, empresa: { fantasia: 'Oficina', cnpj: '49958723000197' }, prazo: 'sexta' });
  assert.match(txt, /Valor total: R\$ 220,00 \(já com desconto de R\$ 30,00\)/); assert.match(txt, /2 x Pastilha: R\$ 200,00/); assert.match(txt, /\*\*\*\.982\.247-\*\*/);
  assert.ok(!txt.includes('52998224725')); assert.ok(txt.includes('Fulano $& Teste')); assert.ok(txt.includes('Freio {cpf}')); // o que a pessoa escreveu não vira campo
  assert.deepEqual(camposErrados(MODELO_PADRAO), []); assert.deepEqual(camposErrados('a {clinte} {total}'), ['clinte']);
});

test('Fotos do termo não saem pela rota pública de mídia, nem para ler nem para apagar', async () => {
  let tocou = 0; const MEDIA = { get: async () => { tocou++; return { body: 'x', httpMetadata: {} }; }, delete: async () => { tocou++; } };
  const ir = (method, path) => midia({ request: new Request('https://x/', { method }), env: { MEDIA }, params: { path } });
  for (const p of [['termo', 'a'.repeat(36), 'selfie.jpg'], ['os', '..', 'termo', 'a.jpg'], ['os/../termo/a.jpg'], ['termo%2Fa.jpg']]) for (const m of ['GET', 'DELETE']) assert.equal((await ir(m, p)).status, 404);
  assert.equal(tocou, 0);
  assert.equal((await ir('GET', ['os', 'mabc123.jpg'])).status, 200); // foto de carro continua abrindo
});

test('Permissões: foto, modelo e exclusão só o administrador; mecânico não recebe termos', async () => {
  const DB = { prepare: () => ({ bind: () => ({ first: async () => ({ id: 't', ordem_id: 'o', fotos: JSON.stringify({ selfie: { chave: 'termo/x/selfie.jpg' } }) }), run: async () => ({}) }), first: async () => null }) };
  const MEDIA = { get: async () => ({ body: 'foto' }), delete: async () => { throw new Error('não devia'); } };
  const atd = { admin: false, semDados: false, flags: { editar: true, valores: true } };
  const ir = (acao, method, perm) => rotaTermo({ acao, request: new Request('https://x/', { method, body: method === 'POST' ? '{"id":"t"}' : undefined }), env: { MEDIA }, url: new URL('https://x/?id=t&qual=selfie'), DB, usuario: { id: 'u' }, perm, anotar: async () => {}, rotulo: () => '' });
  assert.equal((await ir('termo_foto', 'GET', atd)).status, 403); assert.equal((await ir('termo_modelo', 'GET', atd)).status, 403);
  assert.equal((await ir('termo_modelo', 'POST', atd)).status, 403); assert.equal((await ir('termo_apagar_fotos', 'POST', atd)).status, 403);
  assert.equal((await ir('termo_ver', 'GET', { admin: false, semDados: true, flags: { editar: true } })).status, 403);
  const f = await ir('termo_foto', 'GET', { admin: true, flags: {} }); assert.equal(f.status, 200); assert.match(f.headers.get('cache-control'), /no-store/);
  assert.deepEqual(filtrarEstado({ ordens: [], termos: [{ id: 't' }] }, { admin: false, semDados: true, flags: {}, mecanicoId: 'm' }, 'u').termos, []);
});

test('Backup: reconhece as fotos do termo', () => {
  const src = fs.readFileSync(new URL('../backup/backup.mjs', import.meta.url), 'utf8');
  const m = src.match(/sql\.match\((\/\\btermo.*?\/g)\)/); assert.ok(m);
  assert.ok(new RegExp(m[1].slice(1, -2)).test('{"selfie":{"chave":"termo/' + '0a'.repeat(18) + '/selfie.jpg"'));
});

test('Código do texto: qualquer letra trocada muda o código', async () => { assert.notEqual(await sha256('abc'), await sha256('abd')); assert.equal((await sha256('abc')).length, 64); });

test('Termo de retirada: vale com a OS rejeitada ou executada e não depende do orçamento', async () => {
  const { montarTextoRetirada } = await import('../../functions/_lib/termo.js');
  const t = { tipo: 'retirada', expira: 2000, impressao: 'retirada' };
  for (const status of ['rejeitado', 'executado', 'aguardando', 'andamento', 'liberado']) assert.equal(situacaoTermo(t, { status }, 'outra', 1000), '');
  for (const status of ['agendamento', 'faltou']) assert.match(situacaoTermo(t, { status }, 'x', 1000), /não está mais disponível/);
  assert.match(situacaoTermo({ ...t, aceito_em: 1 }, { status: 'rejeitado' }, 'x', 1000), /já foi aceito/);
  assert.match(situacaoTermo(t, { status: 'rejeitado' }, 'x', 3000), /venceu/);
  const txt = montarTextoRetirada({ os: { codigo: 'T9', obs_mecanico: 'Bomba d\'água vazando', reclamacao: 'Esquentando' }, veiculo: { modelo: 'Fiesta', placa: 'ABC1D23' },
    cliente: { nome: 'Maria {cpf} Teste', cpf: '52998224725' }, empresa: { fantasia: 'Oficina' }, r: { situacao: 'Cliente não autorizou.', como: 'De guincho.', quem: 'marido' } });
  assert.match(txt, /TERMO DE RETIRADA/); assert.match(txt, /Maria \{cpf\} Teste/); assert.match(txt, /Bomba d'água vazando/); assert.match(txt, /De guincho\./);
  assert.match(txt, /Quem vai retirar: marido/); assert.match(txt, /Nenhum valor a pagar/); assert.ok(!txt.includes('52998224725')); assert.ok(!/\{[a-z]+\}/.test(txt.replace('{cpf}', '')));
});
