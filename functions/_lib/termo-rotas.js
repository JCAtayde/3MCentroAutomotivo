/**
 * Rotas do termo de serviço dentro da API do /gestao (chamadas por functions/gestao/api/[[path]].js).
 * Quem manda o link: administrador ou quem edita e vê valores/recebe. Fotos, modelo e exclusão das fotos: só o administrador.
 * Este arquivo não exporta onRequest, então não vira rota.
 */
import { novoToken, faltasAprovacao } from './orcamento-link.js';
import { totaisOS, impressaoOrcamento } from './contas-os.js';
import { carregarEmpresa } from './empresa.js';
import { DIAS_TERMO, FOTOS, STATUS_TERMO, STATUS_RETIRADA, MODELO_PADRAO, CAMPOS_MODELO, sha256, montarTexto, montarTextoRetirada, carregarModelo, camposErrados } from './termo.js';

const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
const parse = (v, d) => { try { return JSON.parse(v) || d; } catch (e) { return d; } };

/** Lista para a tela: sem o texto, sem CPF, sem chave de foto. */
export async function listaTermos(DB, ordens) {
  const r = await DB.prepare('SELECT id, ordem_id, tipo, criado, criado_por_nome, expira, impressao, total, cancelado, aceito_em, nome, cpf_confere, visto, fotos FROM termos_servico ORDER BY criado DESC LIMIT 2000').all();
  const porId = new Map((ordens || []).map(o => [o.id, o])), cache = new Map(), saida = [];
  for (const { impressao, fotos, ...t } of r.results || []) {
    const os = porId.get(t.ordem_id);
    if (os && !cache.has(os.id)) cache.set(os.id, await impressaoOrcamento(os));
    saida.push({ ...t, tipo: t.tipo || 'servico', mudou: os && t.tipo !== 'retirada' ? cache.get(os.id) !== impressao : false, tem_fotos: !!fotos });
  }
  return saida;
}

