// Página pública do termo de serviço: /termo/<token>
// O cliente lê o termo, digita nome e CPF e tira 3 fotos. Regras em functions/_lib/termo.js.
// Bindings: D1 "DB" e R2 "MEDIA" (as fotos vão para termo/<aleatório>/, que a rota pública de mídia não entrega).
import { tokenValido, novoToken } from '../_lib/orcamento-link.js';
import { impressaoOrcamento } from '../_lib/contas-os.js';
import { carregarEmpresa } from '../_lib/empresa.js';
import { SQL_TABELA_HISTORICO } from '../_lib/historico.js';
import { garantirTermos, situacaoTermo, sha256, soNum, cpfValido, confereCpf, problemaFoto, ehRetirada, FOTOS, ANOS_FOTOS } from '../_lib/termo.js';

const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fone = (f) => { const d = soNum(f); return d.length >= 10 ? d : ''; };
const dataHora = (ts) => new Date(ts).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' });
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });

function pagina(titulo, corpo, empresa, script = '') {
  const nome = esc((empresa && empresa.fantasia) || 'Oficina');
  return new Response(`<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex,nofollow"><meta name="referrer" content="no-referrer"><title>${esc(titulo)} · ${nome}</title>
<style>
  :root{--gold:#E8B23A;--green:#3DB07A;--red:#FF7A7E;--muted:#9AA0A9;--line:#2A2E37;--panel:#1C1F26}
  *{box-sizing:border-box} body{margin:0;background:#0F1114;color:#F2F3F5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;line-height:1.45}
  .top{padding:16px;border-bottom:1px solid var(--line)} .logo{font-weight:800;color:var(--gold);letter-spacing:.5px}
  .wrap{max-width:640px;margin:0 auto;padding:16px}
  h1{font-size:20px;margin:6px 0 2px} .sub{color:var(--muted);font-size:14px;margin:0 0 14px}
  .card{background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:14px;margin-bottom:12px}
  .card h2{font-size:15px;color:var(--gold);margin:0 0 8px}
  .texto{white-space:pre-wrap;overflow-wrap:anywhere;font-size:15px;background:#14161A;border:1px solid var(--line);border-radius:10px;padding:12px;max-height:60vh;overflow-y:auto}
  label.c{display:block;font-size:14px;color:var(--muted);margin:10px 0 6px}
  input[type=text]{width:100%;background:#14161A;border:1px solid #363B45;border-radius:10px;padding:12px;color:#F2F3F5;font-size:16px;font-family:inherit}
  .ck{display:flex;gap:10px;align-items:flex-start;font-size:15px;margin:12px 0} .ck input{width:22px;height:22px;flex:none;margin:0}
  button,.bt{display:block;width:100%;border:0;border-radius:12px;padding:14px;font-size:16px;font-weight:700;cursor:pointer;font-family:inherit;text-align:center}
  .sim{background:var(--green);color:#06140d} .sim[disabled]{opacity:.45} .ouro{background:var(--gold);color:#1a1300} .nao{background:transparent;color:#F2F3F5;border:1px solid #363B45}
  .foto{display:flex;gap:12px;align-items:center;padding:10px 0;border-bottom:1px solid var(--line)} .foto:last-of-type{border-bottom:0}
  .foto .mini{width:76px;height:76px;border-radius:10px;background:#14161A;border:1px dashed #4a505c;flex:none;display:flex;align-items:center;justify-content:center;font-size:26px;overflow:hidden}
  .foto .mini img{width:100%;height:100%;object-fit:cover} .foto .tx{flex:1;font-size:15px} .foto small{display:block;color:var(--muted)} .foto button{width:auto;padding:10px 14px;font-size:14px}
  .foto.ok .mini{border:2px solid var(--green)}
  .aviso{border-color:var(--gold)} .ok{border-color:var(--green)} .info{color:var(--muted);font-size:13px;margin-top:10px} .erro{color:var(--red);font-weight:600;min-height:20px;margin:10px 0}
  a{color:var(--gold)} details summary{cursor:pointer;color:var(--muted);margin-top:10px}
  #cam{position:fixed;inset:0;background:#000;z-index:9;display:none;flex-direction:column;justify-content:center;gap:12px;padding:14px} #cam.on{display:flex}
  #cam .q{position:relative;width:100%;max-width:520px;max-height:66vh;margin:0 auto;overflow:hidden;border-radius:12px;background:#111}
  #cam video,#cam #previa{width:100%;height:100%;display:block;object-fit:contain} #cam .esp{transform:scaleX(-1)}
  #moldura{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);border:2px dashed #fff;border-radius:10px;box-shadow:0 0 0 9999px rgba(0,0,0,.5);pointer-events:none}
  #cam p{margin:0;text-align:center;max-width:520px;width:100%;align-self:center} #cam .bs{display:flex;gap:10px;max-width:520px;width:100%;margin:0 auto}
  [hidden]{display:none!important}
</style></head><body><div class="top"><span class="logo">${nome}</span></div><div class="wrap">${corpo}</div>${script}</body></html>`,
  { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex', 'referrer-policy': 'no-referrer' } });
}

// Câmera com moldura: o que aparece dentro da moldura é o que vira foto (só o recorte vai para a oficina,
// sem localização nem outros dados do aparelho). Sem câmera, aceita foto da galeria.
const SCRIPT = `<script>
(function(){
  var FOTOS={selfie:{prop:4/5,frente:true,tit:'Você segurando o documento',aj:'Segure o documento ao lado do rosto. Os dois dentro da moldura, com boa luz.'},
    frente:{prop:85.6/54,tit:'Documento: frente',aj:'Encaixe o lado da foto na moldura. Dá para ler tudo?'},
    verso:{prop:85.6/54,tit:'Documento: verso',aj:'Agora o outro lado do mesmo documento.'}};
  var prontas={}, atual='', fluxo=null, previaBlob=null, enviando=false;
  var $=function(i){return document.getElementById(i);};
  var video=$('video'), cam=$('cam');
  function erro(t){ $('erro').textContent=t||''; }
  function parar(){ if(fluxo){ fluxo.getTracks().forEach(function(t){t.stop();}); fluxo=null; } video.srcObject=null; }
  function moldura(w,h,prop){ var l=w*0.88,a=l/prop; if(a>h*0.88){ a=h*0.88; l=a*prop; } return {l:l,a:a,x:(w-l)/2,y:(h-a)/2}; }
  function desenharMoldura(){ var w=video.videoWidth,h=video.videoHeight; if(!w) return; var q=$('quadro');
    q.style.aspectRatio=w+'/'+h; q.style.width='min(100%,'+(66*w/h)+'vh)';
    var m=moldura(w,h,FOTOS[atual].prop); $('moldura').style.width=(m.l/w*100)+'%'; $('moldura').style.height=(m.a/h*100)+'%'; }
  function modo(previa){ $('video').hidden=previa; $('moldura').hidden=previa; $('previa').hidden=!previa; $('bTirar').hidden=previa; $('bOutra').hidden=!previa; $('bUsar').hidden=!previa;
    $('camAj').textContent=previa?'Ficou boa? Confira se dá para ler.':FOTOS[atual].aj; }
  function galeria(){ var f=$('arq'); f.value=''; f.setAttribute('capture',FOTOS[atual].frente?'user':'environment'); f.click(); }
  function abrir(qual){ atual=qual; erro('');
    if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){ galeria(); return; }
    $('camTit').textContent=FOTOS[qual].tit; modo(false); video.className=FOTOS[qual].frente?'esp':''; $('bTirar').disabled=true; $('bTirar').textContent='Abrindo a câmera…'; cam.classList.add('on');
    navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:FOTOS[qual].frente?'user':{ideal:'environment'},width:{ideal:1920},height:{ideal:1080}}}).then(function(s){
      if(!cam.classList.contains('on')||atual!==qual){ s.getTracks().forEach(function(t){t.stop();}); return; }
      fluxo=s; video.srcObject=s; return video.play().then(function(){ desenharMoldura(); $('bTirar').disabled=false; $('bTirar').textContent='Tirar a foto'; });
    }).catch(function(){ fechar(); mostrarGaleria(); erro('A câmera não abriu. Toque em "Escolher foto" para mandar pela galeria.'); }); }
  function mostrarGaleria(){ document.querySelectorAll('.gal').forEach(function(b){ b.hidden=false; }); }
  function fechar(){ parar(); cam.classList.remove('on'); previaBlob=null; }
  function tirar(){ var w=video.videoWidth,h=video.videoHeight; if(!w) return; var m=moldura(w,h,FOTOS[atual].prop), e=Math.min(1,1400/m.l), c=document.createElement('canvas');
    c.width=Math.round(m.l*e); c.height=Math.round(m.a*e); c.getContext('2d').drawImage(video,m.x,m.y,m.l,m.a,0,0,c.width,c.height);
    c.toBlob(function(b){ if(!b) return; previaBlob=b; $('previa').src=URL.createObjectURL(b); modo(true); },'image/jpeg',0.82); }
  function usar(){ var q=atual,b=previaBlob; fechar(); if(b) guardar(q,b); }
  function guardar(q,b){ prontas[q]=b; var l=$('f_'+q); l.classList.add('ok'); l.querySelector('.mini').innerHTML=''; var i=new Image(); i.alt=''; i.src=URL.createObjectURL(b); l.querySelector('.mini').appendChild(i);
    l.querySelector('.tira').textContent='Tirar outra'; conferir(); }
  $('arq').addEventListener('change',function(){ var f=this.files&&this.files[0], q=atual; if(!f) return; var u=URL.createObjectURL(f), img=new Image();
    img.onload=function(){ var e=Math.min(1,1600/Math.max(img.naturalWidth,img.naturalHeight)), c=document.createElement('canvas'); c.width=Math.round(img.naturalWidth*e); c.height=Math.round(img.naturalHeight*e);
      c.getContext('2d').drawImage(img,0,0,c.width,c.height); URL.revokeObjectURL(u); c.toBlob(function(b){ if(b) guardar(q,b); else erro('Não deu para usar esta foto. Escolha outra.'); },'image/jpeg',0.82); };
    img.onerror=function(){ erro('Não deu para usar esta foto. Escolha outra.'); }; img.src=u; });
  function cpfOk(v){ var c=v.replace(/[^0-9]/g,''); if(c.length!==11||c.split('').every(function(x){return x===c[0];})) return false;
    function dv(n){ var s=0; for(var i=0;i<n;i++) s+=Number(c[i])*(n+1-i); var r=(s*10)%11; return r===10?0:r; } return dv(9)===Number(c[9])&&dv(10)===Number(c[10]); }
  function faltando(){ var f=[]; if($('nome').value.trim().split(/ +/).length<2) f.push('nome completo'); if(!cpfOk($('cpf').value)) f.push('CPF correto');
    Object.keys(FOTOS).forEach(function(q){ if(!prontas[q]) f.push('foto: '+FOTOS[q].tit.toLowerCase()); });
    if(!$('li').checked) f.push('marcar que leu e concorda'); if(!$('ciente').checked) f.push('marcar o uso das fotos'); return f; }
  function conferir(){ var f=faltando(); $('falta').textContent=f.length?'Falta: '+f.join('; ')+'.':'Tudo pronto. Pode confirmar.'; $('bEnviar').disabled=enviando||f.length>0; }
  $('cpf').addEventListener('input',function(){ var d=this.value.replace(/[^0-9]/g,'').slice(0,11); this.value=d.replace(/^(...)(.)/,'$1.$2').replace(/^(...).(...)(.)/,'$1.$2.$3').replace(/^(...).(...).(...)(.)/,'$1.$2.$3-$4'); conferir(); });
  ['nome','li','ciente'].forEach(function(i){ $(i).addEventListener('input',conferir); $(i).addEventListener('change',conferir); });
  document.querySelectorAll('.tira').forEach(function(b){ b.addEventListener('click',function(){ abrir(b.dataset.q); }); });
  document.querySelectorAll('.gal').forEach(function(b){ b.addEventListener('click',function(){ atual=b.dataset.q; var f=$('arq'); f.value=''; f.removeAttribute('capture'); f.click(); }); });
  $('bTirar').addEventListener('click',tirar); $('bOutra').addEventListener('click',function(){ previaBlob=null; modo(false); }); $('bUsar').addEventListener('click',usar); $('bFechar').addEventListener('click',fechar);
  $('bEnviar').addEventListener('click',function(){ if(enviando||faltando().length) return; enviando=true; erro(''); conferir(); $('bEnviar').textContent='Enviando…';
    var d=new FormData(); d.append('nome',$('nome').value.trim()); d.append('cpf',$('cpf').value); d.append('li','1'); d.append('ciente','1'); d.append('texto_hash',$('bEnviar').dataset.hash);
    Object.keys(FOTOS).forEach(function(q){ d.append(q,prontas[q],q+'.jpg'); });
    fetch(location.pathname,{method:'POST',body:d}).then(function(r){ return r.json(); }).then(function(r){ if(r.error) throw new Error(r.error); location.replace(location.pathname); })
      .catch(function(e){ enviando=false; $('bEnviar').textContent='Li, concordo e confirmo'; conferir(); erro(e&&e.message&&!/fetch|JSON|token/i.test(e.message)?e.message:'Não deu para enviar. Confira a internet e toque de novo: suas fotos continuam aqui.'); }); });
  conferir();
})();
</script>`;

async function receber(request, env, DB, termo, os) {
  if (Number(request.headers.get('content-length')) > 10 * 1024 * 1024) return json({ error: 'As fotos ficaram grandes demais. Tire de novo.' }, 413);
  if (!env.MEDIA) return json({ error: 'Não deu para guardar as fotos agora. Avise a oficina.' }, 500);
  const form = await request.formData().catch(() => null);
  if (!form) return json({ error: 'Não recebemos os dados. Tente de novo.' }, 400);
  const nome = String(form.get('nome') || '').replace(/\s+/g, ' ').trim().slice(0, 120), cpf = soNum(form.get('cpf'));
  if (nome.split(' ').length < 2 || nome.length < 5) return json({ error: 'Escreva o nome completo.' }, 400);
  if (!cpfValido(cpf)) return json({ error: 'Confira o CPF.' }, 400);
  if (form.get('li') !== '1' || form.get('ciente') !== '1') return json({ error: 'Marque as duas confirmações.' }, 400);
  if (form.get('texto_hash') !== termo.texto_hash) return json({ error: 'O termo mudou. Abra o link de novo.' }, 409);
  const bytes = {};
  for (const q of FOTOS) {
    const f = form.get(q);
    if (!f || typeof f === 'string') return json({ error: 'Faltou uma foto.' }, 400);
    bytes[q] = new Uint8Array(await f.arrayBuffer());
    const p = problemaFoto(bytes[q]);
    if (p) return json({ error: p }, 400);
  }
  const pasta = 'termo/' + novoToken() + '/', fotos = {};
  const apagar = () => env.MEDIA.delete(FOTOS.map(q => pasta + q + '.jpg')).catch(() => {});
  try {
    for (const q of FOTOS) {
      fotos[q] = { chave: pasta + q + '.jpg', sha256: await sha256(bytes[q]) };
      await env.MEDIA.put(fotos[q].chave, bytes[q], { httpMetadata: { contentType: 'image/jpeg' } });
    }
    const agora = Date.now(), confere = confereCpf(cpf, termo.cpf_cadastro);
    // Grava só se ninguém aceitou nem cancelou no meio tempo (dois toques não viram dois aceites).
    const r = await DB.prepare('UPDATE termos_servico SET aceito_em=?, nome=?, cpf=?, cpf_confere=?, ip=?, aparelho=?, fotos=? WHERE id=? AND aceito_em IS NULL AND cancelado IS NULL')
      .bind(agora, nome, cpf, confere, request.headers.get('CF-Connecting-IP') || '', String(request.headers.get('User-Agent') || '').slice(0, 250), JSON.stringify(fotos), termo.id).run();
    if (!(r.meta && r.meta.changes === 1)) { await apagar(); return json({ error: 'Este termo já foi aceito ou cancelado.' }, 409); }
    try {
      await DB.batch(SQL_TABELA_HISTORICO.map(q => DB.prepare(q)));
      const quem = 'Cliente pelo link: ' + nome, alvo = os.codigo ? 'OS ' + os.codigo : 'OS', ret = ehRetirada(termo);
      await DB.batch([
        DB.prepare('INSERT INTO logs (id,quando,quem,quem_nome,acao,alvo,detalhe) VALUES (?,?,?,?,?,?,?)').bind(crypto.randomUUID(), agora, 'cliente', quem, ret ? 'Cliente aceitou o termo de retirada' : 'Cliente aceitou o termo de serviço', alvo, confere === 0 ? 'CPF diferente do cadastro' : ''),
        DB.prepare('INSERT INTO historico (id,quando,ate,quem,quem_nome,tabela,registro_id,rotulo,operacao,mudancas) VALUES (?,?,?,?,?,?,?,?,?,?)').bind(crypto.randomUUID(), agora, agora, 'cliente', quem, 'ordens', os.id, alvo, 'alterou',
          JSON.stringify([{ campo: 'termo#' + agora, de: '', para: (ret ? 'termo de retirada' : 'termo') + ' aceito pelo cliente com fotos' }])),
      ]);
    } catch (e) { /* o aceite já está gravado; o histórico não pode desfazer */ }
    return json({ ok: true });
  } catch (e) { await apagar(); return json({ error: 'Não deu para guardar agora. Tente de novo em instantes.' }, 500); }
}

export async function onRequest(context) {
  const { request, env, params } = context;
  const DB = env.DB, token = String(params.token || '');
  const empresa = await carregarEmpresa(DB).catch(() => ({}));
  let titulo = 'Termo de serviço';
  const aviso = (t, extra = '') => pagina(titulo, `<div class="card aviso"><h1>${esc(titulo)}</h1><p>${esc(t)}</p>${contato}</div>${extra}`, empresa);
  const contato = fone(empresa.fone) ? `<p class="info">Dúvidas? <a href="https://wa.me/55${fone(empresa.fone)}">Fale com a oficina pelo WhatsApp</a>.</p>` : '';
  if (!DB || !tokenValido(token)) return request.method === 'POST' ? json({ error: 'Link inválido.' }, 404) : aviso('Link inválido. Confira ou peça um novo à oficina.');
  await garantirTermos(DB);
  const termo = await DB.prepare('SELECT * FROM termos_servico WHERE token_hash=?').bind(await sha256(token)).first();
  if (ehRetirada(termo)) titulo = 'Termo de retirada do veículo';
  const os = termo ? await DB.prepare('SELECT * FROM ordens WHERE id=?').bind(termo.ordem_id).first() : null;
  const motivo = situacaoTermo(termo, os, os ? await impressaoOrcamento(os) : '');

  if (request.method === 'POST') return motivo ? json({ error: motivo }, 409) : receber(request, env, DB, termo, os);
  if (request.method !== 'GET' && request.method !== 'HEAD') return json({ error: 'método não suportado' }, 405);

  if (termo && termo.aceito_em) return pagina('Termo aceito', `<div class="card ok"><h1>✅ Termo aceito</h1>
      <p class="sub">Obrigado! A oficina já foi avisada.</p><p class="info">Aceito por ${esc(termo.nome)} em ${dataHora(termo.aceito_em)}.</p>${contato}</div>
      <details><summary>Ver o termo que você aceitou</summary><div class="texto" style="max-height:none;margin-top:10px">${esc(termo.texto)}</div></details>`, empresa);
  if (motivo) return aviso(motivo);

  const c = await DB.prepare('SELECT c.nome FROM veiculos v JOIN clientes c ON c.id=v.cliente_id WHERE v.id=?').bind(os.veiculo_id).first();
  const foto = (q, ic, t, aj) => `<div class="foto" id="f_${q}"><div class="mini">${ic}</div><div class="tx"><b>${t}</b><small>${aj}</small>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px"><button type="button" class="ouro tira" data-q="${q}">Tirar foto</button><button type="button" class="nao gal" data-q="${q}" hidden>Escolher foto</button></div></div></div>`;
  const ret = ehRetirada(termo), oQue = ret ? 'a retirada deste veículo' : 'este serviço';
  return pagina(titulo, `<h1>${esc(titulo)}</h1><p class="sub">${os.codigo ? 'OS ' + esc(os.codigo) + ' · ' : ''}Link válido até ${dataHora(termo.expira).slice(0, 10)}</p>
    <noscript><div class="card aviso">Abra este link no Chrome ou no Safari para continuar.</div></noscript>
    <div class="card"><h2>1. Leia o termo</h2><div class="texto" tabindex="0">${esc(termo.texto)}</div></div>
    <div class="card"><h2>2. Seus dados</h2>
      <label class="c" for="nome">Nome completo de quem aceita</label><input type="text" id="nome" autocomplete="name" maxlength="120" value="${esc((c && c.nome) || '')}">
      <label class="c" for="cpf">CPF de quem aceita</label><input type="text" id="cpf" inputmode="numeric" autocomplete="off" maxlength="14" placeholder="000.000.000-00"></div>
    <div class="card"><h2>3. Três fotos</h2>
      ${foto('selfie', '🤳', 'Você segurando o documento', 'O rosto e o documento juntos.')}
      ${foto('frente', '🪪', 'Documento: frente', 'RG, CNH ou outro documento com foto.')}
      ${foto('verso', '🔄', 'Documento: verso', 'O outro lado do mesmo documento.')}
      <p class="info">🔒 As fotos servem só para comprovar quem aceitou ${oQue}. Só o responsável pela oficina abre. Ficam guardadas por até ${ANOS_FOTOS} anos. Prefere não mandar fotos? Fale com a oficina para assinar no balcão.</p></div>
    <div class="card"><h2>4. Confirme</h2>
      <label class="ck"><input type="checkbox" id="li"><span>Li o termo inteiro, entendi e concordo.</span></label>
      <label class="ck"><input type="checkbox" id="ciente"><span>Estou ciente de que meus dados e fotos ficam guardados para comprovar este aceite.</span></label>
      <p class="info" id="falta"></p><div class="erro" id="erro" role="alert"></div>
      <button type="button" class="sim" id="bEnviar" data-hash="${esc(termo.texto_hash)}" disabled>Li, concordo e confirmo</button>
      <p class="info">Ficam registrados seu nome, CPF, data, hora, endereço de internet (IP) e aparelho.</p></div>${contato}
    <input type="file" id="arq" accept="image/*" hidden>
    <div id="cam"><p><b id="camTit"></b></p><div class="q" id="quadro"><video id="video" playsinline muted></video><div id="moldura"></div><img id="previa" alt="Foto tirada" hidden></div><p id="camAj"></p>
      <div class="bs"><button type="button" class="nao" id="bFechar">Voltar</button><button type="button" class="nao" id="bOutra" hidden>Tirar outra</button><button type="button" class="ouro" id="bTirar">Tirar a foto</button><button type="button" class="sim" id="bUsar" hidden>Usar esta</button></div></div>`, empresa, SCRIPT);
}
