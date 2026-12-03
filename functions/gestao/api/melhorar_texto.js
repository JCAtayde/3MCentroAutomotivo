// POST /gestao/api/melhorar_texto { campo, texto } → { sugestao, numeros }. Não grava nada (ver _lib/melhorar-texto.js).
// O login já foi conferido em _middleware.js.
import { permissoesDoUsuario } from '../../_lib/permissoes.js';
import { melhorarTexto } from '../../_lib/melhorar-texto.js';

export async function onRequestPost({ request, env, data }) {
  const perm = await permissoesDoUsuario(env.DB, data.usuario || null);
  const r = await melhorarTexto(env.AI, perm, await request.json().catch(() => ({})));
  return new Response(JSON.stringify(r.corpo), { status: r.status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
}