export async function rotaTermo({ acao, request, env, url, DB, usuario, perm, anotar, rotulo }) {
  const podeEnviar = perm.admin || (!perm.semDados && perm.flags.editar && (perm.flags.valores || perm.flags.receber));
  if (!podeEnviar) return json({ error: 'Sem permissão para o termo de serviço.' }, 403);
  const soAdmin = () => json({ error: 'Só o administrador.' }, 403);
  // O histórico junta mudanças do mesmo campo em 15 min; o horário no nome faz cada passo do termo ficar guardado.
  const anota = (ordemId, os, para) => anotar(DB, usuario, [{ tabela: 'ordens', registro_id: ordemId, rotulo: os ? rotulo('ordens', os) : 'OS', operacao: 'alterou', mudancas: [{ campo: 'termo#' + Date.now(), de: '', para }] }]);
  const osPorId = (id) => DB.prepare('SELECT * FROM ordens WHERE id=?').bind(String(id || '')).first();

  if (request.method === 'GET') {
    if (acao === 'termo_modelo') {
      if (!perm.admin) return soAdmin();
      return json({ modelo: await carregarModelo(DB), padrao: MODELO_PADRAO, campos: CAMPOS_MODELO });
    }
    const t = await DB.prepare('SELECT * FROM termos_servico WHERE id=?').bind(String(url.searchParams.get('id') || '')).first();
    if (!t) return json({ error: 'Termo não encontrado.' }, 404);
    const fotos = parse(t.fotos, {});
    if (acao === 'termo_ver') {
      const os = await osPorId(t.ordem_id);
      if (perm.admin && t.aceito_em && Object.keys(fotos).length) await anota(t.ordem_id, os, 'comprovante com fotos aberto');
      const { token_hash, fotos: _f, criado_por, impressao, cpf_cadastro, ...resto } = t;
      const integro = (await sha256(t.texto || '')) === t.texto_hash;
      return json({ termo: { ...resto, integro, fotos: Object.keys(fotos).map(k => ({ qual: k, sha256: fotos[k].sha256, abrir: perm.admin })) } });
    }
    if (acao === 'termo_foto') {
      if (!perm.admin) return soAdmin();
      const qual = url.searchParams.get('qual'), f = FOTOS.includes(qual) ? fotos[qual] : null;
      const obj = f && env.MEDIA ? await env.MEDIA.get(f.chave) : null;
      if (!obj) return json({ error: 'Foto não encontrada.' }, 404);
      return new Response(obj.body, { headers: { 'content-type': 'image/jpeg', 'cache-control': 'private, no-store', 'x-robots-tag': 'noindex', 'cross-origin-resource-policy': 'same-origin' } });
    }
    return json({ error: 'rota não encontrada' }, 404);
  }

  if (request.method !== 'POST') return json({ error: 'rota não encontrada' }, 404);
  const body = await request.json().catch(() => ({}));

  if (acao === 'termo_modelo') {
    if (!perm.admin) return soAdmin();
    const modelo = String(body.modelo || '').replace(/\r\n/g, '\n').trim();
    if (modelo.length < 100) return json({ error: 'O texto está muito curto.' }, 400);
    if (modelo.length > 20000) return json({ error: 'O texto passou do limite (20 mil letras).' }, 400);
    const errados = camposErrados(modelo);
    if (errados.length) return json({ error: 'Campo que não existe: ' + errados.map(k => '{' + k + '}').join(', ') }, 400);
    await DB.prepare("INSERT INTO termo_config (chave,valor) VALUES ('modelo',?) ON CONFLICT(chave) DO UPDATE SET valor=excluded.valor").bind(modelo).run();
    return json({ ok: true });
  }

  if (acao === 'termo_previa' || acao === 'termo_enviar') {
    const os = await osPorId(body.ordem_id);
    if (!os) return json({ error: 'OS não encontrada.' }, 404);
    const retirada = body.tipo === 'retirada', tipo = retirada ? 'retirada' : 'servico', nomeTermo = retirada ? 'termo de retirada' : 'termo';
    if (retirada && !STATUS_RETIRADA.includes(os.status || 'aguardando')) return json({ error: 'O termo de retirada vale para OS aguardando, em andamento, liberada, rejeitada ou executada.' }, 400);
    if (!retirada && !STATUS_TERMO.includes(os.status || 'aguardando')) return json({ error: 'O termo só vai com a OS aberta (aguardando, em andamento ou liberada).' }, 400);
    const v = await DB.prepare('SELECT * FROM veiculos WHERE id=?').bind(os.veiculo_id).first();
    const c = v ? await DB.prepare('SELECT * FROM clientes WHERE id=?').bind(v.cliente_id).first() : null;
    const faltas = faltasAprovacao(c, v);
    if (faltas.length) return json({ error: 'Complete antes de mandar o termo: ' + faltas.join(', ') + '.' }, 400);
    const total = totaisOS(os).total;
    if (!retirada && !(total > 0)) return json({ error: 'A OS está sem valor. Lance as peças e a mão de obra antes.' }, 400);
    const texto = retirada
      ? montarTextoRetirada({ os, veiculo: v, cliente: c, empresa: await carregarEmpresa(DB), r: body })
      : montarTexto(await carregarModelo(DB), { os, veiculo: v, cliente: c, empresa: await carregarEmpresa(DB), prazo: body.prazo, obs: body.obs });
    if (acao === 'termo_previa') return json({ texto });
    if (!env.MEDIA) return json({ error: 'O lugar de guardar as fotos (R2) não está ligado.' }, 500);
    const token = novoToken(), agora = Date.now(), expira = agora + DIAS_TERMO * 864e5;
    await DB.batch([
      // Um link aberto por tipo: o novo cancela o anterior do mesmo tipo.
      DB.prepare("UPDATE termos_servico SET cancelado=? WHERE ordem_id=? AND aceito_em IS NULL AND cancelado IS NULL AND COALESCE(tipo,'servico')=?").bind(agora, os.id, tipo),
      DB.prepare('INSERT INTO termos_servico (id,token_hash,ordem_id,codigo,criado,criado_por,criado_por_nome,expira,impressao,total,texto,texto_hash,cpf_cadastro,tipo) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)')
        .bind(crypto.randomUUID(), await sha256(token), os.id, os.codigo || '', agora, usuario ? usuario.id : '', usuario ? usuario.nome : '', expira, retirada ? 'retirada' : await impressaoOrcamento(os), total, texto, await sha256(texto), c.cpf || '', tipo),
    ]);
    await anota(os.id, os, 'link do ' + nomeTermo + ' enviado ao cliente');
    return json({ ok: true, url: url.origin + '/termo/' + token, expira });
  }

  if (acao === 'termo_visto') {
    await DB.prepare('UPDATE termos_servico SET visto=? WHERE ordem_id=? AND aceito_em IS NOT NULL AND visto IS NULL').bind(Date.now(), String(body.ordem_id || '')).run();
    return json({ ok: true });
  }
  if (acao === 'termo_cancelar') {
    const t = await DB.prepare('SELECT id, ordem_id FROM termos_servico WHERE id=?').bind(String(body.id || '')).first();
    if (!t) return json({ error: 'Termo não encontrado.' }, 404);
    const r = await DB.prepare('UPDATE termos_servico SET cancelado=? WHERE id=? AND aceito_em IS NULL AND cancelado IS NULL').bind(Date.now(), t.id).run();
    if (!(r.meta && r.meta.changes)) return json({ error: 'Este termo já foi aceito ou cancelado.' }, 400);
    await anota(t.ordem_id, await osPorId(t.ordem_id), 'link do termo cancelado');
    return json({ ok: true });
  }
  if (acao === 'termo_apagar_fotos') {
    if (!perm.admin) return soAdmin();
    const t = await DB.prepare('SELECT id, ordem_id, fotos FROM termos_servico WHERE id=?').bind(String(body.id || '')).first();
    const chaves = t ? Object.values(parse(t.fotos, {})).map(f => f.chave).filter(Boolean) : [];
    if (!chaves.length) return json({ error: 'Este termo não tem fotos guardadas.' }, 404);
    await env.MEDIA.delete(chaves);
    await DB.prepare('UPDATE termos_servico SET fotos=NULL, fotos_apagadas_em=?, fotos_apagadas_por=? WHERE id=?').bind(Date.now(), usuario.nome || '', t.id).run();
    await anota(t.ordem_id, await osPorId(t.ordem_id), 'fotos do termo apagadas');
    return json({ ok: true });
  }
  return json({ error: 'rota não encontrada' }, 404);
}
