// Página pública do orçamento por link: /orcamento/<token>
// O cliente vê peças, mão de obra, desconto e total (as mesmas contas do sistema) e aprova ou recusa.
// Aprovou: a OS vai para "Em andamento". Recusou: fica o motivo e a oficina é avisada.
// Regras do link em functions/_lib/orcamento-link.js. Bindings: D1 "DB".
import { SQL_TABELA, tokenValido, situacaoLink } from '../_lib/orcamento-link.js';
import { totaisOS, impressaoOrcamento } from '../_lib/contas-os.js';
import { carregarEmpresa } from '../_lib/empresa.js';
import { SQL_TABELA_HISTORICO } from '../_lib/historico.js';

const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const brl = (v) => (Number(v) || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const data = (iso) => (iso ? String(iso).slice(0, 10).split('-').reverse().join('/') : '');
const fone = (f) => { const d = String(f || '').replace(/\D/g, ''); return d.length >= 10 ? d : ''; };

function pagina(titulo, corpo, empresa) {
  const nome = esc((empresa && empresa.fantasia) || 'Oficina');
  return new Response(`<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex,nofollow"><title>${esc(titulo)} · ${nome}</title>
<style>
  :root{--gold:#E8B23A;--green:#3DB07A;--red:#E5484D;--muted:#9AA0A9;--line:#2A2E37;--panel:#1C1F26}
  *{box-sizing:border-box} body{margin:0;background:#0F1114;color:#F2F3F5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;line-height:1.45}
  .top{padding:16px;border-bottom:1px solid var(--line);display:flex;align-items:center;gap:10px}
  .logo{font-weight:800;color:var(--gold);letter-spacing:.5px}
  .wrap{max-width:640px;margin:0 auto;padding:16px}
  h1{font-size:20px;margin:6px 0 2px} .sub{color:var(--muted);font-size:14px;margin:0 0 14px}
  .card{background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:14px;margin-bottom:12px}
  .card h2{font-size:13px;color:var(--muted);text-transform:uppercase;letter-spacing:.6px;margin:0 0 8px}
  .lin{display:flex;justify-content:space-between;gap:12px;padding:6px 0;border-bottom:1px solid #23272f;font-size:15px}
  .lin:last-child{border-bottom:0} .lin small{color:var(--muted);display:block}
  .tot{display:flex;justify-content:space-between;font-size:20px;font-weight:800;padding-top:10px;margin-top:6px;border-top:2px solid var(--line)}
  .card > .tot:first-child{border-top:0;margin-top:0;padding-top:0}
  .neg{color:var(--green)} .laudo{white-space:pre-line;font-size:15px}
  label{display:block;font-size:14px;color:var(--muted);margin:10px 0 6px}
  input,textarea{width:100%;background:#14161A;border:1px solid #363B45;border-radius:10px;padding:12px;color:#F2F3F5;font-size:16px;font-family:inherit}
  .btns{display:grid;gap:10px;margin-top:14px}
  button{border:0;border-radius:12px;padding:15px;font-size:17px;font-weight:700;cursor:pointer;font-family:inherit}
  .sim{background:var(--green);color:#06140d} .nao{background:transparent;color:#F2F3F5;border:1px solid #363B45}
  .aviso{border-color:var(--gold)} .ok{border-color:var(--green)} .info{color:var(--muted);font-size:13px;margin-top:10px}
  a{color:var(--gold)} details summary{cursor:pointer;color:var(--muted);margin-top:10px}
</style></head><body><div class="top"><span class="logo">${nome}</span></div><div class="wrap">${corpo}</div></body></html>`,
  { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex' } });
}

async function dados(DB, token) {
  const link = await DB.prepare('SELECT * FROM orcamento_links WHERE token=?').bind(token).first();
  if (!link) return {};
  const os = await DB.prepare('SELECT * FROM ordens WHERE id=?').bind(link.ordem_id).first();
  const v = os ? await DB.prepare('SELECT * FROM veiculos WHERE id=?').bind(os.veiculo_id).first() : null;
  const c = v ? await DB.prepare('SELECT nome, telefone1 FROM clientes WHERE id=?').bind(v.cliente_id).first() : null;
  return { link, os, v, c };
}

const temMidia = (os) => { try { const m = JSON.parse(os.midias || '[]'); return Array.isArray(m) && m.length > 0; } catch (e) { return false; } };

function orcamentoHtml(os, v, c, link) {
  const t = totaisOS(os);
  const pecas = t.itens.filter(i => Number(i.valor) > 0).map(i => { const q = Number(i.qtde) || 1;
    return `<div class="lin"><span>${esc(i.nome || 'Peça')}<small>${q} × ${brl(i.valor)}</small></span><span>${brl(q * (Number(i.valor) || 0))}</span></div>`; }).join('');
  const mdo = t.mdo.filter(m => Number(m.valor) > 0).map(m => `<div class="lin"><span>${esc(m.desc || 'Serviço')}</span><span>${brl(m.valor)}</span></div>`).join('');
  return `<h1>Orçamento ${os.codigo ? 'OS ' + esc(os.codigo) : ''}</h1>
    <p class="sub">${esc([v && v.modelo, v && v.ano, v && v.placa].filter(Boolean).join(' · '))}${c && c.nome ? ' · ' + esc(String(c.nome).split(' ')[0]) : ''}${os.data ? ' · entrada ' + data(os.data) : ''}</p>
    ${os.obs_mecanico ? `<div class="card"><h2>O que o mecânico encontrou</h2><div class="laudo">${esc(os.obs_mecanico)}</div></div>` : ''}
    ${pecas ? `<div class="card"><h2>Peças</h2>${pecas}</div>` : ''}
    ${mdo ? `<div class="card"><h2>Mão de obra</h2>${mdo}</div>` : ''}
    <div class="card">${t.desconto > 0 ? `<div class="lin"><span>Subtotal</span><span>${brl(t.bruto)}</span></div><div class="lin"><span>Desconto</span><span class="neg">− ${brl(t.desconto)}</span></div>` : ''}
      <div class="tot"><span>Total</span><span>${brl(t.total)}</span></div></div>
    ${temMidia(os) ? `<p><a href="/os/${esc(os.codigo || os.id)}">📷 Ver fotos e vídeos do carro</a></p>` : ''}`;
}

export async function onRequest(context) {
  const { request, env, params } = context;
  const DB = env.DB; const token = String(params.token || '');
  const empresa = await carregarEmpresa(DB).catch(() => ({}));
  if (!DB || !tokenValido(token)) return pagina('Link inválido', '<div class="card aviso"><h1>Link inválido</h1><p class="sub">Confira o link ou peça um novo à oficina.</p></div>', empresa);
  await DB.prepare(SQL_TABELA).run();
  const { link, os, v, c } = await dados(DB, token);
  const contato = fone(empresa.fone) ? `<p class="info">Dúvidas? <a href="https://wa.me/55${fone(empresa.fone)}">Fale com a oficina pelo WhatsApp</a>.</p>` : '';
  if (!link || !os) return pagina('Link não encontrado', `<div class="card aviso"><h1>Link não encontrado</h1><p class="sub">Peça um novo à oficina.</p>${contato}</div>`, empresa);

  const motivoBloqueio = situacaoLink(link, os, await impressaoOrcamento(os));

  if (request.method === 'POST') {
    const form = await request.formData().catch(() => new FormData());
    const decisao = form.get('decisao') === 'aprovado' ? 'aprovado' : form.get('decisao') === 'recusado' ? 'recusado' : '';
    const nome = String(form.get('nome') || '').trim().slice(0, 80), motivo = String(form.get('motivo') || '').trim().slice(0, 500);
    if (motivoBloqueio) return pagina('Orçamento', `<div class="card aviso"><p>${esc(motivoBloqueio)}</p>${contato}</div>`, empresa);
    if (!decisao || nome.length < 2) return Response.redirect(new URL('?falta=nome', request.url).toString(), 303);
    const agora = Date.now(), ip = request.headers.get('CF-Connecting-IP') || '', aparelho = String(request.headers.get('User-Agent') || '').slice(0, 200);
    // Grava a resposta só se ninguém respondeu antes (dois toques ao mesmo tempo não viram duas respostas).
    const r = await DB.prepare('UPDATE orcamento_links SET decisao=?, nome=?, motivo=?, quando=?, ip=?, aparelho=? WHERE token=? AND decisao IS NULL')
      .bind(decisao, nome, decisao === 'recusado' ? motivo : '', agora, ip, aparelho, token).run();
    if (r.meta && r.meta.changes === 1) {
      await DB.batch(SQL_TABELA_HISTORICO.map(q => DB.prepare(q)));
      const quem = 'Cliente pelo link: ' + nome;
      const stmts = [
        DB.prepare('INSERT INTO logs (id,quando,quem,quem_nome,acao,alvo,detalhe) VALUES (?,?,?,?,?,?,?)').bind(crypto.randomUUID(), agora, 'cliente', quem,
          decisao === 'aprovado' ? 'Cliente aprovou o orçamento' : 'Cliente recusou o orçamento', os.codigo ? 'OS ' + os.codigo : 'OS', decisao === 'recusado' && motivo ? 'Motivo: ' + motivo : 'Total ' + brl(link.total)),
        DB.prepare('INSERT INTO historico (id,quando,ate,quem,quem_nome,tabela,registro_id,rotulo,operacao,mudancas) VALUES (?,?,?,?,?,?,?,?,?,?)').bind(crypto.randomUUID(), agora, agora, 'cliente', quem,
          'ordens', os.id, os.codigo ? 'OS ' + os.codigo : 'OS', 'alterou', JSON.stringify(decisao === 'aprovado'
            ? [{ campo: 'status', de: 'aguardando', para: 'andamento' }, { campo: 'orcamento', de: '', para: 'aprovado pelo cliente (' + brl(link.total) + ')' }]
            : [{ campo: 'orcamento', de: '', para: 'recusado pelo cliente' + (motivo ? ': ' + motivo : '') }])),
      ];
      if (decisao === 'aprovado') stmts.push(DB.prepare("UPDATE ordens SET status='andamento', atualizado=?, versao=COALESCE(versao,0)+1 WHERE id=? AND COALESCE(status,'aguardando')='aguardando'").bind(agora, os.id));
      await DB.batch(stmts);
    }
    return Response.redirect(new URL(new URL(request.url).pathname, request.url).toString(), 303);
  }

  // GET
  if (link.decisao) {
    const ok = link.decisao === 'aprovado';
    return pagina('Orçamento', `<div class="card ${ok ? 'ok' : 'aviso'}"><h1>${ok ? '✅ Orçamento aprovado' : 'Orçamento não aprovado'}</h1>
      <p class="sub">${ok ? 'Obrigado! A oficina já foi avisada e vai seguir com o serviço.' : 'Obrigado por responder. A oficina vai entrar em contato.'}</p>
      <p class="info">Resposta de ${esc(link.nome)} em ${new Date(link.quando).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' })}.</p>${contato}</div>
      <details><summary>Ver o orçamento</summary>${orcamentoHtml(os, v, c, link)}</details>`, empresa);
  }
  if (motivoBloqueio) return pagina('Orçamento', `<div class="card aviso"><h1>Orçamento</h1><p>${esc(motivoBloqueio)}</p>${contato}</div>`, empresa);
  const falta = new URL(request.url).searchParams.get('falta') === 'nome';
  const validade = new Date(link.expira).toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' });
  return pagina('Orçamento', orcamentoHtml(os, v, c, link) + `
    <form method="post" class="card">
      <h2>Sua resposta</h2>
      <label for="nome">Seu nome${falta ? ' <b style="color:var(--red)">— informe o nome para responder</b>' : ''}</label>
      <input id="nome" name="nome" autocomplete="name" required minlength="2" maxlength="80" value="${esc(c && c.nome ? c.nome : '')}">
      <div class="btns">
        <button class="sim" name="decisao" value="aprovado">Aprovar orçamento de ${brl(totaisOS(os).total)}</button>
        <details><summary>Não quero fazer agora</summary>
          <label for="motivo">Motivo (opcional)</label><textarea id="motivo" name="motivo" rows="3" maxlength="500" placeholder="Ex.: vou pensar, achei o valor alto, quero fazer só uma parte"></textarea>
          <div class="btns"><button class="nao" name="decisao" value="recusado" formnovalidate>Não aprovar</button></div></details>
      </div>
      <p class="info">Ao aprovar, a oficina segue com o serviço descrito acima. Fica registrado seu nome, a data e a hora. Link válido até ${validade}.</p>
    </form>${contato}`, empresa);
}
