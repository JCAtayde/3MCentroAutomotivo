/* Telas e regras do sistema da oficina.
   Faz parte do /gestao (gestao/index.html carrega contas.js e depois app.js, nessa ordem).
   Os testes (scripts/testes) leem estes arquivos; o pre-push não publica se algum falhar. */
/* ==================================================================
   DADOS + MIGRAÇÃO (v1/v2 -> v3)
================================================================== */
const DB_KEY='oficina_db_v3', KEY_V2='oficina_db_v2', KEY_V1='oficina_db_v1';
const RELACOES=['Cônjuge','Esposa','Marido','Filho(a)','Pai','Mãe','Irmão(ã)','Sócio(a)','Outro'];
const TIPOS=['Preventiva','Corretiva'];
const BRIEF=['Preventiva','Corretiva'];
const ENTREVISTA_ITENS=[
  {grupo:'Óleos e Filtros', nome:'Troca de Óleo e Filtros', km:10000, meses:12},
  {grupo:'Óleos e Filtros', nome:'Filtro de Combustível', km:10000, meses:12},
  {grupo:'Óleos e Filtros', nome:'Filtro de Ar do Motor', km:20000, meses:24},
  {grupo:'Óleos e Filtros', nome:'Óleo de Câmbio', km:60000, meses:60},
  {grupo:'Óleos e Filtros', nome:'Óleo de Direção', km:60000, meses:48},
  {grupo:'Arrefecimento', nome:'Líquido de Arrefecimento', km:40000, meses:24},
  {grupo:'Arrefecimento', nome:"Bomba D'água", km:50000, meses:60},
  {grupo:'Arrefecimento', nome:'Válvula Termostática', km:60000, meses:60},
  {grupo:'Correias', nome:'Kit Correia Dentada', km:50000, meses:60},
  {grupo:'Correias', nome:'Kit Correia Auxiliar', km:60000, meses:60},
  {grupo:'Ignição e Injeção', nome:'Velas de Ignição', km:50000, meses:24},
  {grupo:'Ignição e Injeção', nome:'Limpeza de Bicos', km:40000, meses:24},
  {grupo:'Ignição e Injeção', nome:'Limpeza TBI e Sensores', km:40000, meses:24},
  {grupo:'Freios', nome:'Pastilhas de Freio', km:30000, meses:24},
  {grupo:'Freios', nome:'Discos de Freio', km:60000, meses:0},
  {grupo:'Freios', nome:'Fluido de Freio', km:0, meses:24},
  {grupo:'Freios', nome:'Lonas e Tambor (Traseiro)', km:80000, meses:36},
  {grupo:'Suspensão e Direção', nome:'Amortecedores', km:60000, meses:0},
  {grupo:'Suspensão e Direção', nome:'Kit Batente/Coifa', km:60000, meses:0},
  {grupo:'Suspensão e Direção', nome:'Bucha da Bandeja', km:30000, meses:0},
  {grupo:'Suspensão e Direção', nome:'Pivôs e Terminais', km:60000, meses:0},
  {grupo:'Suspensão e Direção', nome:'Bieletas', km:60000, meses:0},
  {grupo:'Pneus e Geometria', nome:'Rodízio de Pneus', km:10000, meses:12},
  {grupo:'Pneus e Geometria', nome:'Alinhamento e Balanceamento', km:10000, meses:6},
];
const ENTREVISTA_EXTRAS=6;
const REGRAS_PADRAO=[
  {id:'r01',nome:'Troca de óleo e filtros',km:10000,meses:12},{id:'r02',nome:'Filtro de combustível',km:10000,meses:12},
  {id:'r03',nome:'Filtro de ar do motor',km:20000,meses:24},{id:'r04',nome:'Filtro do ar-condicionado (cabine)',km:15000,meses:12},
  {id:'r05',nome:'Velas de ignição',km:50000,meses:24},{id:'r06',nome:'Kit correia dentada',km:50000,meses:60},
  {id:'r07',nome:"Bomba d'água",km:50000,meses:60},{id:'r08',nome:'Líquido de arrefecimento',km:40000,meses:24},
  {id:'r09',nome:'Fluido de freio',km:0,meses:24},{id:'r10',nome:'Pastilhas de freio',km:30000,meses:0},
  {id:'r11',nome:'Discos de freio',km:60000,meses:0},{id:'r12',nome:'Lonas e tambor (traseiro)',km:80000,meses:36},
  {id:'r13',nome:'Amortecedores',km:60000,meses:0},{id:'r14',nome:'Kit batente/coifa',km:60000,meses:0},
  {id:'r15',nome:'Bucha da bandeja',km:30000,meses:0},{id:'r16',nome:'Pivôs e terminais',km:60000,meses:0},
  {id:'r17',nome:'Bieletas',km:60000,meses:0},{id:'r18',nome:'Óleo de câmbio',km:60000,meses:60},
  {id:'r19',nome:'Óleo de direção',km:60000,meses:48},{id:'r20',nome:'Rodízio de pneus',km:10000,meses:12},
  {id:'r21',nome:'Alinhamento e balanceamento',km:10000,meses:6},
];
const CONFIG_PADRAO={janela_dias:30, media_km_mes_padrao:1000,
  link_manutencao:'https://3mcentroautomotivo.com.br/manutencao',
  reativacao_meses:'3',
  msg_liberado:'Olá {nome}! 🚗 Passando para avisar que o seu *{veiculo}* (placa {placa}) já está *pronto*! O serviço foi concluído e o carro está à sua disposição para retirada aqui na *3M Centro Automotivo*. Pode vir buscar quando quiser. 😊',
  msg_reativacao:'Olá {nome}! 😊 Aqui é da *3M Centro Automotivo*.\n\nSentimos sua falta! Notamos que faz um tempinho desde a última vez que cuidamos do seu carro por aqui, e ficamos com você na lembrança. Está tudo bem com ele?\n\nPara te receber de volta, preparamos um mimo: *{brinde}*. 🎁\n\nÉ só passar aqui que a gente cuida de tudo pra você! 🔧',
  msg:'Olá {cliente}! Aqui é da 3M Centro Automotivo. 🔧\n\nPassando para lembrar que o seu *{veiculo}* (placa {placa}) está chegando na revisão de *{servico}*, prevista para *{data}* ou ao atingir *{km} km*.\n\nPodemos agendar um horário?'};

function novoBanco(){ return {clientes:[],veiculos:[],ordens:[],
  regras:REGRAS_PADRAO.map(r=>({id:uid(),nome:r.nome,km:+r.km,meses:+r.meses})), fornecedores:[], config:{...CONFIG_PADRAO}}; }

function normCliente(c){ c.contatos||=[]; c.tipo||='Preventiva'; c.telefone1||=c.telefone||''; c.telefone2||=''; c.endereco||=''; c.obs||=''; c.nascimento||=''; c.zap_num||='1'; c.lead||=''; c.cpf||=''; c.rua||=''; c.setor||=''; c.cidade||=''; c.estado||=''; c.cep||=''; c.quadra||=''; c.lote||=''; c.numero||=''; c.complemento||=''; c.categoria||='pessoa'; c.razao||=''; return c; }
function fmtCNPJ(v){ const d=(v||'').replace(/\D/g,'').slice(0,14); if(d.length<=2)return d; if(d.length<=5)return d.slice(0,2)+'.'+d.slice(2); if(d.length<=8)return d.slice(0,2)+'.'+d.slice(2,5)+'.'+d.slice(5); if(d.length<=12)return d.slice(0,2)+'.'+d.slice(2,5)+'.'+d.slice(5,8)+'/'+d.slice(8); return d.slice(0,2)+'.'+d.slice(2,5)+'.'+d.slice(5,8)+'/'+d.slice(8,12)+'-'+d.slice(12); }
function ehRevenda(c){ return c && c.categoria==='revenda'; }
function fmtCPF(v){ const d=(v||'').replace(/\D/g,'').slice(0,11); if(d.length<=3) return d; if(d.length<=6) return d.slice(0,3)+'.'+d.slice(3); if(d.length<=9) return d.slice(0,3)+'.'+d.slice(3,6)+'.'+d.slice(6); return d.slice(0,3)+'.'+d.slice(3,6)+'.'+d.slice(6,9)+'-'+d.slice(9); }
function fmtCEP(v){ const d=(v||'').replace(/\D/g,'').slice(0,8); return d.length<=5?d:d.slice(0,5)+'-'+d.slice(5); }
function mascararCPF(el){ el.value=fmtCPF(el.value); }
let ultimoCepBuscado='';
function mascararCEP(el){ el.value=fmtCEP(el.value); const d=el.value.replace(/\D/g,'');
  if(d.length<8){ ultimoCepBuscado=''; const st=document.getElementById('cepStatus'); if(st&&d.length===0){ st.textContent='Digite o CEP para preencher o endereço automaticamente.'; st.style.color='var(--muted)'; } return; }
  if(d.length===8 && d!==ultimoCepBuscado){ buscarCEP(); } }
async function buscarCEP(){
  const cepEl=document.getElementById('fCep'); if(!cepEl) return;
  const cep=(cepEl.value||'').replace(/\D/g,''); if(cep.length!==8){ toast('CEP incompleto'); return; }
  ultimoCepBuscado=cep;
  const st=document.getElementById('cepStatus'); if(st){ st.textContent='Buscando endereço…'; st.style.color='var(--muted)'; }
  try{
    const r=await fetch('https://viacep.com.br/ws/'+cep+'/json/'); const d=await r.json();
    if(d.erro){ ultimoCepBuscado=''; if(st){ st.textContent='CEP não encontrado — confira ou preencha manualmente.'; st.style.color='var(--amber)'; } return; }
    const setRua=document.getElementById('fRua'), setSetor=document.getElementById('fSetor'), setCidade=document.getElementById('fCidade'), setEstado=document.getElementById('fEstado');
    if(setRua && d.logradouro) setRua.value=tc(d.logradouro);
    if(setSetor && d.bairro) setSetor.value=tc(d.bairro);
    if(setCidade && d.localidade) setCidade.value=tc(d.localidade);
    if(setEstado && d.uf) setEstado.value=d.uf.toUpperCase();
    if(st){ st.textContent='Endereço preenchido pelo CEP ✓'; st.style.color='var(--green)'; }
  }catch(e){ ultimoCepBuscado=''; if(st){ st.textContent='Sem internet para buscar o CEP — preencha manualmente.'; st.style.color='var(--amber)'; } }
}
function mascararCEP_legacy(){}
function normVeiculo(v){ if(v.entrevista===undefined) v.entrevista=null; v.cor||=''; v.inspecao||={}; v.cambio||=''; return v; }
function normOrdem(o){ if(o.status==='aprovado') o.status='executado'; if(!o.status) o.status='aguardando'; o.itens||=[]; o.maodeobra||=[]; o.midias||=[]; o.pecas_prev||=[]; o.descontos||=[]; o.retorno_de=o.retorno_de||''; o.faltou=o.faltou||null; o.motivo_rejeicao=o.motivo_rejeicao||''; o.fechado_em=o.fechado_em||''; o.revisao_de=o.revisao_de||''; o.revisada_para=o.revisada_para||''; (o.itens||[]).forEach(i=>{ if(i.qtde==null) i.qtde=1; }); return o; }

function upgradeV2toV3(v2){
  const db=novoBanco();
  if(v2.regras&&v2.regras.length) db.regras=v2.regras;
  db.config={...CONFIG_PADRAO,...(v2.config||{})};
  db.clientes=(v2.clientes||[]).map(c=>normCliente({...c}));
  db.veiculos=(v2.veiculos||[]).map(v=>normVeiculo({...v}));
  db.ordens=(v2.atendimentos||[]).map(a=>({id:a.id||uid(), veiculo_id:a.veiculo_id, data:a.data, km:a.km,
    reclamacao:'', obs_mecanico:a.obs||'', obs_admin:'',
    itens:(a.itens||[]).map(rid=>{ const r=(db.regras.find(x=>x.id===rid)); return {id:uid(), nome:r?r.nome:'Serviço', valor:0, regra_id:rid}; }),
    criado:a.criado||Date.now()}));
  return db;
}
function migrarV1toV2shape(v1){
  const grupos={};
  (v1.servicos||[]).forEach(s=>{ const k=s.veiculo_id+'|'+s.data+'|'+s.km;
    if(!grupos[k]) grupos[k]={id:uid(),veiculo_id:s.veiculo_id,data:s.data,km:s.km,obs:'',itens:[]}; grupos[k].itens.push(s.regra_id); });
  return {clientes:(v1.clientes||[]).map(c=>({id:c.id,nome:c.nome,telefone1:c.telefone||'',telefone2:'',tipo:'Preventiva',endereco:'',obs:'',contatos:[]})),
    veiculos:v1.veiculos||[], atendimentos:Object.values(grupos), regras:v1.regras, config:v1.config};
}
/* ---------- Camada de dados: nuvem (D1) com cache local ---------- */
const API='/gestao/api';
const APP_VERSAO='2026-12-07.2';
function atualizarApp(){ try{ if(window.caches&&caches.keys) caches.keys().then(ks=>ks.filter(k=>!k.startsWith('cliente-3m-')).forEach(k=>caches.delete(k))); }catch(e){}
  try{ if(navigator.serviceWorker&&navigator.serviceWorker.getRegistrations) navigator.serviceWorker.getRegistrations().then(rs=>rs.filter(r=>!r.scope.endsWith('/cliente/')).forEach(r=>r.unregister())); }catch(e){}
  const base=location.href.split('?')[0].split('#')[0];
  setTimeout(function(){ location.replace(base+'?v='+Date.now()); }, 200); }
function mostrarUpdate(){ if(document.getElementById('updBanner')||window.__updDismiss) return;
  const b=document.createElement('div'); b.id='updBanner';
  b.style.cssText='position:fixed;left:0;right:0;bottom:0;z-index:99999;background:var(--gold);color:#1a1200;padding:14px 46px 14px 16px;text-align:center;font-weight:800;cursor:pointer;box-shadow:0 -4px 16px rgba(0,0,0,.4)';
  b.textContent='🔄 Nova versão disponível — toque para atualizar';
  b.onclick=function(){ atualizarApp(); };
  const x=document.createElement('div'); x.textContent='✕'; x.style.cssText='position:absolute;right:15px;top:50%;transform:translateY(-50%);font-size:var(--fs-2xl);color:#1a1200;cursor:pointer';
  x.onclick=function(ev){ ev.stopPropagation(); window.__updDismiss=true; b.remove(); };
  b.appendChild(x); document.body.appendChild(b); }
const CACHE_KEY='oficina_cache_d1';
function apiGet(){ return fetch(API+'/state',{headers:{'accept':'application/json'}}).then(r=>{ if(!r.ok) throw new Error('http '+r.status); return r.json(); }); }
function apiPost(path,body){ return fetch(API+'/'+path,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)}).then(r=>{ if(!r.ok) throw new Error('http '+r.status); return r.json(); }); }
function logAcao(acao,alvo,detalhe){ try{ const u=(typeof usuarioAtual!=='undefined'&&usuarioAtual)||{}; const entry={id:uid(),quando:Date.now(),quem:u.id||'',quem_nome:u.nome||'—',acao:acao||'',alvo:alvo||'',detalhe:detalhe||''}; state.logs=state.logs||[]; state.logs.unshift(entry); if(state.logs.length>1500) state.logs.length=1500; apiPost('log',{entry}).catch(()=>{}); }catch(e){} }
function deepCopy(o){ return JSON.parse(JSON.stringify(o)); }
function cacheSave(){ try{ localStorage.setItem(CACHE_KEY,JSON.stringify(state)); }catch(e){} }
function cacheLoad(){ try{ const r=localStorage.getItem(CACHE_KEY); if(r){ const d=JSON.parse(r); d.clientes||=[]; d.veiculos||=[]; d.ordens||=[]; d.regras||=[]; d.usuarios||=[]; d.mecanicos||=[]; d.caixa||=[]; d.pecas||=[]; d.fornecedores||=[]; d.logs||=[]; d.ordens.forEach(normOrdem); d.config={...CONFIG_PADRAO,...(d.config||{})}; try{ if(d.config.perfis_json){ const a=JSON.parse(d.config.perfis_json); if(Array.isArray(a)&&a.length) d.perfis=a; } }catch(e){} try{ localStorage.setItem(CACHE_KEY, JSON.stringify(d)); }catch(e){} return d; } }catch(e){} return null; }

let state = cacheLoad() || {clientes:[],veiculos:[],ordens:[],regras:[],usuarios:[],mecanicos:[],caixa:[],pecas:[],fornecedores:[],logs:[],config:{...CONFIG_PADRAO}};
let lastSnapshot = deepCopy(state);
let syncTimer=null, syncing=false, syncPend=false;

function salvar(){ cacheSave(); agendarSync(); }
let syncAgendado=false, origensConferidas=false;
function agendarSync(){ clearTimeout(syncTimer); syncAgendado=true; syncTimer=setTimeout(enviarMudancas,350); }

function diffTabela(antes, agora){
  const mapA={}; (antes||[]).forEach(r=>mapA[r.id]=JSON.stringify(r));
  const idsAgora=new Set();
  const up=[];
  (agora||[]).forEach(r=>{ idsAgora.add(r.id); const s=JSON.stringify(r); if(mapA[r.id]!==s) up.push(r); });
  const del=Object.keys(mapA).filter(id=>!idsAgora.has(id));
  return {up,del};
}
async function enviarMudancas(){
  if(syncing){ syncPend=true; return; }
  syncAgendado=false; syncing=true; setSync('sync');
  // Foto do que vai subir, tirada ANTES de esperar o servidor: o que a pessoa mudar enquanto a gravação vai
  // fica fora da foto e sobe na próxima rodada (antes, a foto era tirada no fim e essa mudança nunca subia).
  const foto=deepCopy(state);
  try{
    const avisos=[]; let mudouDeFora=false;
    for(const t of ['clientes','veiculos','ordens','regras','usuarios','mecanicos','caixa','pecas','fornecedores']){
      const d=diffTabela(lastSnapshot[t], foto[t]);
      if(d.up.length){
        // Junto vai como a linha estava quando este aparelho a recebeu (_base): se outro aparelho gravou
        // no meio tempo, o servidor junta campo a campo em vez de regravar tudo por cima.
        const base={}; (lastSnapshot[t]||[]).forEach(r=>{ base[r.id]=r; });
        const enviados=d.up.map(r=>deepCopy(r));
        const resp=await apiPost('upsert',{table:t,rows:enviados.map(r=>base[r.id]?{...r,_base:base[r.id]}:r)});
        if(aplicarRespostaUpsert(t,resp,enviados)) mudouDeFora=true;
        aplicarRespostaNaFoto(foto,t,resp);
        (resp&&resp.conflitos||[]).forEach(c=>avisos.push(c));
      }
      if(d.del.length) await apiPost('delete',{table:t,ids:d.del});
    }
    if(JSON.stringify(lastSnapshot.config)!==JSON.stringify(foto.config)) await apiPost('config',{config:foto.config});
    lastSnapshot=foto; setSync('ok');
    if(mudouDeFora) atualizarTelaSeLivre();
    if(avisos.length) avisarConflitos(avisos);
  }catch(e){ setSync('erro'); }
  syncing=false;
  if(syncPend){ syncPend=false; agendarSync(); }
}
/* Resposta da gravação: versão nova de cada linha e os campos em que ficou o valor gravado por outro aparelho.
   Só troca o campo se a pessoa não mexeu nele de novo enquanto a gravação ia. Devolve true se algo mudou na tela. */
function aplicarRespostaUpsert(t,resp,enviados){ if(!resp) return false; let mudou=false;
  const env={}; enviados.forEach(r=>{ env[r.id]=r; });
  Object.entries(resp.versoes||{}).forEach(([id,v])=>{ const r=(state[t]||[]).find(x=>x.id===id); if(r) r.versao=v; });
  Object.entries(resp.doServidor||{}).forEach(([id,campos])=>{ const r=(state[t]||[]).find(x=>x.id===id); if(!r) return;
    Object.entries(campos).forEach(([c,v])=>{ if(JSON.stringify(r[c])===JSON.stringify((env[id]||{})[c])){ r[c]=v; mudou=true; } });
    if(t==='ordens') normOrdem(r); else if(t==='clientes') normCliente(r); else if(t==='veiculos') normVeiculo(r); });
  if(mudou) cacheSave();
  return mudou; }
/* A foto enviada passa a ser "o que o servidor tem": recebe a versão nova e os campos que ficaram com o valor de outro aparelho. */
function aplicarRespostaNaFoto(foto,t,resp){ if(!resp) return;
  Object.entries(resp.versoes||{}).forEach(([id,v])=>{ const r=(foto[t]||[]).find(x=>x.id===id); if(r) r.versao=v; });
  Object.entries(resp.doServidor||{}).forEach(([id,campos])=>{ const r=(foto[t]||[]).find(x=>x.id===id); if(r) Object.assign(r,campos); }); }
/* Atualiza a tela com o que veio de outro aparelho, mas não enquanto a pessoa digita ou está com uma janela aberta. */
function atualizarTelaSeLivre(){ const a=document.activeElement; const digitando=a&&(a.tagName==='INPUT'||a.tagName==='TEXTAREA'||a.isContentEditable);
  const janela=document.getElementById('overlay'); const aberta=janela&&janela.classList.contains('open');
  if(!digitando&&!aberta) refreshAtual(); }
function avisarConflitos(lista){ const nomes={status:'status',itens:'peças',maodeobra:'mão de obra',descontos:'descontos',obs_mecanico:'laudo',obs_admin:'observação interna',obs_geral:'observação geral',reclamacao:'reclamação',valor:'valor',data:'data',km:'KM',mecanico_id:'mecânico',pecas_prev:'peças anotadas',midias:'fotos'};
  lista.forEach(c=>{ toast('⚠️ '+c.quem+' alterou '+(c.campos||[]).map(k=>nomes[k]||k).join(', ')+' de '+(c.rotulo||'um registro')+' ao mesmo tempo. Ficou a versão de '+c.quem+' nesse ponto; a sua está no histórico.'); clearTimeout(toastT); toastT=setTimeout(()=>document.getElementById('toast').classList.remove('show'),9000); }); }
async function sincronizar(){
  if(!sessionStorage.getItem(AUTH_KEY)) return; // sem login o servidor não responde
  try{
    // Mudança salva que ainda não subiu: envia antes de recarregar, senão o recarregamento a apagaria.
    if(syncAgendado){ clearTimeout(syncTimer); await enviarMudancas(); }
    if(syncing||syncAgendado||syncPend) return;
    const data=await apiGet();
    // O cookie de sessão é do navegador inteiro: se outro usuário entrou em outra aba, vale o do servidor.
    if(data.sessao && data.sessao!==sessionStorage.getItem(AUTH_KEY)) sessionStorage.setItem(AUTH_KEY,data.sessao);
    state.clientes=(data.clientes||[]).map(normCliente);
    state.veiculos=(data.veiculos||[]).map(normVeiculo);
    state.ordens=(data.ordens||[]).map(normOrdem);
    state.regras=data.regras||[];
    if(!state.regras.length) state.regras=REGRAS_PADRAO.map(r=>({...r}));
    state.usuarios=data.usuarios||[];
    state.mecanicos=data.mecanicos||[];
    state.caixa=data.caixa||[];
    state.pecas=data.pecas||[];
    state.fornecedores=data.fornecedores||[]; state.logs=data.logs||[]; state.orcamentos=data.orcamentos||[]; state.termos=data.termos||[];
    if(data.app_versao && data.app_versao>APP_VERSAO) mostrarUpdate();
    state.config={...CONFIG_PADRAO,...(data.config||{})};
    carregarPerfis();
    lastSnapshot=deepCopy(state); cacheSave(); setSync('ok');
    if(typeof atualizarRegrasList==='function') atualizarRegrasList();
    if(typeof atualizarLeadBadge==='function') atualizarLeadBadge();
    if(typeof revalidarAposSync==='function') revalidarAposSync();
    // Uma vez por sessão: confere as ligações nota → OS mesmo sem abrir Notas de compra.
    if(!origensConferidas&&usuarioAtual&&telaLiberada('fornecedores')){ origensConferidas=true; carregarNotasCompra().catch(()=>{ origensConferidas=false; }); }
    atualizarAlertaCompras();
  }catch(e){ setSync('erro'); }
}
function setSync(estado){ const el=document.getElementById('syncDot'); if(!el) return;
  const map={sync:['#F2A93B','Sincronizando…'], ok:['#3DB07A','Sincronizado'], erro:['#E5484D','Offline — salvo no aparelho']};
  const [cor,txt]=map[estado]||map.ok; el.style.background=cor; el.title=txt;
  const b=document.getElementById('userBtn'); if(b) b.title='Sua conta · '+txt;
  const c=document.getElementById('userSyncCor'), t=document.getElementById('userSyncTxt'); if(c) c.style.background=cor; if(t) t.textContent=txt; }

/* ==================================================================
   UTIL
================================================================== */
function uid(){ return (crypto.randomUUID?crypto.randomUUID():'id'+Date.now()+Math.random().toString(16).slice(2)); }
/* === Anti-duplicidade: normalização e busca por placa/CPF/telefone === */
function normPlaca(p){ return (p||'').toString().toUpperCase().replace(/[^A-Z0-9]/g,''); }
function normDoc(c){ return (c||'').toString().replace(/\D/g,''); }
function acharVeiculoPorPlaca(placa,ignId){ const k=normPlaca(placa); if(!k) return null; return (state.veiculos||[]).find(v=>v.id!==ignId && normPlaca(v.placa)===k)||null; }
function acharClientePorCPF(cpf,ignId){ const k=normDoc(cpf); if(!k) return null; return (state.clientes||[]).find(c=>c.id!==ignId && normDoc(c.cpf)===k)||null; }
function acharClientePorTelefone(tel,ignId){ const k=normDoc(tel); if(!k) return null; return (state.clientes||[]).find(c=>c.id!==ignId && (normDoc(c.telefone1)===k || normDoc(c.telefone2)===k))||null; }
function hoje(){ const d=new Date(); d.setHours(0,0,0,0); return d; }
function parseISO(s){ if(!s) return null; const[y,m,d]=s.split('-').map(Number); return new Date(y,m-1,d); }
function toISO(d){ return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); }
function fmtBR(d){ if(!d) return '—'; return String(d.getDate()).padStart(2,'0')+'/'+String(d.getMonth()+1).padStart(2,'0')+'/'+d.getFullYear(); }
function addDias(d,n){ const x=new Date(d); x.setDate(x.getDate()+Math.round(n)); return x; }
function addMeses(d,n){ const x=new Date(d); const dia=x.getDate(); x.setMonth(x.getMonth()+n); if(x.getDate()<dia) x.setDate(0); return x; }
function diasEntre(a,b){ return Math.round((parseISO(b)-parseISO(a))/86400000); }
function nfmt(n){ return Number(n).toLocaleString('pt-BR'); }
function esc(s){ return (s??'').toString().replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); }
function tc(s){ const min=['de','da','do','das','dos','e','com','para','por','em','no','na','nos','nas','ao','aos','a','o','as','os','à','às'];
  return String(s||'').trim().replace(/\s+/g,' ').split(' ').map((w,i)=>{ if(!w) return w; const lw=w.toLowerCase(); if(i>0 && min.includes(lw)) return lw; return lw.charAt(0).toUpperCase()+lw.slice(1); }).join(' '); }
function val(id){ const e=document.getElementById(id); return e?e.value:''; }
function dtField(id,tipo,valor,label){ const ic=tipo==='time'?'🕐':'📅';
  return `<div class="field"><label>${label}</label><div class="dt-wrap"><input id="${id}" type="${tipo}" value="${valor||''}"><button type="button" class="dt-btn" onmousedown="event.preventDefault(); abrirPicker('${id}')">${ic}</button></div></div>`; }
function abrirPicker(id){ const el=document.getElementById(id); if(!el) return; try{ el.showPicker(); }catch(e){ el.focus(); el.click&&el.click(); } }
function num(id){ const v=document.getElementById(id).value.replace(/\D/g,''); return v?Number(v):''; }
function zapNumero(t){ let d=(t||'').replace(/\D/g,''); if(d.startsWith('55')&&d.length>=12) return d; if(d.length===10||d.length===11) return '55'+d; return d; }
function zapDoCliente(c){ if(!c) return ''; const pref=c.zap_num==='2'?c.telefone2:c.telefone1; return zapNumero(pref)||zapNumero(c.telefone1)||zapNumero(c.telefone2); }
function ultimaExecutadaCliente(cid){ let ultima=null; veiculosDe(cid).forEach(v=>ordensDe(v.id).forEach(o=>{ if(osStatus(o)==='executado' && o.data){ if(!ultima||o.data>ultima) ultima=o.data; } })); return ultima; }
function mesesDesde(iso){ if(!iso) return null; const d=parseISO(iso), n=hoje(); let m=(n.getFullYear()-d.getFullYear())*12+(n.getMonth()-d.getMonth()); if(n.getDate()<d.getDate()) m--; return m; }
function reativacaoMeses(){ const v=state.config&&state.config.reativacao_meses; const n=parseInt(v); return (v!=null&&v!==''&&!isNaN(n))?n:3; }
function clientesParaReativar(){ const lim=reativacaoMeses(); const out=[];
  state.clientes.forEach(c=>{ const u=ultimaExecutadaCliente(c.id); if(!u) return; if(c.reativado_em){ const ru=toISO(new Date(c.reativado_em)); if(ru>=u) return; } const m=mesesDesde(u); if(m!=null && m>=lim) out.push({c,ultima:u,meses:m}); });
  return out.sort((a,b)=>b.meses-a.meses); }
function msgLiberado(o){ const v=getVeiculo(o.veiculo_id); const c=v?getCliente(v.cliente_id):null; const nome=((c&&c.nome)||'').split(' ')[0]; const veic=v?nomeVeiculo(v):'seu veículo'; const placa=(v&&v.placa)||''; const t=(state.config&&state.config.msg_liberado)||CONFIG_PADRAO.msg_liberado; return t.replace(/{nome}/g,nome).replace(/{veiculo}/g,veic).replace(/{placa}/g,placa); }
/* ---- Mensagens do dia: a fila de WhatsApp para a atendente mandar com um toque ----
   Cada envio fica no histórico de ações ("Mensagem enviada", com a chave no detalhe) e sai da fila pelo prazo do tipo.
   Reativação usa a marca que já existia (cliente.reativado_em). */
const MSG_PRAZO={pronto:9999, orc:3, rev:30};
function mensagemJaEnviada(chave,dias,agora){ const lim=(agora||Date.now())-dias*864e5;
  return (state.logs||[]).some(l=>l.acao==='Mensagem enviada'&&String(l.detalhe||'')===chave&&(l.quando||0)>=lim); }
function filaMensagens(hojeISO,agora){ agora=agora||Date.now(); const fila={prontos:[],orcamentos:[],revisoes:[],reativar:[]};
  const ords=state.ordens||[];
  // 1) carros prontos sem aviso
  ords.filter(o=>osStatus(o)==='liberado').forEach(o=>{ const alvo=o.codigo?('OS '+o.codigo):null;
    const avisado=mensagemJaEnviada('pronto:'+o.id,MSG_PRAZO.pronto,agora)||(alvo&&(state.logs||[]).some(l=>l.acao==='Avisou cliente — carro pronto'&&l.alvo===alvo));
    if(!avisado) fila.prontos.push({chave:'pronto:'+o.id, o}); });
  // 2) orçamento mandado por link, sem resposta há 2 dias ou mais
  const porOS={}; (state.orcamentos||[]).forEach(x=>{ if(!porOS[x.ordem_id]||x.criado>porOS[x.ordem_id].criado) porOS[x.ordem_id]=x; });
  Object.values(porOS).forEach(x=>{ const o=ords.find(y=>y.id===x.ordem_id); if(!o||osStatus(o)!=='aguardando'||x.decisao) return;
    if(agora-(x.criado||0)<2*864e5) return; if(mensagemJaEnviada('orc:'+o.id,MSG_PRAZO.orc,agora)) return;
    fila.orcamentos.push({chave:'orc:'+o.id, o, link:x, dias:Math.floor((agora-x.criado)/864e5)}); });
  // 3) revisões vencidas ou vencendo nos próximos 7 dias
  (typeof construirRetornos==='function'?construirRetornos():[]).forEach(i=>{ if(!i.veiculo||!i.regra) return;
    if(!(i.st.tipo==='vencida'||(i.st.tipo==='proxima'&&i.st.dias<=7))) return;
    const chave='rev:'+i.veiculo.id+':'+i.regra.id; if(mensagemJaEnviada(chave,MSG_PRAZO.rev,agora)) return; fila.revisoes.push({chave, i}); });
  // 4) clientes sumidos (a regra de reativação já existente)
  (typeof clientesParaReativar==='function'?clientesParaReativar():[]).slice(0,15).forEach(r=>fila.reativar.push({chave:'reat:'+r.c.id, r}));
  fila.total=fila.prontos.length+fila.orcamentos.length+fila.revisoes.length+fila.reativar.length;
  return fila; }
function registrarMensagem(chave,alvo){ logAcao('Mensagem enviada', alvo||'', chave); }
async function msgEnviar(tipo,chave,a,b){
  if(tipo==='pronto'){ await avisarLiberado(a); registrarMensagem(chave,'Carro pronto'); }
  else if(tipo==='orc'){ await enviarOrcamentoLink(a); registrarMensagem(chave,'Lembrete de orçamento'); }
  else if(tipo==='rev'){ abrirZapId(a,b); registrarMensagem(chave,'Lembrete de revisão'); }
  else if(tipo==='reat'){ contatarReativar(a); return; } // a marca é gravada quando a mensagem sai, na janela da reativação
  salvar(); renderMensagens(); }
function msgFeito(tipo,chave,a){ if(tipo==='reat'){ const c=getCliente(a); if(c){ c.reativado_em=Date.now(); c.atualizado=Date.now(); salvar(); } }
  else registrarMensagem(chave,'Marcado como feito'); renderMensagens(); }
function renderMensagens(){ const box=document.getElementById('mensagensBox'); if(!box) return;
  if(ehMecRestrito()||!pode('editar')){ box.innerHTML='<div class="note empty-note">Sem permissão.</div>'; return; }
  const f=filaMensagens(toISO(hoje()));
  const linha=(tipo,chave,titulo,sub,a,b,rotulo)=>`<div class="row" style="flex-wrap:wrap;gap:8px"><div class="main"><div class="t">${titulo}</div><div class="s">${sub}</div></div>
    <div class="acts"><button class="btn sm green" onclick='msgEnviar("${tipo}","${chave}","${a}","${b||''}")'>📲 ${rotulo||'Enviar'}</button><button class="btn sm ghost" title="Já resolvi de outro jeito" onclick='msgFeito("${tipo}","${chave}","${a}")'>Feito</button></div></div>`;
  const veic=o=>{ const v=getVeiculo(o.veiculo_id); const c=v?getCliente(v.cliente_id):null; return {v,c,txt:esc((c&&c.nome)||'—')+' · '+esc(v?nomeVeiculo(v):'')+(v&&v.placa?' · '+esc(v.placa):'')}; };
  const grupo=(titulo,dica,itens)=>itens.length?`<div class="section-label">${titulo} <span style="font-weight:500;text-transform:none;letter-spacing:0;color:var(--muted2)">${dica}</span></div><div class="rows">${itens.join('')}</div>`:'';
  const h=[
    grupo('🚗 Carro pronto — avisar o cliente','('+f.prontos.length+')',f.prontos.map(x=>{ const d=veic(x.o); return linha('pronto',x.chave,d.txt,'Liberado'+(restanteOS(x.o)>0.005&&pode('valores')?' · falta receber '+moneyFmt(restanteOS(x.o)):''),x.o.id,'','Avisar'); })),
    grupo('📋 Orçamento sem resposta','(mandado há 2 dias ou mais)',f.orcamentos.map(x=>{ const d=veic(x.o); return linha('orc',x.chave,d.txt,'Link mandado há '+x.dias+' dia(s) · '+moneyFmt(x.link.total),x.o.id,'','Mandar de novo'); })),
    grupo('🔧 Revisão','(vencida ou vence em até 7 dias)',f.revisoes.map(x=>{ const i=x.i; const quando=i.st.tipo==='vencida'?'venceu há '+Math.abs(i.st.dias)+' dia(s)':'vence em '+i.st.dias+' dia(s)';
      return linha('rev',x.chave,esc((i.cliente&&i.cliente.nome)||'—')+' · '+esc(nomeVeiculo(i.veiculo))+(i.veiculo.placa?' · '+esc(i.veiculo.placa):''),esc(i.regra.nome)+' · '+quando,i.veiculo.id,i.regra.id); })),
    grupo('💛 Cliente sumido — reativar','(sem vir há '+reativacaoMeses()+' meses ou mais)',f.reativar.map(x=>linha('reat',x.chave,esc(x.r.c.nome),'Último serviço há '+x.r.meses+' mes(es)',x.r.c.id,'','Chamar'))),
  ].join('');
  box.innerHTML=`<div class="hint" style="margin:0 2px 10px">${f.total?f.total+' mensagem(ns) para mandar. Toque em Enviar: o WhatsApp abre com o texto pronto. Depois de enviar, a mensagem sai da lista.':'Tudo em dia: nenhuma mensagem para mandar agora. ✅'}</div>${h}`;
}
/* ---- Orçamento por link: a oficina manda, o cliente aprova ou recusa pelo celular ---- */
function podeMandarOrcamento(){ return ehAdmin()||(!ehMecRestrito()&&pode('editar')&&(pode('valores')||pode('receber'))); }
function linksDaOS(oid){ return (state.orcamentos||[]).filter(x=>x.ordem_id===oid).sort((a,b)=>(b.criado||0)-(a.criado||0)); }
function quandoBR(ts){ const d=new Date(ts||0); return fmtBR(d)+' às '+String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0'); }
function orcamentoLinkHtml(o,st){
  if(!podeMandarOrcamento()) return '';
  const ls=linksDaOS(o.id); const ult=ls[0];
  const resp=ls.find(x=>x.decisao);
  let h='';
  if(resp){ const ok=resp.decisao==='aprovado';
    h=`<div class="note" style="margin-top:8px;border-color:${ok?'var(--green)':'var(--amber)'}"><b style="color:${ok?'var(--green)':'var(--amber)'}">${ok?'✅ Cliente aprovou o orçamento pelo link':'⚠️ Cliente não aprovou o orçamento'}</b>
      <div class="s" style="margin-top:4px">${esc(resp.nome||'')} · ${quandoBR(resp.quando)} · ${moneyFmt(resp.total)}${!ok&&resp.motivo?'<br>Motivo: '+esc(resp.motivo):''}</div>
      ${!resp.visto?`<button class="btn sm ghost" style="margin-top:6px" onclick='marcarRespostaVista("${o.id}")'>Ok, visto</button>`:''}</div>`; }
  if(st==='aguardando'){
    const pend=ult&&!ult.decisao&&ult.expira>Date.now();
    h+=`<div class="form-actions" style="margin-top:8px;align-items:center"><button class="btn sm gold" onclick='enviarOrcamentoLink("${o.id}")'>📲 ${pend?'Mandar o link de novo':'Mandar orçamento para o cliente aprovar'}</button>
      ${pend?`<span class="hint" style="margin:0">Link enviado ${quandoBR(ult.criado)}${ult.criado_por_nome?' por '+esc(ult.criado_por_nome.split(' ')[0]):''} · aguardando resposta</span>`:''}</div>`; }
  return h; }
async function enviarOrcamentoLink(oid){ const o=getOS(oid); if(!o) return; const v=getVeiculo(o.veiculo_id); const c=v?getCliente(v.cliente_id):null;
  if(syncAgendado){ clearTimeout(syncTimer); await enviarMudancas(); } // o servidor precisa da OS como está na tela
  let d; try{ const r=await fetch(API+'/orcamento_link',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({ordem_id:oid})}); d=await r.json(); if(!r.ok||d.error) throw new Error(d.error||('http '+r.status)); }
  catch(e){ avisar(e.message,{tipo:'erro',titulo:'Não deu para gerar o link'}); return; }
  const emp=await carregarEmpresaCfg().catch(()=>null); const oficina=(emp&&(emp.fantasia||emp.razao))||'oficina';
  const nome=String((c&&c.nome)||'').split(' ')[0]; const carro=v?nomeVeiculo(v):'seu carro';
  const msg=`Olá${nome?' '+nome:''}! Aqui é da *${oficina}*. O orçamento do ${carro} está pronto: *${moneyFmt(d.total)}*.\n\nVeja os detalhes e aprove por aqui: ${d.url}\n\nQualquer dúvida é só responder esta mensagem.`;
  const n=zapDoCliente(c);
  logAcao('Mandou orçamento por link', o.codigo?('OS '+o.codigo):'OS', ((c&&c.nome)||'')+' · '+moneyFmt(d.total));
  if(n) window.open('https://wa.me/'+n+'?text='+encodeURIComponent(msg),'_blank');
  pedirTexto(n?'O WhatsApp foi aberto com a mensagem. Se precisar, copie o link abaixo.':'Cliente sem WhatsApp cadastrado. Copie o link e mande por outro meio.',{titulo:'Link do orçamento',valor:d.url,somenteLeitura:true});
  sincronizar(); }
async function marcarRespostaVista(oid){ try{ await fetch(API+'/orcamento_visto',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({ordem_id:oid})}); }catch(e){}
  (state.orcamentos||[]).forEach(x=>{ if(x.ordem_id===oid&&x.decisao) x.visto=Date.now(); }); refreshAtual(); }
function alertaRespostasOrcamento(){ if(!podeMandarOrcamento()) return '';
  const novas=(state.orcamentos||[]).filter(x=>x.decisao&&!x.visto).sort((a,b)=>(b.quando||0)-(a.quando||0)); if(!novas.length) return '';
  return `<div class="alert-lib" style="border-color:var(--green)"><div class="al-head" style="color:var(--green)">📲 ${novas.length===1?'Resposta de orçamento pelo link':novas.length+' respostas de orçamento pelo link'}</div>`+
    novas.slice(0,6).map(x=>{ const o=getOS(x.ordem_id); const v=o?getVeiculo(o.veiculo_id):null; const ok=x.decisao==='aprovado';
      return `<div class="al-row" onclick='go("os","${x.ordem_id}")'><div><div class="t">${ok?'✅ Aprovou':'⚠️ Não aprovou'} · ${esc(v?nomeVeiculo(v):'OS')}${v&&v.placa?' · '+esc(v.placa):''}</div><div class="s">${esc(x.nome||'')} · ${quandoBR(x.quando)} · ${moneyFmt(x.total)}${!ok&&x.motivo?' · '+esc(x.motivo):''}</div></div><span class="al-go">Ver ›</span></div>`; }).join('')+'</div>'; }
/* ---- Termo de serviço: o cliente lê, aceita e manda 3 fotos (documento na mão, frente e verso) pelo link ----
   O texto, o aceite e as fotos ficam no servidor (functions/_lib/termo.js). As fotos só o administrador abre. */
function termosDaOS(oid){ return (state.termos||[]).filter(t=>t.ordem_id===oid).sort((a,b)=>(b.criado||0)-(a.criado||0)); }
function termoPendente(t,agora){ return !t.aceito_em&&!t.cancelado&&!t.mudou&&(t.expira||0)>(agora||Date.now()); }
function termoHtml(o,st){
  if(!podeMandarOrcamento()) return '';
  const ts=termosDaOS(o.id).filter(t=>t.tipo!=='retirada'), aceitos=ts.filter(t=>t.aceito_em), ult=ts.find(t=>!t.cancelado&&!t.aceito_em), pend=ts.find(t=>termoPendente(t));
  const aberta=['aguardando','andamento','liberado'].includes(st);
  let h=retiradaHtml(o,st);
  if(!aceitos.length&&!aberta) return h;
  aceitos.forEach(t=>{ const alerta=t.cpf_confere===0||t.mudou; const cor=alerta?'var(--amber)':'var(--green)';
    h+=`<div class="note" style="white-space:normal;margin-top:8px;border-color:${cor}"><b style="color:${cor}">✅ Termo aceito pelo cliente</b>
      <div class="s" style="margin-top:4px">${esc(t.nome||'')} · ${quandoBR(t.aceito_em)} · ${moneyFmt(t.total)}${t.tem_fotos?' · com fotos':' · fotos apagadas'}</div>
      ${t.cpf_confere===0?'<div class="s" style="color:var(--amber);margin-top:4px">⚠️ O CPF digitado é diferente do cadastro. Confira quem aceitou.</div>':''}
      ${t.mudou?'<div class="s" style="color:var(--amber);margin-top:4px">⚠️ O serviço mudou depois deste aceite. Se precisar, mande um novo termo.</div>':''}
      <div class="form-actions" style="margin-top:6px"><button class="btn sm" onclick='abrirTermo("${t.id}")'>Ver comprovante</button>${!t.visto?`<button class="btn sm ghost" onclick='marcarTermoVisto("${o.id}")'>Ok, visto</button>`:''}</div></div>`; });
  if(aberta){ let aviso='';
    if(pend) aviso=`Termo enviado ${quandoBR(pend.criado)} · aguardando o cliente`;
    else if(ult&&ult.mudou) aviso='O serviço mudou: o link enviado não vale mais';
    else if(ult) aviso='O link enviado venceu';
    h+=`<div class="form-actions" style="margin-top:8px;align-items:center"><button class="btn sm ${aceitos.length||pend?'ghost':''}" onclick='abrirEnvioTermo("${o.id}")'>📝 ${aceitos.length?'Mandar novo termo':pend?'Mandar o termo de novo':'Mandar termo para o cliente aceitar'}</button>
      ${pend?`<button class="btn sm ghost" onclick='cancelarTermo("${pend.id}")'>Cancelar link</button>`:''}${aviso?`<span class="hint" style="margin:0">${aviso}</span>`:''}</div>`; }
  return h; }
// Termo de retirada do veículo: link (mesmo aceite com fotos) ou impresso para assinar no balcão.
const STATUS_RETIRADA=['aguardando','andamento','liberado','rejeitado','executado'];
function retiradaHtml(o,st){
  if(!STATUS_RETIRADA.includes(st)) return '';
  const ts=termosDaOS(o.id).filter(t=>t.tipo==='retirada'), aceito=ts.find(t=>t.aceito_em), pend=ts.find(t=>termoPendente(t)), ult=ts.find(t=>!t.cancelado&&!t.aceito_em);
  let h='';
  if(aceito){ const cor=aceito.cpf_confere===0?'var(--amber)':'var(--green)';
    h+=`<div class="note" style="white-space:normal;margin-top:8px;border-color:${cor}"><b style="color:${cor}">✅ Retirada autorizada pelo cliente</b>
      <div class="s" style="margin-top:4px">${esc(aceito.nome||'')} · ${quandoBR(aceito.aceito_em)}${aceito.tem_fotos?' · com fotos':' · fotos apagadas'}</div>
      ${aceito.cpf_confere===0?'<div class="s" style="color:var(--amber);margin-top:4px">⚠️ O CPF digitado é diferente do cadastro. Confira quem aceitou.</div>':''}
      <div class="form-actions" style="margin-top:6px"><button class="btn sm" onclick='abrirTermo("${aceito.id}")'>Ver comprovante</button>${!aceito.visto?`<button class="btn sm ghost" onclick='marcarTermoVisto("${o.id}")'>Ok, visto</button>`:''}</div></div>`; }
  const aviso=pend?`Termo de retirada enviado ${quandoBR(pend.criado)} · aguardando o cliente`:ult?'O link do termo de retirada venceu':'';
  h+=`<div class="form-actions" style="margin-top:8px;align-items:center"><button class="btn sm ghost" onclick='abrirEnvioTermo("${o.id}","retirada")'>🚗 Termo de retirada do veículo</button>
    ${pend?`<button class="btn sm ghost" onclick='cancelarTermo("${pend.id}")'>Cancelar link</button>`:''}${aviso?`<span class="hint" style="margin:0">${aviso}</span>`:''}</div>`;
  return h; }
function situacaoRetiradaPadrao(st){ return {rejeitado:'O cliente não autorizou o orçamento. Os reparos do orçamento não foram feitos.',aguardando:'O orçamento ainda não foi autorizado. Os reparos não foram feitos.',
  andamento:'O cliente pediu a retirada do veículo antes da conclusão do serviço.',liberado:'Os serviços autorizados foram concluídos.',executado:'Os serviços autorizados foram concluídos.'}[st]||''; }
function dadosRetirada(){ const como=val('rt_como'); return {tipo:'retirada',situacao:val('rt_sit'),como:como==='outro'?val('rt_como_outro'):como,quem:val('rt_quem'),valores:val('rt_val'),obs:val('rt_obs')}; }
async function termoPost(acao,corpo){ const r=await fetch(API+'/'+acao,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(corpo)}); const d=await r.json().catch(()=>({})); if(!r.ok||d.error) throw new Error(d.error||('http '+r.status)); return d; }
async function abrirEnvioTermo(oid,tipo){ const o=getOS(oid); if(!o) return;
  if(tipo==='retirada'){ const v=getVeiculo(o.veiculo_id), c=v?getCliente(v.cliente_id):null;
    openModal(`<h3>Termo de retirada do veículo</h3>
    <div class="note" style="white-space:normal">Duas formas: <b>imprimir</b> para assinar no balcão, ou <b>mandar o link</b> para o cliente autorizar a distância (nome, CPF e 3 fotos, igual ao termo de serviço). O termo sai no nome de <b>${esc((c&&c.nome)||'cliente')}</b>, titular do cadastro.</div>
    <div class="field"><label>Situação do serviço</label><textarea id="rt_sit" rows="2" maxlength="1500">${esc(situacaoRetiradaPadrao(osStatus(o)))}</textarea></div>
    <div class="field"><label>Como o veículo sai</label><select id="rt_como" onchange="document.getElementById('rt_como_outro').hidden=this.value!=='outro'"><option>De guincho (reboque), providenciado pelo cliente.</option><option>De guincho (reboque), providenciado pela oficina.</option><option>Dirigindo.</option><option value="outro">Outro (escrever)</option></select>
      <input id="rt_como_outro" maxlength="300" placeholder="Como o veículo sai" hidden style="margin-top:6px"></div>
    <div class="field"><label>Quem vai retirar (nome e documento, se não for o titular)</label><input id="rt_quem" maxlength="300" placeholder="Ex.: marido, João da Silva, CPF 000.000.000-00 · ou guincho da empresa X"></div>
    <div class="field"><label>Valores a pagar na retirada</label><input id="rt_val" maxlength="500" value="Nenhum valor a pagar."></div>
    <div class="field"><label>Observações (opcional)</label><textarea id="rt_obs" rows="2" maxlength="1500" placeholder="Ex.: carro sai desmontado; peças retiradas vão no porta-malas"></textarea></div>
    <div class="hint" style="margin:0 0 8px">Os defeitos que o mecânico anotou entram sozinhos no termo.</div>
    <div id="tm_previa"></div>
    <div class="form-actions"><button class="btn ghost" onclick="closeModal()">Cancelar</button><button class="btn ghost" onclick='previaTermo("${oid}","retirada")'>Ver como fica</button><button class="btn ghost" onclick='imprimirRetirada("${oid}")'>🖨️ Imprimir para assinar</button><button class="btn gold" id="tm_env" onclick='enviarTermo("${oid}","retirada")'>📲 Enviar pelo WhatsApp</button></div>`); return; }
  openModal(`<h3>Mandar termo de serviço</h3>
    <div class="note" style="white-space:normal">O cliente recebe um link, lê o termo, digita nome e CPF e tira 3 fotos: segurando o documento, frente e verso.</div>
    <div class="field"><label>Prazo combinado (opcional)</label><input id="tm_prazo" maxlength="200" placeholder="Ex.: pronto na sexta, 05/12, à tarde"></div>
    <div class="field"><label>Observações deste serviço (opcional)</label><textarea id="tm_obs" rows="3" maxlength="1500" placeholder="Ex.: cliente vai trazer a peça; carro com risco na porta"></textarea></div>
    <div id="tm_previa"></div>
    <div class="form-actions"><button class="btn ghost" onclick="closeModal()">Cancelar</button><button class="btn ghost" onclick='previaTermo("${oid}")'>Ver como fica</button><button class="btn gold" id="tm_env" onclick='enviarTermo("${oid}")'>📲 Enviar pelo WhatsApp</button></div>`); }
async function termoSincronizar(){ if(syncAgendado){ clearTimeout(syncTimer); await enviarMudancas(); } } // o servidor precisa da OS como está na tela
async function previaTermo(oid,tipo){ const box=document.getElementById('tm_previa'); if(!box) return; box.innerHTML='<div class="note">Montando o texto…</div>';
  try{ await termoSincronizar(); const d=await termoPost('termo_previa',tipo==='retirada'?{ordem_id:oid,...dadosRetirada()}:{ordem_id:oid,prazo:val('tm_prazo'),obs:val('tm_obs')});
    box.innerHTML=`<div class="note" style="white-space:pre-wrap;max-height:320px;overflow:auto">${esc(d.texto)}</div>`; }
  catch(e){ box.innerHTML=''; avisar(e.message,{tipo:'erro',titulo:'Termo de serviço'}); } }
async function enviarTermo(oid,tipo){ const ret=tipo==='retirada'; const o=getOS(oid); if(!o) return; const v=getVeiculo(o.veiculo_id); const c=v?getCliente(v.cliente_id):null;
  const bt=document.getElementById('tm_env'); if(bt) bt.disabled=true; const corpo=ret?{ordem_id:oid,...dadosRetirada()}:{ordem_id:oid,prazo:val('tm_prazo'),obs:val('tm_obs')}; let d;
  try{ await termoSincronizar(); d=await termoPost('termo_enviar',corpo); }
  catch(e){ if(bt) bt.disabled=false; avisar(e.message,{tipo:'erro',titulo:'Não deu para gerar o termo'}); return; }
  closeModal();
  const emp=await carregarEmpresaCfg().catch(()=>null); const oficina=(emp&&(emp.fantasia||emp.razao))||'oficina';
  const nome=String((c&&c.nome)||'').split(' ')[0]; const carro=v?nomeVeiculo(v):'seu carro';
  const msg=ret?`Olá${nome?' '+nome:''}! Aqui é da *${oficina}*. Segue o termo de retirada do ${carro}.\n\nLeia com calma e autorize por aqui: ${d.url}\n\nTenha um documento com foto em mãos (RG ou CNH). O link vale 7 dias. Qualquer dúvida é só responder esta mensagem.`:`Olá${nome?' '+nome:''}! Aqui é da *${oficina}*. Segue o termo do serviço do ${carro}.\n\nLeia com calma e confirme por aqui: ${d.url}\n\nTenha um documento com foto em mãos (RG ou CNH). O link vale 7 dias. Qualquer dúvida é só responder esta mensagem.`;
  const n=zapDoCliente(c);
  logAcao(ret?'Mandou termo de retirada':'Mandou termo de serviço', o.codigo?('OS '+o.codigo):'OS', (c&&c.nome)||'');
  if(n) window.open('https://wa.me/'+n+'?text='+encodeURIComponent(msg),'_blank');
  pedirTexto(n?'O WhatsApp foi aberto com a mensagem. Este link aparece só agora; se precisar, copie.':'Cliente sem WhatsApp cadastrado. Copie o link e mande por outro meio. Ele aparece só agora.',{titulo:'Link do termo',valor:d.url,somenteLeitura:true});
  sincronizar(); }
// Impresso para assinar no balcão: o mesmo texto do link, com espaço para as assinaturas.
async function imprimirRetirada(oid){ const o=getOS(oid); if(!o) return; const w=window.open('','_blank'); if(!w){ toast('Permita pop-ups para imprimir'); return; }
  w.document.write('<p style="font-family:sans-serif">Montando o termo…</p>'); let d;
  try{ await termoSincronizar(); d=await termoPost('termo_previa',{ordem_id:oid,...dadosRetirada()}); }
  catch(e){ w.close(); avisar(e.message,{tipo:'erro',titulo:'Termo de retirada'}); return; }
  const linha=(t)=>`<div style="flex:1;min-width:0;text-align:center"><div style="border-top:1px solid #111;padding-top:6px"><b>${t}</b></div><div style="margin-top:14px;text-align:left">Nome: ______________________________</div><div style="margin-top:10px;text-align:left">CPF: _______________________________</div></div>`;
  const corpo=d.texto.replace(/\n\n8\. MEUS DADOS E FOTOS[\s\S]*?(?=\n\nDeclaro)/,'').replace('Declaro que li','Declaro que li');
  w.document.open(); w.document.write(`<!DOCTYPE html><html lang="pt-BR"><head><meta charset="UTF-8"><title>Termo de retirada ${esc(o.codigo||'')}</title><style>${FICHA_CSS}</style></head><body>
    <div style="white-space:pre-wrap;line-height:1.45">${esc(corpo)}</div>
    <div style="margin-top:22px">Local e data: _________________________, ____ / ____ / ________</div>
    <div style="display:flex;gap:40px;margin-top:60px;break-inside:avoid;page-break-inside:avoid">${linha('Assinatura do cliente ou de quem retira')}${linha('Assinatura da oficina')}</div></body></html>`); w.document.close();
  logAcao('Imprimiu termo de retirada', o.codigo?('OS '+o.codigo):'OS', '');
  w.onload=()=>{ w.focus(); w.print(); }; setTimeout(()=>{ try{ w.focus(); w.print(); }catch(e){} },500); }
async function cancelarTermo(id){ if(!await perguntar('O cliente não vai mais conseguir aceitar por este link. Cancelar?',{titulo:'Cancelar link do termo',sim:'Cancelar link',perigo:true})) return;
  try{ await termoPost('termo_cancelar',{id}); (state.termos||[]).forEach(t=>{ if(t.id===id) t.cancelado=Date.now(); }); refreshAtual(); toast('Link cancelado'); }
  catch(e){ avisar(e.message,{tipo:'erro',titulo:'Termo de serviço'}); sincronizar(); } }
async function marcarTermoVisto(oid){ try{ await termoPost('termo_visto',{ordem_id:oid}); }catch(e){ avisar(e.message,{tipo:'erro'}); return; }
  (state.termos||[]).forEach(t=>{ if(t.ordem_id===oid&&t.aceito_em) t.visto=Date.now(); }); refreshAtual(); }
function alertaTermos(){ if(!podeMandarOrcamento()) return '';
  const novos=(state.termos||[]).filter(t=>t.aceito_em&&!t.visto&&getOS(t.ordem_id)).sort((a,b)=>b.aceito_em-a.aceito_em);
  const lim=Date.now()-5*365.25*864e5, velhos=ehAdmin()?(state.termos||[]).filter(t=>t.tem_fotos&&t.aceito_em&&t.aceito_em<lim):[];
  if(!novos.length&&!velhos.length) return '';
  return `<div class="alert-lib" style="border-color:var(--green)"><div class="al-head" style="color:var(--green)">📝 Termo de serviço</div>`+
    novos.slice(0,6).map(t=>{ const o=getOS(t.ordem_id), v=o?getVeiculo(o.veiculo_id):null;
      return `<div class="al-row" onclick='go("os","${t.ordem_id}")'><div><div class="t">✅ ${t.tipo==='retirada'?'Autorizou a retirada':'Aceitou'} · ${esc(v?nomeVeiculo(v):'OS')}${v&&v.placa?' · '+esc(v.placa):''}</div><div class="s">${esc(t.nome||'')} · ${quandoBR(t.aceito_em)}${t.cpf_confere===0?' · ⚠️ CPF diferente do cadastro':''}</div></div><span class="al-go">Ver ›</span></div>`; }).join('')+
    velhos.slice(0,6).map(t=>`<div class="al-row" onclick='abrirTermo("${t.id}")'><div><div class="t">🗓️ Fotos guardadas há mais de 5 anos</div><div class="s">${esc(t.nome||'')} · decida se apaga</div></div><span class="al-go">Ver ›</span></div>`).join('')+'</div>'; }
let termoAberto=null;
async function abrirTermo(id){ openModal('<div class="note">Abrindo o comprovante…</div>');
  try{ const r=await fetch(API+'/termo_ver?id='+encodeURIComponent(id)); const d=await r.json(); if(!r.ok||d.error) throw new Error(d.error||('http '+r.status)); termoAberto=d.termo; }
  catch(e){ closeModal(); avisar(e.message,{tipo:'erro',titulo:'Termo de serviço'}); return; }
  const t=termoAberto, nomes={selfie:'Segurando o documento',frente:'Frente',verso:'Verso'};
  const fotos=t.fotos.length?(ehAdmin()?`<div style="display:flex;gap:8px;flex-wrap:wrap">${t.fotos.map(f=>`<div style="text-align:center"><img src="${termoFotoUrl(t.id,f.qual)}" alt="${nomes[f.qual]}" style="width:140px;height:140px;object-fit:contain;background:#000;border-radius:8px;cursor:pointer" onclick='window.open("${termoFotoUrl(t.id,f.qual)}","_blank")'><div style="font-size:var(--fs-sm);color:var(--muted);margin-top:4px">${nomes[f.qual]}</div></div>`).join('')}</div>`
      :'<div class="hint">🔒 As 3 fotos estão guardadas. Só o administrador abre.</div>')
    :`<div class="hint">${t.fotos_apagadas_em?'Fotos apagadas em '+quandoBR(t.fotos_apagadas_em)+' por '+esc(t.fotos_apagadas_por||'')+'.':'Sem fotos.'}</div>`;
  openModal(`<h3>Comprovante do ${t.tipo==='retirada'?'termo de retirada':'termo'}${t.codigo?' · OS '+esc(t.codigo):''}</h3>
    <div class="panel"><div class="kv">${termoDados(t).map(([k,v])=>`<span class="k">${k}</span><span class="v" style="min-width:0;overflow-wrap:anywhere">${esc(v)}</span>`).join('')}</div></div>
    <div class="section-label">Fotos</div>${fotos}
    <div class="section-label">Texto que o cliente aceitou</div><div class="note" style="white-space:pre-wrap;max-height:260px;overflow:auto">${esc(t.texto)}</div>
    <div class="form-actions">${ehAdmin()&&t.fotos.length?`<button class="btn ghost" style="color:var(--red)" onclick='apagarFotosTermo("${t.id}")'>Excluir fotos</button>`:''}<button class="btn ghost" onclick="closeModal()">Fechar</button><button class="btn gold" onclick="imprimirTermo()">🖨️ Imprimir / PDF</button></div>`); }
function termoFotoUrl(id,qual){ return location.origin+API+'/termo_foto?id='+encodeURIComponent(id)+'&qual='+qual; }
function termoCpf(c){ const d=String(c||''); return d.length===11?d.slice(0,3)+'.'+d.slice(3,6)+'.'+d.slice(6,9)+'-'+d.slice(9):d; }
function termoDados(t){ return [['Aceito por',t.nome||''],['CPF',termoCpf(t.cpf)+(t.cpf_confere===1?' (igual ao cadastro)':t.cpf_confere===0?' (DIFERENTE do cadastro)':' (cadastro sem CPF para comparar)')],
  ['Data e hora',new Date(t.aceito_em).toLocaleString('pt-BR',{timeZone:'America/Sao_Paulo'})+' (horário de Brasília)'],...(t.tipo==='retirada'?[['Tipo','Termo de retirada do veículo']]:[['Valor',moneyFmt(t.total)]]),['Internet (IP)',t.ip||'não informado'],['Aparelho',t.aparelho||''],
  ['Link enviado por',(t.criado_por_nome||'')+' em '+quandoBR(t.criado)],['Código do texto',t.texto_hash],['Conferência',t.integro?'O texto é o mesmo que o cliente aceitou':'ATENÇÃO: o texto foi alterado depois do aceite']]; }
function imprimirTermo(){ const t=termoAberto; if(!t) return; const w=window.open('','_blank'); if(!w){ toast('Permita pop-ups para imprimir'); return; }
  const nomes={selfie:'Segurando o documento',frente:'Documento: frente',verso:'Documento: verso'};
  const fotos=ehAdmin()&&t.fotos.length?`<h2>Fotos enviadas pelo cliente</h2><div style="display:flex;gap:12px;flex-wrap:wrap;page-break-inside:avoid">${t.fotos.map(f=>`<div><img src="${termoFotoUrl(t.id,f.qual)}" style="max-width:56mm;max-height:70mm;border:1px solid #ccc"><div class="muted">${nomes[f.qual]}</div></div>`).join('')}</div>
    <h2>Código de cada foto (SHA-256)</h2>${t.fotos.map(f=>`<div class="kv" style="word-break:break-all"><b>${nomes[f.qual]}</b> ${esc(f.sha256)}</div>`).join('')}`:'';
  w.document.write(`<!DOCTYPE html><html lang="pt-BR"><head><meta charset="UTF-8"><title>Termo ${esc(t.codigo||'')} ${esc(t.nome||'')}</title><style>${FICHA_CSS}</style></head><body>
    <div style="white-space:pre-wrap">${esc(t.texto)}</div><h2>Registro do aceite</h2>${termoDados(t).map(([k,v])=>`<div class="kv" style="word-break:break-word"><b>${k}</b> ${esc(v)}</div>`).join('')}${fotos}</body></html>`); w.document.close();
  w.onload=()=>{ w.focus(); w.print(); }; }
async function apagarFotosTermo(id){
  if(!await perguntar('As 3 fotos somem do sistema e não dá para recuperar por aqui. O termo, o nome, o CPF e a data continuam. As cópias que já estão no backup do computador precisam ser apagadas à parte.',{titulo:'Excluir as fotos?',sim:'Excluir fotos',perigo:true})) return;
  try{ await termoPost('termo_apagar_fotos',{id}); (state.termos||[]).forEach(t=>{ if(t.id===id) t.tem_fotos=false; }); closeModal(); refreshAtual(); toast('Fotos excluídas'); }
  catch(e){ avisar(e.message,{tipo:'erro',titulo:'Termo de serviço'}); } }
let termoModeloPadrao='';
async function abrirModeloTermo(){ if(!ehAdmin()) return; openModal('<div class="note">Carregando…</div>'); let d;
  try{ const r=await fetch(API+'/termo_modelo'); d=await r.json(); if(!r.ok||d.error) throw new Error(d.error||('http '+r.status)); }
  catch(e){ closeModal(); avisar(e.message,{tipo:'erro'}); return; }
  termoModeloPadrao=d.padrao;
  openModal(`<h3>Texto do termo de serviço</h3>
    <div class="note" style="white-space:normal">Os campos entre chaves são trocados pelos dados da OS: ${d.campos.map(k=>'<b>{'+k+'}</b>').join(' ')}. Mudar aqui vale só para os próximos termos. Peça a um advogado para revisar o texto.</div>
    <div class="field"><textarea id="tm_modelo" rows="18">${esc(d.modelo)}</textarea></div>
    <div class="form-actions"><button class="btn ghost" onclick="document.getElementById('tm_modelo').value=termoModeloPadrao">Voltar ao texto original</button><button class="btn ghost" onclick="closeModal()">Cancelar</button><button class="btn gold" onclick="salvarModeloTermo()">Salvar texto</button></div>`); }
async function salvarModeloTermo(){ try{ await termoPost('termo_modelo',{modelo:val('tm_modelo')}); closeModal(); toast('Texto salvo'); logAcao('Alterou o texto do termo de serviço','',''); }
  catch(e){ avisar(e.message,{tipo:'erro',titulo:'Texto do termo'}); } }
async function avisarLiberado(oid){ const o=getOS(oid); if(!o) return; const v=getVeiculo(o.veiculo_id); const c=v?getCliente(v.cliente_id):null; const n=zapDoCliente(c); if(!n){ toast('Cliente sem WhatsApp cadastrado'); return; } if(typeof logAcao==='function') logAcao('Avisou cliente — carro pronto', o.codigo?('OS '+o.codigo):'OS', (c&&c.nome)||''); let msg=msgLiberado(o); const resta=restanteOS(o);
  if(resta>0.005){ const emp=await carregarEmpresaCfg().catch(()=>null); if(emp&&emp.chavePix){ try{ msg+='\n\nSe preferir, já pode pagar por Pix ('+moneyFmt(resta)+'). Copie o código abaixo e cole no app do seu banco, em Pix copia e cola:\n\n'+pixCodigo({chave:emp.chavePix, nome:emp.fantasia||emp.razao, cidade:emp.xMun, valor:resta, txid:o.codigo?'OS'+o.codigo:''}); }catch(e){} } }
  window.open('https://wa.me/'+n+'?text='+encodeURIComponent(msg),'_blank'); }
function contatarReativar(cid){ const c=getCliente(cid); if(!c) return; const n=zapDoCliente(c); if(!n){ toast('Cliente sem WhatsApp'); return; }
  openModal(`<h3>Reativar — ${esc(c.nome)}</h3><p class="sub">Escolha o mimo e envie a mensagem carinhosa.</p>
    <div class="field"><label>Brinde de cortesia</label><select id="reatBrinde">
      <option value="uma lavagem completa por nossa conta">Lavagem cortesia</option>
      <option value="um rodízio de rodas por nossa conta">Rodízio de rodas</option>
      <option value="uma checagem gratuita de segurança (freios, pneus e suspensão)">Check-up de segurança grátis</option>
      <option value="um mimo especial preparado para você">Outro mimo</option></select></div>
    <div class="form-actions"><button class="btn green" onclick='enviarReativar("${cid}")'>📲 Enviar WhatsApp</button>
      <button class="btn ghost" onclick="descartarModal()">Cancelar</button></div>`);
}
function enviarReativar(cid){ const c=getCliente(cid); const n=zapDoCliente(c); if(!n){ toast('Cliente sem WhatsApp'); return; }
  const brinde=val('reatBrinde')||'um mimo especial'; const nome=(c.nome||'').split(' ')[0];
  const tmpl=(state.config&&state.config.msg_reativacao)||CONFIG_PADRAO.msg_reativacao;
  const msg=tmpl.replace(/{nome}/g,nome).replace(/{brinde}/g,brinde);
  window.open('https://wa.me/'+n+'?text='+encodeURIComponent(msg),'_blank'); if(c){ c.reativado_em=Date.now(); c.atualizado=Date.now(); if(typeof logAcao==='function') logAcao('Enviou brinde de reativação', c.nome||'', brinde); salvar(); } closeModal(); refreshAtual(); toast('Mensagem enviada — movido para "já contatados" ✓'); }
function chev(){ return '<span class="chev"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 18l6-6-6-6" stroke-linecap="round" stroke-linejoin="round"/></svg></span>'; }

function servicosFlat(){ const out=[]; state.ordens.forEach(o=>{ if(!osExecutada(o)) return; (o.itens||[]).forEach(i=>{ let rid=i.regra_id; if(!rid){ const r=regraPorNome(i.nome); rid=r?r.id:null; } if(rid) out.push({veiculo_id:o.veiculo_id,regra_id:rid,km:o.km,data:o.data}); }); }); return out; }

/* ==================================================================
   PREVISÃO
================================================================== */
function kmPorDia(v){
  if(v.media_km_mes&&Number(v.media_km_mes)>0) return Number(v.media_km_mes)/30;
  const os=ordensDe(v.id).filter(o=>o.km!=null&&o.data).sort((a,b)=>a.data.localeCompare(b.data));
  if(os.length>=2){ const f=os[0],l=os[os.length-1]; const dias=diasEntre(f.data,l.data),dkm=+l.km-+f.km; if(dias>0&&dkm>0) return dkm/dias; }
  return (Number(state.config.media_km_mes_padrao)||1000)/30;
}
function previsao(v,reg,km,data){ const kmDia=kmPorDia(v); const datas=[]; let kmPrevisto=null;
  if(reg.km>0){ kmPrevisto=+km+ +reg.km; if(kmDia>0) datas.push(addDias(parseISO(data),reg.km/kmDia)); }
  if(reg.meses>0) datas.push(addMeses(parseISO(data),reg.meses));
  return {kmPrevisto, dataPrevista:datas.length?new Date(Math.min(...datas.map(d=>d.getTime()))):null, kmDia}; }
function status(dp){ const j=Number(state.config.janela_dias)||30; if(!dp) return {tipo:'sem',dias:null};
  const dias=Math.round((dp-hoje())/86400000); if(dias<0) return {tipo:'vencida',dias}; if(dias<=j) return {tipo:'proxima',dias}; return {tipo:'emdia',dias}; }

function retornosDoVeiculo(vid){
  const v=getVeiculo(vid); const ultimos={};
  servicosFlat().filter(s=>s.veiculo_id===vid).forEach(s=>{ if(!ultimos[s.regra_id]||s.data>ultimos[s.regra_id].data) ultimos[s.regra_id]=s; });
  return Object.entries(ultimos).map(([rid,s])=>{ const r=getRegra(rid); if(!r) return null; const p=previsao(v,r,s.km,s.data); return {regra:r,prev:p,st:status(p.dataPrevista)}; })
    .filter(Boolean).sort((a,b)=>(a.prev.dataPrevista?.getTime()||9e15)-(b.prev.dataPrevista?.getTime()||9e15));
}
function construirRetornos(){
  const ultimos={};
  servicosFlat().forEach(s=>{ const k=s.veiculo_id+'|'+s.regra_id; if(!ultimos[k]||s.data>ultimos[k].data) ultimos[k]=s; });
  const itens=[];
  Object.values(ultimos).forEach(s=>{ const v=getVeiculo(s.veiculo_id); if(!v) return; const r=getRegra(s.regra_id); if(!r) return;
    const c=getCliente(v.cliente_id); const p=previsao(v,r,s.km,s.data); const st=status(p.dataPrevista);
    if(st.tipo==='vencida'||st.tipo==='proxima') itens.push({cliente:c,veiculo:v,regra:r,prev:p,st}); });
  itens.sort((a,b)=>a.st.dias-b.st.dias); return itens;
}

/* ==================================================================
   WHATSAPP
================================================================== */
function montarMensagem(it){ const km=it.prev.kmPrevisto!=null?nfmt(it.prev.kmPrevisto):'—';
  return (state.config.msg||CONFIG_PADRAO.msg).replaceAll('{cliente}',it.cliente?.nome||'').replaceAll('{veiculo}',nomeVeiculo(it.veiculo))
    .replaceAll('{placa}',it.veiculo.placa||'').replaceAll('{servico}',it.regra.nome).replaceAll('{data}',fmtBR(it.prev.dataPrevista)).replaceAll('{km}',km); }
function itemDe(vid,rid){ const v=getVeiculo(vid),r=getRegra(rid),c=getCliente(v.cliente_id);
  const s=servicosFlat().filter(x=>x.veiculo_id===vid&&x.regra_id===rid).sort((a,b)=>b.data.localeCompare(a.data))[0];
  return {cliente:c,veiculo:v,regra:r,prev:previsao(v,r,s.km,s.data)}; }
function abrirZapId(vid,rid){ const it=itemDe(vid,rid); const n=zapDoCliente(it.cliente);
  if(!n){ toast('Cliente sem WhatsApp'); return; } window.open('https://wa.me/'+n+'?text='+encodeURIComponent(montarMensagem(it)),'_blank'); }
function verMensagem(vid,rid){ const it=itemDe(vid,rid);
  openModal(`<h3>Mensagem de lembrete</h3><p class="sub">Confira antes de enviar.</p><textarea rows="8" readonly>${esc(montarMensagem(it))}</textarea>
    <div class="form-actions" style="margin-top:14px"><button class="btn green" onclick='abrirZapId("${vid}","${rid}"); closeModal()'>Abrir no WhatsApp</button>
    <button class="btn ghost" onclick="closeModal()">Fechar</button></div>`); }

/* ==================================================================
   NAVEGAÇÃO EM CAMADAS
================================================================== */
const VIEWS=[
  {id:'painel',label:'Painel',icon:'M4 13h6v7H4zM14 4h6v16h-6zM4 4h6v6H4z'},
  {id:'ordens',label:'Ordens',icon:'M14 6l4 4m-9 9l-6 1 1-6 11-11 5 5-11 11z'},
  {id:'clientes',label:'Clientes',icon:'M16 21v-2a4 4 0 00-8 0v2M12 11a4 4 0 100-8 4 4 0 000 8z'},
  {id:'financeiro',label:'Financeiro',icon:'M12 1v22M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6'},
  {id:'mais',label:'Mais',icon:'M5 12h1M11.5 12h1M18 12h1'},
];
const TABS=['painel','ordens','clientes','financeiro','mais'];
let histStack=[{screen:'painel',param:null}];
function telaPai(name){ if(name==='agenda') return 'ordens'; if(name==='mensagens') return 'painel'; if(['veiculos','regras','equipe','config','boletos','fornecedores','notas_compra','estoque','fiscal','relatorios','contas_pagar','auditoria','lixeira'].includes(name)) return 'mais'; if(name==='servicos') return 'painel'; return name; }
function showScreen(name){
  document.querySelectorAll('.screen').forEach(s=>s.classList.toggle('active',s.dataset.screen===name));
  const tabHi = TABS.includes(name)?name:telaPai(name);
  document.querySelectorAll('#topnav button,#tabbar button').forEach(b=>b.classList.toggle('active',b.dataset.go===tabHi));
}
const RENDER={painel:renderPainel,clientes:renderClientes,veiculos:renderVeiculos,ordens:renderOrdens,regras:renderRegras,config:carregarConfig,
  financeiro:renderFinanceiroScreen, equipe:renderEquipe, mais:renderMais, servicos:renderServicos, boletos:renderBoletosReceber, fornecedores:renderFornecedores, notas_compra:renderNotasCompra, estoque:renderEstoque, fiscal:renderFiscal, relatorios:renderRelatorios, contas_pagar:renderContasPagar, auditoria:renderAuditoria, lixeira:renderLixeira, agenda:()=>renderAgenda(), mensagens:renderMensagens,
  cliente:p=>renderClienteDet(p), veiculo:p=>renderVeiculoDet(p), os:p=>renderOsDet(p)};
function render(screen,param,keepScroll){ const y=window.scrollY||window.pageYOffset||0; showScreen(screen); (RENDER[screen]||(()=>{}))(param); if(keepScroll){ window.scrollTo({top:y}); } else { window.scrollTo({top:0,behavior:'smooth'}); } }
function goTab(name){ histStack=[{screen:name,param:null}]; render(name,null); }
function go(screen,param){ histStack.push({screen,param}); render(screen,param,false); }
function back(){ histStack.pop(); const p=histStack[histStack.length-1]||{screen:'painel',param:null}; render(p.screen,p.param); }
function refreshAtual(){ const p=histStack[histStack.length-1]||{screen:'painel'}; render(p.screen,p.param,true); }
function montarNav(){
  const top=document.getElementById('topnav'),tab=document.getElementById('tabbar'); top.innerHTML=''; tab.innerHTML='';
  const podeMais = ehAdmin() || ['veiculos','regras','fornecedores','boletos','config','acessos','auditoria','importar'].some(t=>telaLiberada(t));
  let views = VIEWS.filter(v=> v.id==='mais' ? podeMais : telaLiberada(v.id));
  if(!views.length) views = VIEWS.filter(v=>v.id==='ordens');
  tab.classList.toggle('solo', views.length===1);
  views.forEach((v,i)=>{
    const b=document.createElement('button'); b.dataset.go=v.id; b.textContent=v.label; if(!i)b.classList.add('active'); b.onclick=()=>goTab(v.id); top.appendChild(b);
    const t=document.createElement('button'); t.dataset.go=v.id;
    const rotulo = (views.length===1 && v.id==='ordens') ? 'Ordens de Serviço' : v.label;
    const nLib = v.id==='painel' ? (state.ordens||[]).filter(o=>osStatus(o)==='liberado').length : 0;
    t.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="'+v.icon+'"/></svg><span>'+rotulo+(nLib?' <span class="nav-badge">'+nLib+'</span>':'')+'</span>';
    if(!i)t.classList.add('active'); t.onclick=()=>goTab(v.id); tab.appendChild(t);
  });
  garantirRegras();
  if(typeof aplicarBadgeMais==='function') aplicarBadgeMais();
  atualizarRegrasList();
}
function souMecanico(){ return usuarioAtual ? (usuarioAtual.mecanico_id||'') : ''; }
function modoMecRestrito(v){ if(v===false||v===0) return false; if(v==null) return true;
  const s=String(v).trim().toLowerCase(); if(s===''||s==='1'||s==='1.0'||s==='true'||s==='sim') return true;
  if(s==='0'||s==='0.0'||s==='false'||s==='nao'||s==='não'||s==='off'||Number(s)===0) return false; return true; }
function ehMecanico(){ if(!usuarioAtual) return false; if(usuarioAtual.papel==='admin') return false; return !!permAtual().modo_mec; }
function ehGestor(){ if(ehAdmin()) return true; return !!permAtual().saldos; }
function garantirRegras(){ if(!state.regras || !state.regras.length){ state.regras=REGRAS_PADRAO.map(r=>({...r})); if(typeof lastSnapshot!=='undefined'&&lastSnapshot) lastSnapshot.regras=state.regras.map(r=>({...r})); cacheSave(); } }
function catalogoOS(){ const serv=state.regras.map(r=>({nome:r.nome,preco:r.preco||null})); const pec=(state.pecas||[]).map(p=>({nome:p.nome,preco:p.preco||0})); return [...pec,...serv]; }
function atualizarRegrasList(){ const dl=document.getElementById('regrasList'); if(dl) dl.innerHTML=catalogoOS().map(r=>`<option value="${esc(r.nome)}">`).join(''); }
function pecaPorNome(nome){ const n=(nome||'').trim().toLowerCase(); const p=(state.pecas||[]).find(p=>p.nome.toLowerCase()===n); if(p) return p; const r=(state.regras||[]).find(r=>r.nome.toLowerCase()===n && r.preco); return r?{nome:r.nome,preco:r.preco}:null; }

/* ==================================================================
   PAINEL
================================================================== */
function prevencaoGlobal(){
  const r={vencida:[],proxima:[],verificar:[],nV:0,nP:0,nVer:0};
  state.veiculos.forEach(v=>{ if(!v.entrevista) return; const f=fichaPrevencao(v.id);
    if(f.vencidos.length){ r.vencida.push({v,n:f.vencidos.length}); r.nV+=f.vencidos.length; }
    if(f.proximos.length){ r.proxima.push({v,n:f.proximos.length}); r.nP+=f.proximos.length; }
    if(f.verificar.length){ r.verificar.push({v,n:f.verificar.length}); r.nVer+=f.verificar.length; }
  });
  return r;
}
function abrirPrevGlobal(status){
  const gp=prevencaoGlobal(); const lista=gp[status]||[];
  if(!lista.length){ toast('Nada nesta categoria'); return; }
  if(lista.length===1){ openPrevencao(lista[0].v.id, status); return; }
  const rows=lista.sort((a,b)=>b.n-a.n).map(({v,n})=>{ const c=getCliente(v.cliente_id);
    return `<div class="row click" onclick='openPrevencao("${v.id}","${status}","${status}")'>
      <div class="main"><div class="t">${esc(nomeVeiculo(v))} <span class="plate">${esc(v.placa||'—')}</span></div>
      <div class="s">${esc(c?.nome||'—')} · ${n} item(ns)</div></div>${chev()}</div>`; }).join('');
  const titulo=status==='vencida'?'Vencidos':status==='proxima'?'Próximos':'Verificar';
  const comZap=lista.filter(({v})=>zapDoCliente(getCliente(v.cliente_id))).length;
  openModal(`<h3>${titulo} — ${lista.length} veículos</h3><p class="sub">Toque num veículo para ver os itens, ou envie no WhatsApp para todos.</p>
    ${comZap?`<button class="btn green" style="width:100%; justify-content:center; margin-bottom:12px" onclick='enviarLotePrev("${status}")'>Enviar no WhatsApp para todos (${comZap})</button>`:''}
    <div class="rows">${rows}</div>
    <div class="form-actions" style="margin-top:14px"><button class="btn ghost" onclick="closeModal()">Fechar</button></div>`);
}
/* ---- Envio em lote pausado, com saudação variada (anti-spam) ---- */
const SAUDACOES=[ n=>`Olá ${n}! 😊`, n=>`Oi ${n}, tudo bem?`, n=>`Olá, ${n}! Espero que esteja bem.`, n=>`${cumprimentoHora()}, ${n}!`, n=>`Oi ${n}! 👋`, n=>`Olá ${n}, aqui é da 3M Centro Automotivo.` ];
function cumprimentoHora(){ const h=new Date().getHours(); return h<12?'Bom dia':h<18?'Boa tarde':'Boa noite'; }
function saudacaoVariada(nome){ return SAUDACOES[Math.floor(Math.random()*SAUDACOES.length)](nome||'tudo bem'); }
function msgLotePrev(vid,status){ const c=getCliente(getVeiculo(vid).cliente_id); const nome=(c?.nome||'').split(' ')[0];
  const tipo=status==='vencida'?'vencidos':status==='proxima'?'proximos':'verificar';
  return saudacaoVariada(nome)+'\n\n'+textoFicha(vid,tipo); }
let filaZap=[], filaIdx=0, filaStatus=null, filaTick=null, filaCooldown=0, zapWin=null, filaPausado=false;
function urlZap(item){ return 'https://web.whatsapp.com/send?phone='+item.num+'&text='+encodeURIComponent(item.msg); }
function enviarLotePrev(status){
  const gp=prevencaoGlobal();
  const arr=(gp[status]||[]).map(x=>{ const c=getCliente(x.v.cliente_id); return {v:x.v, num:zapDoCliente(c)}; }).filter(x=>x.num);
  if(!arr.length){ toast('Nenhum cliente com WhatsApp nesta lista'); return; }
  filaStatus=status; filaIdx=0; filaCooldown=0; filaPausado=false; zapWin=null; clearInterval(filaTick);
  filaZap=arr.map(x=>({vid:x.v.id, num:x.num, msg:msgLotePrev(x.v.id,status)}));
  telaInicioFila();
}
function telaInicioFila(){
  openModal(`<h3>Envio automático — ${filaZap.length} clientes</h3>
    <p class="sub">No computador, vou abrir o WhatsApp Web e <b>trocar de conversa sozinho a cada ~10 segundos</b>. Em cada conversa é só conferir e tocar em enviar (▶).</p>
    <div class="hint">O WhatsApp exige que você toque em enviar em cada conversa — isso nenhum site faz sozinho. Mas a troca de conversa daqui em diante é automática. Deixe a janela do WhatsApp visível ao lado.</div>
    <div class="form-actions" style="margin-top:14px">
      <button class="btn green" onclick="iniciarFilaZap()">Iniciar envios</button>
      <button class="btn ghost" onclick="pararFilaZap()">Cancelar</button></div>`);
}
function iniciarFilaZap(){
  zapWin=window.open(urlZap(filaZap[0]),'zap3m');
  if(!zapWin){ toast('Permita pop-ups para o envio automático'); return; }
  filaIdx=0; filaCooldown=10; filaPausado=false; renderFilaZap(); startTickFila();
}
function startTickFila(){ clearInterval(filaTick); filaTick=setInterval(()=>{ if(filaPausado) return; filaCooldown--; if(filaCooldown<=0) avancarFila(); else renderFilaZap(); },1000); }
function avancarFila(){
  filaIdx++;
  if(filaIdx>=filaZap.length){ clearInterval(filaTick); renderFilaZap(); return; }
  const item=filaZap[filaIdx];
  if(zapWin && !zapWin.closed){ zapWin.location.href=urlZap(item); filaCooldown=10; renderFilaZap(); }
  else { filaPausado=true; renderFilaZap(); }
}
function renderFilaZap(){
  const n=filaZap.length;
  if(filaIdx>=n){ openModal(`<h3>Envios concluídos 🎉</h3><p class="sub">${n} conversa(s) foram abertas no WhatsApp. Confirme se cada mensagem foi enviada.</p><div class="form-actions"><button class="btn gold" onclick="pararFilaZap()">Fechar</button></div>`); return; }
  const item=filaZap[filaIdx]; const v=getVeiculo(item.vid); const c=getCliente(v.cliente_id);
  const nome=esc((c?.nome||'').split(' ')[0]||'cliente');
  const linha = filaPausado
    ? `<button class="btn green" onclick="retomarFilaZap()">Retomar — abrir ${nome}</button>`
    : `<div class="hint" style="margin:0">Próxima conversa em <b>${filaCooldown}s</b>… ${filaIdx+1<n?'':'(última)'}</div>`;
  openModal(`<h3>Enviando — ${filaIdx+1} de ${n}</h3>
    <p class="sub">Agora: <b>${esc(c?.nome||'')}</b> · ${esc(nomeVeiculo(v))} ${esc(v.placa||'')}</p>
    <div class="hint">Confira no WhatsApp e toque em enviar (▶). ${filaPausado?'A janela foi fechada — clique em Retomar.':'A próxima abre sozinha.'}</div>
    ${linha}
    <div class="form-actions" style="margin-top:12px; flex-wrap:wrap">
      ${filaPausado?'':'<button class="btn ghost" onclick="pausarFilaZap()">Pausar</button>'}
      <button class="btn ghost" onclick="pularFilaZap()">Pular</button>
      <button class="btn ghost" onclick="pararFilaZap()">Parar tudo</button></div>`);
}
function pausarFilaZap(){ filaPausado=true; renderFilaZap(); }
function retomarFilaZap(){ const item=filaZap[filaIdx];
  if(!zapWin||zapWin.closed){ zapWin=window.open(urlZap(item),'zap3m'); if(!zapWin){ toast('Permita pop-ups'); return; } }
  else zapWin.location.href=urlZap(item);
  filaPausado=false; filaCooldown=10; renderFilaZap(); startTickFila(); }
function pularFilaZap(){
  filaIdx++;
  if(filaIdx>=filaZap.length){ clearInterval(filaTick); renderFilaZap(); return; }
  const item=filaZap[filaIdx];
  if(zapWin && !zapWin.closed){ zapWin.location.href=urlZap(item); filaCooldown=10; filaPausado=false; renderFilaZap(); startTickFila(); }
  else { filaPausado=true; renderFilaZap(); }
}
function pararFilaZap(){ clearInterval(filaTick); filaZap=[]; filaIdx=0; filaCooldown=0; filaPausado=false; closeModal(); }
function leadsPendentes(){ return state.clientes.filter(c=>c.lead==='novo').sort((a,b)=>(a.criado||0)-(b.criado||0)); }
function atualizarLeadBadge(){ const n=leadsPendentes().length; const pill=document.getElementById('leadPill'); if(!pill) return;
  if(n>0){ pill.style.display='inline-flex'; pill.textContent='🔔 '+n; pill.title=n+' novo(s) cadastro(s) do site para contatar'; } else pill.style.display='none'; }
function renderLeads(){
  const box=document.getElementById('leadsBox'); if(!box) return;
  const leads=leadsPendentes();
  if(!leads.length){ box.innerHTML=`<div class="lead-vazio">✅ Nenhum cadastro do site pendente</div>`; return; }
  const linhas=leads.map(c=>{ const vs=veiculosDe(c.id); const carro=vs[0]?(nomeVeiculo(vs[0])+(vs[0].cambio?(' · '+vs[0].cambio):'')):'sem veículo';
    const quando=c.criado?tempoDesde(c.criado):''; const semPlaca=vs.some(v=>!v.placa);
    return `<div class="lead-row">
      <div class="lead-main" onclick='go("cliente","${c.id}")'>
        <div class="lead-t">${esc(c.nome)} ${semPlaca?'<span class="badge" style="border-color:var(--red);color:#ff8b8b">falta placa</span>':''}</div>
        <div class="lead-s">${esc(c.telefone1||'sem telefone')} · ${esc(carro)}${quando?(' · há '+quando):''}</div></div>
      <div class="lead-acts">
        <button class="btn sm green" onclick='chamarLead("${c.id}")'>WhatsApp</button>
        <button class="btn sm" onclick='go("cliente","${c.id}")'>Abrir</button>
        <button class="btn sm ghost" onclick='concluirLead("${c.id}")'>✔ Concluir</button>
      </div></div>`; }).join('');
  box.innerHTML=`<div class="lead-card"><div class="lead-head">🔔 Novos cadastros do site — contatar <span class="lead-count">${leads.length}</span></div>
    <div class="lead-hint">Fila por ordem de chegada. Sai da fila quando você conclui ou completa o cadastro (placa).</div>
    ${linhas}</div>`;
}
function tempoDesde(ts){ const d=Math.floor((Date.now()-ts)/86400000); if(d>=1) return d+' dia(s); '.replace('; ',''); const h=Math.floor((Date.now()-ts)/3600000); if(h>=1) return h+'h'; const m=Math.floor((Date.now()-ts)/60000); return Math.max(1,m)+' min'; }
function chamarLead(cid){ const c=getCliente(cid); const n=zapDoCliente(c); if(!n){ toast('Cliente sem WhatsApp'); return; }
  const nome=(c.nome||'').split(' ')[0]; const vs=veiculosDe(cid); const carro=vs[0]?nomeVeiculo(vs[0]):'seu veículo';
  const msg=`Olá ${nome}! 😊 Aqui é da *3M Centro Automotivo*. Recebemos o seu cadastro pelo site sobre o ${carro} e queremos cuidar bem dele. Podemos agendar uma avaliação? 🔧`;
  window.open('https://wa.me/'+n+'?text='+encodeURIComponent(msg),'_blank'); }
function concluirLead(cid){ const c=getCliente(cid); if(!c) return; confirmar('Concluir o atendimento de '+c.nome+' e tirar da fila?', function(){ c.lead=''; c.atualizado=Date.now(); salvar(); renderLeads(); atualizarLeadBadge(); if(typeof refreshAtual==='function') refreshAtual(); toast('Saiu da fila de prioridade'); }, 'Concluir', 'green'); }
function reabrirLead(cid){ const c=getCliente(cid); if(!c) return; c.lead='novo'; c.atualizado=Date.now(); salvar(); refreshAtual(); atualizarLeadBadge(); toast('Voltou para a fila'); }
function renderPainelTopo(){
  const box=document.getElementById('painelTopo'); if(!box) return;
  const liberados=soDoMec((state.ordens||[]).filter(o=>osStatus(o)==='liberado')).sort((a,b)=>String(b.atualizado||0)-String(a.atualizado||0));
  const alertaLib = liberados.length ? `<div class="alert-lib"><div class="al-head">🚗 ${liberados.length===1?'Carro liberado para entrega!':liberados.length+' carros liberados para entrega!'}</div>`+
    liberados.slice(0,6).map(o=>{ const v=getVeiculo(o.veiculo_id); const c=v?getCliente(v.cliente_id):null; const mec=mecanicoOSNome(o);
      return `<div class="al-row" onclick='go("os","${o.id}")'><div><div class="t">${esc(v?nomeVeiculo(v):'Veículo')}${v&&v.placa?` · ${esc(v.placa)}`:''}</div><div class="s">${esc((c&&c.nome)||'—')}${mec?(' · finalizou: '+esc(mec)):''} · avise o cliente</div></div><span class="al-go">Ver ›</span></div>`; }).join('')+
    `</div>` : '';
  const feitos=soDoMec((state.ordens||[]).filter(o=>osStatus(o)==='executado')).sort((a,b)=>String(b.data||'').localeCompare(String(a.data||''))).slice(0,3);
  const podeFin=ehAdmin()||pode('valores');
  const recent=feitos.map(o=>{ const v=getVeiculo(o.veiculo_id); const c=v?getCliente(v.cliente_id):null;
    return `<div class="card srv" onclick='go("os","${o.id}")'><div class="row"><div><div class="t">${esc(v?nomeVeiculo(v):'Veículo')}${v&&v.placa?` · ${esc(v.placa)}`:''}</div><div class="s">${esc((c&&c.nome)||'—')} · ${o.data?fmtBR(parseISO(o.data)):'—'}</div></div>${podeFin?`<span class="valor-tag" style="color:var(--green)">${moneyFmt(osTotal(o))}</span>`:''}</div></div>`; }).join('');
  box.innerHTML=alertaCertificadoHtml()+alertaComprasHtml()+alertaContasNota()+alertaRespostasOrcamento()+alertaTermos()+alertaLib+painelDoDiaHtml()+`
    <div class="painel-search" role="button" tabindex="0" onclick="abrirBusca()" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();abrirBusca();}">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg>
      <span>Buscar placa, nome, telefone, CPF ou nº da OS…</span></div>
    <div class="quick-grid">
      <div class="quick" onclick='novaOSrapida()'><div class="ic">➕</div><div class="qt">Nova OS</div><div class="qs">Abrir serviço</div></div>
      <div class="quick hero" onclick='goTab("servicos")'><div class="ic">✅</div><div class="qt">Serviços feitos</div><div class="qs">Histórico completo</div></div>
      <div class="quick" onclick='renderServicos({filtro:"retornos"});goTab("servicos")'><div class="ic">🔁</div><div class="qt">Retornos</div><div class="qs">Garantias</div></div>
      ${podeFin?`<div class="quick" onclick='goTab("financeiro")'><div class="ic">💰</div><div class="qt">Financeiro</div><div class="qs">Caixa do mês</div></div>`:`<div class="quick" onclick='goTab("clientes")'><div class="ic">👤</div><div class="qt">Clientes</div><div class="qs">Buscar e cadastrar</div></div>`}
    </div>
    ${feitos.length?`<div class="section-label" style="display:flex;justify-content:space-between;align-items:center"><span>Feitos recentemente</span><span style="font-weight:600;text-transform:none;letter-spacing:0;color:var(--muted);font-size:var(--fs-xs);cursor:pointer" onclick='goTab("servicos")'>ver todos ›</span></div>${recent}`:''}`;
}
/* ---- Painel do dia: os números de hoje (a tela abaixo só desenha o que esta conta devolve) ---- */
function resumoDoDia(hojeISO){
  const ords=soDoMec(state.ordens||[]); const st=o=>osStatus(o);
  const porData=(a,b)=>String(a.data||'').localeCompare(String(b.data||''));
  const aguardando=ords.filter(o=>st(o)==='aguardando').sort(porData), andamento=ords.filter(o=>st(o)==='andamento'), liberados=ords.filter(o=>st(o)==='liberado');
  const amanha=addDiasISO(hojeISO,1);
  const agenda=ords.filter(o=>st(o)==='agendamento');
  const agendaHoje=agenda.filter(o=>o.agenda_data===hojeISO).sort((a,b)=>String(a.agenda_hora||'99').localeCompare(String(b.agenda_hora||'99')));
  const agendaAmanha=agenda.filter(o=>o.agenda_data===amanha);
  const agendaAtrasada=agenda.filter(o=>o.agenda_data&&o.agenda_data<hojeISO);
  const dias=o=>o.data?Math.max(0,diasEntre(o.data,hojeISO)):0;
  const parados=aguardando.filter(o=>dias(o)>=2);
  const lim=addDiasISO(hojeISO,7);
  const contas=aPagarList(hojeISO).filter(m=>m.vencimento&&m.vencimento<=lim);
  const vencidas=contas.filter(m=>m.vencimento<hojeISO);
  const comp=hojeISO.slice(0,7); const exec=osExecMes(comp);
  let meta=0; try{ const c=calcMeta(metaPrefill(comp)); meta=r2((c.metaMO||0)+(c.metaPEC||0)); }catch(e){}
  return {
    naOficina:aguardando.length+andamento.length, aguardando:aguardando.length, andamento:andamento.length,
    liberados:liberados.length, aReceberLiberados:r2(liberados.reduce((s,o)=>s+restanteOS(o),0)),
    agendaHoje, agendaAmanha:agendaAmanha.length, agendaAtrasada:agendaAtrasada.length,
    parados:parados.length, maisAntigoDias:parados.length?dias(parados[0]):0,
    contas7:contas.length, totalContas7:r2(contas.reduce((s,m)=>s+(Number(m.valor)||0),0)), vencidas:vencidas.length, totalVencidas:r2(vencidas.reduce((s,m)=>s+(Number(m.valor)||0),0)),
    faturadoMes:r2(exec.reduce((s,o)=>s+osMdoTotal(o)+pecasTotal(o),0)), metaMes:meta, osMes:exec.length,
  };
}
function abrirOrdensFiltro(s){ osFiltroStatus=s; goTab('ordens'); }
/* ---- Agenda da semana ---- */
// Segunda-feira da semana de uma data (ISO).
function inicioSemana(iso){ const d=parseISO(iso); const dow=(d.getDay()+6)%7; d.setDate(d.getDate()-dow); return toISO(d); }
/* Os 7 dias (segunda a domingo) com os agendamentos de cada um, em ordem de hora (sem hora vai por último),
   e os agendamentos que já passaram sem ninguém dar baixa (chegou / não compareceu). */
function semanaAgenda(iniISO,hojeISO){
  const ags=soDoMec(state.ordens||[]).filter(o=>osStatus(o)==='agendamento'&&o.agenda_data);
  const porHora=(a,b)=>String(a.agenda_hora||'99:99').localeCompare(String(b.agenda_hora||'99:99'));
  const dias=[]; for(let i=0;i<7;i++){ const iso=addDiasISO(iniISO,i); dias.push({iso, hoje:iso===hojeISO, passado:iso<hojeISO, itens:ags.filter(o=>o.agenda_data===iso).sort(porHora)}); }
  const pendentes=ags.filter(o=>o.agenda_data<hojeISO).sort((a,b)=>String(a.agenda_data).localeCompare(String(b.agenda_data))||porHora(a,b));
  return { dias, pendentes, total:dias.reduce((s,d)=>s+d.itens.length,0) };
}
let agendaIni=null;
function abrirAgenda(){ agendaIni=inicioSemana(toISO(hoje())); goTab('agenda'); }
function agendaSemana(delta){ agendaIni=delta===0?inicioSemana(toISO(hoje())):addDiasISO(agendaIni||inicioSemana(toISO(hoje())),7*delta); renderAgenda(); }
function renderAgenda(){ const box=document.getElementById('agendaBox'); if(!box) return;
  const h=toISO(hoje()); if(!agendaIni) agendaIni=inicioSemana(h);
  const r=semanaAgenda(agendaIni,h); const podeEditar=pode('editar');
  const d0=parseISO(r.dias[0].iso), d6=parseISO(r.dias[6].iso);
  const mes=d=>d.toLocaleDateString('pt-BR',{month:'short'}).replace('.','');
  const titulo=d0.getDate()+(d0.getMonth()!==d6.getMonth()?' '+mes(d0):'')+' – '+d6.getDate()+' '+mes(d6);
  const item=o=>{ const v=getVeiculo(o.veiculo_id); const c=v?getCliente(v.cliente_id):null;
    return `<button type="button" class="ag-item" onclick='agendaAcoes("${o.id}")'><div class="ah">${o.agenda_hora?esc(o.agenda_hora):'sem hora'}</div><div class="at">${esc(v?nomeVeiculo(v):'Veículo')}${v&&v.placa?' · '+esc(v.placa):''}</div><div class="as">${esc((c&&c.nome)||'—')}${o.reclamacao?' · '+esc(o.reclamacao):''}</div></button>`; };
  const pend=r.pendentes.length?`<div class="ag-pend"><div style="font-weight:700;color:var(--amber);margin-bottom:6px">⚠️ ${r.pendentes.length===1?'1 agendamento já passou':r.pendentes.length+' agendamentos já passaram'} sem baixa</div><div class="hint" style="margin:0 0 8px">Marque se o carro chegou, se o cliente não veio ou reagende.</div><div class="ag-pend-lista">${r.pendentes.slice(0,10).map(o=>{ return item(o).replace('<div class="ah">','<div class="ah">'+fmtBR(parseISO(o.agenda_data))+' · '); }).join('')}</div></div>`:'';
  const dias=r.dias.map(d=>{ const dt=parseISO(d.iso); const nome=dt.toLocaleDateString('pt-BR',{weekday:'short'}).replace('.','');
    return `<div class="ag-dia${d.hoje?' hoje':''}${d.passado?' passado':''}"><div class="ag-dia-cab"><div><b>${d.hoje?'Hoje':esc(nome)}</b> <span>${String(dt.getDate()).padStart(2,'0')}/${String(dt.getMonth()+1).padStart(2,'0')}</span></div>${podeEditar&&!d.passado?`<button type="button" class="ag-mais" title="Agendar neste dia" aria-label="Agendar em ${fmtBR(dt)}" onclick='agendarNoDia("${d.iso}")'>+</button>`:''}</div>
      ${d.itens.length?d.itens.map(item).join(''):'<div class="ag-vazio">—</div>'}</div>`; }).join('');
  box.innerHTML=`<div class="ag-nav"><button class="btn sm ghost" onclick="agendaSemana(-1)" aria-label="Semana anterior">‹ Anterior</button><div class="ag-titulo">${esc(titulo)}</div><button class="btn sm ghost" onclick="agendaSemana(1)" aria-label="Próxima semana">Próxima ›</button><button class="btn sm" onclick="agendaSemana(0)">Hoje</button></div>
    ${pend}<div class="hint" style="margin:0 2px 8px">${r.total?(r.total===1?'1 agendamento':r.total+' agendamentos')+' nesta semana.':'Nenhum agendamento nesta semana.'}</div><div class="ag-semana">${dias}</div>`;
}
function agendarNoDia(iso){ openAgendamento(null); const el=document.getElementById('agData'); if(el) el.value=iso; }
function agendaAcoes(oid){ const o=getOS(oid); if(!o) return; const v=getVeiculo(o.veiculo_id); const c=v?getCliente(v.cliente_id):null; const ed=pode('editar');
  openModal(`<h3>${esc(v?nomeVeiculo(v):'Agendamento')}${v&&v.placa?' · '+esc(v.placa):''}</h3>
    <p class="sub">${esc((c&&c.nome)||'—')} · ${o.agenda_data?fmtBR(parseISO(o.agenda_data)):''}${o.agenda_hora?' às '+esc(o.agenda_hora):''}${o.reclamacao?'<br>'+esc(o.reclamacao):''}</p>
    <div style="display:grid;gap:8px;margin-top:6px">
      ${ed?`<button class="btn green" onclick='closeModal(); carroChegou("${o.id}")'>🚗 Carro chegou</button>
      <button class="btn" onclick='closeModal(); reagendarOS("${o.id}")'>📅 Reagendar</button>
      <button class="btn ghost" onclick='closeModal(); marcarFaltou("${o.id}")'>Não compareceu</button>`:''}
      <button class="btn ghost" onclick='closeModal(); go("os","${o.id}")'>Abrir a OS</button>
    </div>
    <div class="form-actions"><button class="btn ghost" onclick="closeModal()">Fechar</button></div>`); }
function painelDoDiaHtml(){
  const h=toISO(hoje()); const r=resumoDoDia(h);
  const dSem=hoje().toLocaleDateString('pt-BR',{weekday:'long',day:'2-digit',month:'2-digit'});
  const card=(cls,ic,rot,n,sub,acao,aria)=>`<button type="button" class="dia-card ${cls}" onclick="${acao}" aria-label="${esc(aria||rot)}"><span class="dl">${ic} ${rot}</span><span class="dn">${n}</span><span class="ds">${sub}</span></button>`;
  const plural=(n,um,varios)=>n+' '+(n===1?um:varios);
  const head=`<div class="dia-head"><b>Hoje na oficina</b><span>${esc(dSem)}</span></div>`;
  if(ehMecRestrito()){ // mecânico: a fila dele
    const minhas=soDoMec(state.ordens||[]).filter(o=>['aguardando','andamento'].includes(osStatus(o))).sort((a,b)=>String(a.data||'').localeCompare(String(b.data||'')));
    const linhas=minhas.slice(0,8).map(o=>{ const v=getVeiculo(o.veiculo_id); return `<div class="row click" onclick='go("os","${o.id}")'><div class="main"><div class="t">${esc(v?nomeVeiculo(v):'Veículo')}${v&&v.placa?' · '+esc(v.placa):''}</div><div class="s">${faseLabel(osStatus(o))}${o.data?' · entrou '+fmtBR(parseISO(o.data)):''}</div></div>${chev()}</div>`; }).join('');
    return head+`<div class="dia-grid">${card(r.andamento?'':'', '🔧','Em andamento',r.andamento,'na sua fila',"abrirOrdensFiltro('andamento')")}${card(r.aguardando?'atencao':'','📋','Aguardando',r.aguardando,'esperando orçamento',"abrirOrdensFiltro('aguardando')")}</div>`
      +(linhas?`<div class="dia-fila"><div class="rows">${linhas}</div></div>`:'');
  }
  const verValores=ehAdmin()||pode('valores');
  const agHoje=r.agendaHoje.slice(0,2).map(o=>{ const v=getVeiculo(o.veiculo_id); return (o.agenda_hora?'<b>'+esc(o.agenda_hora)+'</b> ':'')+esc(v?nomeVeiculo(v):'Veículo'); }).join(' · ');
  const ops=`<div class="dia-grid">
    ${card('', '🔧','Na oficina',r.naOficina, r.naOficina?`<b>${r.aguardando}</b> aguardando orçamento · <b>${r.andamento}</b> em andamento`:'nenhum carro agora', "abrirOrdensFiltro('andamento')")}
    ${card(r.liberados?'pronto':'', '🚗','Prontos p/ entrega',r.liberados, r.liberados?(verValores&&r.aReceberLiberados>0?'a receber <b>'+moneyFmt(r.aReceberLiberados)+'</b>':'avise o cliente'):'nenhum esperando', "abrirOrdensFiltro('liberado')")}
    ${card(r.agendaAtrasada?'atencao':'', '📅','Agenda de hoje',r.agendaHoje.length, (agHoje||(r.agendaHoje.length?'':'nada marcado'))+(r.agendaAmanha?`${agHoje||!r.agendaHoje.length?' · ':''}amanhã: <b>${r.agendaAmanha}</b>`:'')+(r.agendaAtrasada?` · <span class="neg">${plural(r.agendaAtrasada,'atrasado','atrasados')}</span>`:''), "abrirAgenda()")}
    ${card(r.parados?'atencao':'', '⏳','Orçamentos parados',r.parados, r.parados?`há 2 dias ou mais · o mais antigo: <b>${plural(r.maisAntigoDias,'dia','dias')}</b>`:'nenhum parado', "abrirOrdensFiltro('aguardando')")}
  </div>`;
  const nMsg=(!ehMecRestrito()&&pode('editar'))?filaMensagens(h).total:0;
  const msgs=nMsg?`<button type="button" class="dia-card atencao" style="margin-bottom:12px;flex-direction:row;align-items:center;gap:10px;width:100%" onclick="goTab('mensagens')"><span style="font-size:var(--fs-2xl)">📲</span><span style="flex:1"><b>${nMsg} mensage${nMsg===1?'m':'ns'} para mandar hoje</b><span class="ds" style="display:block">carro pronto, orçamento sem resposta, revisão, cliente sumido</span></span><span class="al-go">Ver ›</span></button>`:'';
  if(!verValores) return head+ops+msgs;
  const pct=r.metaMes>0?Math.round(r.faturadoMes/r.metaMes*100):0;
  const podeContas=ehGestor()||pode('valores');
  const fin=`<div class="dia-grid fin">
    ${card('', '💰','Faturado no mês',moneyFmt(r.faturadoMes), (r.metaMes>0?`meta <b>${moneyFmt(r.metaMes)}</b> · <b>${pct}%</b><span class="dbar"><i style="width:${Math.min(100,pct)}%;${pct>=100?'background:var(--green)':''}"></i></span>`:plural(r.osMes,'OS executada','OS executadas')), "goTab('relatorios')")}
    ${podeContas?card(r.vencidas?'alerta':(r.contas7?'atencao':''), '🧾','Contas até 7 dias',moneyFmt(r.totalContas7), r.contas7?plural(r.contas7,'conta','contas')+(r.vencidas?` · <span class="neg">${plural(r.vencidas,'vencida','vencidas')} (${moneyFmt(r.totalVencidas)})</span>`:''):'nada a pagar nos próximos 7 dias', "goTab('contas_pagar')"):''}
  </div>`;
  return head+ops+msgs+fin;
}
/* ---- Busca única: acha cliente, carro e OS por placa, nome, telefone, CPF/CNPJ ou número da OS ---- */
function buscarTudo(q){
  const txt=semAcento(q).trim(); const dig=String(q||'').replace(/\D/g,''); const pla=normPlaca(q);
  const vazio={clientes:[],veiculos:[],ordens:[],total:0}; if(txt.length<2) return vazio;
  const palavras=txt.split(/\s+/).filter(Boolean);
  const temTodas=t=>{ const n=semAcento(t); return palavras.every(p=>n.includes(p)); };
  const nota=(exato,comeca,contem)=>exato?3:comeca?2:contem?1:0;
  // Clientes: nome (todas as palavras), telefone, CPF/CNPJ
  const clientes=[]; (state.clientes||[]).forEach(c=>{ let n=0;
    const nome=semAcento(c.nome||''), razao=semAcento(c.razao||'');
    if(temTodas(c.nome||'')||(razao&&temTodas(c.razao||''))) n=Math.max(n, nome.startsWith(txt)||razao.startsWith(txt)?2:1);
    if(dig.length>=4){ [c.telefone1,c.telefone2,c.cpf].forEach(v=>{ const d=normDoc(v); if(d&&d.includes(dig)) n=Math.max(n, d===dig||d.endsWith(dig)?3:1); }); }
    if(n) clientes.push({c,n}); });
  // Carros: placa (sem traço), modelo
  const veiculos=[]; (state.veiculos||[]).forEach(v=>{ let n=0; const p=normPlaca(v.placa);
    if(pla.length>=3&&p&&p.includes(pla)) n=nota(p===pla,p.startsWith(pla),true)+1;
    if(!n&&temTodas((v.modelo||'')+' '+(v.ano||''))) n=1;
    if(n) veiculos.push({v,n}); });
  // OS: número (código) e as OS dos carros/clientes achados
  const ordensVis=soDoMec(state.ordens||[]); const ordens=[]; const vistos=new Set();
  const cod=semAcento(q).replace(/\s+/g,'');
  ordensVis.forEach(o=>{ const k=semAcento(o.codigo||''); if(k&&cod.length>=2&&k.includes(cod)){ ordens.push({o,n:k===cod?5:k.startsWith(cod)?4:2}); vistos.add(o.id); } });
  const vIds=new Set(veiculos.filter(x=>x.n>=2).map(x=>x.v.id)); // placa achada: mostra as OS do carro
  clientes.filter(x=>x.n>=2).forEach(x=>veiculosDe(x.c.id).forEach(v=>vIds.add(v.id)));
  ordensVis.filter(o=>vIds.has(o.veiculo_id)&&!vistos.has(o.id)).forEach(o=>ordens.push({o,n:1}));
  const ord=(a,b,fa,fb)=>b.n-a.n||fa.localeCompare(fb);
  clientes.sort((a,b)=>ord(a,b,a.c.nome||'',b.c.nome||'')); veiculos.sort((a,b)=>ord(a,b,a.v.placa||'',b.v.placa||''));
  ordens.sort((a,b)=>b.n-a.n||String(b.o.data||'').localeCompare(String(a.o.data||'')));
  const r={clientes:clientes.slice(0,8).map(x=>x.c), veiculos:veiculos.slice(0,8).map(x=>x.v), ordens:ordens.slice(0,8).map(x=>x.o)};
  r.total=r.clientes.length+r.veiculos.length+r.ordens.length; return r;
}
let buscaTimer=null, buscaSel=0;
function abrirBusca(inicial){ if(!usuarioAtual) return;
  openModal(`<h3 style="margin-bottom:10px">Buscar</h3>
    <div class="busca-campo"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg>
      <input id="buscaQ" type="search" autocomplete="off" enterkeyhint="search" placeholder="Placa, nome, telefone, CPF ou nº da OS" value="${esc(inicial||'')}" oninput="buscaDigitou()" onkeydown="buscaTecla(event)" aria-label="Buscar"></div>
    <div id="buscaRes" class="busca-res" role="listbox" aria-label="Resultados"></div>
    <div class="form-actions"><button class="btn ghost" onclick="closeModal()">Fechar</button></div>`);
  modalOpts={persist:false}; document.getElementById('overlay').classList.add('topo');
  const i=document.getElementById('buscaQ'); if(i){ i.focus(); i.select(); }
  mostrarResultadosBusca(); }
function buscaDigitou(){ clearTimeout(buscaTimer); buscaTimer=setTimeout(()=>{ buscaSel=0; mostrarResultadosBusca(); },120); }
function marcar(t,q){ t=String(t||''); const n=semAcento(q).trim(); if(n.length<2) return esc(t); const base=semAcento(t); const i=base.indexOf(n);
  return i<0?esc(t):esc(t.slice(0,i))+'<mark>'+esc(t.slice(i,i+n.length))+'</mark>'+esc(t.slice(i+n.length)); }
function mostrarResultadosBusca(){ const box=document.getElementById('buscaRes'); if(!box) return; const q=val('buscaQ');
  if(semAcento(q).trim().length<2){ box.innerHTML='<div class="busca-dica">Digite pelo menos 2 letras ou números. Exemplos: <b>ABC1D23</b>, <b>Maria</b>, os últimos dígitos do telefone, o CPF ou o número da OS.</div>'; return; }
  const r=buscarTudo(q); const itens=[];
  const item=(acao,t,sub,extra)=>{ itens.push(acao); return `<button type="button" class="busca-item" role="option" data-i="${itens.length-1}" onclick="buscaIr(${itens.length-1})"><div class="bi-main"><div class="bi-t">${t}</div><div class="bi-s">${sub}</div></div>${extra||''}</button>`; };
  let h='';
  if(r.ordens.length){ h+='<div class="busca-grupo">Ordens de serviço</div>'+r.ordens.map(o=>{ const v=getVeiculo(o.veiculo_id); const c=v?getCliente(v.cliente_id):null; const st=osStatus(o);
    return item(()=>go("os",o.id), (o.codigo?'OS '+marcar(o.codigo,q)+' · ':'OS · ')+esc(v?nomeVeiculo(v):'Veículo'), esc((c&&c.nome)||'—')+(o.data?' · '+fmtBR(parseISO(o.data)):''),
      `<span class="badge" style="border-color:${faseCor(st)};color:${faseCor(st)};flex:none">${esc(faseLabel(st))}</span>`); }).join(''); }
  if(r.veiculos.length){ h+='<div class="busca-grupo">Veículos</div>'+r.veiculos.map(v=>{ const c=getCliente(v.cliente_id);
    return item(()=>go("veiculo",v.id), marcar(nomeVeiculo(v),q), esc((c&&c.nome)||'sem dono')+(v.km_atual?' · '+nfmt(v.km_atual)+' km':''), v.placa?`<span class="plate" style="flex:none">${esc(v.placa)}</span>`:''); }).join(''); }
  if(r.clientes.length){ h+='<div class="busca-grupo">Clientes</div>'+r.clientes.map(c=>{ const vs=veiculosDe(c.id);
    return item(()=>go("cliente",c.id), marcar(c.nome||'Cliente',q), [c.telefone1,vs.length?vs.length+(vs.length===1?' veículo':' veículos'):''].filter(Boolean).map(esc).join(' · ')||'—'); }).join(''); }
  box.innerHTML=h||`<div class="busca-dica">Nada encontrado para "<b>${esc(q)}</b>". Confira a placa ou tente parte do nome.</div>`;
  window.__buscaAcoes=itens; buscaDestacar(); }
function buscaDestacar(){ document.querySelectorAll('#buscaRes .busca-item').forEach((b,i)=>b.classList.toggle('ativo',i===buscaSel)); }
function buscaTecla(e){ const n=(window.__buscaAcoes||[]).length; if(!n) return;
  if(e.key==='ArrowDown'){ e.preventDefault(); buscaSel=(buscaSel+1)%n; buscaDestacar(); const a=document.querySelector('#buscaRes .busca-item.ativo'); if(a) a.scrollIntoView({block:'nearest'}); }
  else if(e.key==='ArrowUp'){ e.preventDefault(); buscaSel=(buscaSel-1+n)%n; buscaDestacar(); const a=document.querySelector('#buscaRes .busca-item.ativo'); if(a) a.scrollIntoView({block:'nearest'}); }
  else if(e.key==='Enter'){ e.preventDefault(); buscaIr(buscaSel); } }
function buscaIr(i){ const a=(window.__buscaAcoes||[])[i]; if(typeof a!=="function") return; closeModal(); a(); }
// Atalho no computador: "/" ou Ctrl+K abre a busca (fora de campos de texto)
document.addEventListener('keydown',e=>{ const t=e.target; const digitando=t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'||t.isContentEditable);
  if(((e.key==='/'&&!digitando)||((e.ctrlKey||e.metaKey)&&(e.key==='k'||e.key==='K')))&&usuarioAtual){ e.preventDefault(); abrirBusca(); } });
function novaOSrapida(){ if(typeof novaOSchooser==='function') return novaOSchooser(); if(typeof novaOS==='function') return novaOS(); goTab('clientes'); }
function renderPainel(){
  renderPainelTopo();
  const itens=construirRetornos();
  const venc=itens.filter(i=>i.st.tipo==='vencida').length, prox=itens.filter(i=>i.st.tipo==='proxima').length;
  document.getElementById('stats').innerHTML=`
    <div class="stat gold"><div class="n">${state.clientes.length}</div><div class="l">Clientes</div></div>
    <div class="stat"><div class="n">${state.veiculos.length}</div><div class="l">Veículos</div></div>
    <div class="stat red"><div class="n">${venc}</div><div class="l">Vencidas</div></div>
    <div class="stat amber"><div class="n">${prox}</div><div class="l">Próximas</div></div>`;
  const gp=prevencaoGlobal();
  const gpHtml=`<div class="section-label">Prevenção — todos os veículos <span style="font-weight:500; text-transform:none; letter-spacing:0; color:var(--muted2)">toque para filtrar</span></div>
    <div class="stats3">
      <div class="stat red click" onclick="abrirPrevGlobal('vencida')"><div class="n">${gp.nV}</div><div class="l">Vencidos</div></div>
      <div class="stat amber click" onclick="abrirPrevGlobal('proxima')"><div class="n">${gp.nP}</div><div class="l">Próximos</div></div>
      <div class="stat click" onclick="abrirPrevGlobal('verificar')"><div class="n">${gp.nVer}</div><div class="l">Verificar</div></div>
    </div>`;
  const box=document.getElementById('retornos');
  renderLeads(); atualizarLeadBadge();
  const lista = !itens.length
    ? emptyState('Nenhum retorno de revisão','Registre ordens de serviço para gerar os retornos.')
    : `<div class="section-label">Retornos de revisão</div>`+itens.map(i=>{ const km=i.prev.kmPrevisto!=null?nfmt(i.prev.kmPrevisto)+' km':'só por tempo';
    const quando=i.st.tipo==='vencida'?`Venceu há ${Math.abs(i.st.dias)} dia(s)`:`Em ${i.st.dias} dia(s)`;
    return `<div class="retorno ${i.st.tipo}"><div class="bar"></div><div class="body">
      <div class="r-top"><span class="tag ${i.st.tipo}">${i.st.tipo==='vencida'?'Vencida':'Próxima'}</span>
        <span class="r-cliente">${esc(i.cliente?.nome||'Cliente')}</span><span class="plate">${esc(i.veiculo.placa||'—')}</span></div>
      <div style="margin-bottom:6px">${esc(i.regra.nome)} · <span style="color:var(--muted)">${esc(nomeVeiculo(i.veiculo))}</span></div>
      <div class="r-meta"><span>Previsto: <b>${fmtBR(i.prev.dataPrevista)}</b></span><span>KM: <b>${km}</b></span>
        <span style="color:${i.st.tipo==='vencida'?'var(--red)':'var(--amber)'}"><b>${quando}</b></span></div></div>
      <div class="side">
        <button class="btn green sm" onclick='abrirZapId("${i.veiculo.id}","${i.regra.id}")'>
          <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 00-8.6 15l-1.3 4.7 4.8-1.3A10 10 0 1012 2zm0 18a8 8 0 01-4.1-1.1l-.3-.2-2.9.8.8-2.8-.2-.3A8 8 0 1112 20zm4.5-6c-.2-.1-1.4-.7-1.7-.8-.2-.1-.4-.1-.5.1l-.7.9c-.1.2-.3.2-.5.1a6.5 6.5 0 01-3.2-2.8c-.1-.2 0-.4.1-.5l.5-.6c.1-.2.1-.3 0-.5l-.7-1.7c-.2-.4-.4-.4-.5-.4h-.5c-.2 0-.4.1-.6.3a3 3 0 00-.9 2.2c0 1.3 1 2.6 1.1 2.8.1.2 1.9 3 4.6 4.1 2.7 1.1 2.7.8 3.1.7.6-.1 1.4-.6 1.6-1.1.2-.6.2-1 .1-1.1z"/></svg>WhatsApp</button>
        <button class="btn sm ghost" onclick='verMensagem("${i.veiculo.id}","${i.regra.id}")'>Ver texto</button></div></div>`;
  }).join('');
  box.innerHTML=gpHtml+renderReativarPainel()+lista;
}
function renderReativarPainel(){
  if(ehMecanico()) return '';
  const lim=reativacaoMeses(); const reat=clientesParaReativar();
  if(!reat.length) return '';
  const linhas=reat.slice(0,30).map(({c,ultima,meses})=>`<div class="row"><div class="main"><div class="t">${esc(c.nome)}</div>
      <div class="s">Última visita: ${fmtBR(parseISO(ultima))} · sumido há <b style="color:var(--amber)">${meses} ${meses===1?'mês':'meses'}</b></div></div>
      <div class="acts"><button class="btn sm green" onclick='contatarReativar("${c.id}")'>🎁 Contatar</button></div></div>`).join('');
  return `<div class="section-label" style="color:var(--amber)">💜 Reativação — sumidos há ${lim}+ meses (${reat.length})</div>
    <div class="hint">Clientes sem serviço executado há ${lim} meses ou mais. Chame com carinho e ofereça um mimo (lavagem, rodízio de rodas…).</div>
    <div class="rows">${linhas}</div>`;
}

/* ==================================================================
   CLIENTES (lista)
================================================================== */
let clientesAba='ativos';
let sumidoSub='acontatar';
function ehSumido(c){ return c && c.lead==='sumido'; }
function ehImportado(c){ return c && (c.obs||'').startsWith('Importado do sistema antigo'); }
function abrirImportarClientes(){ if(!ehAdmin()&&!pode('importar')){ toast('Sem permissão'); return; }
  openModal(`<h3>Importar clientes</h3><p class="sub">Selecione o arquivo <b>.json</b> enviado pelo suporte. Os clientes entram marcados como <b>sumidos</b>.</p>
    <input type="file" id="impFile" accept=".json,application/json" style="width:100%;padding:11px;background:var(--bg2);border:1px solid var(--line2);border-radius:10px;color:var(--txt);font-size:var(--fs-base)">
    <div class="hint">Clientes com o mesmo CPF/CNPJ já cadastrado são ignorados (não duplica).</div>
    <div class="form-actions"><button class="btn gold" onclick="processarImportClientes()">Importar</button><button class="btn ghost" onclick="descartarModal()">Cancelar</button></div>`);
}
function processarImportClientes(){ const inp=document.getElementById('impFile'); const f=inp&&inp.files&&inp.files[0]; if(!f){ toast('Escolha o arquivo'); return; }
  const r=new FileReader(); r.onload=async()=>{ let arr; try{ arr=JSON.parse(r.result); }catch(e){ toast('Arquivo inválido (.json)'); return; } if(!Array.isArray(arr)){ toast('Formato inesperado'); return; } closeModal(); await importarClientes(arr); }; r.readAsText(f); }
async function importarClientes(arr){
  const existentes=new Set((state.clientes||[]).map(c=>(c.cpf||'').replace(/\D/g,'')).filter(Boolean));
  const novos=[]; arr.forEach(o=>{ const doc=(o.cpf||'').replace(/\D/g,''); if(doc&&existentes.has(doc)) return; if(doc) existentes.add(doc);
    novos.push(normCliente({id:uid(),...o,lead:'sumido',criado:Date.now(),atualizado:Date.now()})); });
  if(!novos.length){ toast('Nada novo para importar (todos já existem)'); return; }
  state.clientes.push(...novos); cacheSave(); toast('Enviando '+novos.length+' clientes ao servidor…');
  for(let i=0;i<novos.length;i+=150){ try{ await apiPost('upsert',{table:'clientes',rows:novos.slice(i,i+150)}); }catch(e){} }
  if(typeof lastSnapshot!=='undefined' && lastSnapshot) lastSnapshot=deepCopy(state);
  clientesAba='sumidos'; go('clientes'); toast(novos.length+' clientes importados ✓');
}
const MSG_BRINDE_PADRAO='Olá {nome}! 👋 Sentimos sua falta aqui na 3M Centro Automotivo 🚗. Preparamos um *brinde especial* para você — passe aqui para retirar e conhecer nossas novidades! 🎁';
function msgBrinde(){ return (state.config&&state.config.msg_brinde)||MSG_BRINDE_PADRAO; }
function chamarSumido(ev,cid){ if(ev) ev.stopPropagation(); const c=getCliente(cid); const n=zapDoCliente(c); if(!n){ toast('Cliente sem WhatsApp'); return; } const primeiro=(c.nome||'').split(' ')[0]; const msg=msgBrinde().replace(/{nome}/g,primeiro); window.open('https://wa.me/'+n+'?text='+encodeURIComponent(msg),'_blank'); }
function editarMsgBrinde(){ openModal(`<h3>Mensagem do brinde</h3><p class="sub">Use <b>{nome}</b> (primeiro nome) e <b>{brinde}</b> (o mimo que você escolhe na hora de enviar).</p><div class="field"><textarea id="mbTxt" rows="7" style="width:100%;background:var(--bg2);border:1px solid var(--line2);border-radius:10px;color:var(--txt);padding:10px;font-size:var(--fs-md)">${esc((state.config&&state.config.msg_reativacao)||CONFIG_PADRAO.msg_reativacao)}</textarea></div><div class="hint">É a mesma mensagem usada na Reativação de clientes sumidos há 3+ meses.</div><div class="form-actions"><button class="btn gold" onclick="salvarMsgBrinde()">Salvar</button><button class="btn ghost" onclick="descartarModal()">Cancelar</button></div>`); }
function salvarMsgBrinde(){ state.config.msg_reativacao=val('mbTxt').trim()||CONFIG_PADRAO.msg_reativacao; salvar(); closeModal(); renderClientes(); toast('Mensagem salva ✓'); }
function marcarSumido(cid){ const c=getCliente(cid); if(!c) return; c.lead='sumido'; c.atualizado=Date.now(); salvar(); refreshAtual(); toast('Marcado como sumido'); }
function reativarCliente(cid){ const c=getCliente(cid); if(!c) return; c.lead=''; c.atualizado=Date.now(); salvar(); refreshAtual(); toast('Cliente reativado ✓'); }
function clientesTab(k){ clientesAba=k; renderClientes(); }
function sumidoSubTab(v){ sumidoSub=v; renderClientes(); }
function voltarContatarSumido(cid){ const c=getCliente(cid); if(!c) return; c.reativado_em=null; c.atualizado=Date.now(); salvar(); renderClientes(); toast('Voltou para "a contatar"'); }
function renderClientes(){
  const q=(document.getElementById('buscaCliente').value||'').toLowerCase().trim();
  const box=document.getElementById('listaClientes');
  const todos=state.clientes||[];
  const nAtivos=todos.filter(c=>!ehSumido(c)).length, nSumidos=todos.filter(c=>ehSumido(c)).length;
  const tabs=`<div class="cfg-tabs" style="margin-bottom:10px"><button class="${clientesAba!=='sumidos'?'on':''}" onclick="clientesTab('ativos')">Ativos (${nAtivos})</button><button class="${clientesAba==='sumidos'?'on':''}" onclick="clientesTab('sumidos')">💤 Sumidos (${nSumidos})</button></div>`;
  let lista=todos.slice().filter(c=> clientesAba==='sumidos'?ehSumido(c):!ehSumido(c)).sort((a,b)=>a.nome.localeCompare(b.nome));
  if(q) lista=lista.filter(c=>{ const placas=veiculosDe(c.id).map(v=>v.placa||'').join(' ').toLowerCase();
    return (c.nome||'').toLowerCase().includes(q)||(c.telefone1||'').includes(q)||(c.telefone2||'').includes(q)||(c.cpf||'').includes(q)||placas.includes(q); });
  if(!todos.length){ box.innerHTML=tabs+emptyState('Nenhum cliente','Toque em “Novo”.'); return; }
  if(clientesAba==='sumidos'){
    const jaCont=c=>!!c.reativado_em;
    const aContatar=lista.filter(c=>!jaCont(c));
    const contatados=lista.filter(jaCont);
    const listaSub=(sumidoSub==='contatados')?contatados:aContatar;
    const comZap=aContatar.filter(c=>zapDoCliente(c)).length;
    const topo=`<div class="panel" style="margin-bottom:10px"><div class="row"><div><div class="t">💤 Campanha do brinde</div><div class="s">${aContatar.length} a contatar${q?' (filtro)':''} · ${comZap} com WhatsApp · ${contatados.length} já contatados</div></div><button class="btn sm ghost" onclick="editarMsgBrinde()">✏️ Mensagem</button></div></div>`;
    const subTabs=`<div class="cfg-tabs" style="margin-bottom:10px"><button class="${sumidoSub!=='contatados'?'on':''}" onclick="sumidoSubTab('acontatar')">📲 A contatar (${aContatar.length})</button><button class="${sumidoSub==='contatados'?'on':''}" onclick="sumidoSubTab('contatados')">✓ Já contatados (${contatados.length})</button></div>`;
    const cards=listaSub.map(c=>{ const zap=zapDoCliente(c); const cont=jaCont(c); const antigo=ehImportado(c)?' <span class="badge" style="border-color:#8a7a3a;color:#d8c078">📼 SISTEMA ANTIGO</span>':'';
      const acts=cont
        ? `<button class="btn sm ghost" onclick='event.stopPropagation(); voltarContatarSumido("${c.id}")'>↩ Contatar de novo</button><button class="btn sm ghost" onclick='event.stopPropagation(); reativarCliente("${c.id}")'>✔ Retira sumido</button>`
        : `${zap?`<button class="btn sm green" onclick='event.stopPropagation(); contatarReativar("${c.id}")'>📲 Brinde</button>`:'<span class="badge" style="border-color:var(--line2);color:var(--muted)">sem zap</span>'}<button class="btn sm ghost" onclick='event.stopPropagation(); reativarCliente("${c.id}")'>✔ Retira sumido</button>`;
      const sub=cont?('✓ contatado em '+fmtBR(new Date(c.reativado_em))):(esc(c.telefone1||'sem WhatsApp')+(c.cidade?(' · '+esc(c.cidade)):''));
      return `<div class="row"><div class="main click" onclick='go("cliente","${c.id}")'><div class="t">${esc(c.nome)} <span class="badge" style="border-color:#a97bd6;color:#c9a3ec">💤 sumido</span>${antigo}</div>
        <div class="s">${sub}</div></div>
        <div class="acts">${acts}</div></div>`; }).join('');
    box.innerHTML=tabs+topo+subTabs+(listaSub.length?`<div class="rows">${cards}</div>`:emptyState(sumidoSub==='contatados'?'Ninguém contatado ainda':'Nenhum a contatar', sumidoSub==='contatados'?'Quem receber o brinde aparece aqui.':'Importe sua base antiga em Mais → Importar clientes.'));
    return;
  }
  if(!lista.length){ box.innerHTML=tabs+emptyState('Nada encontrado','Tente outro termo.'); return; }
  box.innerHTML=tabs+lista.map(c=>{ const badge=(c.tipo==='Corretiva')?'<span class="badge corr">Corretiva</span>':'<span class="badge prev">Preventiva</span>';
    const rev=ehRevenda(c)?'<span class="badge rev">🏢 REVENDA</span> ':'';
    const antigo=ehImportado(c)?' <span class="badge" style="border-color:#8a7a3a;color:#d8c078">📼 SISTEMA ANTIGO</span>':'';
    const site=(c.obs||'').startsWith('Pré-cadastro pelo site')?' <span class="badge" style="border-color:#3E7BB6;color:var(--blue)">🌐 site</span>':'';
    return `<div class="row click" onclick='go("cliente","${c.id}")'>
      <div class="main"><div class="t">${rev}${esc(c.nome)} ${badge}${antigo}${site}</div>
        <div class="s">${esc(c.telefone1||'sem WhatsApp')} · ${veiculosDe(c.id).length} ${ehRevenda(c)?'carro(s)':'veículo(s)'}</div></div>${chev()}</div>`; }).join('');
}

/* CLIENTE detalhe */
async function enviarConviteCliente(id){
  const c=getCliente(id); if(!c) return;
  const cpf=(c.cpf||'').replace(/\D/g,'');
  if(cpf.length!==11){ toast('Cadastre o CPF do cliente antes de enviar o acesso.'); openCliente(id); return; }
  const zap=zapDoCliente(c); if(!zap){ toast('Cliente sem WhatsApp cadastrado.'); return; }
  toast('Gerando convite…');
  try{
    const r=await fetch('/cliente/api/convite',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({cliente_id:id,cpf})});
    let d={}; try{ d=await r.json(); }catch(_){}
    if(!r.ok||!d.url){ toast((d&&d.error)||'Falha ao gerar convite'); return; }
    const nome=(c.nome||'').split(' ')[0]||'';
    const msg=`Olá, ${nome}! 🔧\nSua *Área do Cliente* na 3M Centro Automotivo está pronta.\nAcompanhe o serviço do seu carro em tempo real e tenha todo o histórico dele na palma da mão, a qualquer hora.\nCrie seu acesso aqui (é rápido e seguro):\n${d.url}`;
    window.open('https://wa.me/'+zap+'?text='+encodeURIComponent(msg),'_blank');
    toast('Convite pronto — envie no WhatsApp ✓');
  }catch(e){ toast('Erro de conexão ao gerar convite'); }
}
function renderClienteDet(id){
  const c=getCliente(id); const box=document.getElementById('clienteDet');
  if(!c){ box.innerHTML=emptyState('Cliente não encontrado',''); return; }
  const badge=(c.tipo==='Corretiva')?'<span class="badge corr">Corretiva</span>':'<span class="badge prev">Preventiva</span>';
  const revBadge=ehRevenda(c)?'<span class="badge rev">🏢 REVENDA</span> ':'';
  const vs=veiculosDe(c.id);
  const zapTag=' <span class="badge" style="background:var(--green-bg); color:#5fd6a2; border-color:#1f5c3f">WhatsApp</span>';
  const tel1=(c.telefone1||'—')+(c.zap_num!=='2'&&c.telefone1?zapTag:'');
  const tel2=(c.telefone2||'—')+(c.zap_num==='2'&&c.telefone2?zapTag:'');
  const contatos=(c.contatos||[]).length?`<div class="note-label">Contatos autorizados</div>`+
    (c.contatos||[]).map(ct=>`<div class="kv" style="margin-bottom:6px"><span class="k">${esc(ct.relacao||'Contato')}</span><span class="v">${esc(ct.nome||'—')}${ct.telefone?(' · '+esc(ct.telefone)):''}${ct.nascimento?(' · 🎂 '+esc(ct.nascimento)):''}</span></div>`).join(''):'';
  const muitos = vs.length>=6 || ehRevenda(c);
  box.innerHTML=`
    <div class="det-head"><h2>${revBadge}${esc(c.nome)} ${badge}</h2>
      <div class="acts"><button class="btn sm gold" onclick='enviarConviteCliente("${c.id}")'>📲 Enviar acesso</button>${ehSumido(c)?`<button class="btn sm green" onclick='contatarReativar("${c.id}")'>🎁 Brinde</button><button class="btn sm ghost" onclick='reativarCliente("${c.id}")'>✔ Retira sumido</button>`:`<button class="btn sm ghost" onclick='marcarSumido("${c.id}")'>💤 Sumido</button>`}<button class="btn sm ghost" onclick='openCliente("${c.id}")'>Editar ficha</button></div></div>
    ${c.lead==='novo'?`<div class="lead-banner">🔔 <b>Novo cadastro do site</b> — aguardando contato. <button class="btn sm green" onclick='chamarLead("${c.id}")'>WhatsApp</button> <button class="btn sm ghost" onclick='concluirLead("${c.id}")'>✔ Concluir (sair da fila)</button></div>`:''}
    <div class="panel" style="margin-top:8px">
      <div class="kv">
        <span class="k">${ehRevenda(c)?'CNPJ':'CPF'}</span><span class="v">${esc(c.cpf||'—')}</span>
        ${ehRevenda(c)&&c.razao?`<span class="k">Razão social</span><span class="v">${esc(c.razao)}</span>`:''}
        <span class="k">Telefone 1</span><span class="v">${tel1}</span>
        <span class="k">Telefone 2</span><span class="v">${tel2}</span>
        ${ehRevenda(c)?'':`<span class="k">Aniversário</span><span class="v">${c.nascimento?('🎂 '+esc(c.nascimento)):'—'}</span>`}
        <span class="k">Endereço</span><span class="v">${esc((function(){ const p=[c.rua]; if(c.numero)p.push('nº '+c.numero); if(c.quadra)p.push('Qd '+c.quadra); if(c.lote)p.push('Lt '+c.lote); if(c.complemento)p.push(c.complemento); if(c.setor)p.push(c.setor); return p.filter(Boolean).join(', ')||c.endereco||'—'; })())}</span>
        <span class="k">Cidade / UF</span><span class="v">${esc([c.cidade,c.estado].filter(Boolean).join(' / ')||'—')}${c.cep?(' · CEP '+esc(c.cep)):''}</span>
      </div>${c.obs?`<div class="note-label">Observações</div><div class="note">${esc(c.obs)}</div>`:''}${contatos}
    </div>
    ${ehRevenda(c)?contaLojistaPanel(c):''}
    <div class="section-label"><span>${ehRevenda(c)?'Carros da loja':'Veículos'} (${vs.length})</span>
      <span style="display:flex;gap:6px"><button class="btn sm green" onclick='novoVeiculoRapido("${c.id}")'>⚡ Rápido</button><button class="btn sm gold" onclick='openVeiculo(null,"${c.id}")'>+ Novo</button></span></div>
    ${muitos?`<div class="srv-search" style="margin-bottom:10px"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg><input id="cliVeicBusca" placeholder="Buscar por placa ou modelo…" oninput="filtrarVeicCliente('${c.id}',this.value)"></div>`:''}
    <div class="rows" id="cliVeicRows">${veicRowsHTML(vs)}</div>`;
}
function veicRowsHTML(vs){ if(!vs||!vs.length) return emptyState('Nenhum veículo','Cadastre o primeiro veículo deste cliente.');
  return vs.map(v=>`<div class="row click" onclick='go("veiculo","${v.id}")'>
        <div class="main"><div class="t">${esc(nomeVeiculo(v))} <span class="plate">${esc(v.placa||'—')}</span></div>
        <div class="s">${v.km_atual?nfmt(v.km_atual)+' km':'km n/i'} · ${ordensDe(v.id).length} ordem(ns) de serviço</div></div>${chev()}</div>`).join('');
}
function filtrarVeicCliente(cid,q){ const box=document.getElementById('cliVeicRows'); if(!box) return; q=(q||'').toLowerCase().trim();
  let vs=veiculosDe(cid); if(q) vs=vs.filter(v=>(v.placa||'').toLowerCase().includes(q)||(v.modelo||'').toLowerCase().includes(q));
  box.innerHTML=vs.length?veicRowsHTML(vs):emptyState('Nada encontrado','Ajuste a busca por placa ou modelo.');
}
function novoVeiculoRapido(cid){ if(!pode('editar')){ toast('Sem permissão para editar'); return; } const c=getCliente(cid); if(!c) return;
  openModal(`<h3>Cadastro rápido de veículo</h3><p class="sub">${esc(c.nome)} — só placa e modelo. A entrevista completa pode ser feita depois.</p>
    <div class="grid2"><div class="field"><label>Placa</label><input autocomplete="off" id="qvPlaca" placeholder="ABC1D23" style="text-transform:uppercase"></div>
      <div class="field"><label>Modelo</label><input autocomplete="off" id="qvModelo" placeholder="Onix 1.0"></div></div>
    <div class="hint">Dica: use "Salvar e adicionar outro" para cadastrar vários carros em sequência.</div>
    <div class="form-actions"><button class="btn green" onclick='saveVeiculoRapido("${cid}",true)'>Salvar e adicionar outro</button>
      <button class="btn gold" onclick='saveVeiculoRapido("${cid}",false)'>Salvar e fechar</button>
      <button class="btn ghost" onclick="descartarModal()">Fechar</button></div>`);
  setTimeout(()=>{ const p=document.getElementById('qvPlaca'); if(p) p.focus(); },50);
}
function saveVeiculoRapido(cid,outro){ if(!pode('editar')){ toast('Sem permissão'); return; }
  const placa=val('qvPlaca').trim().toUpperCase(); const modelo=tc(val('qvModelo').trim());
  if(!placa&&!modelo){ toast('Informe placa ou modelo'); return; }
  if(placa){ const jaV=acharVeiculoPorPlaca(placa); if(jaV){ const dono=getCliente(jaV.cliente_id); toast('Placa já cadastrada'+(dono?(' em '+dono.nome):'')+' — abrindo a ficha existente.'); closeModal(); go('veiculo',jaV.id); return; } }
  const nv={id:uid(),cliente_id:cid,placa,modelo,ano:'',cor:'',cambio:'',km_atual:'',media_km_mes:'',entrevista:null,criado:Date.now()};
  state.veiculos.push(nv); autoResolveLead(cid,placa); salvar();
  if(outro){ toast('Carro cadastrado ✓ — adicione o próximo'); const p=document.getElementById('qvPlaca'), m=document.getElementById('qvModelo'); if(p)p.value=''; if(m)m.value=''; if(p)p.focus(); }
  else { closeModal(); refreshAtual(); toast('Carro cadastrado ✓'); }
}
/* ---- Conta do lojista (recebimento mensal) ---- */
function osReceberLojista(cid){ const veics=veiculosDe(cid).map(v=>v.id);
  return (state.ordens||[]).filter(o=>veics.includes(o.veiculo_id) && ['liberado','executado'].includes(osStatus(o)) && restanteOS(o)>0.005)
    .sort((a,b)=>String(a.data||'').localeCompare(String(b.data||''))); }
function lojistasAReceber(){ const revs=(state.clientes||[]).filter(c=>ehRevenda(c)); let total=0; const itens=[]; revs.forEach(c=>{ const os=osReceberLojista(c.id); const t=os.reduce((s,o)=>s+restanteOS(o),0); if(t>0.005){ total+=t; itens.push({c,total:t,n:os.length}); } }); itens.sort((a,b)=>b.total-a.total); return {total,itens}; }
function contaLojistaPanel(c){
  const os=osReceberLojista(c.id); const total=os.reduce((s,o)=>s+restanteOS(o),0);
  const podeReceber=ehAdmin()||pode('valores');
  const lista=os.map(o=>{ const v=getVeiculo(o.veiculo_id); const serv=[...(o.itens||[]).map(i=>i.nome),...(o.maodeobra||[]).map(m=>m.desc).filter(Boolean)].slice(0,2).join(' · ');
    return `<div class="row click" onclick='go("os","${o.id}")'><div class="main"><div class="t">${esc(v?nomeVeiculo(v):'Carro')} <span class="plate">${esc((v&&v.placa)||'—')}</span></div><div class="s">${o.data?fmtBR(parseISO(o.data)):'—'}${serv?(' · '+esc(serv)):''}</div></div><div class="acts"><span class="valor-tag" style="color:var(--amber)">${moneyFmt(restanteOS(o))}</span>${podeReceber?`<button class="btn sm green" onclick='event.stopPropagation(); pagamentoModal("${o.id}","final")'>Receber</button>`:''}</div></div>`; }).join('');
  return `<div class="panel" style="margin-top:12px;border-color:#a97bd6">
    <div class="row" style="margin-bottom:8px"><div class="t" style="color:#c9a3ec">💰 Conta do lojista</div>${podeReceber&&os.length?`<button class="btn sm green" onclick='receberMesLojista("${c.id}")'>Receber vários</button>`:''}</div>
    <div class="kv" style="margin-bottom:${os.length?'8px':'0'}"><span class="k">A receber (serviços entregues, não pagos)</span><span class="v" style="font-size:var(--fs-xl);font-weight:800;color:var(--amber)">${moneyFmt(total)}</span></div>
    ${os.length?`<div class="rows">${lista}</div>`:'<div class="note">Nada a receber no momento. 👍</div>'}</div>`;
}
function receberMesLojista(cid){ if(!ehAdmin()&&!pode('valores')){ toast('Sem permissão'); return; }
  const c=getCliente(cid); const os=osReceberLojista(cid); const total=os.reduce((s,o)=>s+restanteOS(o),0);
  if(!os.length){ toast('Nada a receber deste lojista'); return; }
  const linhas=os.map(o=>{ const v=getVeiculo(o.veiculo_id);
    return `<label class="row" style="display:flex;gap:10px;align-items:center;cursor:pointer;margin:0"><input type="checkbox" class="rlOS" value="${o.id}" data-valor="${restanteOS(o)}" checked onchange="rlAtualizaTotal()" style="width:18px;height:18px;flex:none;margin:0"><div class="main"><div class="t">${esc(v?nomeVeiculo(v):'Carro')} <span class="plate">${esc((v&&v.placa)||'—')}</span></div><div class="s">${o.data?fmtBR(parseISO(o.data)):'—'}</div></div><span class="valor-tag" style="color:var(--amber)">${moneyFmt(restanteOS(o))}</span></label>`; }).join('');
  openModal(`<h3>Receber — ${esc(c.nome)}</h3><p class="sub">Deixe marcados só os carros que foram pagos.</p>
    <div class="rows" style="margin-bottom:10px">${linhas}</div>
    <div class="grid2">${dtField('rlData','date',toISO(hoje()),'Data do recebimento')}
      <div class="field"><label>Forma</label><select id="rlForma">${FORMAS.filter(f=>f[0]!=='boleto').map(f=>`<option value="${f[0]}" ${f[0]==='pix'?'selected':''}>${f[1]}</option>`).join('')}</select></div></div>
    <div class="hint">Quita só os carros marcados; os outros continuam a receber. O dinheiro entra em espécie (caixa) ou banco conforme a forma.</div>
    <div class="form-actions"><button class="btn green" id="rlBtn" onclick='salvarReceberLojista("${cid}")'>Confirmar recebimento de ${moneyFmt(total)}</button>
      <button class="btn ghost" onclick="descartarModal()">Cancelar</button></div>`);
}
function rlAtualizaTotal(){ const t=[...document.querySelectorAll('.rlOS:checked')].reduce((s,e)=>s+(Number(e.dataset.valor)||0),0);
  const b=document.getElementById('rlBtn'); if(b) b.textContent='Confirmar recebimento de '+moneyFmt(t); }
function salvarReceberLojista(cid){ if(!ehAdmin()&&!pode('valores')){ toast('Sem permissão'); return; }
  const marcadas=[...document.querySelectorAll('.rlOS:checked')].map(e=>e.value); if(!marcadas.length){ toast('Marque ao menos um carro'); return; }
  const c=getCliente(cid); const os=osReceberLojista(cid).filter(o=>marcadas.includes(o.id)); const data=val('rlData')||toISO(hoje()); const forma=val('rlForma')||'pix';
  const conta=['dinheiro','especie'].includes(forma)?'caixa':'banco'; const mesRef=fmtBR(parseISO(data));
  let n=0, tot=0;
  os.forEach(o=>{ const rest=restanteOS(o); if(rest<=0.005) return; fixarFechamentoOS(o);
    state.caixa.push({id:uid(),tipo:'entrada',data,valor:rest,forma,taxa:0,liquido:rest,conta,vencimento:'',pagamento:'',parcelas:1,cartao_tipo:'',descricao:'Fechamento lojista '+(c?c.nome:'')+' — '+mesRef,ordem_id:o.id,criado:Date.now()});
    o.status='executado'; if(!o.data) o.data=data; o.atualizado=Date.now(); n++; tot+=rest; });
  salvar(); closeModal(); refreshAtual(); toast('Recebido '+moneyFmt(tot)+' de '+n+' serviço(s) ✓');
}

/* ==================================================================
   VEÍCULOS (lista)
================================================================== */
function renderVeiculos(){
  const sel=document.getElementById('filtroCliente'); const atual=sel.value;
  sel.innerHTML='<option value="">Todos os clientes</option>'+state.clientes.slice().sort((a,b)=>a.nome.localeCompare(b.nome)).map(c=>`<option value="${c.id}">${esc(c.nome)}</option>`).join('');
  if(atual) sel.value=atual;
  const q=(document.getElementById('buscaVeiculo').value||'').toLowerCase().trim();
  let lista=state.veiculos.slice();
  if(sel.value) lista=lista.filter(v=>v.cliente_id===sel.value);
  if(q) lista=lista.filter(v=>(v.placa||'').toLowerCase().includes(q)||(v.modelo||'').toLowerCase().includes(q));
  const box=document.getElementById('listaVeiculos');
  if(!state.clientes.length){ box.innerHTML=emptyState('Cadastre um cliente primeiro',''); return; }
  if(!lista.length){ box.innerHTML=emptyState('Nenhum veículo','Ajuste a busca ou cadastre um novo.'); return; }
  box.innerHTML=lista.map(v=>{ const c=getCliente(v.cliente_id);
    return `<div class="row click" onclick='go("veiculo","${v.id}")'>
      <div class="main"><div class="t">${esc(nomeVeiculo(v))} <span class="plate">${esc(v.placa||'—')}</span></div>
      <div class="s">${esc(c?.nome||'—')} · ${v.km_atual?nfmt(v.km_atual)+' km':'km n/i'} · ${ordensDe(v.id).length} OS</div></div>${chev()}</div>`; }).join('');
}

/* VEÍCULO detalhe */
function arvoreOS(v, tipo){
  const alvo = tipo==='feito'?'executado' : tipo==='andamento'?'andamento' : tipo==='aguardando'?'aguardando' : tipo==='agenda'?'agendamento' : 'rejeitado';
  const os=ordensDe(v.id).filter(o=>osStatus(o)===alvo);
  if(!os.length) return `<div class="note empty-note" style="margin:0 16px 14px">—</div>`;
  return os.map(o=>{
    const linhas = (o.itens||[]).map(i=>`<div class="tl"><span>${esc(i.nome)}${(Number(i.qtde)||1)>1?(' ×'+(Number(i.qtde)||1)):''}</span><span class="valor">${i.valor?moneyFmt((Number(i.valor)||0)*(Number(i.qtde)||1)):''}</span></div>`).join('');
    const mdo = osMdoTotal(o)?`<div class="tl"><span>Mão de obra</span><span class="valor">${moneyFmt(osMdoTotal(o))}</span></div>`:'';
    const quando = alvo==='agendamento' && o.agenda_data ? (fmtBR(parseISO(o.agenda_data))+(o.agenda_hora?(' '+o.agenda_hora):'')) : fmtBR(parseISO(o.data));
    const _rev=(o.revisada_para && getOS(o.revisada_para))?getOS(o.revisada_para):null;
    const _revDe=(o.revisao_de && getOS(o.revisao_de))?getOS(o.revisao_de):null;
    const _tag=_rev?` <span class="badge" style="border-color:#5a8a4a;color:#8fce7a;font-size:var(--fs-xs)">↩ revisada</span>`:(_revDe?` <span class="badge" style="border-color:#8a7a3a;color:#d8c078;font-size:var(--fs-xs)">↩ revisão</span>`:'');
    const _revLink=_rev?`<div class="tl-link" style="color:var(--green)" onclick='go("os","${_rev.id}")'>↩ ficha revisada e autorizada (Nº ${esc(_rev.codigo||'')}) →</div>`:'';
    return `<details class="tree"><summary><span class="td">${quando}${_tag}</span><span class="tk">${alvo==='agendamento'?'agendado':(moneyFmt(osTotal(o)))}</span><span class="arrow">${chevSvg()}</span></summary>
      <div class="tree-body">${linhas}${mdo}${_revLink}<div class="tl-link" onclick='go("os","${o.id}")'>ver ordem completa →</div></div></details>`;
  }).join('');
}
function chevSvg(){ return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16"><path d="M9 18l6-6-6-6" stroke-linecap="round" stroke-linejoin="round"/></svg>'; }
function renderVeiculoDet(id){
  const v=getVeiculo(id); const box=document.getElementById('veiculoDet');
  if(!v){ box.innerHTML=emptyState('Veículo não encontrado',''); return; }
  const c=getCliente(v.cliente_id); const os=ordensDe(v.id); const e=v.entrevista;
  const nFeito=os.filter(o=>osStatus(o)==='executado').length;
  const nAnd=os.filter(o=>osStatus(o)==='andamento').length;
  const nAg=os.filter(o=>osStatus(o)==='aguardando').length;
  const nAgenda=os.filter(o=>osStatus(o)==='agendamento').length;
  const nNao=os.filter(o=>osStatus(o)==='rejeitado').length;
  const entHtml=e?renderEntrevistaResumo(v):`<div class="note empty-note">Ficha de entrada ainda não preenchida.</div>`;
  box.innerHTML=`
    <div class="det-head"><h2>${esc(nomeVeiculo(v))} <span class="plate">${esc(v.placa||'—')}</span></h2>
      <button class="btn sm ghost" onclick='openVeiculo("${v.id}")'>Editar</button></div>
    <div class="ficha-tools">
      <button class="btn sm" onclick='escolherFicha("${v.id}","imprimir")'>🖨️ Imprimir</button>
      <button class="btn sm" onclick='escolherFicha("${v.id}","baixar")'>⬇️ Baixar</button>
      <button class="btn sm green" onclick='escolherFicha("${v.id}","zap")'>Enviar no WhatsApp</button>
    </div>
    <div class="panel" style="margin-top:8px"><div class="kv">
      <span class="k">Cliente</span><span class="v link" onclick='go("cliente","${v.cliente_id}")'>${esc(c?.nome||'—')}</span>
      <span class="k">KM atual</span><span class="v">${v.km_atual?nfmt(v.km_atual)+' km':'—'}</span>
      <span class="k">Câmbio</span><span class="v">${esc(v.cambio||'—')}</span>
      <span class="k">Cor / Ano</span><span class="v">${esc(v.cor||'—')} ${v.ano?('· '+esc(v.ano)):''}</span></div></div>

    ${e?`<div class="section-label"><span>Prevenção (cruzamento automático)</span></div><div class="panel">${renderPrevencaoResumo(v.id)}</div>`:''}

    <details class="acc"${e?'':' open'}><summary><span>Ficha de entrada</span><span class="arrow">${chevSvg()}</span></summary>
      <div class="acc-body">${entHtml}
        <div class="form-actions" style="margin-top:12px"><button class="btn sm ${e?'ghost':'gold'}" onclick='openEntrevista("${v.id}",${e?'false':'true'})'>${e?'Editar ficha':'Preencher ficha'}</button></div></div></details>

    <details class="acc"><summary><span>Serviços executados (${nFeito})</span><span class="arrow">${chevSvg()}</span></summary>
      <div class="acc-tree">${arvoreOS(v,'feito')}</div></details>

    ${nAnd?`<details class="acc"><summary><span style="color:var(--green)">Em andamento (${nAnd})</span><span class="arrow">${chevSvg()}</span></summary>
      <div class="acc-tree">${arvoreOS(v,'andamento')}</div></details>`:''}

    ${nAg?`<details class="acc"><summary><span style="color:var(--amber)">Aguardando orçamento (${nAg})</span><span class="arrow">${chevSvg()}</span></summary>
      <div class="acc-tree">${arvoreOS(v,'aguardando')}</div></details>`:''}

    ${nAgenda?`<details class="acc"><summary><span>Agendados (${nAgenda})</span><span class="arrow">${chevSvg()}</span></summary>
      <div class="acc-tree">${arvoreOS(v,'agenda')}</div></details>`:''}

    <details class="acc"><summary><span>Orçamentos não aprovados (${nNao})</span><span class="arrow">${chevSvg()}</span></summary>
      <div class="acc-tree">${arvoreOS(v,'nao')}</div></details>

    <div class="form-actions" style="margin-top:6px"><button class="btn gold" onclick='openOS(null,"${v.id}")'>+ Nova ordem de serviço</button></div>`;
}

/* ==================================================================
   FICHAS: escolher seção → imprimir / baixar / WhatsApp
   Cabeçalho (cliente + carro) sempre incluído.
================================================================== */
const FICHA_CSS=`@page{ size:A4 portrait; margin:14mm }
  *{box-sizing:border-box} body{font-family:'Segoe UI',Arial,Helvetica,sans-serif; color:#1b1b1b; margin:0; font-size:12.5px; line-height:1.5}
  h1{font-size:20px; margin:0}
  h2{font-size:12px; text-transform:uppercase; letter-spacing:.6px; color:#8a6d1f; margin:16px 0 6px; padding-bottom:4px; border-bottom:1px solid #e8e8e8}
  h3{font-size:12.5px; margin:12px 0 4px; color:#333}
  table{width:100%; border-collapse:collapse; margin:2px 0 6px}
  td{padding:6px 8px; border-bottom:1px solid #f0f0f0; vertical-align:top}
  tr:nth-child(even) td{background:#fbfbfb}
  .top{display:flex; justify-content:space-between; align-items:center; border-bottom:3px solid #E8B23A; padding-bottom:10px; margin-bottom:6px}
  .logo{font-weight:800; font-size:22px; border:2px solid #E8B23A; padding:5px 11px; border-radius:8px; letter-spacing:1px}
  .muted{color:#777} .kv{margin:3px 0} .kv b{display:inline-block; min-width:130px; color:#666; font-weight:600}
  .badge-st{display:inline-block; background:#f2e6c4; color:#7a5e12; font-weight:700; font-size:11px; padding:3px 10px; border-radius:20px}
  .tot-box{margin-top:12px; border:1px solid #e6e6e6; border-radius:10px; overflow:hidden}
  .tot-box .r{display:flex; justify-content:space-between; padding:9px 14px; border-bottom:1px solid #f2f2f2}
  .tot-box .r:last-child{border-bottom:none}
  .tot-box .r.final{background:#141414; color:#fff; font-size:15px; font-weight:800}
  .tot-box .r.final .v{color:#E8B23A}
  .foot{margin-top:24px; padding-top:10px; border-top:1px solid #eee; color:#999; font-size:10.5px; text-align:center}
  @media print{ body{margin:0} }`;
const FICHA_TITULOS={entrada:'Ficha de Entrada', vencidos:'Prevenção — Vencidos', proximos:'Prevenção — Próximos', verificar:'Prevenção — Inspecionar', os:'Ordem de Serviço'};

function cabecalhoFichaHTML(v,c){
  const contatos=(c.contatos||[]).map(ct=>`<div>• ${esc(ct.relacao||'Contato')}: ${esc(ct.nome||'')}${ct.telefone?(' — '+esc(ct.telefone)):''}${ct.nascimento?(' — aniv. '+esc(ct.nascimento)):''}</div>`).join('');
  return `<h2>Cliente</h2>
    <div class="kv"><b>Nome:</b> ${esc(c.nome||'—')} (${esc(c.tipo||'')})</div>
    <div class="kv"><b>Telefone 1:</b> ${esc(c.telefone1||'—')}${c.zap_num!=='2'&&c.telefone1?' — WhatsApp':''}</div>
    <div class="kv"><b>Telefone 2:</b> ${esc(c.telefone2||'—')}${c.zap_num==='2'&&c.telefone2?' — WhatsApp':''}</div>
    <div class="kv"><b>Aniversário:</b> ${esc(c.nascimento||'—')}</div>
    <div class="kv"><b>Endereço:</b> ${esc(c.endereco||'—')}</div>
    ${contatos?`<h3>Contatos autorizados</h3>${contatos}`:''}
    <h2>Veículo</h2>
    <div class="kv"><b>Modelo:</b> ${esc(nomeVeiculo(v))}</div>
    <div class="kv"><b>Placa:</b> ${esc(v.placa||'—')}</div>
    <div class="kv"><b>KM atual:</b> ${v.km_atual?nfmt(v.km_atual)+' km':'—'}</div>
    <div class="kv"><b>Câmbio:</b> ${esc(v.cambio||'—')}</div>
    <div class="kv"><b>Cor:</b> ${esc(v.cor||'—')}</div>`;
}
function secaoFichaHTML(vid,tipo,osId){
  const v=getVeiculo(vid); const f=fichaPrevencao(vid);
  if(tipo==='entrada'){
    const e=v.entrevista; if(!e||!e.itens) return '<h2>Ficha de entrada</h2><p class="muted">Não preenchida.</p>';
    const stMap={}; [['vencida',f.vencidos],['proxima',f.proximos],['emdia',f.emdia],['verificar',f.verificar]].forEach(([t,a])=>(a||[]).forEach(o=>stMap[o.nome]=t));
    const linhas=e.itens.filter(i=>i.nome).map(i=>{ const venc=stMap[i.nome]==='vencida'; const det=[i.km?nfmt(i.km)+' km':null,i.meses?('há '+i.meses+' m'):null].filter(Boolean).join(' · ');
      const est=venc?'<b style="color:#c1121f">⚠ VENCIDO</b>':(i.feito?'feito':'não feito');
      return `<tr><td${venc?' style="color:#c1121f"':''}>${esc(i.nome)}</td><td>${est}${det?(' · '+det):''}</td></tr>`; }).join('');
    return `<h2>Ficha de entrada</h2><div class="muted">KM na entrada: ${e.km_atual?nfmt(e.km_atual)+' km':'—'} · Dono há ${esc(e.dono_tempo||'—')} · ${esc(e.brief||'')}</div><table>${linhas}</table>`;
  }
  if(tipo==='vencidos'||tipo==='proximos'||tipo==='verificar'){
    const arr = tipo==='vencidos'?f.vencidos : tipo==='proximos'?f.proximos : f.verificar;
    const cor = tipo==='vencidos'?'#c1121f' : tipo==='proximos'?'#b06a00' : '#333';
    if(!arr.length) return `<h2>${FICHA_TITULOS[tipo]}</h2><p class="muted">Nada nesta categoria.</p>`;
    const linhas = tipo==='verificar'
      ? arr.map(o=>`<tr><td>${esc(o.nome)}</td><td>${o.situacao?('estado: '+o.situacao):'sem registro — inspecionar'}</td></tr>`).join('')
      : arr.map(o=>`<tr><td style="color:${cor}">${esc(o.nome)}</td><td style="color:${cor}">${faltaTxt(o)}</td></tr>`).join('');
    return `<h2 style="color:${cor}">${FICHA_TITULOS[tipo]}</h2><table>${linhas}</table>`;
  }
  if(tipo==='os'){
    const o=getOS(osId); if(!o) return '<p class="muted">OS não encontrada.</p>';
    const st=osStatus(o); const stTxt=faseLabel(st).toUpperCase();
    const pecas=(o.itens||[]).map(i=>{ const q=Number(i.qtde)||1; const sub=(Number(i.valor)||0)*q;
      return `<tr><td>${esc(i.nome)}</td><td style="text-align:center">${q}</td><td style="text-align:right">${i.valor?moneyFmt(i.valor):'—'}</td><td style="text-align:right">${moneyFmt(sub)}</td></tr>`; }).join('');
    const mo=(o.maodeobra||[]).map(m=>{ const mec=(state.mecanicos||[]).find(x=>x.id===m.mecanico_id); return `<tr><td>${esc(m.desc||'Mão de obra')}${mec?(' — '+esc(mec.nome)):''}</td><td style="text-align:right">${moneyFmt(m.valor)}</td></tr>`; }).join('');
    return `<h2>Ordem de Serviço · ${fmtBR(parseISO(o.data))}${o.codigo?(' · Nº '+esc(o.codigo)):''}</h2>
      <div class="kv"><b>Situação:</b> <span class="badge-st">${stTxt}</span></div>
      <div class="kv"><b>KM na entrada:</b> ${o.km?nfmt(o.km)+' km':'—'}</div>
      ${o.reclamacao?`<h3>Reclamação do cliente</h3><div>${esc(o.reclamacao)}</div>`:''}
      ${o.obs_mecanico?`<h3>Observação do mecânico</h3><div>${esc(o.obs_mecanico)}</div>`:''}
      ${obsGeralImpressa(o)}
      ${pecas?`<h3>Peças / produtos</h3><table><tr><td style="color:#999;font-size:11px"><b>ITEM</b></td><td style="text-align:center;color:#999;font-size:11px"><b>QTD</b></td><td style="text-align:right;color:#999;font-size:11px"><b>UNIT.</b></td><td style="text-align:right;color:#999;font-size:11px"><b>SUBTOTAL</b></td></tr>${pecas}</table>`:''}
      ${mo?`<h3>Mão de obra</h3><table>${mo}</table>`:''}
      <div class="tot-box">
        <div class="r"><span>Peças</span><span>${moneyFmt(pecasTotal(o))}</span></div>
        <div class="r"><span>Mão de obra</span><span>${moneyFmt(osMdoTotal(o))}</span></div>
        ${descontoTotal(o)>0?`<div class="r"><span>Descontos</span><span>− ${moneyFmt(descontoTotal(o))}</span></div>`:''}
        <div class="r final"><span>TOTAL</span><span class="v">${moneyFmt(osTotal(o))}</span></div>
      </div>
      ${secaoPagamentosFicha(o)}`;
  }
  return '';
}
// Observação geral (compromisso ou ciência do cliente): sai na OS impressa. A obs_admin é interna e nunca sai.
function obsGeralImpressa(o){ const t=String(o.obs_geral||'').trim(); return t?`<h3>Observação geral</h3><div style="white-space:pre-wrap;overflow-wrap:anywhere;border:1px solid #d9d9d9;border-radius:8px;padding:8px 10px">${esc(t)}</div>`:''; }
// Pagamentos na OS do cliente: forma, data e valor pago. A taxa do cartão é interna (fica no Caixa e na tela da OS).
function secaoPagamentosFicha(o){
  const pgs=pagamentosOS(o.id); if(!pgs.length) return '';
  const pago=pagoOS(o.id); const rest=restanteOS(o);
  const linhas=pgs.map(m=>{ const cartao=m.forma==='cartao';
    return `<tr><td>${formaLabel(m.forma)}${cartao&&m.parcelas>1?(' '+m.parcelas+'x'):''} — ${fmtBR(parseISO(m.data))}</td><td style="text-align:right">${moneyFmt(m.valor)}</td></tr>`; }).join('');
  return `<h3>Pagamentos</h3><table>${linhas}</table>
    <div class="kv" style="margin-top:6px"><b>Pago:</b> ${moneyFmt(pago)}</div>
    ${rest>0?`<div class="kv"><b>Restante:</b> ${moneyFmt(rest)}</div>`:''}`;
}
// Espaço para assinar a OS impressa: cliente e empresa, lado a lado, sem quebrar entre duas folhas.
function assinaturasOS(c){
  const campo=(titulo,nome)=>`<div style="flex:1;min-width:0;text-align:center"><div style="border-top:1px solid #111;padding-top:6px"><b>${titulo}</b></div><div style="overflow-wrap:anywhere">${esc(nome)}</div><div style="margin-top:12px">Data: ____ / ____ / ________</div></div>`;
  return `<div class="assinaturas" style="display:flex;gap:40px;margin-top:70px;break-inside:avoid;page-break-inside:avoid">${campo('Assinatura do cliente',(c&&(c.razao||c.nome))||'')}${campo('Assinatura da empresa','3M Centro Automotivo')}</div>`;
}
function fichaHTML(vid,tipo,osId){
  const v=getVeiculo(vid); const c=getCliente(v.cliente_id);
  return `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="UTF-8"><title>${FICHA_TITULOS[tipo]||'Ficha'} ${esc(v.placa||'')}</title><style>${FICHA_CSS}</style></head><body>
    <div class="top"><div><h1>${FICHA_TITULOS[tipo]||'Ficha'}</h1><div class="muted">3M Centro Automotivo · Gerada em ${fmtBR(hoje())}</div></div><div class="logo">3M</div></div>
    ${cabecalhoFichaHTML(v,c)}
    ${secaoFichaHTML(vid,tipo,osId)}
    ${tipo==='os'?assinaturasOS(c):''}
    <div class="foot">3M Centro Automotivo · Documento gerado em ${fmtBR(hoje())} · Obrigado pela preferência!</div>
    </body></html>`;
}
function textoFicha(vid,tipo,osId){
  const v=getVeiculo(vid); const c=getCliente(v.cliente_id); const f=fichaPrevencao(vid);
  let t=`*3M Centro Automotivo — ${FICHA_TITULOS[tipo]||'Ficha'}*\n${nomeVeiculo(v)} · Placa ${v.placa||'—'}\nCliente: ${c.nome||'—'}\nKM atual: ${v.km_atual?nfmt(v.km_atual)+' km':'—'}\n`;
  if(tipo==='entrada'){ const e=v.entrevista; if(e&&e.itens){ t+='\n'+e.itens.filter(i=>i.nome).map(i=>`• ${i.nome}: ${i.feito?'feito':'não feito'}${i.km?(' ('+nfmt(i.km)+' km)'):''}`).join('\n'); } }
  else if(tipo==='vencidos'){ t+='\n🔴 *Vencidos:*\n'+(f.vencidos.map(o=>`• ${o.nome} (${faltaTxt(o)})`).join('\n')||'—'); }
  else if(tipo==='proximos'){ t+='\n🟡 *Próximos:*\n'+(f.proximos.map(o=>`• ${o.nome} (${faltaTxt(o)})`).join('\n')||'—'); }
  else if(tipo==='verificar'){ t+='\n🔎 *Inspecionar:*\n'+(f.verificar.map(o=>`• ${o.nome}${o.situacao?(' — '+o.situacao):''}`).join('\n')||'—'); }
  else if(tipo==='os'){ const o=getOS(osId); if(o){ t+=`\nOS ${fmtBR(parseISO(o.data))} · ${o.km?nfmt(o.km)+' km':''}\n`; if(o.reclamacao) t+=`Reclamação: ${o.reclamacao}\n`;
    if((o.itens||[]).length){ t+='\n*Peças:*\n'+o.itens.map(i=>{ const q=Number(i.qtde)||1; return `• ${i.nome}${q>1?(' ×'+q):''} — ${moneyFmt((Number(i.valor)||0)*q)}`; }).join('\n'); }
    if((o.maodeobra||[]).length){ t+='\n\n*Mão de obra:*\n'+o.maodeobra.map(m=>`• ${m.desc||'Serviço'} — ${moneyFmt(m.valor)}`).join('\n'); }
    t+=`\n\nPeças: ${moneyFmt(pecasTotal(o))}\nMão de obra: ${moneyFmt(osMdoTotal(o))}`;
    if(descontoTotal(o)>0) t+=`\nDescontos: - ${moneyFmt(descontoTotal(o))}`;
    t+=`\n*Total: ${moneyFmt(osTotal(o))}*`;
    if((o.midias||[]).length){ t+=`\n\n📷 Fotos e vídeos do seu serviço:\nhttps://3mcentroautomotivo.com.br/os/${o.codigo||o.id}`; } } }
  if(tipo==='vencidos'||tipo==='proximos'||tipo==='verificar'||tipo==='entrada') t+='\n'+linkManutencaoTxt();
  return t.trim();
}
function imprimirFicha(vid,tipo,osId){
  const w=window.open('','_blank'); if(!w){ toast('Permita pop-ups para imprimir'); return; }
  w.document.write(fichaHTML(vid,tipo,osId)); w.document.close();
  w.onload=()=>{ w.focus(); w.print(); }; setTimeout(()=>{ try{ w.focus(); w.print(); }catch(e){} }, 500);
}
function baixarFicha(vid,tipo,osId){
  const v=getVeiculo(vid);
  const blob=new Blob([fichaHTML(vid,tipo,osId)],{type:'text/html;charset=utf-8'});
  const a=document.createElement('a'); a.href=URL.createObjectURL(blob);
  a.download='ficha-'+tipo+'-'+((v.placa||'veiculo').replace(/[^\w]/g,''))+'-'+toISO(hoje())+'.html'; a.click(); toast('Ficha baixada');
}
function zapFicha(vid,tipo,osId){
  const v=getVeiculo(vid); const c=getCliente(v.cliente_id); const n=zapDoCliente(c);
  if(!n){ toast('Cliente sem WhatsApp'); return; }
  window.open('https://wa.me/'+n+'?text='+encodeURIComponent(textoFicha(vid,tipo,osId)),'_blank');
}
function fazerFicha(vid,acao,tipo,osId){
  closeModal();
  if(acao==='imprimir') imprimirFicha(vid,tipo,osId);
  else if(acao==='baixar') baixarFicha(vid,tipo,osId);
  else zapFicha(vid,tipo,osId);
}
function escolherFicha(vid,acao){
  const v=getVeiculo(vid); const os=ordensDe(v.id);
  const verbo=acao==='imprimir'?'Imprimir':acao==='baixar'?'Baixar':'Enviar';
  const opt=(tipo,rot)=>`<div class="row click" onclick='fazerFicha("${vid}","${acao}","${tipo}")'><div class="main"><div class="t">${rot}</div></div>${chev()}</div>`;
  const osRows=os.length?`<div class="section-label">Ordem de serviço específica</div>`+os.map(o=>`<div class="row click" onclick='fazerFicha("${vid}","${acao}","os","${o.id}")'>
      <div class="main"><div class="t">${fmtBR(parseISO(o.data))} · ${o.km?nfmt(o.km)+' km':'—'}</div><div class="s">${(o.itens||[]).length} serviço(s) · total ${moneyFmt(osTotal(o))}</div></div>${chev()}</div>`).join(''):'';
  openModal(`<h3>${verbo} — o que você quer?</h3><p class="sub">Sempre vem o cabeçalho do cliente e do carro.</p>
    <div class="rows">
      ${opt('entrada','Ficha de entrada')}
      ${opt('vencidos','Prevenção · Vencidos')}
      ${opt('proximos','Prevenção · Próximos')}
      ${opt('verificar','Prevenção · Inspecionar')}
    </div>
    ${osRows}
    <div class="form-actions" style="margin-top:14px"><button class="btn ghost" onclick="descartarModal()">Cancelar</button></div>`);
}

/* ==================================================================
   ORDENS (lista global) — fases
================================================================== */
let osFiltroStatus='aguardando';
function setOsFiltro(s){ osFiltroStatus=s; renderOrdens(); }
function osDoMecanico(o,mid){ return o.mecanico_id===mid || (o.maodeobra||[]).some(m=>m.mecanico_id===mid); }
/* Restrição do mecânico: vale para quem está em "Modo mecânico" OU está vinculado a um cadastro de mecânico
   (mesmo que o perfil não tenha sido configurado). Nunca restringe admin nem gestor. Na dúvida, fecha. */
function ehMecRestrito(){ if(ehAdmin()||ehGestor()) return false; return ehMecanico() || !!souMecanico(); }
/* Filtra uma lista de OS para mostrar só as do mecânico logado. Se for restrito mas sem vínculo, devolve vazio. */
function soDoMec(lista){ if(!ehMecRestrito()) return lista; const mm=souMecanico(); return mm ? lista.filter(o=>osDoMecanico(o,mm)) : []; }
// Executados: ordem e data pelo fechamento. Pela entrada, a OS de lojista (que guarda a data de entrada) sumia no meio da lista.
function dataListaExecutado(o){ return String(o.fechado_em||o.data||''); }
function renderOrdens(){
  const box=document.getElementById('listaOrdens');
  const q=((document.getElementById('buscaOS')||{}).value||'').trim().toLowerCase();
  const segBox=document.getElementById('osFiltro');
  const mecR=ehMecRestrito();
  const mid=mecR?souMecanico():'';
  const base = mecR ? soDoMec(state.ordens) : state.ordens;
  const MEC_ABAS=['agendamento','aguardando','andamento','liberado','executado'];
  const cont={agendamento:0,aguardando:0,andamento:0,liberado:0,executado:0,rejeitado:0,faltou:0}; base.forEach(o=>{ const s=osStatus(o); if(cont[s]!=null) cont[s]++; });
  if(segBox){ let abas=[['agendamento','Agenda',cont.agendamento],['aguardando','Aguardando',cont.aguardando],['andamento','Em andamento',cont.andamento],['liberado','Carro liberado',cont.liberado],['executado','Executados',cont.executado],['rejeitado','Rejeitados',cont.rejeitado]];
    if(mecR) abas=abas.filter(a=>MEC_ABAS.includes(a[0]));
    if(mecR && !MEC_ABAS.includes(osFiltroStatus)) osFiltroStatus='aguardando';
    segBox.innerHTML=abas.map(([k,r,n])=>`<button class="${k===osFiltroStatus?'on':''}" onclick="setOsFiltro('${k}')">${r}${n?` <span class="seg-n">${n}</span>`:''}</button>`).join(''); }
  if(osFiltroStatus==='faltou'){ return renderReativacao(base, q); }
  const topo = (osFiltroStatus==='agendamento' && !mecR) ? faltasTopoBtn(base) : '';
  let lista=base.filter(o=>osStatus(o)===osFiltroStatus).sort((a,b)=>{ if(osFiltroStatus==='agendamento'){ return (a.agenda_data||a.data||'').localeCompare(b.agenda_data||b.data||''); } const dt=o=>osFiltroStatus==='executado'?dataListaExecutado(o):(o.data||''); return dt(b).localeCompare(dt(a)); });
  if(q){ lista=lista.filter(o=>{ const v=getVeiculo(o.veiculo_id); if(!v) return false; const c=getCliente(v.cliente_id);
    return ((c&&c.nome||'').toLowerCase().includes(q)) || ((v.placa||'').toLowerCase().includes(q)) || ((v.modelo||'').toLowerCase().includes(q)); }); }
  if(!lista.length){ box.innerHTML=topo+emptyState(q?'Nada encontrado':'Nada nesta fase', q?'Tente outro nome ou placa.':(osFiltroStatus==='aguardando'?(mecR?'':'Toque em “Nova OS”.'):'')); return; }
  box.innerHTML=topo+lista.map(o=>{ const v=getVeiculo(o.veiculo_id); if(!v) return ''; const c=getCliente(v.cliente_id);
    const quando = osFiltroStatus==='agendamento' && o.agenda_data ? (fmtBR(parseISO(o.agenda_data))+(o.agenda_hora?(' '+o.agenda_hora):'')) : osFiltroStatus==='executado'&&dataListaExecutado(o) ? 'fechada em '+fmtBR(parseISO(dataListaExecutado(o))) : fmtBR(parseISO(o.data));
    const dir = osFiltroStatus==='agendamento' ? (o.reclamacao?esc(o.reclamacao.slice(0,40)):'agendado') : `${(o.itens||[]).length} item(ns)`;
    const nomeMec = mecanicoOSNome(o);
    const cab = `<div class="main"><div class="t">${esc(c?.nome||'—')} <span class="plate">${esc(v.placa||'—')}</span>${nomeMec?` <span class="mec-chip">🔧 ${esc(nomeMec)}</span>`:''}</div><div class="s">${quando} · ${esc(nomeVeiculo(v))} · ${dir}</div></div>`;
    if(osFiltroStatus==='agendamento' && !mecR){
      return `<div class="row" style="flex-direction:column;align-items:stretch;gap:8px">
        <div class="click" onclick='go("os","${o.id}")' style="display:flex;align-items:center;gap:8px">${cab}${chev()}</div>
        <div class="form-actions" style="margin:0;flex-wrap:wrap">
          <button class="btn sm green" onclick='avisarClienteAgenda("${o.id}")'>📲 Avisar cliente</button>
          <button class="btn sm ghost" onclick='avisarMecanicoAgenda("${o.id}")'>🔧 Avisar mecânico</button>
          <button class="btn sm gold" onclick='carroChegou("${o.id}")'>🚗 Chegou</button>
          ${pode('editar')?`<button class="btn sm ghost" style="color:var(--red);border-color:var(--red)" onclick='marcarFaltou("${o.id}")'>🚫 Não veio</button>`:''}</div>
      </div>`;
    }
    return `<div class="row click" onclick='go("os","${o.id}")'>${cab}
      <div class="acts">${(osFiltroStatus==='agendamento'||mecR)?'':`<span class="valor-tag">${moneyFmt(osTotal(o))}</span>`}${chev()}</div></div>`; }).join('');
}
/* ---- Reativação: agendados que não compareceram ---- */
function ehFaltouPendente(o){ return osStatus(o)==='faltou' && !(o.faltou && o.faltou.resultado==='perdido'); }
function faltasTopoBtn(base){ const n=base.filter(ehFaltouPendente).length; if(!n) return '';
  return `<button class="btn ghost" style="width:100%;margin-bottom:10px;justify-content:center;color:var(--red);border-color:var(--red)" onclick="setOsFiltro('faltou')">⚠️ Faltas a recuperar (${n}) ›</button>`; }
function renderReativacao(base,q){ const box=document.getElementById('listaOrdens');
  const back=`<button class="btn ghost" style="width:100%;margin-bottom:10px;justify-content:center" onclick="setOsFiltro('agendamento')">‹ Voltar para a Agenda</button>`;
  let lista=base.filter(ehFaltouPendente).sort((a,b)=>((b.faltou&&b.faltou.em)||0)-((a.faltou&&a.faltou.em)||0));
  if(q){ lista=lista.filter(o=>{ const v=getVeiculo(o.veiculo_id); if(!v) return false; const c=getCliente(v.cliente_id);
    return ((c&&c.nome||'').toLowerCase().includes(q)) || ((v.placa||'').toLowerCase().includes(q)) || ((v.modelo||'').toLowerCase().includes(q)); }); }
  if(!lista.length){ box.innerHTML=back+emptyState('Nenhuma falta a recuperar','Quando um agendado não vier, marque na OS e ele aparece aqui pra você recuperar a venda.'); return; }
  const intro=`<div class="hint" style="margin:0 0 10px">Clientes que agendaram e não vieram. Recupere a venda: chame no WhatsApp lembrando do problema, remarque ou encerre.</div>`;
  box.innerHTML=back+intro+lista.map(linhaReativacao).join('');
}
function linhaReativacao(o){ const v=getVeiculo(o.veiculo_id); const c=v?getCliente(v.cliente_id):null; const f=o.faltou||{};
  const quando=f.em?fmtBR(new Date(f.em)):''; const prob=(o.reclamacao||'').trim();
  return `<div class="row" style="flex-direction:column;align-items:stretch;gap:8px">
    <div class="click" onclick='go("os","${o.id}")' style="display:flex;align-items:center;gap:8px">
      <div class="main"><div class="t">${esc(c?.nome||'—')} <span class="plate">${esc(v?.placa||'—')}</span></div>
        <div class="s">${v?esc(nomeVeiculo(v)):''}${quando?(' · faltou em '+quando):''}</div>
        <div class="s" style="color:var(--red)">Motivo: ${esc(f.motivo||'—')}</div>
        ${prob?`<div class="s">Queixa: ${esc(prob)}</div>`:''}</div>${chev()}</div>
    <div class="form-actions" style="margin:0">
      <button class="btn sm green" onclick='zapReativacao("${o.id}")'>📲 WhatsApp</button>
      <button class="btn sm gold" onclick='remarcarFaltou("${o.id}")'>🔁 Remarcar</button>
      <button class="btn sm ghost" onclick='perderFaltou("${o.id}")'>Encerrar</button></div>
  </div>`;
}
function marcarFaltou(oid){ const o=getOS(oid); if(!o) return;
  const opc=['Não atendeu / sumiu','Remarcou','Achou mais barato','Sem dinheiro no momento','Desistiu','Tive um imprevisto'];
  openModal(`<h3>Cliente não compareceu</h3>
    <p class="sub">Registre o motivo — isso vira a sua lista de recuperação de vendas.</p>
    <div class="field"><label>Motivo</label>
      <div style="display:flex;flex-wrap:wrap;gap:4px;margin-bottom:6px">${opc.map(m=>`<button type="button" class="btn sm ghost" style="margin:0" onclick="document.getElementById('faltMotivo').value=this.textContent">${m}</button>`).join('')}</div>
      <textarea id="faltMotivo" rows="2" placeholder="Toque numa opção acima ou escreva o motivo…"></textarea></div>
    ${dtField('faltRetorno','date','','Cliente disse que volta em (opcional)')}
    <div class="hint">Se ele marcou um dia pra voltar, coloque a data. O cliente vai para a lista <b>Faltas a recuperar</b>, dentro da Agenda.</div>
    <div class="form-actions"><button class="btn gold" onclick='salvarFaltou("${oid}")'>Registrar falta</button><button class="btn ghost" onclick="descartarModal()">Cancelar</button></div>`);
}
function salvarFaltou(oid){ const o=getOS(oid); if(!o) return;
  const motivo=(val('faltMotivo')||'').trim(); const retorno=val('faltRetorno')||'';
  o.faltou={ em:Date.now(), motivo:motivo, resultado:'pendente' };
  if(retorno) o.agenda_data=retorno;
  o.status='faltou'; o.atualizado=Date.now(); salvar(); closeModal();
  osFiltroStatus='faltou'; go('ordens'); toast('Registrado na Reativação ✓'); }
function zapReativacao(oid){ const o=getOS(oid); if(!o) return; const v=getVeiculo(o.veiculo_id); const c=v?getCliente(v.cliente_id):null;
  const n=zapDoCliente(c); if(!n){ toast('Cliente sem WhatsApp cadastrado. Adicione o telefone dele primeiro.'); return; }
  const nome=((c&&c.nome)||'').split(' ')[0]||''; const veic=v?nomeVeiculo(v):'seu veículo'; const queixa=(o.reclamacao||'').trim();
  const linha = queixa ? `Vi aqui que você comentou sobre *${queixa}* — quanto antes a gente dá uma olhada, melhor (e costuma sair mais em conta). ` : `Ficou pendente aquela passada do *${veic}* aqui na oficina. `;
  const msg=`Olá ${nome}! 😊 Aqui é da *3M Centro Automotivo*.\n\n${linha}Quer que eu já reserve um horário pra você trazer o ${veic}? Consigo te encaixar ainda essa semana. 🔧\n\nÉ só me dizer o melhor dia. Estamos à disposição!`;
  window.open('https://wa.me/'+n+'?text='+encodeURIComponent(msg),'_blank'); }
function remarcarFaltou(oid){ const o=getOS(oid); if(!o) return;
  openModal(`<h3>Remarcar retorno</h3><p class="sub">O cliente vai voltar. Marque a nova data e ele volta para a Agenda.</p>
    <div class="grid2">${dtField('remData','date',(o.agenda_data||toISO(hoje())),'Nova data')}
      <div class="field"><label>Hora (opcional)</label><input id="remHora" type="time" value="${o.agenda_hora||''}"></div></div>
    <div class="hint">A OS volta para <b>Agendamento</b> com essa data. Tudo que já estava salvo continua salvo.</div>
    <div class="form-actions"><button class="btn gold" onclick='salvarRemarcarFaltou("${oid}")'>Mandar para a agenda</button><button class="btn ghost" onclick="descartarModal()">Cancelar</button></div>`); }
function salvarRemarcarFaltou(oid){ const o=getOS(oid); if(!o) return; const d=val('remData'); if(!d){ toast('Escolha a nova data'); return; }
  if(o.faltou) o.faltou.resultado='remarcado';
  o.status='agendamento'; o.agenda_data=d; o.agenda_hora=val('remHora')||''; o.atualizado=Date.now(); salvar(); closeModal();
  osFiltroStatus='agendamento'; go('os',oid); toast('Remarcado — de volta na Agenda ✓'); }
function perderFaltou(oid){ const o=getOS(oid); if(!o) return;
  confirmar('Encerrar como perdido?\nO cliente sai da lista de recuperação. Fica o registro do motivo.', function(){
    o.faltou = Object.assign({em:Date.now(),motivo:''}, o.faltou||{}, {resultado:'perdido'});
    o.status='faltou'; o.atualizado=Date.now(); salvar(); osFiltroStatus='faltou'; go('ordens'); toast('Encerrado como perdido'); }); }
function mecanicoOSNome(o){ const g=id=>{ const m=(state.mecanicos||[]).find(x=>x.id===id); return m?(m.nome||'').split(' ')[0]:''; };  if(o.mecanico_id){ return g(o.mecanico_id); }
  const ids=[...new Set((o.maodeobra||[]).map(m=>m.mecanico_id).filter(Boolean))];
  if(!ids.length) return ''; if(ids.length===1) return g(ids[0]); return g(ids[0])+' +'+(ids.length-1); }

/* OS detalhe (por fase) */
function osEntradaData(o){ if(o&&o.entrada_em) return o.entrada_em; if(o&&o.criado){ const d=new Date(o.criado); if(!isNaN(d)) return toISO(d); } return (o&&o.data)||''; }
function osSaidaData(o){ if(o&&o.saida_em) return o.saida_em; if(o&&osStatus(o)==='executado') return o.data||''; return ''; }
function renderOsDet(id){
  const o=getOS(id); const box=document.getElementById('osDet');
  if(!o){ box.innerHTML=emptyState('Ordem não encontrada',''); return; }
  if(ehMecRestrito()){ const mm=souMecanico();
    if(!mm || !osDoMecanico(o,mm)){ box.innerHTML=emptyState('Serviço de outro mecânico','Você só vê as ordens em que você é o executor.'); return; }
    return renderOsDetMecanico(o,mm); }
  const v=getVeiculo(o.veiculo_id); const c=v?getCliente(v.cliente_id):null; const st=osStatus(o);
  const mecResp=(state.mecanicos||[]).find(x=>x.id===o.mecanico_id);
  const stBadge=`<span class="badge" style="border-color:${faseCor(st)};color:${faseCor(st)}">${faseLabel(st)}</span>`;

  // Cabeçalho comum
  let head=`<div class="det-head"><h2>OS · ${(st==='agendamento'||st==='faltou')?(o.agenda_data?fmtBR(parseISO(o.agenda_data)):'Agendamento'):fmtBR(parseISO(o.data))}</h2>
      <div class="acts">${st!=='executado'?`<button class="btn sm ghost" onclick='${(st==='agendamento'||st==='faltou')?`openAgendamento("${o.id}")`:`openOS("${o.id}")`}'>Editar</button>`:''}${(ehAdmin()||pode('auditoria'))?`<button class="btn sm ghost" onclick='abrirHistorico("ordens","${o.id}")'>🕘 Histórico</button>`:''}${pode('excluir')?`<button class="btn sm danger" onclick='delOS("${o.id}")'>Excluir</button>`:''}</div></div>
    <div class="os-status-bar">${stBadge}<div class="acts">${acoesFase(o,st)}</div></div>${orcamentoLinkHtml(o,st)}${termoHtml(o,st)}
    <div class="panel" style="margin-top:8px"><div class="kv">
      <span class="k">Cliente</span><span class="v link" onclick='go("cliente","${c?.id}")'>${esc(c?.nome||'—')}</span>
      <span class="k">Veículo</span><span class="v link" onclick='go("veiculo","${v?.id}")'>${esc(v?nomeVeiculo(v):'—')} · ${esc(v?.placa||'')}</span>
      ${(st==='agendamento'||st==='faltou')?`<span class="k">Agendado para</span><span class="v">${o.agenda_data?fmtBR(parseISO(o.agenda_data)):'—'}${o.agenda_hora?(' às '+o.agenda_hora):''}</span>`:`<span class="k">KM na entrada</span><span class="v">${o.km?nfmt(o.km)+' km':'—'}</span>`}${(st!=='agendamento'&&st!=='faltou')?`<span class="k">Entrada na oficina</span><span class="v">${osEntradaData(o)?fmtBR(parseISO(osEntradaData(o))):'—'}</span>${osSaidaData(o)?`<span class="k">Saída (entregue)</span><span class="v">${fmtBR(parseISO(osSaidaData(o)))}</span>`:''}`:''}
      ${mecResp?`<span class="k">Mecânico</span><span class="v">👨‍🔧 ${esc(mecResp.nome)}</span>`:''}</div></div>
    ${(st==='agendamento'||st==='faltou')?`<div class="note-label">Prévia do serviço / problema</div><div class="note ${o.reclamacao?'':'empty-note'}">${o.reclamacao?esc(o.reclamacao):'—'}</div>`:''}
    ${bannerRetorno(o)}
    ${alertaCadastro(o,st)}${bannerRejeicao(o,st)}${bannerRevisao(o)}${bannerFechamento(o,st)}`;

  // Agendamento: mensagens + chegou + fotos de entrada
  if(st==='agendamento'){ box.innerHTML=head+`
    <div class="form-actions" style="margin-top:12px">
      <button class="btn green" onclick='avisarClienteAgenda("${o.id}")'>📲 Avisar cliente</button>
      <button class="btn" onclick='avisarMecanicoAgenda("${o.id}")'>🔧 Avisar mecânico</button></div>
    <div class="form-actions"><button class="btn gold" onclick='carroChegou("${o.id}")'>🚗 Carro chegou → Aguardando</button></div>
    ${(!ehMecanico()&&pode('editar'))?`<div class="form-actions"><button class="btn sm ghost" style="color:var(--red);border-color:var(--red)" onclick='marcarFaltou("${o.id}")'>🚫 Cliente não compareceu</button></div>`:''}
    ${podeMidiaEntrada()?blocoMidias(o,'entrada',podeAddEntrada(o)):''}
    ${podeMidiaProblemas()?blocoMidias(o,'defeito',podeAddDefeito(o)):''}`; return; }

  // Não compareceu: recuperação da venda (reativação)
  if(st==='faltou'){ const f=o.faltou||{}; const quando=f.em?fmtBR(new Date(f.em)):'';
    box.innerHTML=head+`
    <div class="panel" style="margin-top:8px;border-color:var(--red)"><div class="kv">
      <span class="k">Motivo</span><span class="v">${esc(f.motivo||'—')}</span>
      ${quando?`<span class="k">Registrado em</span><span class="v">${quando}</span>`:''}</div></div>
    <div class="hint" style="margin-top:8px">Recupere a venda: chame no WhatsApp lembrando do problema do carro, remarque, ou encerre se não houver mais interesse.</div>
    <div class="form-actions" style="margin-top:10px">
      <button class="btn green" onclick='zapReativacao("${o.id}")'>📲 Chamar no WhatsApp</button>
      <button class="btn gold" onclick='remarcarFaltou("${o.id}")'>🔁 Remarcar</button></div>
    <div class="form-actions"><button class="btn sm ghost" onclick='perderFaltou("${o.id}")'>Encerrar como perdido</button></div>`; return; }

  // Demais fases: a OS em 3 abas. 1) entrada e diagnóstico; 2) peças necessárias (só a oficina); 3) orçamento.
  const editavel = (st==='aguardando'||st==='andamento');
  // Aba 1 — Entrada do veículo e diagnóstico
  let aba1 = relatoClienteHTML(o);
  aba1 += editavel
    ? blocoDiagnostico(o)
    : (st==='liberado'&&podeEditarObs()) ? blocoObsLiberado(o)
    : `<div class="note-label">Diagnóstico do mecânico</div><div class="note ${o.obs_mecanico?'':'empty-note'}">${o.obs_mecanico?esc(o.obs_mecanico):'—'}</div>`;
  aba1 += `${podeMidiaEntrada()?blocoMidias(o,'entrada',podeAddEntrada(o)):''}
    ${podeMidiaProblemas()?blocoMidias(o,'defeito',podeAddDefeito(o)):''}`;
  // Aba 2 — Peças necessárias (anotação do mecânico; não sai para o cliente)
  const aba2 = blocoPecasNecessarias(o, editavel);
  // Aba 3 — Orçamento
  // Aba 3 — Orçamento, em tabela compacta: cada peça numa linha (produto · qtd · unitário · total).
  let aba3 = `<div class="section-label"><span>Peças / produtos</span>${editavel?`<button class="btn sm ghost" onclick='openOS("${o.id}")'>✏️ Editar orçamento completo</button>`:''}</div>
    ${(o.itens||[]).length?tabelaPecasOS(o,editavel):(editavel?'':'<div class="note empty-note" style="margin:0">Nenhuma peça lançada.</div>')}
    ${editavel?blocoEntradaItemOS(o):''}
    ${(o.maodeobra&&o.maodeobra.length)?`<div class="section-label"><span>Mão de obra</span>${editavel?`<button class="btn sm ghost" onclick='openOS("${o.id}")'>➕ Adicionar</button>`:''}</div>${tabelaMdoOS(o)}`:(editavel?`<div class="section-label"><span>Mão de obra</span><button class="btn sm ghost" onclick='openOS("${o.id}")'>➕ Adicionar</button></div>`:'')}
    <div class="orc-totais">
      <div><span class="l">Peças</span><span class="valor-tag">${moneyFmt(pecasTotal(o))}</span></div>
      <div><span class="l">Mão de obra</span><span class="valor-tag">${moneyFmt(osMdoTotal(o))}</span></div>
      <div class="tot"><span class="l">Valor total</span><span class="valor-tag">${moneyFmt(osTotal(o))}</span></div></div>
    ${pode('valores')?painelLucroOS(o):''}`;
  aba3 += blocoObsGeral(o);

  // Orçamento: imprimir/baixar/enviar (aguardando/andamento/executado)
  if(v){ aba3+=`<div class="form-actions" style="margin-top:10px">
    <button class="btn sm ghost" onclick='imprimirFicha("${v.id}","os","${o.id}")'>🖨️ Imprimir</button>
    <button class="btn sm ghost" onclick='baixarFicha("${v.id}","os","${o.id}")'>⬇️ Baixar</button>
    <button class="btn sm ghost" onclick='zapFicha("${v.id}","os","${o.id}")'>📲 Enviar</button>
    ${(st==='aguardando'||st==='andamento')?`<button class="btn sm ghost" onclick='avisarMecanico("${o.id}")'>🔧 Avisar mecânico</button>`:''}</div>`; }

  // Pagamentos (andamento/executado)
  if(['aguardando','andamento','liberado','executado'].includes(st)){ aba3+=renderPagamentosOS(o); }

  // Notas fiscais: peças (NF-e/NFC-e) e serviço (NFS-e, pelo Ambiente Nacional)
  const podeNota=['andamento','liberado','executado'].includes(st)&&(pode('valores')||ehAdmin());
  if(podeNota) aba3+=blocoNotasOS(o);

  const corpo=abasOSHtml(o,[
    ['entrada','1 · Entrada|e diagnóstico',(o.midias||[]).length,aba1],
    ['pecas','2 · Peças|necessárias 🔒',(o.pecas_prev||[]).length,aba2],
    ['orcamento','3 · Orçamento',(o.itens||[]).length+(o.maodeobra||[]).length,aba3]]);
  box.innerHTML=head+corpo;
  if(podeNota) carregarNotasOS(o.id);
}
function renderOsDetMecanico(o,mid){
  const box=document.getElementById('osDet'); const v=getVeiculo(o.veiculo_id); const c=v?getCliente(v.cliente_id):null; const st=osStatus(o);
  const minhas=(o.maodeobra||[]).filter(m=>m.mecanico_id===mid);
  const meuTotal=minhas.reduce((s,m)=>s+(Number(m.valor)||0),0);
  const verCom=podeVerComissao();
  const pecas=(o.itens||[]).map(i=>`<div class="row"><div class="main"><div class="t">${esc(i.nome)}</div><div class="s">Qtd: ${Number(i.qtde)||1}</div></div></div>`).join('');
  const ativa=(st==='aguardando'||st==='andamento');
  const cab=`
    <div class="det-head"><h2>OS · ${st==='agendamento'?(o.agenda_data?fmtBR(parseISO(o.agenda_data)):'Agendamento'):fmtBR(parseISO(o.data))}</h2></div>
    <div class="os-status-bar"><span class="badge" style="border-color:${faseCor(st)};color:${faseCor(st)}">${faseLabel(st)}</span></div>
    <div class="panel" style="margin-top:8px"><div class="kv">
      <span class="k">Cliente</span><span class="v">${esc(c?.nome||'—')}</span>
      <span class="k">Veículo</span><span class="v">${esc(v?nomeVeiculo(v):'—')} · ${esc(v?.placa||'')}</span>
      ${st==='agendamento'?`<span class="k">Agendado</span><span class="v">${o.agenda_data?fmtBR(parseISO(o.agenda_data)):'—'}${o.agenda_hora?(' às '+o.agenda_hora):''}</span>`:`<span class="k">KM</span><span class="v">${o.km?nfmt(o.km)+' km':'—'}</span>`}</div></div>`;
  if(st==='agendamento'){ box.innerHTML=cab+`<div class="note-label">Prévia do serviço</div><div class="note ${o.reclamacao?'':'empty-note'}">${o.reclamacao?esc(o.reclamacao):'—'}</div>`; return; }
  const aba1=relatoClienteHTML(o)
    +(ativa?blocoDiagnostico(o):(o.obs_mecanico?`<div class="note-label">Diagnóstico</div><div class="note">${esc(o.obs_mecanico)}</div>`:''))
    +(ativa?((podeMidiaEntrada()?blocoMidias(o,'entrada',podeAddEntrada(o)):'')+(podeMidiaProblemas()?blocoMidias(o,'defeito',podeAddDefeito(o)):'')):'');
  const aba3=`${pecas?`<div class="section-label">Peças / itens do serviço</div><div class="rows">${pecas}</div>`:''}
    <div class="section-label">${verCom?'Sua mão de obra':'Seus serviços nesta OS'}</div>
    ${minhas.length?`<div class="rows">${minhas.map(m=>`<div class="row"><div class="main"><div class="t">${esc(m.desc||'Mão de obra')}</div></div>${verCom?`<span class="valor-tag">${moneyFmt(m.valor)}</span>`:''}</div>`).join('')}</div>
      ${verCom?`<div class="os-total"><span class="l"><b>Seu total de mão de obra</b></span><span class="v"><b>${moneyFmt(meuTotal)}</b></span></div>`:''}`:'<div class="note empty-note">Nenhuma mão de obra sua nesta OS ainda.</div>'}`;
  box.innerHTML=cab+abasOSHtml(o,[
    ['entrada','1 · Entrada|e diagnóstico',(o.midias||[]).length,aba1],
    ['pecas','2 · Peças|necessárias',(o.pecas_prev||[]).length,blocoPecasNecessarias(o,ativa)],
    ['orcamento','3 · Serviço',(o.itens||[]).length+minhas.length,aba3]])
    +`${(st==='andamento'&&podeLiberarOS(o))?`<div class="form-actions" style="margin-top:16px"><button class="btn green" style="width:100%" onclick='liberarCarro("${o.id}")'>🚗 Carro pronto — Liberar para entrega</button></div><div class="hint" style="margin-top:6px">Ao liberar, o carro vai para "Liberados" e o administrativo recebe o aviso de entrega.</div>`:''}`;
}
function blocoDiagnostico(o){
  return `<div class="section-label">🔧 Diagnóstico do mecânico — o que foi encontrado</div>
    <textarea id="diagBox" class="diag-area" rows="3" placeholder="Descreva os defeitos/problemas encontrados no carro…" oninput='autoDiag("${o.id}",this.value)'>${esc(o.obs_mecanico||'')}</textarea>
    <div class="hint" id="diagStatus" style="margin:4px 0 0">Salva sozinho enquanto você digita.</div>
    ${botaoIA(o.id,'obs_mecanico','diagBox')}`;
}
function relatoClienteHTML(o){ return `<div class="note-label">🗣️ Relato do cliente</div><div class="note ${o.reclamacao?'':'empty-note'}">${o.reclamacao?esc(o.reclamacao):'—'}</div>`; }

/* ---------- Orçamento compacto ---------- */
function tabelaPecasOS(o,ed){
  const linhas=(o.itens||[]).map((i,k)=>{ const q=Number(i.qtde)||1, un=Number(i.valor)||0;
    return `<div class="orc-lin${ed?' ed':''}">
      <div class="orc-nome"><span class="t">${esc(i.nome)}</span>${(i.regra_id||regraPorNome(i.nome))?' <span class="badge prev">gera retorno</span>':''}${custoPecaOS(i)}</div>
      <span class="orc-q" title="Quantidade">${nfeQtd(q)}</span>
      <span class="orc-u" title="Valor unitário" data-q="${nfeQtd(q)} × ">${un?moneyFmt(un):'—'}</span>
      <span class="orc-t valor-tag">${moneyFmt(un*q)}</span>
      ${ed?`<button class="orc-x" title="Tirar do orçamento" aria-label="Tirar do orçamento" onclick='removerItemOS("${o.id}",${k})'>✕</button>`:''}</div>`; }).join('');
  return `<div class="orc-tab"><div class="orc-cab${ed?' ed':''}"><span>Produto</span><span class="orc-q">Qtd</span><span class="orc-u">Unit.</span><span class="orc-t">Total</span>${ed?'<span></span>':''}</div>${linhas}</div>`;
}
function tabelaMdoOS(o){
  const linhas=(o.maodeobra||[]).map(m=>{ const mec=(state.mecanicos||[]).find(x=>x.id===m.mecanico_id);
    const quem=m.terc?('🏭 Terceirizado'+(m.prestador?(' · '+esc(m.prestador)):'')+(pode('valores')?(' · 🔒 pago '+moneyFmt(m.custo)+' · lucro '+moneyFmt((Number(m.valor)||0)-(Number(m.custo)||0))):''))
      :(mec?('👨‍🔧 '+esc(mec.nome)):'<span style="color:var(--amber)">sem mecânico</span>');
    return `<div class="orc-lin mdo"><div class="orc-nome"><span class="t">${esc(m.desc||'Mão de obra')}</span><span class="orc-quem">${quem}</span></div><span class="orc-t valor-tag">${moneyFmt(m.valor)}</span></div>`; }).join('');
  return `<div class="orc-tab">${linhas}</div>`;
}
// Visão interna: valores em uma faixa; as duas porcentagens das peças discretas embaixo.
function painelLucroOS(o){ const c=pecasCusto(o), t=tercCusto(o);
  return `<div class="os-lucro-panel orc-lucro"><div class="lp-h">🔒 Visão interna — o cliente não vê isto</div>
    <div class="orc-lucro-g">
      <div><span>Custo das peças</span><b>${moneyFmt(c)}</b></div>
      ${t>0?`<div><span>Pago a terceiros</span><b>${moneyFmt(t)}</b></div>`:''}
      <div class="lucro"><span>Lucro da OS</span><b>${moneyFmt(osLucro(o))}</b></div></div>
    <div class="orc-pct">Peças: margem de lucro sobre a venda <b>${c>0?margemPecasOS(o)+'%':'—'}</b> · % acima do preço de custo <b>${c>0?markupPecasOS(o)+'%':'—'}</b></div></div>`; }

/* ---------- OS em abas ---------- */
let osAbaSel={}; // aba escolhida em cada OS: sobrevive à sincronização e ao lançar peça
function osAbaDe(o){ const a=osAbaSel[o.id]; if(a==='entrada'||a==='pecas'||a==='orcamento') return a; return ['liberado','executado','rejeitado'].includes(osStatus(o))?'orcamento':'entrada'; }
function abasOSHtml(o,abas){ const sel=osAbaDe(o);
  return `<div class="os-abas" role="tablist">${abas.map(([k,r,n])=>`<button type="button" role="tab" data-aba="${k}" class="${k===sel?'on':''}" aria-selected="${k===sel}" onclick='trocarAbaOS("${o.id}","${k}")'>${r.split('|').map((t,j)=>j?`<span class="aba-x"> ${t}</span>`:t).join('')}${n?` <span class="seg-n">${n}</span>`:''}</button>`).join('')}</div>
    ${abas.map(([k,,,html])=>`<div class="os-aba" data-os-aba="${k}" role="tabpanel"${k===sel?'':' hidden'}>${html}</div>`).join('')}`; }
function trocarAbaOS(oid,aba){ osAbaSel[oid]=aba;
  document.querySelectorAll('#osDet [data-os-aba]').forEach(el=>{ el.hidden=el.dataset.osAba!==aba; });
  document.querySelectorAll('#osDet .os-abas button').forEach(b=>{ const on=b.dataset.aba===aba; b.classList.toggle('on',on); b.setAttribute('aria-selected',on); }); }

// O que ainda não foi incluído nas linhas de entrada: não se perde quando a tela redesenha (sincronização, foto enviada…).
let osRasc={};
function rascOS(id,v){ osRasc[id]=v; }
function rascVal(id,padrao){ return esc(osRasc[id]!=null?osRasc[id]:(padrao||'')); }
function focarDepois(id){ setTimeout(()=>{ const el=document.getElementById(id); if(el){ el.focus(); try{ el.scrollIntoView({block:'nearest'}); }catch(e){} } },30); }
const ENTER_INCLUI=f=>`onkeydown='if(event.key==="Enter"&&!event.isComposing){event.preventDefault();${f}}'`;

// Aba 2: peças que o mecânico precisa. Só a oficina vê (não sai na impressão nem na página do cliente).
function blocoPecasNecessarias(o,ativa){
  const pp=o.pecas_prev||[]; const podeEd=ativa&&(ehMecanico()||pode('editar'));
  const praOrc=ativa&&pode('editar')&&!ehMecRestrito();
  const nomeP=p=>typeof p==='string'?p:((p&&p.nome)||'');
  const lista = pp.length ? '<div class="rows">'+pp.map((p,i)=>`<div class="row"><div class="main"><div class="t">${esc(nomeP(p))}${(p&&p.qtd)?(' <span class="s">× '+esc(p.qtd)+'</span>'):''}</div></div>${praOrc?`<button class="btn sm ghost" title="Levar esta peça para o orçamento" onclick='pecaPrevParaOrcamento("${o.id}",${i})'>➜ Orçamento</button>`:''}${podeEd?`<button class="btn sm ghost" title="Remover" onclick='removerPecaPrev("${o.id}",${i})'>✕</button>`:''}</div>`).join('')+'</div>' : '<div class="note empty-note" style="margin:0">Nenhuma peça anotada.</div>';
  return `<div class="section-label">🧰 Peças necessárias para o serviço</div>
    <div class="hint" style="margin:-4px 2px 10px">🔒 Só a oficina vê esta lista. Ela não sai na OS impressa nem na página do cliente.</div>
    ${lista}
    ${podeEd?`<div class="item-entrada" style="margin-top:8px">
      <input id="ppNome-${o.id}" list="regrasList" autocomplete="off" placeholder="Peça que precisa" value="${rascVal('ppNome-'+o.id)}" oninput="rascOS(this.id,this.value)" ${ENTER_INCLUI(`adicionarPecaPrev("${o.id}")`)}>
      <input id="ppQtd-${o.id}" class="ie-qtd" inputmode="numeric" placeholder="Qtd" value="${rascVal('ppQtd-'+o.id)}" oninput="rascOS(this.id,this.value)" ${ENTER_INCLUI(`adicionarPecaPrev("${o.id}")`)}>
      <button class="btn sm green ie-ok" title="Incluir (Enter)" aria-label="Incluir peça" onclick='adicionarPecaPrev("${o.id}")'>✓</button></div>
      <div class="hint" style="margin:6px 2px 0">Digite a peça e a quantidade e aperte <b>Enter</b> (ou ✓). A linha já volta vazia para a próxima.</div>`:''}`;
}
function pecaPrevParaOrcamento(oid,i){ const o=getOS(oid); const p=o&&(o.pecas_prev||[])[i]; if(!p) return;
  const nome=typeof p==='string'?p:(p.nome||''); const q=(p&&p.qtd)?String(p.qtd):'';
  osRasc['oiNome-'+oid]=nome; osRasc['oiQtd-'+oid]=q; const cat=pecaPorNome(nome); osRasc['oiVal-'+oid]=(cat&&cat.preco)?String(cat.preco).replace('.',','):'';
  osAbaSel[oid]='orcamento'; renderOsDet(oid); focarDepois('oiVal-'+oid); toast('Confira o valor e aperte Enter para incluir'); }

// Aba 3: lançar peça direto no orçamento. Enter (ou ✓) inclui e abre a próxima linha.
function blocoEntradaItemOS(o){ if(!pode('editar')||ehMecRestrito()) return '';
  const id=o.id, enter=ENTER_INCLUI(`adicionarItemOS("${id}")`);
  return `<div class="item-entrada item-entrada-orc" style="margin-top:8px">
      <input id="oiNome-${id}" list="regrasList" autocomplete="off" placeholder="Peça ou produto" value="${rascVal('oiNome-'+id)}" oninput='rascOS(this.id,this.value); sugerirPrecoItemOS("${id}")' ${enter}>
      <input id="oiQtd-${id}" class="ie-qtd" inputmode="numeric" placeholder="Qtd" value="${rascVal('oiQtd-'+id)}" oninput="rascOS(this.id,this.value)" ${enter}>
      <input id="oiVal-${id}" class="ie-val" inputmode="decimal" placeholder="Valor un." value="${rascVal('oiVal-'+id)}" oninput="rascOS(this.id,this.value)" ${enter}>
      ${pode('valores')?`<input id="oiCusto-${id}" class="ie-val" inputmode="decimal" placeholder="🔒 Custo un." title="Custo interno — o cliente não vê" value="${rascVal('oiCusto-'+id)}" oninput="rascOS(this.id,this.value)" ${enter}>`:''}
      <button class="btn sm green ie-ok" title="Incluir (Enter)" aria-label="Incluir peça" onclick='adicionarItemOS("${id}")'>✓</button></div>
    <div class="hint" style="margin:6px 2px 0">Digite a peça, a quantidade e o valor e aperte <b>Enter</b> (ou ✓). A linha volta vazia para a próxima. Para tirar do estoque por nota ou lançar mão de obra, use <b>✏️ Editar orçamento completo</b>.</div>`;
}
function sugerirPrecoItemOS(oid){ const v=document.getElementById('oiVal-'+oid); if(!v||v.value.trim()) return;
  const p=pecaPorNome(val('oiNome-'+oid)); if(p&&p.preco){ v.value=String(p.preco).replace('.',','); rascOS(v.id,v.value); } }
function adicionarItemOS(oid){ const o=getOS(oid); if(!o) return; if(!pode('editar')){ toast('Sem permissão para editar'); return; }
  const nome=tc((val('oiNome-'+oid)||'').trim()); if(!nome){ toast('Informe a peça'); focarDepois('oiNome-'+oid); return; }
  const qtde=parseInt(val('oiQtd-'+oid))||1; const valor=moneyParse(val('oiVal-'+oid)); const custo=pode('valores')?moneyParse(val('oiCusto-'+oid)):0;
  const r=regraPorNome(nome);
  o.itens=Array.isArray(o.itens)?o.itens:[]; o.itens.push({id:uid(),nome,qtde,valor,custo,regra_id:r?r.id:null}); o.atualizado=Date.now();
  ['oiNome-','oiQtd-','oiVal-','oiCusto-'].forEach(k=>delete osRasc[k+oid]);
  osAbaSel[oid]='orcamento'; salvar(); renderOsDet(oid); focarDepois('oiNome-'+oid); toast('Peça incluída ✓'); }
function removerItemOS(oid,k){ const o=getOS(oid); const i=o&&(o.itens||[])[k]; if(!i) return;
  if((i.origens||[]).length){ toast('Esta peça saiu do estoque por nota. Tire pelo ✏️ Editar orçamento completo.'); return; }
  confirmar('Tirar "'+i.nome+'" do orçamento?', function(){ const at=getOS(oid); if(!at) return; const x=(at.itens||[])[k]; if(!x||x.nome!==i.nome){ toast('A OS mudou. Confira e tente de novo.'); renderOsDet(oid); return; }
    at.itens=at.itens.filter((_,j)=>j!==k); at.atualizado=Date.now(); salvar(); renderOsDet(oid); toast('Peça retirada'); }); }

// Carro liberado: a administração ainda corrige o texto do mecânico e a observação interna (a geral já é aberta).
function podeEditarObs(){ return pode('editar')&&!ehMecRestrito(); }
function blocoObsLiberado(o){
  return `<div class="section-label">🔧 Observação do mecânico (sai na OS impressa)</div>
    <textarea id="obsMecBox" class="diag-area" rows="3" oninput='autoObsOS("${o.id}","obs_mecanico",this.value,"obsMecStatus")'>${esc(o.obs_mecanico||'')}</textarea>
    <div class="hint" id="obsMecStatus" style="margin:4px 0 0">Salva sozinho enquanto você digita. A mudança fica no Histórico.</div>
    ${botaoIA(o.id,'obs_mecanico','obsMecBox')}
    <div class="section-label" style="margin-top:14px">🔒 Observação interna (não sai na impressão)</div>
    <textarea id="obsAdmBox" class="diag-area" rows="2" placeholder="Anotações só da equipe" oninput='autoObsOS("${o.id}","obs_admin",this.value,"obsAdmStatus")'>${esc(o.obs_admin||'')}</textarea>
    <div class="hint" id="obsAdmStatus" style="margin:4px 0 0">Salva sozinho enquanto você digita.</div>`;
}
// Observação geral da administração: aparece na OS impressa e baixada. O mecânico não altera.
function blocoObsGeral(o){
  const ed=podeEditarObs(), t=String(o.obs_geral||'');
  if(!ed) return t.trim()?`<div class="note-label">Observação geral</div><div class="note">${esc(t)}</div>`:'';
  return `<div class="section-label" style="margin-top:14px">📝 Observação geral (sai na OS impressa)</div>
    <textarea id="obsGeralBox" class="diag-area" rows="3" placeholder="Compromisso do cliente, ciência de algo do carro…" oninput='autoObsOS("${o.id}","obs_geral",this.value,"obsGeralStatus")'>${esc(t)}</textarea>
    <div class="hint" id="obsGeralStatus" style="margin:4px 0 0">Salva sozinho enquanto você digita. O cliente lê este texto.</div>
    ${botaoIA(o.id,'obs_geral','obsGeralBox')}`;
}
let obsTimer=null; const obsPendentes=new Set();
function autoObsOS(oid,campo,valor,statusId){ const o=getOS(oid); if(!o) return; o[campo]=valor; o.atualizado=Date.now();
  obsPendentes.add(statusId); const st=document.getElementById(statusId); if(st) st.textContent='Salvando…';
  if(obsTimer) clearTimeout(obsTimer);
  obsTimer=setTimeout(function(){ cacheSave(); enviarMudancas(); obsPendentes.forEach(x=>{ const s=document.getElementById(x); if(s) s.textContent='Salvo ✓'; }); obsPendentes.clear(); }, 800); }
// Melhorar com IA: só a administração. A IA sugere; o texto da OS só muda quando alguém aprova.
function podeMelhorarIA(){ return !ehMecRestrito()&&(ehAdmin()||(pode('editar')&&pode('melhorar_ia'))); }
function botaoIA(oid,campo,boxId){ return podeMelhorarIA()?`<button type="button" class="btn sm ghost" style="margin-top:8px" onclick='melhorarIA(this,"${oid}","${campo}","${boxId}")'>✨ Melhorar com IA</button>`:''; }
let revisaoIA=null;
async function melhorarIA(btn,oid,campo,boxId){
  const original=val(boxId).trim(); if(original.length<5){ toast('Escreva a observação antes de melhorar.'); return; }
  const rotulo=btn.textContent; btn.disabled=true; btn.textContent='✨ Escrevendo…';
  let d;
  try{ const r=await fetch(API+'/melhorar_texto',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({campo,texto:original})}); d=await r.json().catch(()=>({})); if(!r.ok||d.error) throw new Error(d.error||'Não consegui falar com a IA. Tente de novo.'); }
  catch(e){ toast(e instanceof TypeError?'Sem internet para usar a IA. Seu texto continua como estava.':e.message); return; }
  finally{ btn.disabled=false; btn.textContent=rotulo; }
  // Não abre por cima de outro cadastro nem fora da OS em que o botão foi clicado.
  const ov=document.getElementById('overlay');
  if(modalMinimizado||(ov&&ov.classList.contains('open'))||!document.getElementById(boxId)||!(getOS(oid))){ toast('A sugestão ficou pronta, mas você já saiu da OS. Clique de novo quando voltar.'); return; }
  revisaoIA={oid,campo,original,partes:d.partes};
  const linha=(p,k)=>`<div class="ia-par"><div class="ia-cel"><span class="ia-cab">Original</span>${esc(p.original)}</div>${p.sugestao&&p.sugestao!==p.original
    ?`<label class="ia-cel ia-sug"><input type="checkbox" data-ia="${k}" onchange="usarTrechoIA(${k},this)"><span><span class="ia-cab">IA · marque para usar</span>${esc(p.sugestao)}${p.conferir.length?`<span class="ia-av">⚠️ Confira: ${esc(p.conferir.join(', '))}</span>`:''}</span></label>`
    :`<div class="ia-cel ia-nada">${p.sugestao?'Já estava bom: sem mudança':'A IA não respondeu este trecho'}</div>`}</div>`;
  openModal(`<div class="ia-revisao"><h3>✨ Revisar texto da IA</h3>
    <p class="sub">${campo==='obs_mecanico'?'Observação do mecânico':'Observação geral'}. Marque só os trechos que quer usar. A OS só muda se você aprovar.</p>
    <div class="ia-acoes"><button type="button" class="btn sm ghost" onclick="usarTodosIA(true)">Usar todos</button><button type="button" class="btn sm ghost" onclick="usarTodosIA(false)">Voltar ao original</button></div>
    ${d.partes.map(linha).join('')}
    <div class="field" style="margin-top:14px"><label>Como vai ficar na OS (pode editar)</label><textarea id="iaTexto" rows="5">${esc(original)}</textarea></div>
    <div class="hint" style="margin:6px 0 0">A IA pode errar. Confira peças, serviços e números.</div>
    <div class="form-actions"><button class="btn green" onclick="aprovarIA()">✓ Aprovar e salvar</button><button class="btn ghost" onclick="descartarIA()">Descartar</button></div></div>`);
}
// Troca um trecho no texto final; devolve null se ele foi mudado à mão. Procura a partir da posição dos anteriores.
function trocarTrechoIA(texto,partes,usadas,k,usar){
  const atual=x=>usadas.has(x)?partes[x].sugestao:partes[x].original; let pos=0;
  for(let x=0;x<k;x++){ const a=texto.indexOf(atual(x),pos); if(a>=0) pos=a+atual(x).length; }
  const de=atual(k), para=usar?partes[k].sugestao:partes[k].original, a=texto.indexOf(de,pos);
  return a<0?null:texto.slice(0,a)+para+texto.slice(a+de.length);
}
function usarTrechoIA(k,cx){ const r=revisaoIA, box=document.getElementById('iaTexto'); if(!r||!box) return;
  r.usadas=r.usadas||new Set(); const t=trocarTrechoIA(box.value,r.partes,r.usadas,k,cx.checked);
  if(t===null){ cx.checked=!cx.checked; toast('Você mudou esse trecho à mão. Ajuste direto no texto de baixo.'); return; }
  box.value=t; if(cx.checked) r.usadas.add(k); else r.usadas.delete(k); }
function usarTodosIA(sim){ const r=revisaoIA; if(!r) return;
  if(!sim){ r.usadas=new Set(); document.getElementById('iaTexto').value=r.original; document.querySelectorAll('[data-ia]').forEach(x=>{ x.checked=false; }); return; }
  document.querySelectorAll('[data-ia]').forEach(x=>{ if(!x.checked){ x.checked=true; usarTrechoIA(+x.dataset.ia,x); } }); }
function descartarIA(){ revisaoIA=null; closeModal(); toast('Sugestão descartada. O original foi mantido.'); }
async function aprovarIA(){
  const r=revisaoIA; if(!r||!podeMelhorarIA()) return; const o=getOS(r.oid); if(!o) return;
  const t=val('iaTexto').trim(); if(!t){ toast('O texto está vazio.'); return; }
  if(t===r.original){ toast('Nada foi mudado. Marque um trecho ou edite o texto.'); return; }
  if(String(o[r.campo]||'').trim()!==r.original&&!await perguntar('O texto da OS mudou enquanto você revisava. Trocar pelo texto aprovado?',{titulo:'Texto mudou',sim:'Trocar'})) return;
  const oAtual=getOS(r.oid); if(!oAtual||revisaoIA!==r) return; // a sincronização pode ter recarregado a OS
  logAcao('Aprovou texto da IA',(r.campo==='obs_mecanico'?'Observação do mecânico':'Observação geral')+' · '+nomeOSLog(oAtual),'Texto original: '+r.original);
  oAtual[r.campo]=t; oAtual.atualizado=Date.now(); revisaoIA=null; closeModal(); salvar(); refreshAtual(); toast('Texto aprovado e salvo ✓');
}
function nomeOSLog(o){ const v=getVeiculo(o.veiculo_id); return 'OS '+(o.numero||o.id)+(v&&v.placa?' · '+v.placa:''); }
function salvarDiagnostico(oid){ const o=getOS(oid); if(!o) return; o.obs_mecanico=val('diagBox'); o.atualizado=Date.now(); salvar(); toast('Diagnóstico salvo ✓'); }
let diagTimer=null;
function autoDiag(oid,valor){ const o=getOS(oid); if(!o) return; o.obs_mecanico=valor; o.atualizado=Date.now();
  const st=document.getElementById('diagStatus'); if(st){ st.textContent='Salvando…'; }
  if(diagTimer) clearTimeout(diagTimer);
  diagTimer=setTimeout(function(){ cacheSave(); enviarMudancas(); const s=document.getElementById('diagStatus'); if(s){ s.textContent='Salvo ✓'; } }, 800); }
function adicionarPecaPrev(oid){ const o=getOS(oid); if(!o) return; const nome=tc((val('ppNome-'+oid)||'').trim()); if(!nome){ toast('Informe a peça'); focarDepois('ppNome-'+oid); return; }
  const qtd=(val('ppQtd-'+oid)||'').trim(); o.pecas_prev=Array.isArray(o.pecas_prev)?o.pecas_prev:[]; o.pecas_prev.push(qtd?{nome,qtd}:{nome}); o.atualizado=Date.now();
  delete osRasc['ppNome-'+oid]; delete osRasc['ppQtd-'+oid]; osAbaSel[oid]='pecas'; salvar(); renderOsDet(oid); focarDepois('ppNome-'+oid); toast('Peça anotada ✓'); }
function removerPecaPrev(oid,i){ const o=getOS(oid); if(!o) return; o.pecas_prev=(o.pecas_prev||[]).filter((_,x)=>x!==i); o.atualizado=Date.now(); salvar(); renderOsDet(oid); }

function podeMidiaOS(o){ const st=osStatus(o); return (st==='agendamento'||st==='aguardando'||st==='andamento') && (ehMecanico()||pode('editar')); }
function podeAddEntrada(o){ const st=osStatus(o); return (st==='agendamento'||st==='aguardando'||st==='andamento') && pode('editar') && !ehMecanico(); }
function podeAddDefeito(o){ const st=osStatus(o); return (st==='agendamento'||st==='aguardando'||st==='andamento') && (ehMecanico()||pode('editar')); }
function codigoOS(){ const ab='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let c; do{ c=''; for(let i=0;i<6;i++) c+=ab[Math.floor(Math.random()*ab.length)]; }while((state.ordens||[]).some(o=>o.codigo===c)); return c; }
function midiaCat(o,cat){ return (o.midias||[]).filter(m=>(m.cat||'defeito')===cat); }
function blocoMidias(o, cat, podeAdd){
  const titulo = cat==='entrada' ? '🚗 Entrada — como o carro chegou' : '🔧 Fotos e vídeos dos problemas encontrados';
  const ms=midiaCat(o,cat);
  const thumbs=ms.map(m=>{ const src='/gestao/api/midia/'+m.key;
    const el = m.tipo==='video'
      ? `<video src="${src}" class="midia-el" controls preload="metadata"></video>`
      : `<img src="${src}" class="midia-el" onclick="window.open('${src}','_blank')">`;
    return `<div class="midia-item">${el}${podeAdd?`<button class="midia-del" onclick='removerMidia("${o.id}","${m.key}")'>✕</button>`:''}</div>`;
  }).join('');
  return `<div class="section-label">${titulo}</div>
    <div class="midia-grid">${thumbs||'<div class="note empty-note" style="margin:0">Nenhuma mídia ainda.</div>'}</div>
    ${podeAdd?`<div class="form-actions" style="margin-top:8px">
      <button class="btn sm ghost" onclick='document.getElementById("mdFoto-${cat}-${o.id}").click()'>📷 Adicionar foto</button>
      <button class="btn sm ghost" onclick='document.getElementById("mdVideo-${cat}-${o.id}").click()'>🎥 Adicionar vídeo</button></div>
    <input type="file" id="mdFoto-${cat}-${o.id}" accept="image/*" style="display:none" onchange='enviarMidia("${o.id}",this,"image","${cat}")'>
    <input type="file" id="mdVideo-${cat}-${o.id}" accept="video/*" style="display:none" onchange='enviarMidia("${o.id}",this,"video","${cat}")'>
    <div class="hint" id="mdStatus-${cat}-${o.id}" style="margin-top:6px"></div>`:''}`;
}
async function comprimirImagem(file){
  try{
    const bmp=await createImageBitmap(file);
    const max=1280; let {width:w,height:h}=bmp;
    if(w>max||h>max){ const r=Math.min(max/w,max/h); w=Math.round(w*r); h=Math.round(h*r); }
    const cv=document.createElement('canvas'); cv.width=w; cv.height=h;
    cv.getContext('2d').drawImage(bmp,0,0,w,h);
    const blob=await new Promise(res=>cv.toBlob(res,'image/jpeg',0.6));
    return blob||file;
  }catch(e){ return file; }
}
function uploadComProgresso(url, body, ct, tipo, onProg){
  return new Promise(function(resolve,reject){
    const xhr=new XMLHttpRequest();
    xhr.open('POST', url);
    xhr.setRequestHeader('Content-Type', ct);
    xhr.setRequestHeader('X-Tipo', tipo);
    xhr.upload.onprogress=function(e){ if(e.lengthComputable && onProg) onProg(Math.round(e.loaded/e.total*100)); };
    xhr.onload=function(){ let d={}; try{ d=JSON.parse(xhr.responseText); }catch(_){}
      if(xhr.status>=200 && xhr.status<300 && d.key) resolve(d); else reject(new Error(d.error||('HTTP '+xhr.status))); };
    xhr.onerror=function(){ reject(new Error('rede')); };
    xhr.ontimeout=function(){ reject(new Error('tempo esgotado')); };
    xhr.timeout=5*60*1000;
    xhr.send(body);
  });
}
async function enviarMidia(oid, input, tipo, cat){
  cat = cat||'defeito';
  const oIni=getOS(oid); if(!oIni) return; const file=input.files&&input.files[0]; input.value=''; if(!file) return;
  const st=document.getElementById('mdStatus-'+cat+'-'+oid);
  if(tipo==='video' && file.size>95*1024*1024){ if(st){ st.textContent='Vídeo muito grande ('+Math.round(file.size/1048576)+' MB, máx 95 MB). No iPhone: abra o vídeo, toque em Editar, corte um trecho curto e salve como novo, depois envie.'; st.style.color='var(--amber)'; } return; }
  if(st){ st.textContent = tipo==='video' ? ('Enviando vídeo ('+Math.round(file.size/1048576)+' MB)… pode demorar, não feche a tela.') : 'Enviando…'; st.style.color='var(--muted)'; }
  try{
    let body=file, ct=file.type||(tipo==='video'?'video/mp4':'image/jpeg');
    if(tipo==='image'){ const b=await comprimirImagem(file); body=b; ct=b.type||'image/jpeg'; }
    const d=await uploadComProgresso('/gestao/api/midia/upload', body, ct, tipo, function(pct){ if(st) st.textContent='Enviando… '+pct+'%'; });
    const o=getOS(oid); if(!o){ toast('OS não encontrada'); return; }
    if(!o.codigo) o.codigo=codigoOS();
    o.midias=Array.isArray(o.midias)?o.midias:[]; o.midias.push({key:d.key,tipo:d.tipo||tipo,ct:d.ct||ct,cat,criado:Date.now()}); o.atualizado=Date.now();
    cacheSave(); enviarMudancas();
    renderOsDet(oid); toast('Mídia adicionada ✓');
  }catch(e){ if(st){ st.textContent='Falha ao enviar: '+(e&&e.message||e)+'. Se for vídeo grande do iPhone, tente um trecho mais curto.'; st.style.color='var(--amber)'; } }
}
function removerMidia(oid,key){ confirmar('Remover esta mídia?', function(){
  const o=getOS(oid); if(!o) return;
  o.midias=(o.midias||[]).filter(m=>m.key!==key); o.atualizado=Date.now(); cacheSave(); enviarMudancas(); renderOsDet(oid);
  fetch('/gestao/api/midia/'+key,{method:'DELETE'}).catch(function(){});
  toast('Mídia removida'); }); }

function osEhLojista(o){ const v=getVeiculo(o.veiculo_id); if(!v) return null; const c=getCliente(v.cliente_id); return (c&&ehRevenda(c))?c:null; }
function entregarLojista(oid){ const o=getOS(oid); if(!o) return; const c=osEhLojista(o); const nome=c?c.nome:'';
  confirmar('Entregar o carro e lançar na conta do lojista'+(nome?(' ('+nome+')'):'')+'?\n\nA OS sai das ordens abertas (vai para Executados) e o valor fica registrado como "a receber" na Conta do lojista, para o fechamento do mês.', function(){
    o.status='executado'; if(!o.data) o.data=toISO(hoje()); if(!o.fechado_em) o.fechado_em=toISO(hoje()); o.atualizado=Date.now(); osFiltroStatus='executado'; salvar(); renderOsDet(oid);
    toast('Entregue ✓ — lançado na conta do lojista'); }, 'Entregar', 'green'); }
function acoesFase(o,st){
  const loj=osEhLojista(o);
  if(st==='aguardando') return `<button class="btn sm green" onclick='aprovarOrcamento("${o.id}")'>✓ Aprovado</button><button class="btn sm ghost" onclick='reagendarOS("${o.id}")'>📅 Reagendar</button><button class="btn sm danger" onclick='rejeitarOS("${o.id}")'>✕ Rejeitar</button>`;
  if(st==='andamento') return `${loj?`<button class="btn sm green" onclick='entregarLojista("${o.id}")'>📦 Entregar (conta do lojista)</button>`:''}${podeLiberarOS(o)?`<button class="btn sm ${loj?'ghost':'green'}" onclick='liberarCarro("${o.id}")'>🚗 Liberar carro</button>`:''}<button class="btn sm ghost" onclick='reagendarOS("${o.id}")'>📅 Reagendar</button><button class="btn sm danger" onclick='rejeitarOS("${o.id}")'>Rejeitar</button>`;
  if(st==='liberado') return `${!ehMecanico()?`<button class="btn sm gold" onclick='avisarLiberado("${o.id}")'>📲 Avisar cliente</button>`:''}${loj?`<button class="btn sm green" onclick='entregarLojista("${o.id}")'>📦 Lançar na conta do lojista</button>`:''}${podeReceber()?`<button class="btn sm ${loj?'ghost':'green'}" onclick='finalizarOS("${o.id}")'>💵 Receber / Finalizar</button>`:''}${(ehAdmin()||pode('reabrir'))?`<button class="btn sm ghost" onclick='voltarAndamento("${o.id}")'>Voltar p/ andamento</button>`:''}`;
  if(st==='executado') return `<span class="cx-mini">Finalizada</span>${loj&&restanteOS(o)>0.005&&pode('valores')?` <button class="btn sm green" onclick='pagamentoModal("${o.id}","final")'>💵 Receber esta OS</button>`:''}${pode('editar')?` <button class="btn sm ghost" onclick='abrirRetorno("${o.id}")'>🔁 Abrir retorno (garantia)</button>`:''}${(ehAdmin()||pode('reabrir'))?` <button class="btn sm ghost" onclick='reabrirOrcamento("${o.id}")'>Reabrir</button>`:''}`;
  if(st==='rejeitado'){ if(!(ehAdmin()||pode('reabrir'))) return '<span class="cx-mini">Orçamento não aprovado</span>'; if(o.revisada_para && getOS(o.revisada_para)) return `<button class="btn sm green" onclick='go("os","${o.revisada_para}")'>Ver ficha revisada →</button>`; return `<button class="btn sm green" onclick='reabrirParaRevisao("${o.id}")'>↩ Reabrir para revisão</button> <button class="btn sm ghost" onclick='reabrirOrcamento("${o.id}")'>Reabrir orçamento</button>`; }
  return '';
}
function renderPagamentosOS(o){
  const pgs=pagamentosOS(o.id); const pago=pagoOS(o.id); const rest=restanteOS(o);
  const linhas=pgs.map(m=>`<div class="row"><div class="main"><div class="t">${formaLabel(m.forma)}${m.forma==='cartao'?(' '+cartaoLabel(m)):''}</div><div class="s">${fmtBR(parseISO(m.data))}${m.forma==='cartao'&&m.taxa?(' · taxa '+moneyFmt(m.taxa)):m.forma==='boleto'&&Number(m.taxa)>0?(' · boleto '+moneyFmt(m.liquido)+' + ISS retido '+moneyFmt(m.taxa)):''}</div></div><div class="acts"><span class="valor-tag" style="color:var(--green)">+${moneyFmt(m.valor)}</span>${pode('excluir')?`<button class="btn sm ghost" onclick='removerPagamento("${m.id}","${o.id}")'>✕</button>`:''}</div></div>`).join('');
  const podeVal=pode('valores'); const fase=osStatus(o);
  const faseAdiant=(fase==='aguardando'||fase==='andamento');
  const faseReceber=(fase==='liberado'||fase==='executado');
  const descs=o.descontos||[];
  let bloco='';
  if(faseReceber && (descs.length || podeVal)){
    bloco+=`<div class="section-label">Descontos</div>`;
    bloco+= descs.length?`<div class="rows">${descs.map(d=>`<div class="row"><div class="main"><div class="t">${esc(descAlvoLabel(o,d))}${d.motivo?` <span class="cx-mini">(${esc(d.motivo)})</span>`:''}</div></div><div class="acts"><span class="valor-tag" style="color:var(--amber)">− ${moneyFmt(d.valor)}</span>${podeVal?`<button class="btn sm ghost" onclick='removerDesconto("${o.id}","${d.id}")'>✕</button>`:''}</div></div>`).join('')}</div>`:`<div class="note empty-note">Nenhum desconto.</div>`;
    if(podeVal) bloco+=`<div class="form-actions" style="margin-top:8px"><button class="btn sm ghost" onclick='descontoModal("${o.id}")'>− Aplicar desconto</button></div>`;
  }
  bloco+=`<div class="section-label">${faseAdiant?'Adiantamentos':'Pagamentos'}</div>`;
  bloco+= pgs.length?`<div class="rows">${linhas}</div>`:`<div class="note empty-note">${faseAdiant?'Nenhum adiantamento.':'Nenhum pagamento lançado.'}</div>`;
  // Resumo numa faixa só (antes eram caixas grandes uma embaixo da outra).
  if(descontoTotal(o)>0) bloco+=`<div class="orc-totais"><div><span class="l">Subtotal</span><span class="valor-tag">${moneyFmt(osTotalBruto(o))}</span></div><div><span class="l">Descontos</span><span class="valor-tag" style="color:var(--amber)">− ${moneyFmt(descontoTotal(o))}</span></div><div class="tot"><span class="l">Total com desconto</span><span class="valor-tag">${moneyFmt(osTotal(o))}</span></div></div>`;
  bloco+=`<div class="orc-totais dois"><div><span class="l">${faseAdiant?'Adiantado':'Pago'}</span><span class="valor-tag">${moneyFmt(pago)}</span></div>
    <div class="tot" style="border-color:${rest>0?'var(--red)':'var(--green)'}"><span class="l">Restante</span><span class="valor-tag" style="color:${rest>0?'var(--red)':'var(--green)'}">${moneyFmt(rest)}</span></div></div>`;
  if(faseReceber && rest>0.005 && podeReceberNota()) bloco+=`<div class="form-actions" style="margin-top:8px"><button class="btn" onclick='abrirReceberNota("${o.id}")'>📄 Gerar contas a receber (boleto)</button></div>`;
  if(faseAdiant && podeVal) bloco+=`<div class="form-actions" style="margin-top:8px"><button class="btn" onclick='pagamentoModal("${o.id}","adiantamento")'>💵 Adiantamento</button></div>`;
  return bloco;
}
function cartaoLabel(m){ const t=m.cartao_tipo; if(t==='debito') return '(Débito)'; if(t==='credito') return '(Crédito)'; if(t==='parcelado'||(m.parcelas>1)) return (m.parcelas>1?(m.parcelas+'x'):'(Parcelado)'); return ''; }
function descAlvoLabel(o,d){
  if(d.tipo==='peca'){ const i=(o.itens||[]).find(x=>x.id===d.ref); return 'Peça: '+(i?i.nome:'—'); }
  if(d.tipo==='mdo'){ const m=(o.maodeobra||[]).find(x=>x.id===d.ref); const mec=(state.mecanicos||[]).find(x=>x.id===(m&&m.mecanico_id)); return 'Mão de obra'+(mec?(' — '+mec.nome):(m&&m.desc?(' — '+m.desc):'')); }
  return 'Desconto no total';
}
function descontoModal(oid){ const o=getOS(oid); if(!o) return; if(!pode('valores')){ toast('Sem permissão'); return; }
  openModal(`<h3>Aplicar desconto</h3>
    <div class="field"><label>De onde é o desconto?</label>
      <select id="dscTipo" onchange='dscTipoChange("${oid}")'>
        <option value="total">Do valor total</option>
        <option value="peca">De uma peça</option>
        <option value="mdo">De mão de obra (mecânico)</option></select></div>
    <div id="dscAlvo"></div>
    <div class="field"><label>Valor do desconto (R$)</label><input id="dscValor" inputmode="decimal" placeholder="0,00"></div>
    <div class="field"><label>Motivo (opcional)</label><input id="dscMotivo" placeholder="Ex: cliente fiel, negociação"></div>
    <div class="form-actions"><button class="btn green" onclick='salvarDesconto("${oid}")'>Aplicar desconto</button>
      <button class="btn ghost" onclick="descartarModal()">Cancelar</button></div>`);
  dscTipoChange(oid);
}
function dscTipoChange(oid){ const o=getOS(oid); if(!o) return; const t=val('dscTipo'); const box=document.getElementById('dscAlvo'); if(!box) return;
  if(t==='peca'){ const its=(o.itens||[]); box.innerHTML = its.length? `<div class="field"><label>Qual peça?</label><select id="dscRef">${its.map(i=>`<option value="${i.id}">${esc(i.nome)} — ${moneyFmt((Number(i.valor)||0)*(Number(i.qtde)||1))}</option>`).join('')}</select></div>` : '<div class="hint" style="color:var(--amber)">Nenhuma peça lançada nesta OS.</div>'; }
  else if(t==='mdo'){ const mo=(o.maodeobra||[]); box.innerHTML = mo.length? `<div class="field"><label>Qual mecânico / mão de obra?</label><select id="dscRef">${mo.map(m=>{ const mec=(state.mecanicos||[]).find(x=>x.id===m.mecanico_id); return `<option value="${m.id}">${esc(mec?mec.nome:(m.desc||'Mão de obra'))} — ${moneyFmt(Number(m.valor)||0)}</option>`; }).join('')}</select></div>` : '<div class="hint" style="color:var(--amber)">Nenhuma mão de obra lançada nesta OS.</div>'; }
  else box.innerHTML='<div class="hint">O desconto será abatido do total da OS.</div>';
}
function salvarDesconto(oid){ const o=getOS(oid); if(!o) return; const tipo=val('dscTipo'); const valor=moneyParse(val('dscValor')); const motivo=tc(val('dscMotivo').trim());
  if(valor<=0){ toast('Informe o valor do desconto'); return; }
  let ref='', mecanico_id='', maxAlvo=0;
  if(tipo==='peca'){ ref=val('dscRef'); const i=(o.itens||[]).find(x=>x.id===ref); if(!i){ toast('Escolha a peça'); return; } maxAlvo=(Number(i.valor)||0)*(Number(i.qtde)||1)-descontoAlvo(o,'peca',ref); }
  else if(tipo==='mdo'){ ref=val('dscRef'); const m=(o.maodeobra||[]).find(x=>x.id===ref); if(!m){ toast('Escolha a mão de obra'); return; } mecanico_id=m.mecanico_id||''; maxAlvo=(Number(m.valor)||0)-descontoAlvo(o,'mdo',ref); }
  else { maxAlvo=osTotal(o); }
  if(valor>maxAlvo+0.005){ toast('O desconto não pode passar de '+moneyFmt(maxAlvo)+' aqui.'); return; }
  o.descontos=Array.isArray(o.descontos)?o.descontos:[]; o.descontos.push({id:uid(),tipo,ref,mecanico_id,valor,motivo,criado:Date.now()});
  o.atualizado=Date.now(); salvar(); closeModal(); renderOsDet(oid); toast('Desconto aplicado ✓'); }
function descontoAlvo(o,tipo,ref){ return r2((o.descontos||[]).filter(d=>d.tipo===tipo&&d.ref===ref).reduce((s,d)=>s+(Number(d.valor)||0),0)); }
function removerDesconto(oid,did){ const o=getOS(oid); if(!o) return; o.descontos=(o.descontos||[]).filter(d=>d.id!==did); o.atualizado=Date.now(); salvar(); renderOsDet(oid); toast('Desconto removido'); }

/* ---- transições de fase ---- */
function carroChegou(oid){ const o=getOS(oid); if(!o) return;
  confirmar('Confirmar que o carro chegou? A OS vai para "Aguardando orçamento".', function(){ o.status='aguardando'; o.data=toISO(hoje()); if(!o.entrada_em) o.entrada_em=toISO(hoje()); o.atualizado=Date.now(); salvar(); osFiltroStatus='aguardando'; refreshAtual(); toast('Em Aguardando orçamento'); }, 'Confirmar', 'green'); }
function alertaCadastro(o,st){
  if(ehMecanico()) return '';
  if(st!=='agendamento' && st!=='aguardando') return '';
  const chk=cadastroCompleto(o); if(chk.ok) return '';
  return `<div class="alerta-cad">⚠️ <b>Cadastro incompleto.</b> Faltam: ${esc(chk.faltas.join(', '))}.
    <div class="hint" style="margin:6px 0 0">Recomendado para manter o histórico completo do carro. Não trava a aprovação — para aprovar bastam responsável (nome e telefone), placa e modelo.</div>
    <div class="form-actions" style="margin-top:8px">
      <button class="btn sm gold" onclick='pedirDadosCliente("${o.id}")'>📲 Pedir dados que faltam ao cliente</button>
      ${chk.c?`<button class="btn sm ghost" onclick='openCliente("${chk.c.id}")'>Completar cliente</button>`:''}
      ${!(Number(o.km)>0)?`<button class="btn sm ghost" onclick='openOS("${o.id}")'>Informar KM</button>`:''}</div></div>`;
}
function pedirDadosCliente(oid){
  const o=getOS(oid); if(!o) return; const chk=cadastroCompleto(o); const c=chk.c;
  if(!c){ toast('Cliente não encontrado'); return; }
  const n=zapDoCliente(c);
  if(!n){ toast('Cliente sem WhatsApp cadastrado. Adicione o telefone dele primeiro (Completar agora).'); return; }
  const faltas=chk.faltas.filter(f=>f!=='telefone' && f!=='KM atual do carro').map(f=>'• '+f.charAt(0).toUpperCase()+f.slice(1));
  if(!faltas.length){ toast('Só falta o telefone, que você já tem. Complete no cadastro.'); return; }
  const nome=(c.nome||'').split(' ')[0]||'';
  const msg=`Olá ${nome}! 😊 Aqui é da *3M Centro Automotivo*.\n\nPara concluir o cadastro do seu veículo no nosso sistema e mantermos o *histórico completo* dos serviços do seu carro, faltam alguns dados:\n\n${faltas.join('\n')}\n\nEsses dados são importantes para registrarmos, de forma segura e eficaz, todo o histórico do seu carro em nossa empresa — e o nosso sistema só avança com o atendimento após tê-los. 🙏\n\nPode nos enviar por aqui mesmo? Obrigado! 🔧`;
  window.open('https://wa.me/'+n+'?text='+encodeURIComponent(msg),'_blank');
}
function cadastroCompleto(o){
  const v=getVeiculo(o.veiculo_id); const c=v?getCliente(v.cliente_id):null; const faltas=[];
  if(!c){ faltas.push('cliente'); return {ok:false,faltas,c:null,v}; }
  if(!(c.nome||'').trim()) faltas.push('nome do cliente');
  if(!(c.cpf||'').replace(/\D/g,'')) faltas.push('CPF');
  if(!(c.telefone1||'').trim()) faltas.push('telefone');
  if(!(c.rua||c.endereco||'').trim()) faltas.push('rua/endereço');
  if(!(c.cidade||'').trim()) faltas.push('cidade');
  if(!(c.estado||'').trim()) faltas.push('estado (UF)');
  if(!(c.cep||'').replace(/\D/g,'')) faltas.push('CEP');
  if(!v){ faltas.push('veículo'); }
  else { if(!(v.placa||'').trim()) faltas.push('placa do carro'); if(!(v.modelo||'').trim()) faltas.push('modelo do carro'); if(!(v.ano||'').toString().trim()) faltas.push('ano do carro'); }
  if(!(Number(o.km)>0)) faltas.push('KM atual do carro');
  return {ok:faltas.length===0, faltas, c, v};
}
function faltasAprovacao(o){
  const v=getVeiculo(o.veiculo_id); const c=v?getCliente(v.cliente_id):null; const faltas=[];
  if(!c){ faltas.push('responsável (cliente) vinculado'); }
  else { if(!(c.nome||'').trim()) faltas.push('nome do responsável'); if(!(c.telefone1||'').trim()) faltas.push('telefone do responsável'); }
  if(!v){ faltas.push('veículo'); }
  else { if(!(v.placa||'').trim()) faltas.push('placa do carro'); if(!(v.modelo||'').trim()) faltas.push('modelo do carro'); }
  return {ok:faltas.length===0, faltas, c, v};
}
function aprovarOrcamento(oid){ const o=getOS(oid); if(!o) return;
  const chk=faltasAprovacao(o);
  if(!chk.ok){
    openModal(`<h3>Complete antes de aprovar</h3>
      <p class="sub">Para o carro entrar em andamento, ainda falta:</p>
      <div class="note" style="color:var(--amber)">${chk.faltas.map(f=>'• '+f).join('<br>')}</div>
      <div class="hint" style="margin-top:8px">Fotos/vídeos e o relato do mecânico você adiciona nesta mesma tela da OS.</div>
      <div class="form-actions" style="margin-top:12px">
        <button class="btn gold" onclick='closeModal(); pedirDadosCliente("${oid}")'>📲 Pedir dados ao cliente</button>
        ${chk.c?`<button class="btn ghost" onclick='closeModal(); openCliente("${chk.c.id}")'>Completar cliente</button>`:''}
        ${chk.v?`<button class="btn ghost" onclick='closeModal(); openVeiculo("${chk.v.id}")'>Completar carro</button>`:''}
        <button class="btn ghost" onclick='closeModal(); openOS("${oid}")'>Informar KM (editar OS)</button>
        <button class="btn ghost" onclick="closeModal()">Fechar</button></div>`);
    return;
  }
  confirmar('Cliente aprovou o orçamento?\nA OS vai para "Em andamento".', function(){ o.status='andamento'; o.atualizado=Date.now(); salvar(); osFiltroStatus='andamento'; renderOsDet(oid); toast('Em andamento ✓'); }, 'Aprovar', 'green'); }
function rejeitarOS(oid){ const o=getOS(oid); if(!o) return;
  openModal(`<h3>Rejeitar orçamento</h3>
    <p class="sub">O carro é entregue sem o serviço, mas fica o registro da passagem. Informe o motivo da rejeição.</p>
    <div class="field"><label>Motivo da rejeição</label><textarea id="rejMotivo" rows="3" placeholder="Ex.: cliente achou o valor alto; vai fazer em outro lugar; adiou o serviço..."></textarea></div>
    <div class="form-actions">
      <button class="btn danger" onclick='confirmarRejeicao("${oid}")'>Confirmar rejeição</button>
      <button class="btn ghost" onclick="descartarModal()">Cancelar</button></div>`);
  setTimeout(()=>{ const t=document.getElementById('rejMotivo'); if(t) t.focus(); },50);
}
function confirmarRejeicao(oid){ const o=getOS(oid); if(!o) return;
  const motivo=(val('rejMotivo')||'').trim();
  if(!motivo){ toast('Informe o motivo da rejeição'); return; }
  o.status='rejeitado'; o.motivo_rejeicao=motivo; o.atualizado=Date.now();
  logAcao('Rejeitou orçamento', o.codigo?('OS '+o.codigo):'OS', motivo);
  salvar(); closeModal(); osFiltroStatus='rejeitado'; renderOsDet(oid); toast('Orçamento rejeitado');
}
function bannerRejeicao(o,st){ if(st!=='rejeitado') return '';
  const temMotivo=(o.motivo_rejeicao||'').trim();
  const nova=o.revisada_para?getOS(o.revisada_para):null;
  if(!temMotivo && !nova) return '';
  let h=`<div class="panel" style="margin-top:8px;border-color:var(--red)">`;
  if(temMotivo) h+=`<div class="kv"><span class="k">Motivo da rejeição</span><span class="v">${esc(o.motivo_rejeicao)}</span></div>`;
  if(nova) h+=`<div class="kv" style="margin-top:6px"><span class="k" style="color:var(--green)">↩ Revisada e autorizada</span><span class="v link" onclick='go("os","${nova.id}")'>Ver ficha revisada (Nº ${esc(nova.codigo||'')}) →</span></div>`;
  return h+`</div>`;
}
function bannerRevisao(o){ const orig=o.revisao_de?getOS(o.revisao_de):null; if(!orig) return '';
  const mot=(orig.motivo_rejeicao||'').trim();
  return `<div class="panel" style="margin-top:8px;border-color:#caa64a"><div class="kv"><span class="k" style="color:#e0b84a">↩ Revisão de orçamento rejeitado</span><span class="v link" onclick='go("os","${orig.id}")'>Ver a ficha rejeitada (Nº ${esc(orig.codigo||'')}) →</span></div>${mot?`<div class="kv" style="margin-top:6px"><span class="k">Motivo da rejeição anterior</span><span class="v">${esc(mot)}</span></div>`:''}</div>`;
}
function reabrirParaRevisao(oid){ if(!ehAdmin()&&!pode('reabrir')){ toast('Sem permissão'); return; }
  const o=getOS(oid); if(!o) return;
  if(o.revisada_para && getOS(o.revisada_para)){ confirmar('Esta ficha rejeitada já foi revisada. Abrir a ficha revisada?', function(){ go('os',o.revisada_para); }, 'Abrir revisada', 'green'); return; }
  confirmar('Reabrir para revisão?\n\nA ficha rejeitada fica guardada como está (histórico). O sistema cria uma CÓPIA nova em "Em andamento" para você alterar.', function(){
    const nova=JSON.parse(JSON.stringify(o));
    nova.id=uid(); nova.codigo=codigoOS(); nova.status='andamento';
    nova.revisao_de=o.id; nova.revisada_para=''; nova.motivo_rejeicao=''; nova.fechado_em='';
    // A ligação com a nota de compra fica só na ficha original.
    (nova.itens||[]).forEach(it=>{ if(it.origens){ it.origens=[]; recalcCustoItemOS(it); } });
    nova.data=toISO(hoje()); nova.criado=Date.now(); nova.atualizado=Date.now();
    state.ordens.push(normOrdem(nova));
    o.revisada_para=nova.id; o.atualizado=Date.now();
    if(typeof logAcao==='function') logAcao('Reabriu OS rejeitada para revisão', o.codigo?('OS '+o.codigo):'OS', 'nova OS '+nova.codigo);
    salvar(); go('os',nova.id); toast('Revisão criada — em andamento ✓');
  }, 'Reabrir p/ revisão', 'green');
}
function reabrirOrcamento(oid){ if(!ehAdmin()&&!pode('reabrir')){ toast('Sem permissão'); return; } const o=getOS(oid); if(!o) return; confirmar('Reabrir esta ordem? Ela volta para "Aguardando orçamento".', function(){ o.status='aguardando'; o.atualizado=Date.now(); salvar(); osFiltroStatus='aguardando'; renderOsDet(oid); toast('Reaberta em Aguardando'); }, 'Reabrir'); }
function finalizarOS(oid){ const o=getOS(oid); if(!o) return;
  if(restanteOS(o)<=0.005){ confirmar('Não há valor em aberto.\nFinalizar e enviar para Executado?', function(){ o.status='executado'; o.data=toISO(hoje()); o.saida_em=toISO(hoje()); if(!o.fechado_em) o.fechado_em=toISO(hoje()); o.atualizado=Date.now(); salvar(); osFiltroStatus='executado'; renderOsDet(oid); toast('OS finalizada ✓'); }, 'Finalizar', 'green'); return; }
  pagamentoModal(oid,'final'); }
function liberarCarro(oid){ const o=getOS(oid); if(!o) return; if(!podeLiberarOS(o)){ toast('Só o mecânico responsável pode liberar este carro'); return; } confirmar('Liberar o carro?\nA OS vai para "Carro liberado" — onde o cliente busca o carro e é feito o recebimento.', function(){ logAcao('Liberou carro', o.codigo?('OS '+o.codigo):'OS', ''); o.status='liberado'; if(osEhLojista(o)&&!o.data) o.data=toISO(hoje()); if(!o.fechado_em) o.fechado_em=toISO(hoje()); o.atualizado=Date.now(); salvar(); osFiltroStatus='liberado'; renderOsDet(oid); toast('Carro liberado ✓'); }, 'Liberar', 'green'); }
function reagendarOS(oid){ const o=getOS(oid); if(!o) return;
  openModal(`<h3>Reagendar — mandar para a Agenda</h3><p class="sub">O carro não ficou hoje. Marque o retorno e a OS volta para a Agenda.</p>
    <div class="grid2"><div class="field"><label>Data do retorno</label><div class="dt-wrap"><input id="ragData" type="date" value="${o.agenda_data||toISO(hoje())}"><button type="button" class="dt-btn" onmousedown="event.preventDefault(); abrirPicker('ragData')">📅</button></div></div>
      <div class="field"><label>Hora (opcional)</label><input id="ragHora" type="time" value="${o.agenda_hora||''}"></div></div>
    <div class="hint">A OS volta para <b>Agendamento</b> com essa data. O que você já lançou (peças, laudo) fica salvo. Quando o carro chegar, é só avançar para orçamento.</div>
    <div class="form-actions"><button class="btn gold" onclick='salvarReagendar("${oid}")'>Mandar para a agenda</button><button class="btn ghost" onclick="descartarModal()">Cancelar</button></div>`);
}
function salvarReagendar(oid){ const o=getOS(oid); if(!o) return; const d=val('ragData'); if(!d){ toast('Escolha a data do retorno'); return; }
  o.status='agendamento'; o.agenda_data=d; o.agenda_hora=val('ragHora')||''; o.atualizado=Date.now(); salvar(); closeModal(); osFiltroStatus='agendamento'; go('os',oid); toast('Carro reagendado ✓'); }
function osCodigoCurto(o){ return o.codigo||(o.id||'').slice(-6).toUpperCase(); }
function abrirRetorno(oid){ const orig=getOS(oid); if(!orig) return;
  confirmar('Abrir um RETORNO de garantia desta OS?\n\nO serviço já feito NÃO será cobrado de novo. Você poderá acrescentar peças/serviços extras se precisar, e só esses novos itens serão cobrados.', function(){
    const nova={ id:uid(), veiculo_id:orig.veiculo_id, retorno_de:oid, status:'aguardando', data:toISO(hoje()), km:orig.km||'',
      reclamacao:'Retorno de garantia — OS '+osCodigoCurto(orig)+(orig.reclamacao?(' · '+orig.reclamacao):''),
      obs_mecanico:'', itens:[], maodeobra:[], midias:[], pecas_prev:[], descontos:[], criado:Date.now() };
    state.ordens.push(nova); salvar(); go('os',nova.id); toast('Retorno aberto — sem cobrança do serviço original ✓');
  }, 'Abrir retorno', 'gold'); }
function retornosDe(oid){ return (state.ordens||[]).filter(o=>o.retorno_de===oid); }
function bannerRetorno(o){
  let h='';
  if(o.retorno_de){ const orig=getOS(o.retorno_de); h+=`<div class="alerta-cad" style="border-color:var(--teal);background:rgba(63,182,196,.10)">🔁 <b>Retorno de garantia</b> da OS ${orig?osCodigoCurto(orig):'—'}. O serviço original não é cobrado; cobre apenas o que for acrescentado.${orig?` <button class="btn sm ghost" style="margin-top:6px" onclick='go("os","${orig.id}")'>Ver OS original</button>`:''}</div>`; }
  const rets=retornosDe(o.id);
  if(rets.length){ h+=`<div class="alerta-cad" style="border-color:var(--teal);background:rgba(63,182,196,.10)">🔁 Esta OS tem <b>${rets.length} retorno(s)</b> de garantia: ${rets.map(r=>`<button class="btn sm ghost" onclick='go("os","${r.id}")'>${osCodigoCurto(r)} (${faseLabel(osStatus(r))})</button>`).join(' ')}</div>`; }
  return h;
}
function voltarAndamento(oid){ if(!ehAdmin()&&!pode('reabrir')){ toast('Sem permissão'); return; } const o=getOS(oid); if(!o) return; confirmar('Voltar esta OS para "Em andamento"?', function(){ o.status='andamento'; o.atualizado=Date.now(); salvar(); osFiltroStatus='andamento'; renderOsDet(oid); toast('Voltou para Em andamento'); }, 'Voltar'); }

/* ---- pagamentos (adiantamento / final) ---- */
const FORMAS=[['pix','PIX'],['dinheiro','Espécie (dinheiro)'],['cartao','Cartão'],['boleto','Boleto']];
function formaLabel(f){ const x=FORMAS.find(y=>y[0]===f); return x?x[1]:(f||'—'); }
/* ---- Tesouraria: Caixa (espécie) x Banco (pix, cartão, boleto) ---- */
function addDiasISO(iso,n){ const d=parseISO(iso); d.setDate(d.getDate()+n); return toISO(d); }
function proxDiaUtil(iso,n){ let d=parseISO(iso); let add=n; while(add>0){ d.setDate(d.getDate()+1); const wd=d.getDay(); if(wd!==0&&wd!==6) add--; } return toISO(d); }
function ehEspecie(m){ return m.forma==='dinheiro'||m.forma==='especie'; }
function contaMov(m){ return ehEspecie(m)?'caixa':'banco'; }
function valorBanco(m){ return (m.liquido!=null&&m.liquido!=='')?(Number(m.liquido)||0):(Number(m.valor)||0); }
/* data em que o lançamento mexe na conta; '' = ainda não mexeu (boleto sem pagamento confirmado).
   Boleto de fornecedor só sai do banco na baixa — vencer não é pagar. */
function dispMov(m){ if(m.tipo==='saida'){ if(m.pagamento) return m.pagamento; if(m.forma==='boleto') return ''; if(m.forma==='cartao') return m.vencimento||m.data; return m.data; }
  if(m.forma==='cartao') return m.data;
  if(m.forma==='boleto') return m.pagamento?addDiasISO(m.pagamento,3):'';
  return m.data; }
function saldoCaixa(ate){ let s=0; (state.caixa||[]).forEach(m=>{ if(contaMov(m)!=='caixa') return; const d=dispMov(m); if(!d||d>ate) return;
  if(m.tipo==='entrada') s+=(Number(m.valor)||0); else s-=(Number(m.valor)||0); }); return r2(s); }
function saldoBanco(ate){ let s=0; (state.caixa||[]).forEach(m=>{ if(contaMov(m)!=='banco') return; const d=dispMov(m); if(!d||d>ate) return;
  if(m.tipo==='entrada') s+=valorBanco(m); else s-=(Number(m.valor)||0); }); return r2(s); }
function aReceberList(ate){ return (state.caixa||[]).filter(m=>m.tipo==='entrada'&&contaMov(m)==='banco').map(m=>({m,disp:dispMov(m)})).filter(x=>!x.disp||x.disp>ate).sort((a,b)=>String(a.disp||a.m.vencimento||'').localeCompare(String(b.disp||b.m.vencimento||''))); }
function aPagarList(ate){ return (state.caixa||[]).filter(m=>m.tipo==='saida'&&!m.pagamento&&(m.forma==='boleto'||(m.forma==='cartao'&&m.vencimento&&m.vencimento>ate))).sort((a,b)=>String(a.vencimento).localeCompare(String(b.vencimento))); }
function vencTxt(m){ if(!m.vencimento) return 'sem vencimento'; return 'vence '+fmtBR(parseISO(m.vencimento))+(m.vencimento<toISO(hoje())?' <b style="color:var(--red)">⚠ vencido</b>':''); }
function baixarConta(id){ const m=(state.caixa||[]).find(x=>x.id===id); if(!m) return; confirmar('Dar baixa nesta conta? Marca como paga hoje ('+fmtBR(hoje())+').', function(){ m.pagamento=toISO(hoje()); m.atualizado=Date.now(); salvar(); renderSaldos(); toast('Baixa registrada ✓'); }, 'Dar baixa','green'); }
function baixarGrupo(grupo){ const arr=(state.caixa||[]).filter(x=>x.parcela_grupo===grupo&&!x.pagamento); if(!arr.length) return; confirmar('Dar baixa em todas as '+arr.length+' parcelas? Marca todas como pagas hoje.', function(){ arr.forEach(m=>{ m.pagamento=toISO(hoje()); m.atualizado=Date.now(); }); salvar(); renderSaldos(); toast(arr.length+' baixas registradas ✓'); }, 'Baixar todas','green'); }
function reRenderFin(){ if(document.querySelector('[data-screen="financeiro"].active')) finTab(finAtiva); if(document.querySelector('[data-screen="boletos"].active')) renderBoletosReceber(); }
function confirmarBoleto(mid){ const m=(state.caixa||[]).find(x=>x.id===mid); if(!m) return;
  dtPrompt('Data em que o cliente pagou o boleto', toISO(hoje()), function(dataPg){ m.pagamento=dataPg; m.atualizado=Date.now(); salvar(); toast('Boleto confirmado — cai em '+fmtBR(parseISO(addDiasISO(dataPg,3)))); reRenderFin(); }); }
function desfazerBoleto(mid){ const m=(state.caixa||[]).find(x=>x.id===mid); if(!m) return; m.pagamento=''; m.atualizado=Date.now(); salvar(); toast('Pagamento do boleto desfeito'); reRenderFin(); }
function dtPrompt(titulo,valorPadrao,onOk){ openModal(`<h3>${titulo}</h3>${dtField('dtpVal','date',valorPadrao||toISO(hoje()),'Data')}
  <div class="form-actions"><button class="btn gold" onclick="dtPromptOk()">Confirmar</button><button class="btn ghost" onclick="descartarModal()">Cancelar</button></div>`);
  dtPromptCb=onOk; }
let dtPromptCb=null;
function dtPromptOk(){ const v=val('dtpVal')||toISO(hoje()); const cb=dtPromptCb; dtPromptCb=null; closeModal(); if(cb) cb(v); }
function pagamentoModal(oid,modo){ pgPixOS=oid; const o=getOS(oid); if(!o) return; if(!pode('valores')){ toast('Sem permissão'); return; }
  const rest=restanteOS(o); const valPad = rest; pgBolParc=[]; const contaLoj=modo==='final'&&osEhLojista(o);
  openModal(`<h3>${contaLoj?'Receber esta OS':(modo==='final'?'Receber / Finalizar':'Adiantamento')}</h3>
    <div class="pg-info">Total ${moneyFmt(osTotal(o))} · ${modo==='final'?'Pago':'Adiantado'} ${moneyFmt(pagoOS(o.id))} · <b>Restante ${moneyFmt(rest)}</b></div>
    ${modo==='final'?`<div class="form-actions" style="margin-top:0;margin-bottom:4px"><button class="btn sm ghost" onclick='closeModal(); descontoModal("${oid}")'>− Aplicar desconto</button></div>`:`<div class="hint" style="margin-top:0">Valor adiantado pelo cliente (ex.: para compra de peças). O restante continua em aberto.</div>`}
    <div class="grid2">${dtField('pgData','date',toISO(hoje()),'Data')}
      <div class="field"><label>Valor</label><input id="pgValor" inputmode="decimal" value="${valPad>0?String(valPad.toFixed(2)).replace('.',','):''}" placeholder="0,00" oninput="pgCalc(); pgPixAtualizar()"></div></div>
    <div class="field"><label>Forma de pagamento</label><select id="pgForma" onchange="pgToggle()"><option value="" selected>— selecione a forma —</option>${FORMAS.map(f=>`<option value="${f[0]}">${f[1]}</option>`).join('')}</select></div>
    <div id="pgCartao" style="display:none">
      <div class="field"><label>Tipo do cartão</label><select id="pgCartaoTipo" onchange="pgToggle()">
        <option value="debito">Débito</option><option value="credito">Crédito à vista</option><option value="parcelado">Parcelado</option></select></div>
      <div class="field" id="pgParcWrap" style="display:none"><label>Quantas vezes (parcelas)</label><input id="pgParc" inputmode="numeric" value="2"></div>
      <div class="field"><label>Valor a receber (líquido — o que cai na conta)</label><input id="pgLiquido" inputmode="decimal" placeholder="0,00" oninput="pgCalc()"></div>
      <div class="hint" id="pgTaxaInfo" style="margin-bottom:0"></div></div>
    <div id="pgPix" style="display:none"></div>
    <div id="pgBoleto" style="display:none">
      <div class="grid2"><div class="field"><label>Nº de parcelas</label><input id="pgBolN" inputmode="numeric" value="1" oninput="pgBolRebuild()"></div>
        <div class="field"><label>1º vencimento</label><div class="dt-wrap"><input id="pgBolVenc" type="date" value="${addDiasISO(toISO(hoje()),30)}" onchange="pgBolRebuild()"><button type="button" class="dt-btn" onmousedown="event.preventDefault(); abrirPicker('pgBolVenc')">📅</button></div></div></div>
      <div class="field"><label>Intervalo entre parcelas (dias)</label><input id="pgBolInt" inputmode="numeric" value="30" oninput="pgBolRebuild()"></div>
      <div id="pgBolLista"></div>
      <div class="hint" style="margin-bottom:0">Digite um valor numa parcela para fixá-lo; o restante é redividido automaticamente nas outras. O boleto vira saldo no banco quando você confirmar o pagamento (aba Saldos).</div></div>
    ${contaLoj?`<div class="hint">Baixa só neste carro. Se receber menos que o restante, a diferença continua na Conta do lojista.</div>`:modo==='final'?`<div class="hint">A OS só vai para <b>Executado</b> quando <b>não houver valor em aberto</b>. Se ainda faltar, o recebimento é registrado e a OS continua em "Carro liberado".</div>`:`<div class="hint">Recebimento parcial: o restante continua em aberto.</div>`}
    <div class="form-actions"><button id="pgBtn" class="btn green" disabled style="opacity:.5" onclick='salvarPagamento("${oid}","${modo}")'>${contaLoj?'Receber':(modo==='final'?'Receber / Finalizar':'Registrar adiantamento')}</button>
      <button class="btn ghost" onclick="descartarModal()">Cancelar</button></div>`);
  pgToggle();
}
/* Pix no recebimento: QR Code e copia e cola com o valor digitado (a chave vem de Fiscal → Empresa). */
let pgPixOS=null;
async function pgPixAtualizar(){ const box=document.getElementById('pgPix'); if(!box) return;
  if(val('pgForma')!=='pix'){ box.style.display='none'; return; }
  box.style.display='';
  const emp=await carregarEmpresaCfg().catch(()=>null);
  if(!emp||!emp.chavePix){ box.innerHTML='<div class="hint">Para mostrar o QR Code do Pix, cadastre a chave Pix em <b>Fiscal → Empresa</b>.</div>'; return; }
  const valor=moneyParse(val('pgValor')); const o=pgPixOS?getOS(pgPixOS):null;
  if(!(valor>0)){ box.innerHTML='<div class="hint">Informe o valor para gerar o QR Code.</div>'; return; }
  let cod; try{ cod=pixCodigo({chave:emp.chavePix, nome:emp.fantasia||emp.razao, cidade:emp.xMun, valor, txid:o&&o.codigo?'OS'+o.codigo:''}); }catch(e){ box.innerHTML='<div class="hint" style="color:var(--red)">'+esc(e.message)+'</div>'; return; }
  box.innerHTML=`<div class="pix-box"><div class="pix-qr">${qrSvg(cod,200)}</div><div class="pix-info"><b>Pix de ${moneyFmt(valor)}</b><div class="hint" style="margin:4px 0 8px">O cliente aponta a câmera do app do banco para o QR Code. Recebedor: ${esc(emp.fantasia||emp.razao||'')}.</div>
    <button type="button" class="btn sm" onclick='copiarTexto(${JSON.stringify(cod)},"Pix copia e cola copiado ✓")'>📋 Copiar Pix copia e cola</button>
    <div class="hint" style="margin-top:8px">Confira no extrato antes de finalizar: a baixa continua manual.</div></div></div>`; }
function pgToggle(){ const f=val('pgForma'); const w=document.getElementById('pgCartao'); if(w) w.style.display=f==='cartao'?'':'none';
  const wb=document.getElementById('pgBoleto'); if(wb) wb.style.display=f==='boleto'?'':'none';
  const pw=document.getElementById('pgParcWrap'); if(pw) pw.style.display=(f==='cartao'&&val('pgCartaoTipo')==='parcelado')?'':'none';
  if(f==='cartao'){ const liq=document.getElementById('pgLiquido'); if(liq && !liq.value.trim()) liq.value=val('pgValor'); }
  if(f==='boleto'){ pgBolRebuild(); }
  pgPixAtualizar();
  const btn=document.getElementById('pgBtn'); if(btn){ btn.disabled=!f; btn.style.opacity=f?'1':'.5'; }
  pgCalc(); }
function pgCalc(){ const v=moneyParse(val('pgValor')); const liqRaw=val('pgLiquido'); const liq=liqRaw.trim()?moneyParse(liqRaw):v; const taxa=Math.max(0,v-liq);
  const el=document.getElementById('pgTaxaInfo'); if(el) el.innerHTML=`Taxa (desconto do cartão): <b>${moneyFmt(taxa)}</b> · Você recebe <b>${moneyFmt(Math.min(v,liq))}</b>`;
  const fb=document.getElementById('pgBoleto'); if(fb && fb.style.display!=='none') pgBolRebuild(); }
let pgBolParc=[];
function pgBolRebuild(){ const total=moneyParse(val('pgValor'));
  const n=Math.max(1,parseInt(val('pgBolN'))||1); const venc0=val('pgBolVenc')||addDiasISO(toISO(hoje()),30); const intv=Math.max(0,parseInt(val('pgBolInt'))||0);
  const old=pgBolParc; let manualSum=0,manualCount=0;
  for(let i=0;i<n;i++){ const ex=old[i]; if(ex&&ex.manual){ manualSum+=ex.valor; manualCount++; } }
  const restante=Math.max(0,total-manualSum); const autoCount=n-manualCount; const each=autoCount>0?Math.floor((restante/autoCount)*100)/100:0;
  pgBolParc=[];
  for(let i=0;i<n;i++){ const ex=old[i]; const venc=addDiasISO(venc0,i*intv);
    if(ex&&ex.manual) pgBolParc.push({venc,valor:ex.valor,manual:true}); else pgBolParc.push({venc,valor:each,manual:false}); }
  const somaAuto=pgBolParc.filter(p=>!p.manual).reduce((s,p)=>s+p.valor,0); const diff=Math.round((restante-somaAuto)*100)/100;
  for(let i=pgBolParc.length-1;i>=0;i--){ if(!pgBolParc[i].manual){ pgBolParc[i].valor=Math.round((pgBolParc[i].valor+diff)*100)/100; break; } }
  pgBolRender(); }
function pgBolRender(){ const box=document.getElementById('pgBolLista'); if(!box) return;
  const soma=pgBolParc.reduce((s,p)=>s+p.valor,0);
  box.innerHTML=pgBolParc.map((p,i)=>`<div class="parc-row"><div><div class="pn">Parcela ${i+1}${p.manual?' <span class="man-tag">fixo</span>':''}</div><div class="pd">vence ${fmtBR(parseISO(p.venc))}</div></div><input class="pv-inp" inputmode="decimal" value="${String(p.valor.toFixed(2)).replace('.',',')}" onchange="pgBolManual(${i},this.value)"></div>`).join('')
    +`<div class="totline"><span>Total das parcelas</span><b style="color:${Math.abs(soma-moneyParse(val('pgValor')))<0.01?'var(--green)':'var(--amber)'}">${moneyFmt(soma)}</b></div>`; }
function pgBolManual(i,v){ if(!pgBolParc[i]) return; pgBolParc[i].valor=moneyParse(v); pgBolParc[i].manual=true; pgBolRebuild(); }
/* Cartão: a atendente calcula quanto cai na conta e digita no "líquido"; a taxa é valor − líquido.
   Se a taxa passar de 25% ou o líquido for maior que o valor, pergunta antes de gravar (caso real: "1.247" lido como R$ 1,25).
   A pergunta abre por cima da janela do pagamento, sem perder o que já foi digitado. */
async function cartaoLiquidoConferido(valor,liqTexto){ if(!String(liqTexto||'').trim()||!(valor>0)) return true; const liq=moneyParse(liqTexto);
  if(liq>valor+0.005) return perguntar('O valor que vai cair na conta ('+moneyFmt(liq)+') está MAIOR que o valor cobrado ('+moneyFmt(valor)+').\nO sistema vai gravar como sem taxa, caindo '+moneyFmt(valor)+'.\n\nEstá certo?',{titulo:'Confira o cartão',sim:'Está certo',nao:'Corrigir'});
  const taxa=r2(valor-liq), pct=taxa/valor*100;
  if(pct>25) return perguntar('Valor cobrado: '+moneyFmt(valor)+'\nVai cair na conta: '+moneyFmt(liq)+'\nTaxa: '+moneyFmt(taxa)+' ('+pct.toLocaleString('pt-BR',{maximumFractionDigits:1})+'%)\n\nEstá certo?',{titulo:'Confira o cartão',sim:'Está certo',nao:'Corrigir'});
  return true; }
async function salvarPagamento(oid,modo){ const o=getOS(oid); if(!o) return; const forma=val('pgForma'); const valor=moneyParse(val('pgValor'));
  if(!forma){ toast('Escolha a forma de pagamento'); return; }
  if(forma==='cartao'&&!(await cartaoLiquidoConferido(valor,val('pgLiquido')))) return;
  const liq=forma==='cartao'?(val('pgLiquido').trim()?moneyParse(val('pgLiquido')):valor):valor; const taxa=forma==='cartao'?r2(Math.max(0,valor-liq)):0;
  const cartaoTipo=forma==='cartao'?val('pgCartaoTipo'):''; const parcelas=(forma==='cartao'&&cartaoTipo==='parcelado')?(parseInt(val('pgParc'))||2):1; const data=val('pgData')||toISO(hoje());
  const v=getVeiculo(o.veiculo_id); const c=v?getCliente(v.cliente_id):null; const nomeCli=(c?c.nome:'')+(v?(' — '+nomeVeiculo(v)):'');
  if(modo==='final'&&osEhLojista(o)) fixarFechamentoOS(o);
  if(forma==='boleto'){
    if(!pgBolParc.length) pgBolRebuild();
    const validas=pgBolParc.filter(p=>p.valor>0.005);
    if(!validas.length){ toast('Defina o valor das parcelas'); return; }
    validas.forEach((p,i)=>{ state.caixa.push({id:uid(),tipo:'entrada',data,valor:p.valor,forma:'boleto',taxa:0,liquido:p.valor,conta:'banco',vencimento:p.venc,pagamento:'',parcelas:validas.length,cartao_tipo:'',descricao:(modo==='final'?'OS (boleto) ':'OS (adiant. boleto) ')+`${i+1}/${validas.length} `+nomeCli,ordem_id:oid,criado:Date.now()}); });
  } else if(valor>0){
    const conta=['dinheiro','especie'].includes(forma)?'caixa':'banco';
    state.caixa.push({id:uid(),tipo:'entrada',data,valor,forma,taxa,liquido:r2(valor-taxa),parcelas,cartao_tipo:cartaoTipo,conta,vencimento:'',pagamento:'',descricao:(modo==='final'?'OS (final) ':'OS (parcial) ')+nomeCli,ordem_id:oid,criado:Date.now()});
  }
  // Conta do lojista: a baixa não muda a data da OS e o carro já foi entregue; volta para a tela de onde veio.
  if(modo==='final'&&osEhLojista(o)){
    const rest=restanteOS(o); if(rest<=0.005){ o.status='executado'; if(!o.data) o.data=data; }
    o.atualizado=Date.now(); logAcao('Recebeu OS de lojista', o.codigo?('OS '+o.codigo):'OS', moneyFmt(forma==='boleto'?pgBolParc.reduce((s,p)=>s+p.valor,0):valor));
    salvar(); closeModal(); refreshAtual(); toast(rest>0.005?('Recebimento registrado. Faltam '+moneyFmt(rest)+' deste carro.'):'Carro quitado ✓ Os outros continuam a receber.'); return; }
  if(modo==='final'){
    const rest=restanteOS(o);
    if(rest>0.005){ o.atualizado=Date.now(); salvar(); closeModal(); renderOsDet(oid); toast('Recebimento registrado. Ainda faltam '+moneyFmt(rest)+' — só finaliza quando estiver quitado.'); return; }
    o.status='executado'; o.data=toISO(hoje()); o.saida_em=toISO(hoje()); if(!o.fechado_em) o.fechado_em=toISO(hoje()); o.atualizado=Date.now(); osFiltroStatus='executado'; logAcao('Recebeu/finalizou OS', o.codigo?('OS '+o.codigo):'OS', 'total '+moneyFmt(osTotal(o)));
  }
  salvar(); closeModal(); renderOsDet(oid); toast(modo==='final'?'OS finalizada e enviada para Executados ✓':'Recebimento registrado ✓'); }
function removerPagamento(mid,oid){ if(!pode('excluir')){ toast('Sem permissão para excluir'); return; } const _pg=state.caixa.find(m=>m.id===mid); confirmar('Remover este pagamento do caixa?', function(){ logAcao('Removeu pagamento de OS', _pg?moneyFmt(_pg.valor):'', ''); state.caixa=state.caixa.filter(m=>m.id!==mid); salvar(); renderOsDet(oid); toast('Pagamento removido'); }); }

/* ---- mensagens de agendamento ---- */
function avisarClienteAgenda(oid){ const o=getOS(oid); if(!o) return; const v=getVeiculo(o.veiculo_id); const c=v?getCliente(v.cliente_id):null; const n=zapDoCliente(c);
  if(!n){ toast('Cliente sem WhatsApp'); return; }
  const nome=(c.nome||'').split(' ')[0]; const dia=o.agenda_data?fmtBR(parseISO(o.agenda_data)):''; const hora=o.agenda_hora||'';
  const mec=(state.mecanicos||[]).find(x=>x.id===o.mecanico_id);
  const msg=`Olá ${nome}! 😊 Aqui é da *3M Centro Automotivo*.\nSeu agendamento está confirmado para *${dia}*${hora?(' às *'+hora+'*'):''}.\nVeículo: ${v?nomeVeiculo(v):''}.\n${mec?('Técnico responsável: '+mec.nome+'\n'):''}Qualquer dúvida, estamos à disposição. 🔧`;
  window.open('https://wa.me/'+n+'?text='+encodeURIComponent(msg),'_blank'); }
function avisarMecanicoAgenda(oid){ avisarMecanico(oid); }
function avisarMecanico(oid){ const o=getOS(oid); if(!o) return; const mec=(state.mecanicos||[]).find(x=>x.id===o.mecanico_id);
  if(!mec){ toast('Defina o mecânico responsável'); return; }
  const tel=zapNumero(mec.telefone||''); if(!tel){ toast('Mecânico sem telefone cadastrado (Configuração → Mecânicos)'); return; }
  const v=getVeiculo(o.veiculo_id); const c=v?getCliente(v.cliente_id):null; const st=osStatus(o);
  let msg;
  if(st==='agendamento'){ const dia=o.agenda_data?fmtBR(parseISO(o.agenda_data)):''; const hora=o.agenda_hora||'';
    msg=`*Agendamento 3M* 🔧\nData: *${dia}*${hora?(' às *'+hora+'*'):''}\nCliente: ${c?c.nome:''}\nVeículo: ${v?nomeVeiculo(v):''}${v&&v.ano?(' '+v.ano):''}${v&&v.placa?(' · '+v.placa):''}\n${o.reclamacao?('Serviço: '+o.reclamacao+'\n'):''}Você é o responsável.`;
  } else {
    msg=`*Carro na oficina* 🔧\nSob sua responsabilidade:\nCliente: ${c?c.nome:''}\nVeículo: ${v?nomeVeiculo(v):''}${v&&v.ano?(' '+v.ano):''}${v&&v.placa?(' · '+v.placa):''}\n${o.reclamacao?('Serviço: '+o.reclamacao+'\n'):''}`;
  }
  window.open('https://wa.me/'+tel+'?text='+encodeURIComponent(msg),'_blank'); }

function delOS(id){ if(!pode('excluir')){ toast('Sem permissão para excluir'); return; } const _o=getOS(id); confirmar('Excluir esta ordem de serviço?', function(){ logAcao('Excluiu OS', _o&&_o.codigo?('OS '+_o.codigo):'OS', _o?('total '+moneyFmt(osTotal(_o))):''); state.ordens=state.ordens.filter(o=>o.id!==id); state.caixa=state.caixa.filter(m=>m.ordem_id!==id); salvar(); back(); toast('OS excluída'); }); }

/* ==================================================================
   FORM: CLIENTE
================================================================== */
let contatoRows=[];
function renderContatos(){ const box=document.getElementById('contatosBox');
  box.innerHTML=contatoRows.map(row=>`<div class="contato-row">
    <input placeholder="Nome" value="${esc(row.nome)}" oninput="setContato('${row.id}','nome',this.value)">
    <select onchange="setContato('${row.id}','relacao',this.value)">${RELACOES.map(r=>`<option ${r===row.relacao?'selected':''}>${r}</option>`).join('')}</select>
    <input placeholder="Telefone" inputmode="tel" value="${esc(row.telefone)}" oninput="setContato('${row.id}','telefone',this.value)">
    <input placeholder="Aniv. dd/mm" value="${esc(row.nascimento||'')}" oninput="setContato('${row.id}','nascimento',this.value)" style="max-width:110px">
    <button class="rm" onclick="removeContato('${row.id}')">✕</button></div>`).join('');
  document.getElementById('addContatoBtn').style.display=contatoRows.length>=2?'none':'inline-flex'; }
function setContato(id,k,v){ const r=contatoRows.find(x=>x.id===id); if(r) r[k]=v; }
function addContato(){ if(contatoRows.length>=2) return; contatoRows.push({id:uid(),nome:'',relacao:RELACOES[0],telefone:'',nascimento:''}); renderContatos(); }
function removeContato(id){ contatoRows=contatoRows.filter(x=>x.id!==id); renderContatos(); }
function openCliente(id){ if(!pode('editar')){ toast('Sem permissão para editar'); return; }
  ultimoCepBuscado='';
  const c=id?getCliente(id):{nome:'',tipo:'Preventiva',telefone1:'',telefone2:'',endereco:'',obs:'',contatos:[],nascimento:'',zap_num:'1',cpf:'',rua:'',setor:'',cidade:'',estado:'',cep:'',quadra:'',lote:'',numero:'',complemento:'',categoria:'pessoa',razao:''};
  contatoRows=(c.contatos||[]).map(x=>({id:uid(),nome:x.nome||'',relacao:x.relacao||RELACOES[0],telefone:x.telefone||'',nascimento:x.nascimento||''}));
  const rev=c.categoria==='revenda';
  openModal(`<h3>${id?'Editar cliente':'Novo cliente'}</h3><p class="sub">Dados, contatos autorizados e perfil.</p>
    ${id?camposFaltandoHint(c):''}
    <div class="field"><label>Tipo de cliente</label><select id="fCategoria" onchange="clienteTipoToggle()">
      <option value="pessoa" ${!rev?'selected':''}>Pessoa (cliente comum)</option>
      <option value="revenda" ${rev?'selected':''}>Revenda / Lojista (vários carros)</option></select></div>
    <div class="section-label" style="margin-top:2px">Dados pessoais</div>
    <div class="grid2"><div class="field"><label id="fNomeLbl">${rev?'Nome da loja':'Nome'}</label><input autocomplete="off" id="fNome" value="${esc(c.nome)}" placeholder="${rev?'Auto Center Silva':'Carlos Souza'}"></div>
      <div class="field"><label id="fDocLbl">${rev?'CNPJ':'CPF'}</label><input autocomplete="off" id="fCPF" value="${esc(c.cpf||'')}" placeholder="${rev?'00.000.000/0000-00':'000.000.000-00'}" inputmode="numeric" oninput="mascararDoc(this)"></div></div>
    <div class="field" id="razaoWrap" style="display:${rev?'':'none'}"><label>Razão social / responsável</label><input autocomplete="off" id="fRazao" value="${esc(c.razao||'')}" placeholder="Silva Comércio de Veículos LTDA"></div>
    <div class="grid2"><div class="field" id="nascWrap" style="display:${rev?'none':''}"><label>Data de nascimento (dia/mês)</label><input autocomplete="off" id="fNasc" value="${esc(c.nascimento||'')}" placeholder="25/12" inputmode="numeric"></div>
      <div class="field"><label>Perfil</label><select id="fTipo">${TIPOS.map(t=>`<option ${t===c.tipo?'selected':''}>${t}</option>`).join('')}</select></div></div>
    <div class="grid2"><div class="field"><label>Telefone 1</label><input autocomplete="off" id="fTel1" value="${esc(c.telefone1)}" placeholder="62 99999-8888" inputmode="tel"></div>
      <div class="field"><label>Telefone 2</label><input autocomplete="off" id="fTel2" value="${esc(c.telefone2)}" placeholder="opcional" inputmode="tel"></div></div>
    <div class="field"><label>Qual desses é o WhatsApp?</label><select id="fZap"><option value="1" ${c.zap_num!=='2'?'selected':''}>Telefone 1</option><option value="2" ${c.zap_num==='2'?'selected':''}>Telefone 2</option></select></div>

    <div class="section-label" style="margin-top:14px">Endereço</div>
    <div class="field"><label>CEP <span style="color:var(--muted2);font-weight:500">— digite primeiro, o endereço se preenche sozinho</span></label>
      <div class="dt-wrap"><input autocomplete="off" id="fCep" value="${esc(c.cep||'')}" placeholder="00000-000" inputmode="numeric" oninput="mascararCEP(this)"><button type="button" class="dt-btn" onmousedown="event.preventDefault(); buscarCEP()">🔍</button></div>
      <div class="hint" id="cepStatus" style="margin-bottom:0">Digite o CEP para preencher rua, bairro, cidade e estado automaticamente.</div></div>
    <div class="field"><label>Rua / Avenida</label><input autocomplete="off" id="fRua" value="${esc(c.rua||c.endereco||'')}" placeholder="Rua das Flores"></div>
    <div class="grid3"><div class="field"><label>Número</label><input autocomplete="off" id="fNumero" value="${esc(c.numero||'')}" placeholder="nº" inputmode="numeric"></div>
      <div class="field"><label>Quadra</label><input autocomplete="off" id="fQuadra" value="${esc(c.quadra||'')}" placeholder="Qd"></div>
      <div class="field"><label>Lote</label><input autocomplete="off" id="fLote" value="${esc(c.lote||'')}" placeholder="Lt"></div></div>
    <div class="field"><label>Complemento <span style="color:var(--muted2);font-weight:500">— apto, bloco, condomínio, ponto de referência</span></label><input autocomplete="off" id="fComp" value="${esc(c.complemento||'')}" placeholder="Ex: Apto 302, Bloco B, Cond. Villa Verde"></div>
    <div class="field"><label>Setor / bairro</label><input autocomplete="off" id="fSetor" value="${esc(c.setor||'')}" placeholder="Setor Garavelo"></div>
    <div class="grid2"><div class="field"><label>Cidade</label><input autocomplete="off" id="fCidade" value="${esc(c.cidade||'')}" placeholder="Aparecida de Goiânia"></div>
      <div class="field"><label>Estado (UF)</label><input autocomplete="off" id="fEstado" value="${esc(c.estado||'')}" placeholder="GO" maxlength="2" style="text-transform:uppercase"></div></div>

    <div class="section-label" style="margin-top:14px">Contatos autorizados <span style="color:var(--muted2);font-weight:500;text-transform:none;letter-spacing:0">(quem pode buscar/trazer o carro)</span></div>
    <div id="contatosBox"></div>
    <button class="btn sm ghost" id="addContatoBtn" onclick="addContato()" style="margin-bottom:12px">+ Adicionar contato</button>
    <div class="field"><label>Observações gerais</label><input autocomplete="off" id="fObs" value="${esc(c.obs)}" placeholder="opcional"></div>
    <div class="form-actions"><button class="btn gold" onclick='saveCliente(${id?`"${id}"`:'null'})'>Salvar</button>
      ${id&&pode('excluir')?`<button class="btn danger" onclick='delCliente("${id}")'>Excluir</button>`:''}
      <button class="btn ghost" onclick="descartarModal()">Cancelar</button></div>`);
  renderContatos();
}
const CAMPOS_IMPORTANTES=[['cpf','CPF'],['nascimento','nascimento'],['telefone1','telefone'],['cep','CEP'],['rua','rua'],['numero','número'],['setor','bairro'],['cidade','cidade']];
function camposFaltandoHint(c){
  const faltam=CAMPOS_IMPORTANTES.filter(([k])=>!String(c[k]||'').trim()).map(([,r])=>r);
  if(!faltam.length) return '';
  return `<div class="panel" style="border-color:var(--amber);background:rgba(232,178,58,.08);margin-bottom:10px">
    <div style="font-weight:700;color:var(--amber);font-size:var(--fs-base)">📋 Ainda falta preencher</div>
    <div style="font-size:var(--fs-base);color:var(--txt);margin-top:3px">${faltam.join(' · ')}</div></div>`;
}
function clienteTipoToggle(){ const rev=val('fCategoria')==='revenda';
  const set=(id,txt)=>{ const e=document.getElementById(id); if(e) e.textContent=txt; };
  set('fDocLbl',rev?'CNPJ':'CPF'); set('fNomeLbl',rev?'Nome da loja':'Nome');
  const rw=document.getElementById('razaoWrap'); if(rw) rw.style.display=rev?'':'none';
  const nw=document.getElementById('nascWrap'); if(nw) nw.style.display=rev?'none':'';
  const doc=document.getElementById('fCPF'); if(doc){ doc.placeholder=rev?'00.000.000/0000-00':'000.000.000-00'; doc.value=rev?fmtCNPJ(doc.value):fmtCPF(doc.value); } }
function mascararDoc(el){ el.value=(val('fCategoria')==='revenda')?fmtCNPJ(el.value):fmtCPF(el.value); }
function saveCliente(id){
  const nome=val('fNome').trim(); if(!nome){ toast('Informe o nome'); return; }
  const categoria=val('fCategoria')||'pessoa'; const rev=categoria==='revenda';
  const rua=tc(val('fRua').trim()); const quadra=val('fQuadra').trim().toUpperCase(); const lote=val('fLote').trim().toUpperCase(); const numero=val('fNumero').trim();
  const complemento=val('fComp').trim(); const setor=tc(val('fSetor').trim()); const cidade=tc(val('fCidade').trim());
  const partes=[rua]; if(numero) partes.push('nº '+numero); if(quadra) partes.push('Qd '+quadra); if(lote) partes.push('Lt '+lote); if(complemento) partes.push(complemento); if(setor) partes.push(setor); if(cidade) partes.push(cidade);
  const dados={nome:tc(nome),categoria,razao:rev?tc(val('fRazao').trim()):'',tipo:val('fTipo'),telefone1:val('fTel1').trim(),telefone2:val('fTel2').trim(),zap_num:val('fZap'),nascimento:rev?'':val('fNasc').trim(),
    cpf:(rev?fmtCNPJ(val('fCPF')):fmtCPF(val('fCPF'))),rua,quadra,lote,numero,complemento,setor,cidade,estado:val('fEstado').trim().toUpperCase().slice(0,2),cep:fmtCEP(val('fCep')),
    endereco:partes.filter(Boolean).join(', '),obs:val('fObs').trim(),
    contatos:contatoRows.filter(r=>r.nome.trim()||r.telefone.trim()).map(r=>({nome:tc(r.nome.trim()),relacao:r.relacao,telefone:r.telefone.trim(),nascimento:(r.nascimento||'').trim()}))};
  const _cpf=normDoc(dados.cpf);
  if(_cpf){ const jaC=acharClientePorCPF(_cpf,id||null); if(jaC){ toast('Já existe cliente com esse CPF: '+jaC.nome+' — abrindo a ficha dele.'); closeModal(); openCliente(jaC.id); return; } }
  function _finalizarCliente(){ if(id) Object.assign(getCliente(id),dados); else state.clientes.push({id:uid(),...dados,criado:Date.now()}); salvar(); closeModal(); refreshAtual(); toast('Cliente salvo'); }
  if(!id){ const _tel=normDoc(dados.telefone1); const jaT=_tel?acharClientePorTelefone(_tel):null; if(jaT){ confirmar('Já existe um cliente com esse telefone: '+jaT.nome+'.\n\nSe for a MESMA pessoa, cancele e edite a ficha dela.\nSe for OUTRA pessoa (ex.: familiar no mesmo número), toque em "Criar assim mesmo".', function(){ _finalizarCliente(); }, 'Criar assim mesmo', 'gold'); return; } }
  _finalizarCliente();
}
function delCliente(id){ if(!pode('excluir')){ toast('Sem permissão para excluir'); return; } const _c=getCliente(id);
  confirmar('Excluir o cliente e todos os veículos/OS dele?', function(){ logAcao('Excluiu cliente', _c?(_c.nome||''):'', _c?(_c.telefone1||''):'');
    const vids=veiculosDe(id).map(v=>v.id); state.ordens=state.ordens.filter(o=>!vids.includes(o.veiculo_id));
    state.veiculos=state.veiculos.filter(v=>v.cliente_id!==id); state.clientes=state.clientes.filter(c=>c.id!==id);
    salvar(); closeModal(); goTab('clientes'); toast('Cliente excluído'); }); }

/* ==================================================================
   FORM: VEÍCULO (+ entrevista na 1ª vez)
================================================================== */
function openVeiculo(id, clienteId){ if(!pode('editar')){ toast('Sem permissão para editar'); return; }
  if(!state.clientes.length){ toast('Cadastre um cliente primeiro'); goTab('clientes'); return; }
  const v=id?getVeiculo(id):{cliente_id:clienteId||'',placa:'',modelo:'',ano:'',cor:'',km_atual:'',media_km_mes:'',cambio:''};
  const opts=state.clientes.slice().sort((a,b)=>a.nome.localeCompare(b.nome)).map(c=>`<option value="${c.id}" ${c.id===v.cliente_id?'selected':''}>${esc(c.nome)}</option>`).join('');
  openModal(`<h3>${id?'Editar veículo':'Novo veículo'}</h3><p class="sub">${id?'':'Ao salvar, abriremos a ficha de entrevista do carro.'}</p>
    <div class="field"><label>Cliente (dono)</label><select id="fCli">${opts}</select></div>
    <div class="grid3"><div class="field"><label>Placa</label><input id="fPlaca" value="${esc(v.placa)}" placeholder="ABC1D23" style="text-transform:uppercase"></div>
      <div class="field"><label>Ano</label><input id="fAno" value="${esc(v.ano)}" placeholder="2018" inputmode="numeric"></div>
      <div class="field"><label>Cor</label><input id="fCor" value="${esc(v.cor||'')}" placeholder="Prata"></div></div>
    <div class="field"><label>Modelo</label><input id="fModelo" value="${esc(v.modelo)}" placeholder="Onix 1.0"></div>
    <div class="grid3"><div class="field"><label>Câmbio</label><select id="fCambio"><option value="" ${!v.cambio?'selected':''}>—</option><option ${v.cambio==='Manual'?'selected':''}>Manual</option><option ${v.cambio==='Automático'?'selected':''}>Automático</option></select></div>
      <div class="field"><label>KM atual</label><input id="fKm" value="${esc(v.km_atual)}" placeholder="45000" inputmode="numeric"></div>
      <div class="field"><label>Média km/mês</label><input id="fMedia" value="${esc(v.media_km_mes)}" placeholder="1200" inputmode="numeric"></div></div>
    <div class="form-actions"><button class="btn gold" onclick='saveVeiculo(${id?`"${id}"`:'null'})'>Salvar</button>
      ${id&&pode('excluir')?`<button class="btn danger" onclick='delVeiculo("${id}")'>Excluir</button>`:''}
      <button class="btn ghost" onclick="descartarModal()">Cancelar</button></div>`);
}
function saveVeiculo(id){
  const dados={cliente_id:val('fCli'),placa:val('fPlaca').trim().toUpperCase(),modelo:tc(val('fModelo').trim()),ano:val('fAno').trim(),cor:tc(val('fCor').trim()),cambio:val('fCambio'),km_atual:num('fKm'),media_km_mes:num('fMedia')};
  if(!dados.cliente_id){ toast('Escolha o cliente'); return; }
  if(!dados.modelo&&!dados.placa){ toast('Informe placa ou modelo'); return; }
  if(dados.placa){ const jaV=acharVeiculoPorPlaca(dados.placa,id||null); if(jaV){ const dono=getCliente(jaV.cliente_id); toast('Já existe um carro com a placa '+dados.placa+(dono?(' ('+dono.nome+')'):'')+' — abrindo a ficha existente.'); closeModal(); go('veiculo',jaV.id); return; } }
  if(id){ Object.assign(getVeiculo(id),dados); autoResolveLead(dados.cliente_id,dados.placa); salvar(); closeModal(); refreshAtual(); toast('Veículo salvo'); }
  else{ const nv={id:uid(),...dados,entrevista:null,criado:Date.now()}; state.veiculos.push(nv); autoResolveLead(dados.cliente_id,dados.placa); salvar(); closeModal();
    go('veiculo',nv.id); openEntrevista(nv.id,true); toast('Veículo cadastrado'); }
}
function autoResolveLead(cid,placa){ const c=getCliente(cid); if(c&&c.lead==='novo'&&placa&&placa.trim()){ c.lead=''; c.atualizado=Date.now(); toast('Cadastro completo — saiu da fila de prioridade'); } }
function delVeiculo(id){ if(!pode('excluir')){ toast('Sem permissão para excluir'); return; } const _v=getVeiculo(id);
  confirmar('Excluir o veículo e suas OS?', function(){ logAcao('Excluiu veículo', _v?((_v.placa||'')+' '+(_v.modelo||'')):'', '');
    state.ordens=state.ordens.filter(o=>o.veiculo_id!==id); state.veiculos=state.veiculos.filter(v=>v.id!==id);
    salvar(); closeModal(); goTab('veiculos'); toast('Veículo excluído'); }); }

/* FORM: ENTREVISTA */
/* --- Resumo da entrevista (exibição na ficha do veículo) --- */
function renderEntrevistaResumo(v){
  const e=v.entrevista||{};
  const geral=`<div class="kv">
    <span class="k">KM na entrada</span><span class="v">${e.km_atual?nfmt(e.km_atual)+' km':'—'}</span>
    <span class="k">Dono há</span><span class="v">${esc(e.dono_tempo||'—')}</span>
    <span class="k">Perfil</span><span class="v">${e.brief==='Corretiva'?'<span class="badge corr">Corretiva</span>':'<span class="badge prev">Preventiva</span>'}</span>
  </div>`;
  const f=fichaPrevencao(v.id); const stMap={};
  [['vencida',f.vencidos],['proxima',f.proximos],['emdia',f.emdia],['verificar',f.verificar]].forEach(([t,arr])=>(arr||[]).forEach(o=>{ stMap[o.nome]=t; }));
  const itens=(e.itens||[]).filter(i=>i.nome);
  const grupos=[...new Set(itens.map(i=>i.grupo||'Outros'))];
  const listaHtml=grupos.map(g=>{
    const linhas=itens.filter(i=>(i.grupo||'Outros')===g).map(i=>{
      const det=[i.km?nfmt(i.km)+' km':null, i.meses?('há '+i.meses+' m'):null].filter(Boolean).join(' · ');
      const venc = stMap[i.nome]==='vencida';
      let dir;
      if(venc){ dir=`<span style="color:var(--red); font-weight:700">⚠ VENCIDO${det?(' · '+det):''}</span>`; }
      else if(i.feito){ dir=`<span style="color:var(--green); font-weight:600">✓ feito${det?(' · '+det):''}</span>`; }
      else { dir=`<span style="color:var(--muted2)">não feito</span>`; }
      const nome = venc ? `<span style="color:var(--red); font-weight:700">${esc(i.nome)}</span>` : `<span>${esc(i.nome)}</span>`;
      return `<div class="ent-view"${venc?' style="background:var(--red-bg); margin:0 -8px; padding-left:8px; padding-right:8px; border-radius:6px"':''}>${nome}${dir}</div>`;
    }).join('');
    return `<div class="ent-grp">${esc(g)}</div>${linhas}`;
  }).join('');
  return geral + (listaHtml?`<div class="ent-box">${listaHtml}</div>`:'');
}

/* --- Formulário da entrevista (checklist feito / KM / meses + extras) --- */
let entFixos=[], entExtras=[];
function seedEntrevista(v){
  const salvos=(v.entrevista&&v.entrevista.itens)||[];
  const acharSalvo=nome=>salvos.find(s=>(s.nome||'').toLowerCase()===nome.toLowerCase());
  entFixos=ENTREVISTA_ITENS.map(base=>{ const s=acharSalvo(base.nome)||{};
    return {id:uid(),grupo:base.grupo,nome:base.nome,km_int:base.km,meses_int:base.meses,feito:!!s.feito,
      km:s.km!=null&&s.km!==''?String(s.km):'', meses:s.meses!=null&&s.meses!==''?String(s.meses):''}; });
  const nomesFixos=ENTREVISTA_ITENS.map(i=>i.nome.toLowerCase());
  const extrasSalvos=salvos.filter(s=>s.nome&&!nomesFixos.includes((s.nome||'').toLowerCase()));
  entExtras=extrasSalvos.map(s=>({id:uid(),nome:s.nome,feito:!!s.feito,km:s.km!=null&&s.km!==''?String(s.km):'', meses:s.meses!=null&&s.meses!==''?String(s.meses):''}));
  while(entExtras.length<ENTREVISTA_EXTRAS) entExtras.push({id:uid(),nome:'',feito:false,km:'',meses:''});
}
function entFixoRow(r){
  return `<label class="ent-row ${r.feito?'on':''}" data-id="${r.id}">
    <input type="checkbox" ${r.feito?'checked':''} onchange="setEntFixo('${r.id}','feito',this.checked)">
    <span class="en">${esc(r.nome)}</span>
    <input class="km" inputmode="numeric" placeholder="KM" value="${esc(r.km)}" oninput="setEntFixo('${r.id}','km',this.value)">
    <input class="km" inputmode="numeric" placeholder="meses" value="${esc(r.meses)}" oninput="setEntFixo('${r.id}','meses',this.value)"></label>`;
}
function entExtraRow(r){
  return `<div class="ent-row extra ${r.feito?'on':''}" data-id="${r.id}">
    <input type="checkbox" ${r.feito?'checked':''} onchange="setEntExtra('${r.id}','feito',this.checked)">
    <input class="nm" placeholder="Outro serviço" value="${esc(r.nome)}" oninput="setEntExtra('${r.id}','nome',this.value)">
    <input class="km" inputmode="numeric" placeholder="KM" value="${esc(r.km)}" oninput="setEntExtra('${r.id}','km',this.value)">
    <input class="km" inputmode="numeric" placeholder="meses" value="${esc(r.meses)}" oninput="setEntExtra('${r.id}','meses',this.value)"></div>`;
}
function renderEntItens(){
  const grupos=[...new Set(ENTREVISTA_ITENS.map(i=>i.grupo))];
  document.getElementById('entFixosBox').innerHTML=grupos.map(g=>
    `<div class="ent-grp">${esc(g)}</div>`+entFixos.filter(r=>r.grupo===g).map(entFixoRow).join('')
  ).join('');
  document.getElementById('entExtrasBox').innerHTML=entExtras.map(entExtraRow).join('');
}
function setEntFixo(id,k,v){ const r=entFixos.find(x=>x.id===id); if(!r) return; r[k]=v; if(k==='feito'){ const el=document.querySelector(`.ent-row[data-id="${id}"]`); if(el) el.classList.toggle('on',v); } }
function setEntExtra(id,k,v){ const r=entExtras.find(x=>x.id===id); if(!r) return; r[k]=v; if(k==='feito'){ const el=document.querySelector(`.ent-row[data-id="${id}"]`); if(el) el.classList.toggle('on',v); } }
function addEntExtra(){ entExtras.push({id:uid(),nome:'',feito:false,km:'',meses:''}); renderEntItens(); }

function openEntrevista(vid, primeira){ if(!pode('editar')){ toast('Sem permissão para editar'); return; }
  const v=getVeiculo(vid); const e=v.entrevista||{};
  seedEntrevista(v);
  const kmInicial = e.km_atual || v.km_atual || '';
  const briefOpts=BRIEF.map(b=>`<option ${b===(e.brief||'Preventiva')?'selected':''}>${b}</option>`).join('');
  openModal(`<h3>Ficha de entrada do veículo</h3><p class="sub">${primeira?'Primeira entrada — levantamento do que já foi feito no carro.':'Levantamento de manutenção do veículo.'}</p>
    <div class="grid2">
      <div class="field"><label>KM atual (na entrada)</label><input id="eKm" inputmode="numeric" value="${esc(kmInicial)}" placeholder="45000"></div>
      <div class="field"><label>Dono há quanto tempo</label><input id="eDono" value="${esc(e.dono_tempo||'')}" placeholder="Ex: 3 anos"></div>
    </div>
    <div class="field"><label>Brief de manutenção</label><select id="eBrief">${briefOpts}</select></div>
    <div class="section-label" style="margin-top:6px">Marque o que já foi feito · KM e há quantos meses</div>
    <div id="entFixosBox"></div>
    <div class="section-label" style="margin-top:14px"><span>Outros serviços</span><button class="btn sm ghost" onclick="addEntExtra()">+ linha</button></div>
    <div id="entExtrasBox"></div>
    <div class="form-actions" style="margin-top:16px"><button class="btn gold" onclick='saveEntrevista("${vid}")'>Salvar e gerar prevenção</button>
      <button class="btn ghost" onclick="closeModal()">${primeira?'Preencher depois':'Cancelar'}</button></div>`);
  renderEntItens();
}
function saveEntrevista(vid){
  const v=getVeiculo(vid);
  const kmDig=(val('eKm')||'').replace(/\D/g,'');
  const hojeISO=toISO(hoje());
  const conv=r=>{ const km=r.km?Number((''+r.km).replace(/\D/g,'')):''; const meses=r.meses?Number((''+r.meses).replace(/\D/g,'')):'';
    const data_feito = (meses!=='')?toISO(addMeses(hoje(),-meses)):''; return {km,meses,data_feito}; };
  const itens=[]
    .concat(entFixos.map(r=>{ const c=conv(r); return {grupo:r.grupo,nome:r.nome,km_int:r.km_int,meses_int:r.meses_int,feito:!!r.feito,km:c.km,meses:c.meses,data_feito:c.data_feito}; }))
    .concat(entExtras.filter(r=>(r.nome||'').trim()).map(r=>{ const c=conv(r); return {grupo:'Outros',nome:r.nome.trim(),feito:!!r.feito,km:c.km,meses:c.meses,data_feito:c.data_feito}; }));
  v.entrevista={data:hojeISO, km_atual:kmDig?Number(kmDig):'', dono_tempo:val('eDono').trim(), brief:val('eBrief'), itens};
  if(kmDig && (!v.km_atual||Number(kmDig)>Number(v.km_atual))) v.km_atual=Number(kmDig);
  salvar(); closeModal(); refreshAtual();
  const f=fichaPrevencao(vid);
  if(f.vencidos.length||f.proximos.length||f.verificar.length) openPrevencao(vid); else toast('Ficha salva');
}

/* ==================================================================
   FICHA DE PREVENÇÃO  (cruza a entrevista com os intervalos)
================================================================== */
function mesesEntreDatas(a,b){ return Math.round((b-a)/(86400000*30.44)); }

/* Mapeia o nome de um serviço (da OS ou da tabela) para um item de prevenção */
const PREV_MATCH=[
  {nome:'Troca de Óleo e Filtros', kws:['oleo e filtro','óleo e filtro','troca de oleo','troca de óleo','filtro de oleo','filtro de óleo']},
  {nome:'Óleo de Câmbio', kws:['oleo de cambio','óleo de câmbio','oleo do cambio','óleo do câmbio','oleo cambio']},
  {nome:'Óleo de Direção', kws:['direcao','direção']},
  {nome:'Líquido de Arrefecimento', kws:['arrefecimento','radiador','aditivo']},
  {nome:"Bomba D'água", kws:['bomba d','bomba de agua','bomba dagua','bomba dágua']},
  {nome:'Válvula Termostática', kws:['termostatica','termostática','valvula termost','válvula termost']},
  {nome:'Kit Correia Dentada', kws:['correia dentada']},
  {nome:'Kit Correia Auxiliar', kws:['correia auxiliar','correia acessorio','correia acessório','correia do alternador','correia poly','correia micro']},
  {nome:'Velas de Ignição', kws:['vela']},
  {nome:'Limpeza de Bicos', kws:['bico']},
  {nome:'Limpeza TBI e Sensores', kws:['tbi','corpo de borboleta','sensores']},
  {nome:'Discos e Pastilhas', kws:['pastilha','disco de freio','disco dianteiro']},
  {nome:'Lonas e Cubo de Freios', kws:['lona','cubo','tambor','freio traseiro']},
  {nome:'Fluido de Freio', kws:['fluido de freio']},
];
function prevNomeDeServico(nome){ const n=(nome||'').toLowerCase(); for(const m of PREV_MATCH){ if(m.kws.some(k=>n.includes(k))) return m.nome; } return null; }

/* Busca a troca mais recente de um item: cruza a entrevista com as ordens de serviço.
   Uma OS mais nova renova o prazo; se nunca foi feito, retorna null (fica para inspecionar). */
function ultimaTrocaPrev(v, prevNome){
  const cands=[];
  const e=v.entrevista;
  if(e&&e.itens){ const it=e.itens.find(i=>i.nome===prevNome); if(it&&it.feito&&(it.km||it.data_feito)) cands.push({km:it.km||null,data:it.data_feito||null,origem:'Entrada'}); }
  ordensDe(v.id).forEach(o=>{ if(!osExecutada(o)) return; (o.itens||[]).forEach(i=>{ if(prevNomeDeServico(i.nome)===prevNome) cands.push({km:o.km||null,data:o.data||null,origem:'OS'}); }); });
  if(!cands.length) return null;
  cands.sort((a,b)=>{ if(a.data&&b.data) return b.data.localeCompare(a.data); if(a.data) return -1; if(b.data) return 1; return (b.km||0)-(a.km||0); });
  return cands[0];
}
function prevCalc(v, base, last){
  const kmAtual=Number(v.km_atual)||0;
  const o={nome:base.nome, kmInt:base.km||0, mesesInt:base.meses||0, last, nextKm:null, nextDate:null, faltamKm:null, faltamMeses:null, st:'verificar'};
  if(!last) return o;
  if(o.kmInt>0 && last.km){ o.nextKm=Number(last.km)+o.kmInt; o.faltamKm=o.nextKm-kmAtual; }
  if(o.mesesInt>0 && last.data){ o.nextDate=addMeses(parseISO(last.data),o.mesesInt); o.faltamMeses=mesesEntreDatas(hoje(),o.nextDate); }
  if(o.faltamKm==null && o.faltamMeses==null) return o;
  const venc=(o.faltamKm!=null&&o.faltamKm<0)||(o.faltamMeses!=null&&o.faltamMeses<0);
  const prox=(o.faltamKm!=null&&o.faltamKm<=1500)||(o.faltamMeses!=null&&o.faltamMeses<=1);
  o.st=venc?'vencida':(prox?'proxima':'emdia'); return o;
}
function regraDaBasePrev(base){
  const bn=(base.nome||'').toLowerCase();
  let r=(state.regras||[]).find(x=>(x.nome||'').toLowerCase()===bn);
  if(!r) r=(state.regras||[]).find(x=>prevNomeDeServico(x.nome)===base.nome);
  return r;
}
function fichaPrevencao(vid){
  const v=getVeiculo(vid); const r={vencidos:[],proximos:[],emdia:[],verificar:[]};
  ENTREVISTA_ITENS.forEach(base=>{
    const rg=regraDaBasePrev(base);
    const baseEf={ nome:base.nome,
      km:(rg && Number(rg.km)>0) ? Number(rg.km) : (base.km||0),
      meses:(rg && Number(rg.meses)>0) ? Number(rg.meses) : (base.meses||0) };
    const last=ultimaTrocaPrev(v, base.nome);
    const o=prevCalc(v, baseEf, last);
    o.situacao=(v.inspecao&&v.inspecao[base.nome])||null;
    if(o.st==='vencida') r.vencidos.push(o); else if(o.st==='proxima') r.proximos.push(o); else if(o.st==='emdia') r.emdia.push(o); else r.verificar.push(o);
  });
  return r;
}
function faltaTxt(o){ const p=[];
  if(o.faltamKm!=null) p.push(o.faltamKm<0?`${nfmt(-o.faltamKm)} km atrás`:`faltam ${nfmt(o.faltamKm)} km`);
  if(o.faltamMeses!=null) p.push(o.faltamMeses<0?`${-o.faltamMeses} mês(es) atrás`:`${o.faltamMeses} mês(es)`);
  return p.join(' · ')||'sem dados de última troca'; }
function prevLinha(o){ const prox=[o.nextKm!=null?nfmt(o.nextKm)+' km':null, o.nextDate?fmtBR(o.nextDate):null].filter(Boolean).join(' ou ');
  const ult=o.last?('Última: '+(o.last.km?nfmt(o.last.km)+' km':'?')+(o.last.data?(' · '+fmtBR(parseISO(o.last.data))):'')+(o.last.origem==='OS'?' (OS)':'')):'Sem registro';
  return `<div class="row"><div class="main"><div class="t">${esc(o.nome)}</div>
    <div class="s">${ult}${prox?(' → próx.: '+prox):''}</div></div>
    <div style="text-align:right; font-size:var(--fs-sm); color:var(--muted)">${faltaTxt(o)}</div></div>`; }
const SITUACOES=['Ruim','Bom','Excelente'];
function prevVerificarLinha(vid,o){
  const btns=SITUACOES.map(s=>`<button class="rb ${s.toLowerCase()} ${o.situacao===s?'on':''}" onclick='setInspecao("${vid}","${esc(o.nome)}","${s}")'>${s}</button>`).join('');
  return `<div class="row"><div class="main"><div class="t">${esc(o.nome)}</div>
    <div class="s">${o.situacao?('Estado: '+o.situacao):'Sem registro — mecânico avalia'}</div></div>
    <div class="rate">${btns}</div></div>`;
}
let prevFiltro=null, prevVoltar=null;
function setInspecao(vid,nome,valor){ if(!pode('editar')){ toast('Sem permissão para editar'); return; } const v=getVeiculo(vid); v.inspecao||={}; v.inspecao[nome]=valor; salvar(); openPrevencao(vid, prevFiltro, prevVoltar); }
function renderPrevencaoResumo(vid){
  const v=getVeiculo(vid); const f=fichaPrevencao(vid);
  return `<div style="font-size:var(--fs-base); color:var(--muted); margin-bottom:10px">KM atual: <b style="color:var(--txt)">${v.km_atual?nfmt(v.km_atual)+' km':'—'}</b></div>
    <div class="stats3" style="margin-bottom:12px">
      <div class="stat red click" onclick='openPrevencao("${vid}","vencida")'><div class="n">${f.vencidos.length}</div><div class="l">Vencidos</div></div>
      <div class="stat amber click" onclick='openPrevencao("${vid}","proxima")'><div class="n">${f.proximos.length}</div><div class="l">Próximos</div></div>
      <div class="stat click" onclick='openPrevencao("${vid}","verificar")'><div class="n">${f.verificar.length}</div><div class="l">Verificar</div></div>
    </div><div class="form-actions"><button class="btn gold" onclick='openPrevencao("${vid}")'>Abrir ficha completa</button></div>`;
}
function montarTextoPrevencao(vid){
  const v=getVeiculo(vid); const c=getCliente(v.cliente_id); const f=fichaPrevencao(vid);
  let t=`*3M Centro Automotivo — Ficha de Prevenção*\n${nomeVeiculo(v)} · Placa ${v.placa||'—'}\nCliente: ${c?.nome||'—'}\nKM atual: ${v.km_atual?nfmt(v.km_atual)+' km':'—'}\n`;
  if(f.vencidos.length){ t+=`\n🔴 *Vencidos (recomendado trocar):*\n`+f.vencidos.map(o=>`• ${o.nome} (${faltaTxt(o)})`).join('\n')+'\n'; }
  if(f.proximos.length){ t+=`\n🟡 *Próximos (avaliar / agendar):*\n`+f.proximos.map(o=>`• ${o.nome} (${faltaTxt(o)})`).join('\n')+'\n'; }
  if(f.verificar.length){ t+=`\n🔎 *Inspecionar:*\n`+f.verificar.map(o=>`• ${o.nome}${o.situacao?(' — estado: '+o.situacao):''}`).join('\n')+'\n'; }
  return (t+linkManutencaoTxt()).trim();
}
function linkManutencaoTxt(){ const l=(state.config.link_manutencao||'').trim(); return l?`\n📄 Entenda a importância de cada item e os riscos de adiar:\n${l}\n`:''; }

/* ---- Argumentos internos (uso da equipe): técnico + palavras-gancho ---- */
const ARGUMENTOS={
 'Troca de Óleo e Filtros':{tec:'Óleo lubrifica, resfria e limpa; perde aditivos e satura de fuligem, e o filtro entope abrindo o by-pass (passa a circular óleo sujo).',risco:'Óleo velho vira borra e perde a película de proteção. O atrito e o calor sobem, desgastando anéis, mancais e o comando. O carro começa a "beber" óleo, perde força e bate pino. No limite, o motor funde (trava) — muitas vezes sem aviso, já na estrada. Aí não é mais troca de óleo: é retífica ou motor novo, que custa dezenas de vezes o valor de uma troca.',gancho:'"Óleo é o sangue do motor. Uma troca custa pouco; um motor fundido custa o preço de um motor novo. O senhor prefere gastar pouco agora ou muito depois?"'},
 'Óleo de Câmbio':{tec:'Lubrifica engrenagens; no automático comanda embreagens e pressão hidráulica. Degrada com o calor e satura de limalha.',risco:'Sem troca, o óleo perde a proteção e enche de partículas metálicas. Vêm os trancos, as trocas ásperas e o superaquecimento do câmbio. As embreagens internas (no automático) queimam e as engrenagens desgastam. Reformar um câmbio automático é um dos maiores orçamentos da oficina — costuma passar o valor de vários anos de manutenção somados.',gancho:'"O câmbio é a segunda peça mais cara do carro, depois do motor. Trocar o óleo é barato e evita uma reforma que assusta qualquer um."'},
 'Óleo de Direção':{tec:'Fluido hidráulico que protege a bomba e a caixa de direção; contamina, oxida e perde viscosidade.',risco:'Fluido velho e sujo vira lixa dentro do sistema. A bomba começa a roncar ao esterçar, o volante fica pesado e vaza pelos retentores. Ignorar leva à troca da bomba e/ou da caixa de direção — peças caras e com boa mão de obra.',gancho:'"Esse ronco quando vira o volante é o começo. Trocar o fluido agora é barato; trocar a bomba de direção, não."'},
 'Líquido de Arrefecimento':{tec:'Controla a temperatura, eleva o ponto de fervura e protege contra corrosão; o aditivo tem validade e perde a proteção.',risco:'Sem aditivo bom, o sistema corrói por dentro, forma borra e entope o radiador. A temperatura dispara e vem o superaquecimento — que empena o cabeçote, queima a junta e pode rachar o bloco. Um "ferver" na estrada facilmente vira o conserto mais caro do mês, várias vezes o preço do aditivo.',gancho:'"Esse líquido é o que segura o motor de ferver. Um galão de aditivo é troco perto de um cabeçote queimado."'},
 "Bomba D'água":{tec:'Faz o líquido de arrefecimento circular; rolamento e vedação têm vida útil e normalmente é trocada junto com a correia dentada.',risco:'Quando o rolamento cansa, ela vaza ou trava. Se travar, o motor superaquece em minutos; em muitos carros ela ainda arrasta a correia dentada — e aí junta superaquecimento com válvula amassada. Trocar depois significa abrir o motor de novo e pagar a mão de obra duas vezes.',gancho:'"Já que vamos abrir para a correia, trocar a bomba junto sai muito mais barato do que abrir tudo outra vez daqui a pouco."'},
 'Válvula Termostática':{tec:'Regula a temperatura de trabalho abrindo/fechando a passagem do líquido.',risco:'Travada fechada, o motor superaquece (risco de cabeçote). Travada aberta, ele trabalha frio: consome mais combustível todo mês, forma borra no óleo e desgasta mais rápido. Nos dois casos você paga — ou no conserto, ou no posto.',gancho:'"É uma peça barata que mexe no seu consumo todo mês e protege o motor. Não compensa deixar."'},
 'Kit Correia Dentada':{tec:'Sincroniza virabrequim e comando de válvulas; em motor interferente, a ruptura faz as válvulas baterem nos pistões.',risco:'A correia resseca e perde os dentes por dentro, sem dar sinal nenhum. Quando arrebenta com o motor girando, as válvulas amassam contra os pistões no mesmo instante — o motor "morre" na hora, muitas vezes na estrada. O conserto é abrir o cabeçote, trocar válvulas e retificar: um dos orçamentos mais altos que existem, muitas vezes o valor de vários kits de correia.',gancho:'"Essa é a peça que não avisa: se romper, quebra o motor por dentro. É o serviço número 1 para não adiar — trocar agora é uma fração do que custa depois."'},
 'Kit Correia Auxiliar':{tec:'Aciona alternador, direção e ar-condicionado; resseca, trinca e pode romper — às vezes atingindo a correia dentada.',risco:'Ressecada, ela estala e um dia arrebenta. Aí o carro fica sem carga na bateria (apaga no meio do caminho), sem direção assistida e sem ar. Se um pedaço enroscar, pode danificar a correia dentada e o estrago vira motor. É barata para trocar e cara de ignorar.',gancho:'"Ela é baratinha. Se romper na estrada, é reboque, carro parado e o dia perdido. Não vale o risco."'},
 'Velas de Ignição':{tec:'Geram a faísca da queima; o eletrodo desgasta, a folga aumenta e a queima passa a falhar.',risco:'Velas gastas fazem o carro falhar, perder força, tremer na lenta e engolir mais combustível. A queima ruim ainda sobrecarrega as bobinas e joga combustível não queimado no catalisador — que entope e "morre". Resultado: você troca velas (baratas) tarde demais e leva junto bobina e catalisador (caros).',gancho:'"Esse engasgo e esse consumo alto são as velas. Trocar agora é barato e ainda protege o catalisador, que é caro."'},
 'Limpeza de Bicos':{tec:'Os injetores acumulam verniz e carbono, alterando a vazão e o formato do jato de combustível.',risco:'Bico sujo pulveriza mal: marcha irregular, engasgos, perda de rendimento e consumo alto. Em casos piores, "lava" o cilindro com combustível e prejudica o óleo e o motor. Deixar entupir de vez leva à troca do jogo de bicos, bem mais cara que uma limpeza.',gancho:'"O carro está engasgando e bebendo mais? Uma limpeza resolve barato e você sente a diferença na hora."'},
 'Limpeza TBI e Sensores':{tec:'Corpo de borboleta (TBI) e sensores sujos alteram a entrada de ar e a leitura do motor.',risco:'Sujeira no TBI e nos sensores bagunça a marcha lenta (aquele "apagão" no sinal), acende a luz de injeção e aumenta o consumo. Ignorando, troca-se sensor por sensor à toa, quando muitas vezes uma limpeza resolveria — gasto desnecessário e carro ruim de dirigir.',gancho:'"Aquele apagão na lenta e a luzinha de injeção geralmente é sujeira. A limpeza é barata e evita trocar sensor sem precisar."'},
 'Pastilhas de Freio':{tec:'Fazem a frenagem dianteira por atrito; têm espessura mínima e, no fim, o suporte de metal ataca o disco.',risco:'Pastilha no fim significa freada mais longa — numa emergência, a diferença entre parar e bater. Quando o material acaba, o metal risca e empena o disco, e o serviço que era só pastilha (barato) passa a levar o disco junto. Ainda pode superaquecer e "cristalizar", perdendo eficiência.',gancho:'"Freio é o que para o carro e a sua família. Trocar a pastilha no ponto certo é barato e evita levar o disco junto. Ninguém quer descobrir isso numa freada de emergência."'},
 'Discos de Freio':{tec:'Superfície onde a pastilha atua; desgasta em espessura, cria rebarba e pode empenar com o calor.',risco:'Disco fino ou empenado faz o volante e o pedal tremerem na freada e aumenta muito a distância para parar. Rodar com pastilha acabada risca o disco de vez. Recuperar nem sempre é possível — vira troca, mais cara que se cuidasse junto com a pastilha.',gancho:'"Se a gente trata o disco junto com a pastilha, o freio volta a frear de verdade e o senhor não paga o disco duas vezes."'},
 'Lonas e Tambor (Traseiro)':{tec:'Freio traseiro a tambor; a lona se desgasta, reduz a eficiência e, no fim, o rebite/metal ataca o tambor.',risco:'Lona gasta deixa o freio traseiro fraco e o freio de mão sem segurar na ladeira — risco real de o carro descer sozinho. Quando o material acaba, danifica o tambor, e aí o serviço encarece bastante. Também desregula o equilíbrio de frenagem.',gancho:'"Freio de mão escorregando na subida é lona no fim. Regular e trocar agora é barato; deixar chegar no tambor sai caro e é perigoso."'},
 'Fluido de Freio':{tec:'É higroscópico: absorve umidade do ar, baixa o ponto de fervura e corrói pinças e o sistema ABS. Troca por tempo (~2 anos).',risco:'Com umidade, numa freada forte (descida, emergência) o fluido ferve e forma bolhas: o pedal "afunda" e o freio some justo na hora que você mais precisa. Além disso, a umidade corrói pinças, cilindros e o módulo de ABS por dentro — peças caras. É uma troca barata, a cada 2 anos, que literalmente salva vidas.',gancho:'"Esse fluido velho ferve numa freada forte e o pedal vai ao fundo. É barato trocar a cada 2 anos e protege até o ABS, que é caríssimo."'},
 'Filtro de Combustível':{tec:'Retém impurezas e água do combustível antes de chegar à bomba e aos bicos injetores.',risco:'Saturado, ele estrangula a alimentação: o carro perde força nas subidas, falha, "morre" em movimento e sobrecarrega a bomba de combustível. Sujeira que passa danifica os bicos. Um filtro barato adiado pode virar bomba de combustível e bicos — caros.',gancho:'"Esse filtro é barato e protege a bomba e os bicos, que são caros. Vale trocar no prazo para o carro não te deixar na mão."'},
 'Filtro de Ar do Motor':{tec:'Impede que poeira entre no motor; entope com o tempo e reduz o fluxo de ar.',risco:'Entupido, o motor "respira" mal: perde força, consome mais e a poeira que passa acelera o desgaste interno. Também suja o sensor de fluxo de ar, bagunçando a injeção.',gancho:'"Filtro de ar sujo é força a menos e combustível a mais. A troca é baratinha e o senhor sente o carro respirar melhor."'},
 'Amortecedores':{tec:'Controlam as oscilações da suspensão e mantêm o pneu no chão; vazam e perdem carga com o tempo.',risco:'Amortecedor gasto aumenta muito a distância de frenagem, faz o carro "flutuar" e balançar nas curvas e desgasta pneus, batentes e a coifa de forma irregular. É perda de estabilidade — risco em manobra de emergência e em pista molhada.',gancho:'"Amortecedor vencido tira a estabilidade e ainda come pneu. Trocar devolve segurança e protege os pneus, que também custam caro."'},
 'Kit Batente/Coifa':{tec:'A coifa protege a haste do amortecedor e o batente absorve os impactos fortes; ressecam e rasgam.',risco:'Sem essa proteção, terra e água atacam a haste e o amortecedor novo morre antes da hora. Batente ressecado deixa a suspensão bater "seco" no buraco e pode danificar a torre.',gancho:'"É uma peça baratinha que faz o amortecedor durar. Trocar junto é o que garante o serviço — sem isso, o amortecedor novo estraga rápido."'},
 'Bucha da Bandeja':{tec:'Fixa a bandeja da suspensão com amortecimento; a borracha rasga e cria folga.',risco:'Bucha rasgada gera aquele barulho ao passar em buraco e lombada, tira a precisão da direção e desregula a geometria — o que come pneu na borda. Ignorar transfere o desgaste para pivô, terminal e o próprio pneu.',gancho:'"Esse ruído em lombada é a bucha. Trocar é barato, tira o barulho, melhora a dirigibilidade e evita comer pneu."'},
 'Pivôs e Terminais':{tec:'Articulações da direção e suspensão; com folga, comprometem a precisão e a segurança; a coifa rompida acelera o desgaste.',risco:'Folga em pivô ou terminal deixa a direção "vaga", desgasta o pneu de forma irregular e, no pior caso, pode se soltar em movimento — perda de controle. É item de segurança, não só de conforto.',gancho:'"Pivô e terminal com folga é segurança da direção. Não dá para deixar folgar — além do risco, ainda come pneu."'},
 'Bieletas':{tec:'Ligam a barra estabilizadora à suspensão; com folga, batem e reduzem a estabilidade em curva.',risco:'Bieleta gasta faz aquele "toc-toc" seco em piso irregular e tira parte da estabilidade nas curvas. Barata, mas se ignorada transfere esforço para a barra e as buchas.',gancho:'"Aquele toc-toc seco é a bieleta. Peça baratinha que tira o barulho e devolve firmeza na curva."'},
 'Rodízio de Pneus':{tec:'Alterna a posição dos pneus para igualar o desgaste entre dianteiros e traseiros.',risco:'Sem rodízio, os dianteiros gastam muito antes e de forma irregular — você troca pneu com mais frequência e perde aderência (pior em chuva). É dinheiro jogado fora no pneu.',gancho:'"Fazendo o rodízio, seus pneus duram bem mais e gastam parelho. É economia direta no seu bolso."'},
 'Alinhamento e Balanceamento':{tec:'Alinhamento corrige a geometria das rodas; balanceamento elimina a vibração por peso desigual.',risco:'Desalinhado, o carro "puxa" para um lado e come o pneu na borda em poucos milhares de km. Desbalanceado, treme a direção em velocidade e castiga rolamentos e suspensão. Barato de ajustar, caro de ignorar (pneu + suspensão).',gancho:'"Se o carro puxa ou treme, é geometria. Ajustar é barato e faz o pneu durar o dobro — se não, o senhor troca pneu bem antes."'},
};
function abrirArgumentos(vid, filtro, voltarStatus){
  const v=getVeiculo(vid); const c=getCliente(v.cliente_id); const f=fichaPrevencao(vid);
  const mostra=t=>!filtro||filtro===t;
  let itens=[];
  if(mostra('vencida')) itens=itens.concat(f.vencidos.map(o=>({o,tag:'Vencido',cor:'#E5675C'})));
  if(mostra('proxima')) itens=itens.concat(f.proximos.map(o=>({o,tag:'Próximo',cor:'#E8B23A'})));
  if(mostra('verificar')) itens=itens.concat(f.verificar.map(o=>({o,tag:'Inspecionar',cor:'#9AA3AF'})));
  const cards = itens.length ? itens.map(({o,tag,cor})=>{
    const a=ARGUMENTOS[o.nome]||{tec:'Item de manutenção preventiva — recomende conforme o estado e o intervalo do fabricante.',risco:'Adiar a manutenção preventiva costuma transformar um serviço barato em um conserto caro e pode deixar o carro parado na hora errada.',gancho:'Reforce que manutenção no prazo evita quebras e custos bem maiores lá na frente.'};
    return `<div class="arg-card"><div class="arg-h"><b>${esc(o.nome)}</b> <span class="badge" style="border-color:${cor};color:${cor}">${tag}</span></div>
      <div class="arg-b"><span class="arg-lbl tec">O que é (técnico)</span><p>${esc(a.tec)}</p></div>
      <div class="arg-b"><span class="arg-lbl risco">Se não fizer</span><p>${esc(a.risco)}</p></div>
      <div class="arg-b"><span class="arg-lbl gan">Frase para fechar</span><p>${esc(a.gancho)}</p></div></div>`;
  }).join('') : '<div class="note empty-note">Nada pendente para argumentar aqui. 🎉</div>';
  openModal(`<h3>💡 Argumentos — uso interno</h3><p class="sub">${esc(nomeVeiculo(v))} · ${esc(c?.nome||'')} — como explicar a importância e fechar o serviço.</p>
    <button class="btn sm ghost" style="margin-bottom:12px" onclick='openPrevencao("${vid}",${filtro?`"${filtro}"`:'null'},${voltarStatus?`"${voltarStatus}"`:'null'})'>← Voltar</button>
    ${cards}
    <div class="form-actions" style="margin-top:14px"><button class="btn ghost" onclick="closeModal()">Fechar</button></div>`);
}
function openPrevencao(vid, filtro, voltarStatus){
  prevFiltro=filtro||null; prevVoltar=voltarStatus||null;
  const v=getVeiculo(vid); const c=getCliente(v.cliente_id); const f=fichaPrevencao(vid);
  const secao=(titulo,cor,arr)=>arr.length?`<div class="section-label" style="color:${cor}">${titulo} (${arr.length})</div><div class="rows">${arr.map(prevLinha).join('')}</div>`:'';
  const secaoVer=f.verificar.length?`<div class="section-label" style="color:var(--muted)">🔎 Inspecionar — mecânico avalia (${f.verificar.length})</div><div class="rows">${f.verificar.map(o=>prevVerificarLinha(vid,o)).join('')}</div>`:'';
  const mostra=t=>!filtro||filtro===t;
  const corpo = (mostra('vencida')?secao('🔴 Vencidos — trocar','var(--red)',f.vencidos):'')
    +(mostra('proxima')?secao('🟡 Próximos — avaliar','var(--amber)',f.proximos):'')
    +(mostra('verificar')?secaoVer:'')
    +(!filtro&&f.emdia.length?secao('🟢 Em dia','var(--green)',f.emdia):'');
  const zap=zapDoCliente(c);
  const rotulo=filtro==='vencida'?' · Vencidos':filtro==='proxima'?' · Próximos':filtro==='verificar'?' · Verificar':'';
  openModal(`<h3>Ficha de Prevenção${rotulo}</h3><p class="sub">${esc(nomeVeiculo(v))} · ${esc(v.placa||'')} · ${esc(c?.nome||'')}</p>
    ${prevVoltar?`<button class="btn sm ghost" style="margin-bottom:10px" onclick='abrirPrevGlobal("${prevVoltar}")'>← Voltar para a lista</button>`:''}
    <div class="km-badge">KM atual: <b>${v.km_atual?nfmt(v.km_atual)+' km':'—'}</b></div>
    <button class="btn" style="width:100%; justify-content:center; margin:8px 0 4px" onclick='abrirArgumentos("${vid}",${filtro?`"${filtro}"`:'null'},${prevVoltar?`"${prevVoltar}"`:'null'})'>💡 Como explicar ao cliente (uso interno)</button>
    ${filtro?`<button class="btn sm ghost" style="margin-bottom:12px" onclick='openPrevencao("${vid}",null,${prevVoltar?`"${prevVoltar}"`:'null'})'>ver tudo deste veículo</button>`:''}
    ${corpo||`<div class="note empty-note">Nada nesta categoria.</div>`}
    <div class="form-actions" style="margin-top:16px">
      ${zap?`<button class="btn green" onclick='window.open("https://wa.me/${zap}?text="+encodeURIComponent(montarTextoPrevencao("${vid}")),"_blank")'>Enviar ao cliente</button>`:''}
      <button class="btn" onclick='copiarTexto(montarTextoPrevencao("${vid}"))'>Copiar texto</button>
      <button class="btn ghost" onclick="closeModal()">Fechar</button></div>`);
}
function copiarTexto(t){ if(navigator.clipboard&&navigator.clipboard.writeText){ navigator.clipboard.writeText(t).then(()=>toast('Texto copiado')); } else { const ta=document.createElement('textarea'); ta.value=t; document.body.appendChild(ta); ta.select(); try{document.execCommand('copy'); toast('Texto copiado');}catch(e){toast('Copie manualmente');} ta.remove(); } }

/* ==================================================================
   FORM: ORDEM DE SERVIÇO
================================================================== */
let osItens=[], osFixoVeiculo=null, osEditIni=null; // osEditIni: como o editor abriu (para gravar só o que a pessoa mexeu)
/* Editar OS → ligar a peça a uma nota/estoque. A ligação é gravada na hora, como em Notas de compra → Destinar. */
let osFormId=null, osVinc=null;
function podeVincularOS(){ return pode('editar')&&pode('valores')&&!ehMecRestrito(); }
function normPeca(t){ return String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase(); }
const PECA_PALAVRAS_VAZIAS=new Set(['de','da','do','das','dos','com','para','em','un','und','pc','pcs']);
function tokensPeca(t){ return normPeca(t).split(/[^a-z0-9]+/).filter(x=>x.length>=2&&!PECA_PALAVRAS_VAZIAS.has(x)); }
// Nota de compra abrevia e o orçamento não ("PAST FREIO DIANT" × "Pastilha de freio dianteira"): o começo da palavra também conta.
function palavraParecida(a,b){ if(a===b) return 1; const c=a.length<=b.length?a:b, l=a.length<=b.length?b:a; return c.length>=3&&l.startsWith(c)?0.8:0; }
function semelhancaPeca(nome,texto){ const ts=tokensPeca(nome), cs=tokensPeca(texto); if(!ts.length) return 0;
  return ts.reduce((s,t)=>s+cs.reduce((m,c)=>Math.max(m,palavraParecida(t,c)),0),0)/ts.length; }
function osVincLinha(row){ if(!podeVincularOS()) return '';
  if(row._pend){ const p=row._pend; return `<div class="s" style="margin:0 0 8px;font-size:var(--fs-sm);color:var(--gold)">📦 Ao salvar a OS, sai do estoque: ${nfeQtd(p.qtde)} × ${esc(p.desc||'')} · ${p.nf?('NF '+esc(p.nf)):'sem nota'} · ${esc(p.forn||'—')} <a href="#" style="color:var(--red);margin-left:4px" onclick='event.preventDefault(); osPendTirar("${row.id}")'>tirar</a></div>`; }
  if(!osFormId) return '';
  if(!row._orig||!row._orig.id) return '<div class="hint" style="margin:0 0 8px;font-size:var(--fs-sm)">Salve a OS para buscar esta peça na nota ou no estoque.</div>';
  const q=parseInt(row.qtde)||1, ligada=itemOsVinculado(row._orig), falta=q-ligada;
  const orig=(row._orig.origens||[]).map(x=>`<div class="s" style="font-size:var(--fs-sm);color:var(--muted)">🔗 ${nfeQtd(x.qtde)} × ${esc(x.descricao||'')} · ${x.nf?('NF '+esc(x.nf)):'sem nota'} · ${esc(x.fornecedor||'—')} <a href="#" style="color:var(--red);margin-left:4px" onclick='event.preventDefault(); osVincDesfazer("${row.id}","${x.destino_id}")'>desfazer</a></div>`).join('');
  const aberto=osVinc&&osVinc.rowId===row.id;
  return `<div style="margin:0 0 8px">${orig}${falta>0?`<button type="button" class="btn sm ghost" onclick='osVincAbrir("${row.id}")'>${aberto?'Fechar busca':('🔗 Buscar peça em nota / estoque'+(ligada>0?(' (faltam '+nfeQtd(falta)+')'):''))}</button>`:''}<div id="vinc-${row.id}"></div></div>`; }
async function osVincAbrir(rowId){ if(osVinc&&osVinc.rowId===rowId){ osVinc=null; renderOsItens(); return; }
  osVinc={rowId,filtro:'',carregando:true,erro:''}; renderOsItens();
  const atual=osVinc; try{ await carregarNotasCompra(); }catch(e){ atual.erro=e.message||'falha'; }
  atual.carregando=false; if(osVinc===atual) osVincPainel(); }
function osVincPainel(){ if(!osVinc) return; const el=document.getElementById('vinc-'+osVinc.rowId); if(!el) return;
  if(osVinc.carregando){ el.innerHTML='<div class="note" style="margin-top:6px">Buscando peças…</div>'; return; }
  if(osVinc.erro){ el.innerHTML='<div class="note" style="margin-top:6px;color:var(--red)">Não foi possível carregar as notas: '+esc(osVinc.erro)+'</div>'; return; }
  el.innerHTML=`<div style="margin-top:6px;padding:8px;background:var(--bg2);border:1px solid var(--line2);border-radius:10px">
    <input id="vincBusca" autocomplete="off" placeholder="Outro nome, código, fornecedor ou nº da nota" value="${esc(osVinc.filtro)}" oninput="osVinc.filtro=this.value; osVincLista()">
    <div class="hint" style="margin:6px 0">Ao ligar, grava na hora, mesmo que você cancele a edição da OS.</div><div id="vincLista"></div></div>`;
  osVincLista(); }
function osVincCandidatos(row){ const q=normPeca(osVinc.filtro).trim(), termos=q.split(/\s+/).filter(Boolean), lista=[];
  ((notasCompra&&notasCompra.notas)||[]).forEach(n=>{ if(n.status!=='completa'&&n.status!=='manual') return;
    (n.itens||[]).forEach(i=>{ if(!(Number(i.saldo)>1e-9)) return; const texto=[i.descricao,i.codigo,i.peca_codigo].join(' ');
      if(termos.length){ const tudo=normPeca(texto+' '+(n.nome_emit||'')+' '+(n.numero||'')); if(!termos.every(t=>tudo.includes(t))) return; lista.push({n,i,nota:1}); return; }
      const nota=semelhancaPeca(row.nome,texto); if(nota>0) lista.push({n,i,nota}); }); });
  return lista.sort((a,b)=>b.nota-a.nota||String(b.n.dh_emi||'').localeCompare(String(a.n.dh_emi||''))).slice(0,30); }
function osVincLista(){ const el=document.getElementById('vincLista'); if(!el||!osVinc) return; const row=osItens.find(x=>x.id===osVinc.rowId); if(!row) return;
  const falta=Math.max(1,(parseInt(row.qtde)||1)-itemOsVinculado(row._orig||{})); const cands=osVincCandidatos(row);
  const titulo=osVinc.filtro.trim()?'Resultado da busca':`Parecidas com "${esc(row.nome||'')}"`;
  el.innerHTML=cands.length?`<div class="s" style="margin-bottom:4px"><b>${titulo}</b></div><div class="rows">${cands.map(({n,i})=>`<div class="row" style="flex-wrap:wrap"><div class="main"><div class="t">${esc(i.descricao||'')}</div>
      <div class="s">${n.historico?'📄 Nota (fora do estoque)':'📦 Em estoque'} · ${n.status==='manual'?'compra sem nota':('NF '+esc(n.numero||'—'))} · ${esc(n.nome_emit||'—')} · ${nfeFmtData(n.dh_emi)}${i.codigo?(' · cód. '+esc(i.codigo)):''}</div>
      <div class="s">${nfeQtd(i.saldo)} ${esc(i.unidade||'')} disponíveis · custo ${moneyFmt(nfeCustoParaOS(i,getOS(osFormId)))} cada</div></div>
      <div class="acts"><input id="vq-${i.id}" inputmode="decimal" title="Quantidade" style="width:60px" value="${nfeQtd(Math.min(falta,Number(i.saldo)))}"><button type="button" class="btn sm gold" onclick='osVincLigar(this,"${n.chave}","${i.id}")'>Ligar</button></div></div>`).join('')}</div>`
    :`<div class="note empty-note" style="margin:0">${osVinc.filtro.trim()?'Nada encontrado com essa busca.':'Nenhuma peça parecida com saldo. Tente outro nome na busca acima.'}</div>`; }
function osVincAtualizarLinha(row){ const o=getOS(osFormId); const it=o&&(o.itens||[]).find(x=>x.id===row.id); if(!it) return; row._orig=it; row.custo=(it.custo!=null&&it.custo!=='')?String(it.custo).replace('.',','):''; }
async function osVincLigar(btn,chave,itemId){ const row=osVinc&&osItens.find(x=>x.id===osVinc.rowId); if(!row) return;
  const qtde=parseFloat(String(val('vq-'+itemId)||'').replace(/\./g,'').replace(',','.')); if(!(qtde>0)){ toast('Informe a quantidade'); return; }
  btn.disabled=true; btn.textContent='Ligando…';
  try{ await registrarDestino(chave,itemId,osFormId,row.id,qtde); osVincAtualizarLinha(row);
    if((parseInt(row.qtde)||1)-itemOsVinculado(row._orig)<=0) osVinc=null;
    renderOsItens(); toast('Peça ligada à OS ✓'); carregarNotasCompra().catch(()=>{}); }
  catch(e){ btn.disabled=false; btn.textContent='Ligar'; toast('Não foi possível ligar: '+e.message); } }
async function osVincDesfazer(rowId,destId){ const row=osItens.find(x=>x.id===rowId); if(!row||!window.confirm('Desfazer esta ligação? A quantidade volta para a nota/estoque.')) return;
  try{ await fiscalPost('desfazer_destino',{id:destId}); const o=getOS(osFormId); const it=o&&(o.itens||[]).find(x=>x.id===rowId);
    if(it){ it.origens=(it.origens||[]).filter(x=>x.destino_id!==destId); recalcCustoItemOS(it); o.atualizado=Date.now(); salvar(); }
    logAcao('Desfez destino de peça', o&&o.codigo?('OS '+o.codigo):'OS', destId); osVincAtualizarLinha(row); renderOsItens(); toast('Ligação desfeita'); carregarNotasCompra().catch(()=>{}); }
  catch(e){ toast('Não foi possível desfazer: '+e.message); } }
function renderOsItens(){ const box=document.getElementById('osItensBox');
  const verCusto=pode('valores');
  box.innerHTML=osItens.map(row=>`<div class="os-item-wrap"><div class="os-row">
    <div class="os-serv combo">
      <input class="os-nome" data-item="${row.id}" autocomplete="off" placeholder="Peça/serviço — clique ▾ ou digite" value="${esc(row.nome)}" onkeydown="osItemEnter(event,'${row.id}')"
        oninput="comboInput('${row.id}',this.value)" onfocus="comboRender('${row.id}',this.value)" onblur="comboBlur('${row.id}')">
      <button type="button" class="combo-arrow" onmousedown="event.preventDefault(); comboToggle('${row.id}')">▾</button>
      <div class="combo-list" id="combo-${row.id}"></div>
    </div>
    <input class="os-qtd" inputmode="numeric" title="Quantidade" placeholder="Qtd" value="${esc(row.qtde||'1')}" oninput="setOsItem('${row.id}','qtde',this.value)" onkeydown="osItemEnter(event,'${row.id}')">
    <input class="os-val" inputmode="decimal" placeholder="Venda un. 0,00" value="${esc(row.valor)}" oninput="setOsItem('${row.id}','valor',this.value)" onkeydown="osItemEnter(event,'${row.id}')">
    <button class="rm" onclick="removeOsItem('${row.id}')">✕</button></div>
    ${verCusto?(row._orig&&(row._orig.origens||[]).length
      ?`<div class="os-custo-row"><span class="ocl">🔒 Custo da nota (un.)</span><input class="os-custo" readonly title="Peça ligada a nota de compra: o custo vem da nota" value="${esc(row.custo||'')}"><span class="os-lucro-mini" id="lucro-${row.id}"></span></div>`
      :`<div class="os-custo-row"><span class="ocl">🔒 Custo interno (un.)</span><input class="os-custo" inputmode="decimal" placeholder="R$ 0,00" value="${esc(row.custo||'')}" oninput="setOsItem('${row.id}','custo',this.value)"><span class="os-lucro-mini" id="lucro-${row.id}"></span></div>`):''}
    ${osVincLinha(row)}
  </div>`).join('');
  atualizaTotal(); calcOsPrevia(); atualizaLucroPecas(); osVincPainel(); }
function atualizaLucroPecas(){ if(!pode('valores')) return; let tv=0,tc=0;
  osItens.forEach(r=>{ const q=Number(r.qtde)||1; const v=moneyParse(r.valor)*q; const c=moneyParse(r.custo)*q; tv+=v; tc+=c;
    const el=document.getElementById('lucro-'+r.id); if(el){ const temCusto=(r.custo!==''&&r.custo!=null); const l=v-c; el.textContent=temCusto?('lucro '+moneyFmt(l)+(c>0?(' · '+Math.round((l/c)*100)+'% s/ custo'):'')):'informe o custo'; el.style.color=temCusto?(l>=0?'var(--green)':'var(--red)'):'var(--muted)'; } });
  const foot=document.getElementById('osLucroPecas'); if(foot){ const l=tv-tc; foot.innerHTML=moneyFmt(l)+(tc>0?(' <span style="font-size:var(--fs-sm);opacity:.85">('+Math.round((l/tc)*100)+'% sobre o custo)</span>'):''); foot.style.color=l>=0?'var(--green)':'var(--red)'; } }
function comboRender(id, filtro){
  const el=document.getElementById('combo-'+id); if(!el) return;
  const f=(filtro||'').trim().toLowerCase();
  const list=catalogoOS().filter(r=>!f || r.nome.toLowerCase().includes(f));
  const est=comboEstoque(id,filtro);
  if(!list.length&&!est){ el.innerHTML='<div class="combo-empty">Nada no catálogo nem no estoque com esse nome — pode digitar livremente ou usar "Cadastrar peça".</div>'; el.classList.add('open'); return; }
  el.innerHTML=est+list.slice(0,60).map(r=>`<div class="combo-opt" onmousedown="event.preventDefault(); comboPick('${id}',this.dataset.n)" data-n="${esc(r.nome)}">${esc(r.nome)}${r.preco?` <span class="combo-preco">${moneyFmt(r.preco)}</span>`:''}</div>`).join('');
  el.classList.add('open');
}
/* Ao digitar a peça na OS, mostra também o que tem no estoque (itens de nota de compra com saldo).
   Escolher um deles liga a peça à nota (nfe_destinos) e a quantidade sai do estoque. */
let comboNotasCarregando=false;
function comboEstoque(id,filtro){
  if(!podeVincularOS()) return '';
  const row=osItens.find(x=>x.id===id); if(!row||row._pend||(row._orig&&(row._orig.origens||[]).length)) return '';
  const termos=normPeca(filtro).trim().split(/\s+/).filter(t=>t.length>=2); if(!termos.length) return '';
  if(!notasCompra){ if(!comboNotasCarregando){ comboNotasCarregando=true;
      carregarNotasCompra().catch(()=>{}).finally(()=>{ comboNotasCarregando=false; const el=document.getElementById('combo-'+id); const r=osItens.find(x=>x.id===id);
        if(el&&el.classList.contains('open')&&r) comboRender(id,r.nome); }); }
    return '<div class="combo-empty">📦 Buscando no estoque…</div>'; }
  const lista=[];
  (notasCompra.notas||[]).forEach(n=>{ if((n.status!=='completa'&&n.status!=='manual')||n.historico||n.devolucao_forn) return;
    (n.itens||[]).forEach(i=>{ if(!(Number(i.saldo)>1e-9)) return;
      const texto=normPeca([i.descricao,i.codigo,i.peca_codigo].join(' ')); if(termos.every(t=>texto.includes(t))) lista.push({n,i}); }); });
  if(!lista.length) return '';
  lista.sort((a,b)=>String(b.n.dh_emi||'').localeCompare(String(a.n.dh_emi||'')));
  return `<div class="combo-empty" style="font-weight:600">📦 No estoque</div>`+lista.slice(0,8).map(({n,i})=>`<div class="combo-opt" onmousedown='event.preventDefault(); comboPickEstoque("${id}","${n.chave}","${i.id}")'>
    ${esc(i.descricao||'')}${i.codigo?` <span class="combo-preco">cód. ${esc(i.codigo)}</span>`:''}
    <div style="font-size:var(--fs-xs);color:var(--muted)">${nfeQtd(i.saldo)} ${esc(i.unidade||'')} no estoque · ${n.status==='manual'?'compra sem nota':('NF '+esc(n.numero||'—'))} · ${esc(n.nome_emit||'—')} · ${nfeFmtData(n.dh_emi)}${pode('valores')?(' · custo '+moneyFmt(nfeCustoParaOS(i,getOS(osFormId)))):''}</div></div>`).join('');
}
async function comboPickEstoque(id,chave,itemId){
  const r=osItens.find(x=>x.id===id); const n=notasCompra&&notasCompra.notas.find(x=>x.chave===chave); const i=n&&n.itens.find(x=>x.id===itemId); if(!r||!i) return;
  const el=document.getElementById('combo-'+id); if(el) el.classList.remove('open');
  const quer=parseInt(r.qtde)||1, saldo=Number(i.saldo)||0, qtde=Math.min(quer,saldo);
  r.nome=String(i.descricao||'').trim();
  const pc=(i.peca_id&&(state.pecas||[]).find(p=>p.id===i.peca_id))||pecaPorNome(r.nome);
  if(pc&&pc.preco&&!moneyParse(r.valor)) r.valor=String(pc.preco).replace('.',',');
  if(qtde<quer) toast('Só há '+nfeQtd(saldo)+' no estoque desta nota; a diferença você liga em outra.');
  const salvo=osFormId&&r._orig&&r._orig.id&&getOS(osFormId)&&(getOS(osFormId).itens||[]).some(x=>x.id===r.id);
  if(!salvo){ r._pend={chave,itemId,qtde,desc:i.descricao,nf:n.status==='manual'?'':n.numero,forn:n.nome_emit}; renderOsItens(); return; }
  try{ await registrarDestino(chave,itemId,osFormId,r.id,qtde); osVincAtualizarLinha(r); renderOsItens(); toast('Peça ligada à OS ✓ — saiu do estoque'); carregarNotasCompra().catch(()=>{}); }
  catch(e){ renderOsItens(); toast('Não foi possível ligar: '+e.message); }
}
function osPendTirar(id){ const r=osItens.find(x=>x.id===id); if(r) delete r._pend; renderOsItens(); }
// Depois de salvar a OS: grava as ligações escolhidas no estoque antes de a linha existir.
async function ligarPendentesOS(osid,rows){
  for(const row of rows){ const p=row._pend; const o=getOS(osid); const it=o&&(o.itens||[]).find(x=>x.id===row.id); if(!it) continue;
    try{ await registrarDestino(p.chave,p.itemId,osid,row.id,Math.min(p.qtde,Number(it.qtde)||1)); }
    catch(e){ toast('Não foi possível tirar do estoque "'+(p.desc||'')+'": '+e.message); } }
  carregarNotasCompra().catch(()=>{});
}
function comboToggle(id){ const el=document.getElementById('combo-'+id); if(!el) return; if(el.classList.contains('open')){ el.classList.remove('open'); } else { const r=osItens.find(x=>x.id===id); comboRender(id, ''); } }
function comboInput(id,v){ const r=osItens.find(x=>x.id===id); if(r) r.nome=v; calcOsPrevia(); comboRender(id,v); }
function comboBlur(id){ setTimeout(function(){ const el=document.getElementById('combo-'+id); if(el) el.classList.remove('open'); }, 180); }
function comboPick(id,nome){ const r=osItens.find(x=>x.id===id); if(r){ r.nome=nome; const p=pecaPorNome(nome); if(p&&p.preco&&!moneyParse(r.valor)) r.valor=String(p.preco).replace('.',','); } const el=document.getElementById('combo-'+id); if(el) el.classList.remove('open'); renderOsItens(); }
function setOsItem(id,k,v){ const r=osItens.find(x=>x.id===id); if(r) r[k]=v; if(k==='valor'||k==='qtde'){ atualizaTotal(); atualizaLucroPecas(); } else if(k==='custo'){ atualizaLucroPecas(); } else calcOsPrevia(); }
function addOsItem(){ osItens.push({id:uid(),nome:'',qtde:'1',valor:'',custo:''}); renderOsItens(); }
// Enter numa linha de peça do editor: confirma e já abre (ou pula para) a próxima linha.
function osItemEnter(ev,id){ if(ev.key!=='Enter'||ev.isComposing) return; ev.preventDefault();
  const k=osItens.findIndex(x=>x.id===id), r=osItens[k]; if(!r) return;
  if(!(r.nome||'').trim()){ toast('Informe a peça'); return; }
  const lista=document.getElementById('combo-'+id); if(lista) lista.classList.remove('open');
  let prox=osItens.slice(k+1).find(x=>!(x.nome||'').trim());
  if(!prox){ addOsItem(); prox=osItens[osItens.length-1]; }
  setTimeout(()=>{ const el=document.querySelector('#osItensBox .os-nome[data-item="'+prox.id+'"]'); if(el) el.focus(); },20); }
function togglePecaInline(){ const box=document.getElementById('pcInline'); if(!box) return;
  if(box.innerHTML){ box.innerHTML=''; return; }
  box.innerHTML=`<div class="peca-inline"><div class="grid2">
    <div class="field"><label>Nova peça / serviço</label><input id="pcNome" placeholder="Nome"></div>
    <div class="field"><label>Preço sugerido (opcional)</label><input id="pcPreco" inputmode="decimal" placeholder="0,00"></div></div>
    <div class="grid2">
      <div class="field"><label>KM de retorno (opcional)</label><input id="pcKm" inputmode="numeric" placeholder="ex: 10000"></div>
      <div class="field"><label>Prazo em meses (opcional)</label><input id="pcMeses" inputmode="numeric" placeholder="ex: 12"></div></div>
    <div class="hint" style="margin-bottom:6px">Preencha KM e/ou meses se esta peça/serviço deve <b>gerar retorno de revisão</b> para o cliente. Deixe em branco se for só um produto.</div>
    <div class="form-actions"><button class="btn sm green" onclick="salvarPecaCatalogo()">Salvar no catálogo</button>
      <button class="btn sm ghost" onclick="togglePecaInline()">Cancelar</button></div></div>`;
}
function salvarPecaCatalogo(){ const nome=tc(val('pcNome').trim()); if(!nome){ toast('Informe o nome'); return; }
  const preco=moneyParse(val('pcPreco'))||0; const km=num('pcKm')||0; const meses=num('pcMeses')||0;
  const jaRegra=(state.regras||[]).find(r=>r.nome.toLowerCase()===nome.toLowerCase());
  const jaPeca=pecaPorNome(nome);
  if(jaRegra){ jaRegra.preco=preco; if(km) jaRegra.km=km; if(meses) jaRegra.meses=meses; }
  else if(km>0 || meses>0){ const ordem=(state.regras||[]).reduce((m,r)=>Math.max(m,r.ordem||0),0)+1; state.regras.push({id:uid(),nome,km,meses,ordem,preco}); }
  else if(jaPeca){ jaPeca.preco=preco; }
  else { state.pecas.push({id:uid(),nome,preco,criado:Date.now()}); }
  salvar(); atualizarRegrasList();
  const geraRet = jaRegra || km>0 || meses>0;
  const b=document.getElementById('pcInline'); if(b) b.innerHTML=''; renderOsItens(); toast(geraRet?'Peça salva — vai gerar retorno ✓':'Peça salva (produto, sem retorno)'); }
function removeOsItem(id){ osItens=osItens.filter(x=>x.id!==id); renderOsItens(); }
function atualizaTotal(){ const pecas=osItens.reduce((s,i)=>s+moneyParse(i.valor)*(parseInt(i.qtde)||1),0);
  const mdo=(osMdo||[]).reduce((s,m)=>s+moneyParse(m.valor),0);
  const e1=document.getElementById('osTotal'); if(e1) e1.textContent=moneyFmt(pecas);
  const e2=document.getElementById('osTotalMdo'); if(e2) e2.textContent=moneyFmt(mdo);
  const e3=document.getElementById('osTotalGeral'); if(e3) e3.innerHTML='<b>'+moneyFmt(pecas+mdo)+'</b>'; }
function regraPorNome(nome){ const n=(nome||'').trim().toLowerCase(); return state.regras.find(r=>r.nome.toLowerCase()===n); }
function calcOsPrevia(){
  const vid=osFixoVeiculo||val('osVeiculo'); const km=num('osKm'); const data=val('osData'); const box=document.getElementById('osPrevia');
  if(!box) return; const v=vid?getVeiculo(vid):null;
  const linhas=osItens.map(i=>({r:regraPorNome(i.nome)})).filter(x=>x.r);
  if(!v||!km||!data||!linhas.length){ box.style.display='none'; box.innerHTML=''; return; }
  box.style.display='block';
  box.innerHTML=`<div style="padding:6px 12px 4px; font-size:var(--fs-xs); color:var(--muted2); text-transform:uppercase; letter-spacing:.5px; font-weight:700">Retornos que serão gerados</div>`+
    linhas.map(({r})=>{ const p=previsao(v,r,km,data); const kmTxt=p.kmPrevisto!=null?nfmt(p.kmPrevisto)+' km':'só por tempo';
      return `<div class="pi"><span>${esc(r.nome)}</span><span><b>${fmtBR(p.dataPrevista)}</b> · ${kmTxt}</span></div>`; }).join('');
}
function novaOSchooser(){ if(!pode('editar')){ toast('Sem permissão para editar'); return; }
  openModal(`<h3>Nova ordem de serviço</h3><p class="sub">Como deseja abrir?</p>
    <div class="form-actions" style="flex-direction:column;align-items:stretch;gap:10px">
      <button class="btn gold" onclick="closeModal(); openAgendamento(null)">📅 Agendamento (serviço marcado para depois)</button>
      <button class="btn green" onclick="closeModal(); novaOSAqui()">🚗 Carro na oficina (aguardando orçamento)</button>
      <button class="btn ghost" onclick="descartarModal()">Cancelar</button></div>`);
}
function novaOSAqui(){ if(!state.veiculos.length){ toast('Cadastre um veículo primeiro'); goTab('veiculos'); return; } openOS(null,null); }

/* ---------- AGENDAMENTO (com pré-cadastro) ---------- */
function openAgendamento(id){ if(!pode('editar')){ toast('Sem permissão para editar'); return; }
  const o=id?getOS(id):null; const v=o?getVeiculo(o.veiculo_id):null; const c=v?getCliente(v.cliente_id):null;
  const clientesOpts=state.clientes.slice().sort((a,b)=>a.nome.localeCompare(b.nome)).map(cl=>`<option value="${cl.id}" ${c&&c.id===cl.id?'selected':''}>${esc(cl.nome)}</option>`).join('');
  const mecOpts=mecanicosAtivos().map(m=>`<option value="${m.id}" ${o&&o.mecanico_id===m.id?'selected':''}>${esc(m.nome)}</option>`).join('');
  openModal(`<h3>${id?'Editar agendamento':'Agendamento'}</h3><p class="sub">Marque o serviço. Cliente novo? Faça o pré-cadastro aqui mesmo.</p>
    <div class="field"><label>Cliente</label><select id="agCli" onchange="agCliChange()"><option value="">➕ Novo cliente (pré-cadastro)</option>${clientesOpts}</select></div>
    <div class="grid2"><div class="field"><label>Nome do cliente</label><input id="agNome" value="${esc(c?c.nome:'')}" placeholder="Nome"></div>
      <div class="field"><label>Telefone (WhatsApp)</label><input id="agTel" value="${esc(c?c.telefone1:'')}" inputmode="tel" placeholder="62 99999-8888"></div></div>
    <div id="agVeicWrap"></div>
    <div class="grid2"><div class="field"><label>Carro (modelo)</label><input id="agModelo" value="${esc(v?v.modelo:'')}" placeholder="Ex: Onix"></div>
      <div class="field"><label>Ano</label><input id="agAno" value="${esc(v?v.ano:'')}" inputmode="numeric" placeholder="2018"></div></div>
    <div class="field"><label>Prévia do problema / serviço</label><textarea id="agRec" rows="2" placeholder="O que será feito / relato do cliente">${o?esc(o.reclamacao):''}</textarea></div>
    <div class="grid2">${dtField('agData','date',(o&&o.agenda_data?o.agenda_data:toISO(hoje())),'Dia do agendamento')}
      ${dtField('agHora','time',(o&&o.agenda_hora?o.agenda_hora:''),'Hora')}</div>
    <div class="field"><label>Mecânico responsável</label><select id="agMec"><option value="">—</option>${mecOpts}</select></div>
    <div class="form-actions"><button class="btn gold" onclick='saveAgendamento(${id?`"${id}"`:'null'})'>Salvar agendamento</button>
      <button class="btn ghost" onclick="descartarModal()">Cancelar</button></div>`);
  agCliChange(true);
  if(o&&v){ const sel=document.getElementById('agVeic'); if(sel) sel.value=v.id; }
}
function agCliChange(init){ const cid=val('agCli'); const wrap=document.getElementById('agVeicWrap'); if(!wrap) return;
  if(cid){ const c=getCliente(cid);
    if(!init){ const n=document.getElementById('agNome'), t=document.getElementById('agTel'); if(n) n.value=c.nome||''; if(t) t.value=c.telefone1||''; }
    const vs=veiculosDe(cid);
    wrap.innerHTML=`<div class="field"><label>Veículo do cliente</label><select id="agVeic" onchange="agVeicChange()"><option value="">➕ Novo veículo</option>${vs.map(x=>`<option value="${x.id}">${esc(nomeVeiculo(x))} (${x.placa||'s/placa'})</option>`).join('')}</select></div>`;
  } else { wrap.innerHTML=''; }
}
function agVeicChange(){ const vid=val('agVeic'); if(!vid) return; const v=getVeiculo(vid); const m=document.getElementById('agModelo'), a=document.getElementById('agAno'); if(m) m.value=v.modelo||''; if(a) a.value=v.ano||''; }
function saveAgendamento(id){
  const cid=val('agCli'); const nome=tc(val('agNome').trim()); const tel=val('agTel').trim();
  const modelo=tc(val('agModelo').trim()); const ano=val('agAno').trim();
  const rec=val('agRec').trim(); const adata=val('agData'); const ahora=val('agHora'); const mec=val('agMec');
  if(!cid && !nome){ toast('Informe o nome do cliente'); return; }
  if(!adata){ toast('Informe o dia do agendamento'); return; }
  let cliente;
  if(cid){ cliente=getCliente(cid); if(nome) cliente.nome=nome; if(tel) cliente.telefone1=tel; cliente.atualizado=Date.now(); }
  else { cliente=normCliente({id:uid(),nome,tipo:'Preventiva',telefone1:tel,zap_num:'1',obs:'Cadastro via agendamento',criado:Date.now()}); state.clientes.push(cliente); }
  let veic; const vid=val('agVeic');
  if(vid){ veic=getVeiculo(vid); if(modelo) veic.modelo=modelo; if(ano) veic.ano=ano; veic.atualizado=Date.now(); }
  else { veic=normVeiculo({id:uid(),cliente_id:cliente.id,placa:'',modelo,ano,cor:'',km_atual:'',media_km_mes:'',cambio:'',entrevista:null,criado:Date.now()}); state.veiculos.push(veic); }
  const dados={veiculo_id:veic.id,data:adata,km:0,reclamacao:rec,obs_mecanico:'',obs_admin:'',itens:[],maodeobra:[],status:'agendamento',agenda_data:adata,agenda_hora:ahora,mecanico_id:mec};
  let osid;
  if(id){ Object.assign(getOS(id),dados); osid=id; } else { const novo={id:uid(),...dados,criado:Date.now()}; state.ordens.push(novo); osid=novo.id; }
  salvar(); closeModal(); osFiltroStatus='agendamento'; go('os',osid); toast('Agendamento salvo ✓');
}

function veicComboRender(filtro){
  const el=document.getElementById('veicComboList'); if(!el) return;
  const f=(filtro||'').trim().toLowerCase();
  let list=state.veiculos.slice();
  if(f) list=list.filter(v=>{ const c=getCliente(v.cliente_id); return ((c&&c.nome||'').toLowerCase().includes(f)) || ((v.placa||'').toLowerCase().includes(f)) || ((v.modelo||'').toLowerCase().includes(f)); });
  list=list.sort((a,b)=>{ const ca=getCliente(a.cliente_id), cb=getCliente(b.cliente_id); return ((ca&&ca.nome||'')).localeCompare((cb&&cb.nome||'')); }).slice(0,60);
  if(!list.length){ el.innerHTML='<div class="combo-empty">Nenhum veículo encontrado. Cadastre em Veículos.</div>'; el.classList.add('open'); return; }
  el.innerHTML=list.map(v=>{ const c=getCliente(v.cliente_id);
    return `<div class="combo-opt" onmousedown="event.preventDefault(); veicComboPick('${v.id}')"><span><b>${esc(c?.nome||'—')}</b> · ${esc(nomeVeiculo(v))}</span><span class="combo-preco">${esc(v.placa||'s/placa')}</span></div>`; }).join('');
  el.classList.add('open');
}
function veicComboBlur(){ setTimeout(function(){ const el=document.getElementById('veicComboList'); if(el) el.classList.remove('open'); }, 180); }
function veicComboPick(vid){ const v=getVeiculo(vid); if(!v) return; const c=getCliente(v.cliente_id);
  const hid=document.getElementById('osVeiculo'); if(hid) hid.value=vid;
  const bus=document.getElementById('osVeicBusca'); if(bus) bus.value=(c?.nome?c.nome+' — ':'')+nomeVeiculo(v)+' ('+(v.placa||'s/placa')+')';
  const sel=document.getElementById('osVeicSel'); if(sel) sel.innerHTML='✓ Dono: <b>'+esc(c?.nome||'—')+'</b> · '+esc(nomeVeiculo(v))+' · placa '+esc(v.placa||'s/placa');
  const el=document.getElementById('veicComboList'); if(el) el.classList.remove('open');
  calcOsPrevia();
}
function openOS(id, veiculoFixo){ if(!pode('editar')){ toast('Sem permissão para editar'); return; }
  if(!state.veiculos.length){ toast('Cadastre um veículo primeiro'); goTab('veiculos'); return; }
  const o=id?getOS(id):null; osFormId=o?id:null; osVinc=null; osFixoVeiculo = o?o.veiculo_id : (veiculoFixo||null);
  osItens = o?(o.itens||[]).map(i=>({id:i.id||uid(),_orig:i,nome:i.nome,qtde:i.qtde?String(i.qtde):'1',valor:i.valor?String(i.valor).replace('.',','):'',custo:(i.custo!=null&&i.custo!=='')?String(i.custo).replace('.',','):''})) : [{id:uid(),nome:'',qtde:'1',valor:'',custo:''}];
  osMdo = o?(o.maodeobra||[]).map(m=>({id:uid(),desc:m.desc||'',mecanico_id:m.mecanico_id||'',valor:m.valor?String(m.valor).replace('.',','):'',
    terc:!!m.terc,prestador:m.prestador||'',custo:m.custo?String(m.custo).replace('.',','):''})) : [];
  osMecRespPrev = o?(o.mecanico_id||''):'';
  osEditIni = o?{itens:JSON.stringify(osItens), mdo:JSON.stringify(osMdo), campos:{veiculo_id:o.veiculo_id||'', data:o.data||'', km:Number(o.km)||0, reclamacao:(o.reclamacao||'').trim(), obs_mecanico:(o.obs_mecanico||'').trim(), obs_admin:(o.obs_admin||'').trim(), obs_geral:(o.obs_geral||'').trim(), mecanico_id:o.mecanico_id||''}}:null;
  let veiculoCampo;
  if(osFixoVeiculo){ const v=getVeiculo(osFixoVeiculo); const c=getCliente(v.cliente_id);
    veiculoCampo=`<div class="field"><label>Veículo</label><div class="note">${esc((c?.nome||'')+' — '+nomeVeiculo(v)+' ('+(v.placa||'')+')')}</div><input type="hidden" id="osVeiculo" value="${osFixoVeiculo}"></div>`;
  } else {
    veiculoCampo=`<div class="field"><label>Veículo — busque por nome do dono, placa ou modelo</label>
      <div class="combo" style="position:relative">
        <input id="osVeicBusca" autocomplete="off" placeholder="Digite nome, placa ou modelo…" oninput="veicComboRender(this.value)" onfocus="veicComboRender(this.value)" onblur="veicComboBlur()">
        <div class="combo-list" id="veicComboList"></div></div>
      <input type="hidden" id="osVeiculo" value="" onchange="calcOsPrevia()">
      <div class="hint" id="osVeicSel" style="margin:6px 0 0">Nenhum veículo selecionado.</div></div>`;
  }
  openModal(`<h3>${id?'Editar OS':'Nova ordem de serviço'}</h3><p class="sub">Reclamação, laudo e serviços com valores.</p>
    ${veiculoCampo}
    <div class="grid2"><div class="field"><label>Data de entrada</label><input id="osData" type="date" value="${o?o.data:toISO(hoje())}" onchange="calcOsPrevia()"></div>
      <div class="field"><label>KM na entrada</label><input id="osKm" type="number" inputmode="numeric" value="${o?o.km:''}" placeholder="45000" oninput="calcOsPrevia()"></div></div>
    <div class="field"><label>Reclamação do cliente</label><textarea id="osRec" rows="2" placeholder="O que o cliente relatou / motivo da vinda">${o?esc(o.reclamacao):''}</textarea></div>
    <div class="field"><label>Observação do mecânico (laudo)</label><textarea id="osMec" rows="2" placeholder="Diagnóstico e outros problemas encontrados">${o?esc(o.obs_mecanico):''}</textarea></div>
    <div class="field"><label>Observação interna da administração (não sai na impressão)</label><textarea id="osAdm" rows="2" placeholder="Anotações internas sobre o veículo/cliente">${o?esc(o.obs_admin):''}</textarea></div>
    <div class="field" ${ehMecRestrito()?'style="display:none"':''}><label>Observação geral (sai na OS impressa)</label><textarea id="osGeral" rows="3" placeholder="Compromisso do cliente, ciência de algo do carro…">${o?esc(o.obs_geral||''):''}</textarea></div>
    <div class="field"><label>Mecânico responsável</label><select id="osMecResp" onchange="osMecRespChange()"><option value="">—</option>${mecanicosAtivos().map(m=>`<option value="${m.id}" ${o&&o.mecanico_id===m.id?'selected':''}>${esc(m.nome)}</option>`).join('')}</select><div class="hint" style="margin:4px 0 0">Ao escolher, todas as mãos de obra já ficam com esse mecânico. Você pode trocar linha por linha se outro fez o serviço.</div></div>
    <div class="field" style="margin-bottom:8px"><label>Peças / produtos — informe quantidade e valor unitário</label></div>
    <div id="osItensBox"></div>
    <button class="btn sm ghost" onclick="addOsItem()">+ Adicionar peça</button>
    <button class="btn sm ghost" onclick="togglePecaInline()">🗂️ Cadastrar peça no catálogo</button>
    <div id="pcInline"></div>
    <div class="os-total"><span class="l">Valor de peças</span><span class="v" id="osTotal">R$ 0,00</span></div>
    ${pode('valores')?`<div class="os-total" style="border-top:1px dashed var(--line2);margin-top:2px;padding-top:6px"><span class="l" style="color:var(--muted)">🔒 Lucro em peças (interno)</span><span class="v" id="osLucroPecas" style="color:var(--green)">R$ 0,00</span></div>`:''}

    <div class="field" style="margin:16px 0 6px"><label>Mão de obra (com mecânico responsável)</label></div>
    <div id="osMdoBox"></div>
    <button class="btn sm ghost" onclick="addOsMdo()">+ Adicionar mão de obra</button>
    <div class="os-total"><span class="l">Valor de mão de obra</span><span class="v" id="osTotalMdo">R$ 0,00</span></div>
    <div class="os-total" style="border-top:1px solid var(--line2); margin-top:2px; padding-top:8px"><span class="l"><b>Valor total</b></span><span class="v" id="osTotalGeral"><b>R$ 0,00</b></span></div>

    <div class="prev-list" id="osPrevia"></div>
    <div class="hint" style="margin:12px 0 0">A ordem fica em <b>Aguardando orçamento</b>. Depois: <b>Aprovado</b> → Em andamento (onde você lança pagamentos e finaliza); <b>Rejeitar</b> → Rejeitado. Ao <b>Finalizar</b>, vira Executado e gera os retornos. Peças com nome da Tabela de Revisões geram o retorno automático.</div>
    <div class="form-actions" style="margin-top:14px"><button class="btn green" onclick='saveOS(${id?`"${id}"`:'null'})'>Salvar ordem</button>
      <button class="btn ghost" onclick="descartarModal()">Cancelar</button></div>`);
  renderOsItens(); renderOsMdo();
}
let osMdo=[];
function mecanicosAtivos(){ return (state.mecanicos||[]).filter(m=>m.ativo!==0 && m.ativo!==false).sort((a,b)=>a.nome.localeCompare(b.nome)); }
function renderOsMdo(){ const box=document.getElementById('osMdoBox'); if(!box) return;
  const mecs=mecanicosAtivos();
  if(!osMdo.length){ box.innerHTML=`<div class="hint" style="margin:0 0 6px">Nenhuma mão de obra lançada.${mecs.length?'':' <b>Cadastre mecânicos</b> em Configuração → Mecânicos para poder atribuir.'}</div>`; atualizaTotal(); return; }
  const opts=mecs.map(m=>`<option value="${m.id}">${esc(m.nome)}</option>`).join('');
  const verCusto=pode('valores');
  const prestadores=[...new Set([...(state.fornecedores||[]).map(f=>f.nome),...(state.ordens||[]).flatMap(o=>(o.maodeobra||[]).filter(m=>m.terc&&m.prestador).map(m=>m.prestador))].filter(Boolean))];
  box.innerHTML=`<datalist id="prestadoresDL">${prestadores.map(n=>`<option value="${esc(n)}">`).join('')}</datalist>`+osMdo.map(row=>`<div class="os-item-wrap"><div class="mdo-row">
    <div class="os-serv">
      <input placeholder="Descrição da mão de obra (opcional)" value="${esc(row.desc)}" oninput="setOsMdo('${row.id}','desc',this.value)">
      ${row.terc
        ?`<input list="prestadoresDL" placeholder="Prestador (ex.: Retífica Ricardo)" value="${esc(row.prestador)}" oninput="setOsMdo('${row.id}','prestador',this.value)">`
        :`<select onchange="setOsMdo('${row.id}','mecanico_id',this.value)"><option value="">Mecânico responsável…</option>${opts}</select>`}
      <label style="display:flex;gap:8px;align-items:center;font-size:var(--fs-sm);color:var(--muted);cursor:pointer;margin:0"><input type="checkbox" style="width:16px;height:16px;flex:none;margin:0" ${row.terc?'checked':''} onchange="setOsMdoTerc('${row.id}',this.checked)"><span>🏭 Terceirizado (alinhamento, retífica…) — não gera comissão</span></label>
    </div>
    <input class="os-val" inputmode="decimal" placeholder="${row.terc?'Cobrado R$':'M.O. R$'}" value="${esc(row.valor)}" oninput="setOsMdo('${row.id}','valor',this.value)">
    <button class="rm" onclick="removeOsMdo('${row.id}')">✕</button></div>
    ${row.terc&&verCusto?`<div class="os-custo-row"><span class="ocl">🔒 Pago ao terceiro</span><input class="os-custo" inputmode="decimal" placeholder="R$ 0,00" value="${esc(row.custo)}" oninput="setOsMdo('${row.id}','custo',this.value)"><span class="os-lucro-mini" id="lucroMdo-${row.id}"></span></div>`:''}
  </div>`).join('');
  box.querySelectorAll('.mdo-row select').forEach(sel=>{ const row=osMdo.find(r=>sel.getAttribute('onchange').includes(r.id)); if(row) sel.value=row.mecanico_id||''; });
  atualizaTotal(); osMdo.forEach(atualizaLucroTerc);
}
function atualizaLucroTerc(r){ const el=document.getElementById('lucroMdo-'+r.id); if(!el) return;
  const temCusto=r.custo!==''&&r.custo!=null; const l=moneyParse(r.valor)-moneyParse(r.custo);
  el.textContent=temCusto?('lucro '+moneyFmt(l)):'informe quanto pagou'; el.style.color=temCusto?(l>=0?'var(--green)':'var(--red)'):'var(--muted)'; }
function setOsMdo(id,k,v){ const r=osMdo.find(x=>x.id===id); if(r) r[k]=v; if(k==='valor') atualizaTotal(); if(r&&(k==='valor'||k==='custo')) atualizaLucroTerc(r); }
function setOsMdoTerc(id,on){ const r=osMdo.find(x=>x.id===id); if(!r) return; r.terc=on; if(on) r.mecanico_id=''; else r.mecanico_id=val('osMecResp')||''; renderOsMdo(); }
let osMecRespPrev='';
function osMecRespChange(){ const novo=val('osMecResp')||''; osMdo.forEach(r=>{ if(!r.terc&&(!r.mecanico_id || r.mecanico_id===osMecRespPrev)) r.mecanico_id=novo; }); osMecRespPrev=novo; renderOsMdo(); }
function addOsMdo(){ if(!mecanicosAtivos().length){ toast('Cadastre mecânicos em Equipe → Funcionários'); } osMdo.push({id:uid(),desc:'',mecanico_id:(val('osMecResp')||''),valor:''}); renderOsMdo(); }
function removeOsMdo(id){ osMdo=osMdo.filter(x=>x.id!==id); renderOsMdo(); }
// Dados internos do item (nota de compra de onde veio a peça) que a edição da OS preserva.
function origemPecaOS(i){
  if(!pode('valores')||!(i.origens||[]).length) return '';
  return i.origens.map(x=>`<div class="s" style="color:var(--muted);font-size:var(--fs-sm)">🔒 ${x.peca_codigo?('<b>'+esc(x.peca_codigo)+'</b> · '):''}${esc(x.fornecedor||'—')} · ${x.nf?('NF '+esc(x.nf)):'sem nota'} de ${nfeFmtData(x.data)} · ${nfeQtd(x.qtde)} × ${moneyFmt(x.custo)} = ${moneyFmt((Number(x.qtde)||0)*(Number(x.custo)||0))}${i.custo_orcado!=null&&Number(i.custo_orcado)!==Number(x.custo)?(' <span title="custo do orçamento">(orçado '+moneyFmt(i.custo_orcado)+')</span>'):''}</div>`).join('');
}
// Custo de cada peça na visão interna: a soma das linhas fecha com "Custo das peças".
function custoPecaOS(i){
  if(!pode('valores')||ehMecRestrito()) return '';
  const q=Number(i.qtde)||1, c=Number(i.custo)||0, linha=t=>`<div class="s" style="color:var(--muted);font-size:var(--fs-sm)">🔒 ${t}</div>`;
  if((i.origens||[]).length){ const falta=q-itemOsVinculado(i), co=Number(i.custo_orcado)||0;
    return origemPecaOS(i)+(falta>0?linha(`${nfeQtd(falta)} sem nota × ${moneyFmt(co)} = ${moneyFmt(falta*co)}`):''); }
  return c>0?linha(`Custo lançado à mão: ${q} × ${moneyFmt(c)} = ${moneyFmt(q*c)}`):`<div class="s" style="color:var(--amber);font-size:var(--fs-sm)">🔒 Custo não lançado</div>`;
}
function extrasItemOS(o){ if(!o) return {}; const x={}; ['origens','custo_orcado','peca_id','peca_codigo','ncm'].forEach(k=>{ if(o[k]!==undefined) x[k]=o[k]; }); return x; }
function saveOS(id){
  const vid=osFixoVeiculo||val('osVeiculo'); const km=num('osKm'); const data=val('osData');
  if(!vid){ toast('Escolha o veículo'); return; }
  if(!data){ toast('Informe a data'); return; }
  const itens=osItens.filter(i=>(i.nome||'').trim()).map(i=>{ const nome=tc(i.nome.trim()); const r=regraPorNome(nome); const it={...extrasItemOS(i._orig),id:i.id||uid(),nome,qtde:parseInt(i.qtde)||1,valor:moneyParse(i.valor),custo:moneyParse(i.custo),regra_id:r?r.id:null};
    // Peça ligada a nota: o custo vem da nota (e a quantidade pode ter mudado), não do campo.
    if((it.origens||[]).length) recalcCustoItemOS(it);
    return it; });
  const maodeobra=osMdo.filter(m=>moneyParse(m.valor)>0).map(m=>m.terc
    ?{id:uid(),desc:tc((m.desc||'').trim()),mecanico_id:'',valor:moneyParse(m.valor),terc:true,prestador:tc((m.prestador||'').trim()),custo:moneyParse(m.custo)}
    :{id:uid(),desc:tc((m.desc||'').trim()),mecanico_id:m.mecanico_id||'',valor:moneyParse(m.valor)});
  const antigo=id?getOS(id):null;
  const dados={veiculo_id:vid,data,km:km||0,reclamacao:val('osRec').trim(),obs_mecanico:val('osMec').trim(),obs_admin:val('osAdm').trim(),obs_geral:val('osGeral').trim(),itens,maodeobra,mecanico_id:val('osMecResp')||'',
    status:antigo?osStatus(antigo):'aguardando', agenda_data:antigo?antigo.agenda_data:'', agenda_hora:antigo?antigo.agenda_hora:''};
  let osid;
  // Editor aberto há tempo: grava só o que a pessoa mexeu aqui; o resto fica como está agora (pode ter vindo de outro aparelho).
  if(id&&osEditIni){ if(JSON.stringify(osItens)===osEditIni.itens) delete dados.itens; if(JSON.stringify(osMdo)===osEditIni.mdo) delete dados.maodeobra;
    Object.keys(osEditIni.campos).forEach(k=>{ if(String(dados[k]??'')===String(osEditIni.campos[k]??'')) delete dados[k]; }); }
  if(id){ Object.assign(getOS(id),dados); osid=id; } else { const novo={id:uid(),...dados,criado:Date.now()}; state.ordens.push(novo); osid=novo.id; }
  const v=getVeiculo(vid); if(km&&(!v.km_atual||km>Number(v.km_atual))) v.km_atual=km;
  const pend=osItens.filter(i=>i._pend&&(i.nome||'').trim());
  salvar(); closeModal(); toast('Ordem salva ✓'); go('os',osid);
  if(pend.length) ligarPendentesOS(osid,pend);
}

/* ==================================================================
   REGRAS / CONFIG / BACKUP
================================================================== */
function renderRegras(){ document.getElementById('listaRegras').innerHTML=state.regras.map(r=>`<div class="row">
  <div class="main"><div class="t">${esc(r.nome)}</div><div class="s">${[r.km>0?nfmt(r.km)+' km':null,r.meses>0?r.meses+' meses':null].filter(Boolean).join(' ou ')||'—'}</div></div>
  <button class="btn sm ghost" onclick='openRegra("${r.id}")'>Editar</button></div>`).join(''); }
function openRegra(id){ if(!pode('editar')){ toast('Sem permissão para editar'); return; } const r=id?getRegra(id):{nome:'',km:'',meses:''};
  openModal(`<h3>${id?'Editar regra':'Nova regra'}</h3><p class="sub">Intervalo de repetição do serviço.</p>
    <div class="field"><label>Nome do serviço</label><input id="fRNome" value="${esc(r.nome)}" placeholder="Troca de óleo"></div>
    <div class="grid2"><div class="field"><label>Validade em KM (0 = ignora)</label><input id="fRKm" value="${esc(r.km)}" inputmode="numeric" placeholder="10000"></div>
      <div class="field"><label>Validade em meses (0 = ignora)</label><input id="fRMes" value="${esc(r.meses)}" inputmode="numeric" placeholder="12"></div></div>
    <div class="form-actions"><button class="btn gold" onclick='saveRegra(${id?`"${id}"`:'null'})'>Salvar</button>
      ${id&&pode('excluir')?`<button class="btn danger" onclick='delRegra("${id}")'>Excluir</button>`:''}
      <button class="btn ghost" onclick="descartarModal()">Cancelar</button></div>`); }
function saveRegra(id){ const nome=tc(val('fRNome').trim()),km=num('fRKm')||0,meses=num('fRMes')||0;
  if(!nome){ toast('Informe o nome'); return; } if(km<=0&&meses<=0){ toast('Preencha KM ou meses'); return; }
  if(id) Object.assign(getRegra(id),{nome,km,meses}); else state.regras.push({id:uid(),nome,km,meses});
  salvar(); document.getElementById('regrasList').innerHTML=state.regras.map(r=>`<option value="${esc(r.nome)}">`).join(''); closeModal(); renderRegras(); toast('Regra salva'); }
function delRegra(id){ if(!pode('excluir')){ toast('Sem permissão para excluir'); return; } const _r=state.regras.find(x=>x.id===id); confirmar('Excluir esta regra?', function(){ logAcao('Excluiu regra', _r?(_r.nome||''):'', ''); state.regras=state.regras.filter(r=>r.id!==id); salvar(); closeModal(); renderRegras(); toast('Regra excluída'); }); }

function carregarConfig(){ document.getElementById('cfgMsg').value=state.config.msg; document.getElementById('cfgJanela').value=state.config.janela_dias; document.getElementById('cfgMedia').value=state.config.media_km_mes_padrao; const l=document.getElementById('cfgLink'); if(l) l.value=state.config.link_manutencao||''; const rm=document.getElementById('cfgMsgReat'); if(rm) rm.value=state.config.msg_reativacao||CONFIG_PADRAO.msg_reativacao; const lb=document.getElementById('cfgMsgLib'); if(lb) lb.value=state.config.msg_liberado||CONFIG_PADRAO.msg_liberado; const rmv=document.getElementById('cfgReatMeses'); if(rmv) rmv.value=(state.config.reativacao_meses!=null&&state.config.reativacao_meses!=='')?state.config.reativacao_meses:'3'; montarCfgTabs(); cfgTab(cfgAtiva); }
let cfgAtiva='mensagens';
function montarCfgTabs(){
  const box=document.getElementById('cfgTabs'); if(!box) return;
  const abas=[['mensagens','Mensagens'],['backup','Backup']];
  box.innerHTML=abas.map(([k,r])=>`<button class="${k===cfgAtiva?'on':''}" onclick="cfgTab('${k}')">${r}</button>`).join('');
}
function cfgTab(k){
  if(k!=='mensagens'&&k!=='backup') k='mensagens';
  cfgAtiva=k; montarCfgTabs();
  document.querySelectorAll('[data-screen="config"] .cfg-panel').forEach(p=>p.style.display=p.dataset.cfg===k?'':'none');
}

/* ---- Tela Financeiro ---- */
let finAtiva='saldos';
function renderFinanceiroScreen(){
  const box=document.getElementById('finTabs'); if(!box) return;
  if(!ehAdmin()&&!pode('valores')){ box.innerHTML=''; document.querySelectorAll('[data-screen="financeiro"] .cfg-panel').forEach(p=>p.style.display='none'); const c=document.getElementById('caixaBox'); if(c){c.style.display='';c.closest('.cfg-panel').style.display='';c.innerHTML='<div class="note empty-note">Você não tem permissão para ver o Financeiro.</div>';} return; }
  finTab(finAtiva);
}
function finTab(k){
  const temSaldos=ehGestor();
  const temRel=ehAdmin()||pode('relatorios');
  const temFolha=ehAdmin()||pode('folha');
  const validas = [...(temSaldos?['saldos']:[]),'caixa',...(temRel?['relatorio']:[]),...(temFolha?['folha']:[])];
  if(!validas.includes(k)) k=validas[0];
  finAtiva=k;
  const box=document.getElementById('finTabs');
  const abas=[]; if(temSaldos) abas.push(['saldos','Saldos']); abas.push(['caixa','Caixa']); if(temRel) abas.push(['relatorio','Relatório']); if(temFolha) abas.push(['folha','Folha']);
  box.innerHTML=abas.map(([kk,r])=>`<button class="${kk===finAtiva?'on':''}" onclick="finTab('${kk}')">${r}</button>`).join('');
  document.querySelectorAll('[data-screen="financeiro"] .cfg-panel').forEach(p=>p.style.display=p.dataset.fin===k?'':'none');
  if(k==='saldos') renderSaldos();
  if(k==='caixa') renderCaixa();
  if(k==='relatorio') renderFinanceiro();
  if(k==='folha') renderFolha();
}

/* ---- Tela Equipe & Acessos ---- */
let eqAtiva='funcionarios';
function renderEquipe(){ eqTab(eqAtiva); }
function eqTab(k){
  if(!['funcionarios','acessos','perfis'].includes(k)) k='funcionarios';
  if((k==='acessos'||k==='perfis')&&!ehAdmin()) k='funcionarios';
  eqAtiva=k;
  const box=document.getElementById('eqTabs'); if(!box) return;
  const abas=[['funcionarios','Funcionários']]; if(ehAdmin()) abas.push(['acessos','Acessos ao sistema'],['perfis','Perfis']);
  box.innerHTML=abas.map(([kk,r])=>`<button class="${kk===eqAtiva?'on':''}" onclick="eqTab('${kk}')">${r}</button>`).join('');
  document.querySelectorAll('[data-screen="equipe"] .cfg-panel').forEach(p=>p.style.display=p.dataset.eq===k?'':'none');
  if(k==='funcionarios') renderMecanicos();
  if(k==='acessos') renderUsuariosAdmin();
  if(k==='perfis') renderPerfis();
}

/* ---- Tela Mais (menu) ---- */
function renderMais(){
  const box=document.getElementById('maisMenu'); if(!box) return;
  const item=(ic,t,s,onclick)=>`<div class="menu-item" onclick='${onclick}'><div class="menu-ic">${ic}</div><div class="menu-tx"><div class="t">${t}</div><div class="s">${s}</div></div><span class="chev">›</span></div>`;
  let h='';
  const secCad = telaLiberada('veiculos')||telaLiberada('regras')||telaLiberada('fornecedores');
  if(secCad){ h+=`<div class="lbl-sec-mais">Cadastros</div>`;
    if(telaLiberada('veiculos')) h+=item('🚗','Veículos','Frota dos clientes',`goTab("veiculos")`);
    if(telaLiberada('regras')) h+=item('🗓️','Tabela de Revisões','Prazos de retorno (km/meses)',`goTab("regras")`);
    if(telaLiberada('fornecedores')) h+=item('🏭','Fornecedores','Lojistas e fornecedores (CNPJ)',`goTab("fornecedores")`);
    if(telaLiberada('fornecedores')) h+=item('🧾',alertaCompras.novas?`Notas de compra <span class="nav-badge" style="background:var(--gold);color:#0C0E10">${alertaCompras.novas} nova${alertaCompras.novas>1?'s':''}</span>`:'Notas de compra','NF-e dos fornecedores (SEFAZ) e cadastro de peças',`goTab("notas_compra")`);
    if(telaLiberada('fornecedores')) h+=item('📦','Estoque de peças','O que sobrou das compras e de onde veio',`goTab("estoque")`);
    if(telaLiberada('fiscal')) h+=item('🧮','Fiscal','Regras das peças, notas, dados da empresa e certificado',`goTab("fiscal")`);
  }
  if(ehGestor()){
    h+=`<div class="lbl-sec-mais">Análise</div>`;
    h+=item('📊','Relatórios & Dashboard','Serviços, caixa, comparações e melhorias',`goTab("relatorios")`);
    if(!telaLiberada('fiscal')) h+=item('🧮','Simples (DAS)','Estimativa do imposto do mês',`goTab("fiscal")`);
  }
  if(telaLiberada('boletos')||telaLiberada('financeiro')){
    h+=`<div class="lbl-sec-mais">Recebimentos &amp; Pagamentos</div>`;
    h+=item('📄','Boletos a receber','Acompanhe e confirme os pagamentos',`goTab("boletos")`);
    h+=item('💸','Contas a Pagar','Boletos de fornecedores e vencimentos',`goTab("contas_pagar")`);
  }
  if(ehAdmin()||telaLiberada('acessos')||telaLiberada('config')){
    h+=`<div class="lbl-sec-mais">Equipe &amp; Acesso</div>`;
    h+=item('👥','Equipe','Funcionários e comissões'+((ehAdmin()||telaLiberada('acessos'))?' · acessos e perfis':''),`goTab("equipe")`);
    h+=item('📱','Área do Cliente','Convites e acessos dos clientes',`abrirAreaClienteInfo()`);
  }
  if(ehAdmin()||telaLiberada('config')||pode('auditoria')||pode('importar')){
    h+=`<div class="lbl-sec-mais">Sistema</div>`;
    if(ehAdmin()||pode('auditoria')) h+=item('🕵️','Registro de auditoria','Quem fez o quê e quando (exclusões etc.)',`goTab("auditoria")`);
    if(ehAdmin()) h+=item('🗑️','Lixeira','Recuperar o que foi excluído',`goTab("lixeira")`);
    if(ehAdmin()) h+=item('📝','Texto do termo de serviço','Modelo que o cliente lê e aceita pelo link',`abrirModeloTermo()`);
    if(ehAdmin()||pode('importar')) h+=item('📥','Importar clientes','Trazer base antiga (planilha)',`abrirImportarClientes()`);
    if(ehAdmin()||telaLiberada('config')) h+=item('⚙️','Configurações','Mensagens, textos e backup',`goTab("config")`);
  }
  box.innerHTML=h||'<div class="note empty-note">Sem itens disponíveis para o seu acesso.</div>';
}
function abrirAreaClienteInfo(){
  openModal(`<h3>Área do Cliente</h3><p class="sub">Portal onde o cliente acompanha o serviço e o histórico do carro.</p>
    <div class="panel"><p style="font-size:var(--fs-base);margin:0 0 6px">Para dar acesso a um cliente: abra a ficha dele em <b>Clientes</b> e toque em <b>📲 Enviar acesso</b>.</p>
    <p style="font-size:var(--fs-base);color:var(--muted);margin:0">O convite vai pelo WhatsApp dele; ele confirma CPF e WhatsApp e cria a senha.</p></div>
    <div class="form-actions"><button class="btn gold" onclick='closeModal();goTab("clientes")'>Ir para Clientes</button><button class="btn ghost" onclick="closeModal()">Fechar</button></div>`);
}

/* ---- Tela Serviços feitos (histórico) ---- */
let servBusca='', servFiltro='todos';
function renderServicos(pre){
  if(pre && typeof pre==='object'){ if(pre.busca!=null) servBusca=pre.busca; if(pre.filtro) servFiltro=pre.filtro; }
  const box=document.getElementById('servicosBox'); if(!box) return;
  const chips=[['todos','Todos'],['mes','Este mês'],['retornos','Retornos']];
  const q=(servBusca||'').trim().toLowerCase();
  const ini=competenciaAtualIni();
  let lista=soDoMec((state.ordens||[]).filter(o=>osStatus(o)==='executado'));
  const _restrServ=ehMecRestrito();
  if(servFiltro==='retornos') lista=lista.filter(o=>o.retorno_de);
  if(servFiltro==='mes') lista=lista.filter(o=>o.data && o.data>=ini);
  if(q) lista=lista.filter(o=>{ const v=getVeiculo(o.veiculo_id); const c=v?getCliente(v.cliente_id):null;
    const alvo=[(c&&c.nome)||'',(v&&v.placa)||'',(v&&v.modelo)||'',(o.itens||[]).map(i=>i.nome).join(' '),(o.maodeobra||[]).map(m=>m.desc).join(' ')].join(' ').toLowerCase();
    return alvo.includes(q); });
  lista.sort((a,b)=>String(b.data||'').localeCompare(String(a.data||'')));
  const cards=lista.slice(0,200).map(o=>{ const v=getVeiculo(o.veiculo_id); const c=v?getCliente(v.cliente_id):null;
    const serv=[...(o.itens||[]).map(i=>i.nome),...(o.maodeobra||[]).map(m=>m.desc).filter(Boolean)].slice(0,3).join(' · ');
    return `<div class="card srv" onclick='go("os","${o.id}")'>
      <div class="row"><div class="t">${esc(v?nomeVeiculo(v):'Veículo')}${v&&v.placa?` · ${esc(v.placa)}`:''}</div>${o.retorno_de?'<span class="badge cyan">Retorno</span>':'<span class="badge green">Concluído</span>'}</div>
      <div class="s">${esc((c&&c.nome)||'—')} · ${o.data?fmtBR(parseISO(o.data)):'—'}${o.km?(' · '+nfmt(o.km)+' km'):''}</div>
      ${serv?`<div class="s" style="margin-top:3px">${esc(serv)}</div>`:''}
      ${_restrServ?(!podeVerComissao()?'':`<div class="row" style="margin-top:6px"><span class="s">Sua mão de obra</span><span class="valor-tag" style="color:var(--green)">${moneyFmt((o.maodeobra||[]).filter(m=>m.mecanico_id===souMecanico()).reduce((s,m)=>s+(Number(m.valor)||0),0))}</span></div>`):`<div class="row" style="margin-top:6px"><span class="s">Total</span><span class="valor-tag" style="color:var(--green)">${moneyFmt(osTotal(o))}</span></div>`}
    </div>`; }).join('');
  box.innerHTML=`
    <div class="srv-search"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg>
      <input id="servBusca" placeholder="Buscar por cliente, placa ou peça…" value="${esc(servBusca)}" oninput="servBuscaInput(this.value)"></div>
    <div class="seg-chips">${chips.map(([k,r])=>`<button class="${k===servFiltro?'on':''}" onclick="servSetFiltro('${k}')">${r}</button>`).join('')}</div>
    <div class="hint" style="margin:2px 2px 10px">${lista.length} serviço(s) ${servFiltro==='mes'?'neste mês':servFiltro==='retornos'?'de retorno':'no total'}.</div>
    <div class="rows">${cards||emptyState('Nada encontrado','Ajuste a busca ou o filtro.')}</div>`;
}
let servBuscaT=null;
function servBuscaInput(v){ servBusca=v; clearTimeout(servBuscaT); servBuscaT=setTimeout(()=>{ const el=document.getElementById('servBusca'); const pos=el?el.selectionStart:null; renderServicos(); const e2=document.getElementById('servBusca'); if(e2){ e2.focus(); if(pos!=null) try{e2.setSelectionRange(pos,pos);}catch(_){} } },250); }
function servSetFiltro(k){ servFiltro=k; renderServicos(); }
function competenciaAtualIni(){ const d=hoje(); return toISO(new Date(d.getFullYear(), d.getMonth(), 1)); }

/* ---- Permissões ---- */
/* ===== PERFIS DE ACESSO (flexível) ===== */
const FLAGS_TELAS=[['painel','Painel'],['ordens','Ordens de serviço'],['clientes','Clientes'],['veiculos','Veículos'],['financeiro','Financeiro'],['saldos','Saldos (caixa e banco)'],['fornecedores','Fornecedores'],['fiscal','Fiscal (configuração, dados da empresa e certificado)'],['boletos','Boletos a receber'],['regras','Tabela de Revisões'],['config','Configurações'],['acessos','Gerenciar acessos'],['folha','Folha de pagamento'],['auditoria','Registro de auditoria']];
const FLAGS_ACOES=[['editar','Cadastrar / editar'],['excluir','Excluir registros'],['valores','Ver valores (R$)'],['liberar','Liberar carro'],['receber','Receber / finalizar OS'],['relatorios','Ver relatório de comissões'],['ver_comissao','Mecânico vê a própria mão de obra/comissão (R$)'],['reabrir','Reabrir / mudar status de OS'],['importar','Importar clientes'],['melhorar_ia','Melhorar observações com IA'],['emitir_nota','Emitir e cancelar nota fiscal']];
const FLAGS_MIDIA=[['midia_entrada','Fotos/vídeos da entrada'],['midia_problemas','Fotos/vídeos dos problemas']];
const TODAS_FLAGS=[...FLAGS_TELAS,...FLAGS_ACOES,...FLAGS_MIDIA,['modo_mec','Modo mecânico (vê só as OS dele)']].map(x=>x[0]);
function flagsAll(v){ const o={}; TODAS_FLAGS.forEach(k=>o[k]=v); return o; }
const PERFIS_PADRAO=[
  {id:'mecanico',nome:'Mecânico',icone:'🔧',sistema:true,flags:Object.assign(flagsAll(false),{ordens:true,editar:true,liberar:true,midia_entrada:true,midia_problemas:true,modo_mec:true})},
  {id:'atendente',nome:'Atendente',icone:'🧾',sistema:true,flags:Object.assign(flagsAll(false),{ver_comissao:true,painel:true,ordens:true,clientes:true,veiculos:true,financeiro:true,fornecedores:true,boletos:true,regras:true,editar:true,valores:true,liberar:true,receber:true,midia_entrada:true,midia_problemas:true,folha:true,relatorios:true,melhorar_ia:true,emitir_nota:true})},
  {id:'gestor',nome:'Gestor',icone:'👔',sistema:true,flags:Object.assign(flagsAll(false),{ver_comissao:true,painel:true,ordens:true,clientes:true,veiculos:true,financeiro:true,saldos:true,fornecedores:true,fiscal:true,boletos:true,regras:true,editar:true,excluir:false,valores:true,liberar:true,receber:true,midia_entrada:true,midia_problemas:true,folha:true,relatorios:true,reabrir:true,auditoria:true,importar:true,melhorar_ia:true,emitir_nota:true})},
  {id:'admin',nome:'Administrador',icone:'👑',sistema:true,flags:flagsAll(true)},
];
function getPerfis(){ if(!state.perfis||!Array.isArray(state.perfis)||!state.perfis.length){ state.perfis=PERFIS_PADRAO.map(p=>({...p,flags:{...p.flags}})); } return state.perfis; }
function carregarPerfis(){ try{ if(state.config&&state.config.perfis_json){ const arr=JSON.parse(state.config.perfis_json); if(Array.isArray(arr)&&arr.length) state.perfis=arr; } }catch(e){} getPerfis().forEach(p=>{ if(!p.flags) return; ['melhorar_ia','fiscal','emitir_nota'].forEach(k=>{ if(p.flags[k]===undefined) p.flags[k]=PERFIS_PADRAO.some(x=>x.id===p.id&&x.flags[k]); }); }); }
function salvarPerfis(){ state.config.perfis_json=JSON.stringify(getPerfis()); salvar(); }
function contaUsuariosPerfil(pid){ return (state.usuarios||[]).filter(u=>{ if(u.papel==='admin') return pid==='admin'; return (u.perfil||perfilPadraoLegado(u))===pid; }).length; }
function renderPerfis(){
  const box=document.getElementById('perfisBox'); if(!box) return;
  if(!ehAdmin()){ box.innerHTML='<div class="note empty-note">Somente o administrador.</div>'; return; }
  const rows=getPerfis().map(p=>{ const nOn=TODAS_FLAGS.filter(k=>p.flags[k]).length;
    return `<div class="row click" onclick='editarPerfil("${p.id}")'><div class="main"><div class="t">${p.icone||'👤'} ${esc(p.nome)}${p.id==='admin'?' <span class="badge rev">total</span>':''}</div><div class="s">${contaUsuariosPerfil(p.id)} pessoa(s) · ${nOn} permissão(ões) ligada(s)</div></div>${chev()}</div>`; }).join('');
  box.innerHTML=`<div class="hint" style="margin:2px 2px 12px">Cada acesso usa um perfil. Ligue/desligue o que cada perfil enxerga e faz. O <b>Administrador</b> tem tudo, sempre.</div>
    <div class="section-label"><span>Perfis de acesso</span><button class="btn sm gold" onclick="novoPerfil()">+ Novo perfil</button></div>
    <div class="rows">${rows}</div>`;
}
function editarPerfil(id){ const p=getPerfil(id); if(!p) return; const admin=(p.id==='admin');
  const grupo=(titulo,flags)=> `<div class="lbl-perfil">${titulo}</div><div class="grp-perfil">`+flags.map(([k,r])=>`<label class="tog-perfil"><span>${r}</span><input type="checkbox" data-flag="${k}" ${p.flags[k]?'checked':''} ${admin?'disabled':''}></label>`).join('')+`</div>`;
  openModal(`<h3>${admin?'Perfil: Administrador':(p.sistema?'Perfil: '+esc(p.nome):'Editar perfil')}</h3>
    ${admin?'<p class="sub">Acesso total. Não pode ser alterado, por segurança.</p>':`<div class="field"><label>Nome do perfil</label><input id="pfNome" value="${esc(p.nome)}" placeholder="Ex.: Caixa"></div>`}
    ${grupo('Telas que enxerga',FLAGS_TELAS)}
    ${grupo('Ações',FLAGS_ACOES)}
    ${grupo('Fotos e vídeos',FLAGS_MIDIA)}
    ${grupo('Modo',[['modo_mec','Modo mecânico (vê só as OS dele)']])}
    <div class="form-actions">${admin?'':`<button class="btn gold" onclick='salvarPerfil("${id}")'>Salvar perfil</button>`}${(!p.sistema)?`<button class="btn danger" onclick='excluirPerfil("${id}")'>Excluir</button>`:''}<button class="btn ghost" onclick="descartarModal()">${admin?'Fechar':'Cancelar'}</button></div>`);
}
function salvarPerfil(id){ const p=getPerfil(id); if(!p||p.id==='admin') return;
  const nome=(val('pfNome')||'').trim(); if(nome) p.nome=nome;
  document.querySelectorAll('[data-flag]').forEach(el=>{ p.flags[el.dataset.flag]=el.checked; });
  salvarPerfis(); closeModal(); renderPerfis(); toast('Perfil salvo ✓'); }
function novoPerfil(){ const base=getPerfil('atendente'); const id='p'+uid().slice(0,6); getPerfis().push({id,nome:'Novo perfil',icone:'👤', sistema:false, flags:{...(base?base.flags:flagsAll(false))}}); salvarPerfis(); editarPerfil(id); }
function excluirPerfil(id){ const p=getPerfil(id); if(!p||p.sistema){ toast('Perfis padrão não podem ser excluídos'); return; }
  confirmar('Excluir o perfil "'+p.nome+'"? Quem usava ele volta para Atendente.', function(){ state.perfis=getPerfis().filter(x=>x.id!==id); (state.usuarios||[]).forEach(u=>{ if(u.perfil===id) u.perfil='atendente'; }); salvarPerfis(); closeModal(); renderPerfis(); }); }
function getPerfil(id){ return getPerfis().find(p=>p.id===id); }
function ehSocioFuncById(mid){ return ehSocioFunc((state.mecanicos||[]).find(x=>x.id===mid)); }
function perfilPadraoLegado(u){ const mec=!!u.mecanico_id && modoMecRestrito(u.modo_mec); if(mec) return 'mecanico'; if(u.mecanico_id && ehSocioFuncById(u.mecanico_id)) return 'gestor'; return 'atendente'; }
function permAtual(){ if(!usuarioAtual) return flagsAll(false); if(usuarioAtual.papel==='admin') return flagsAll(true);
  let perf = usuarioAtual.perfil ? getPerfil(usuarioAtual.perfil) : null;
  if(!perf) perf = getPerfil(perfilPadraoLegado(usuarioAtual));
  return perf ? Object.assign(flagsAll(false),perf.flags) : flagsAll(false); }
function flag(k){ if(usuarioAtual && usuarioAtual.papel==='admin') return true; return !!permAtual()[k]; }
const PERMS=FLAGS_ACOES;
function permsPadrao(){ return {editar:true, excluir:false, valores:true, config:false}; }
function pode(perm){ if(!usuarioAtual) return false; if(usuarioAtual.papel==='admin') return true; return !!permAtual()[perm]; }
function telaLiberada(t){ return flag(t); }
function podeLiberar(){ return flag('liberar'); }
function podeLiberarOS(o){ if(!podeLiberar()) return false; if(ehMecanico()){ return !!souMecanico() && o && o.mecanico_id===souMecanico(); } return true; }
function podeReceber(){ return flag('receber'); }
function podeVerComissao(){ return flag('ver_comissao'); }
function podeMidiaEntrada(){ return flag('midia_entrada'); }
function podeMidiaProblemas(){ return flag('midia_problemas'); }
function aplicarPermissoesUI(){ document.body.classList.toggle('sem-valores', !pode('valores') && !ehMecanico()); document.body.classList.toggle('modo-mecanico', ehMecanico()); montarNav(); if(ehMecanico()){ osFiltroStatus='aguardando'; } iniciarInatividade(); }
let inatividadeTimer=null; const INATIVIDADE_MS=30*60*1000;
function resetInatividade(){ if(inatividadeTimer) clearTimeout(inatividadeTimer); if(!usuarioAtual) return;
  inatividadeTimer=setTimeout(function(){ if(usuarioAtual){ fazerLogout(); toast('Sessão encerrada por inatividade (30 min).'); } }, INATIVIDADE_MS); }
let inatividadeLigada=false;
function iniciarInatividade(){ if(!inatividadeLigada){ inatividadeLigada=true; ['click','keydown','touchstart','mousemove','scroll'].forEach(function(ev){ document.addEventListener(ev, resetInatividade, {passive:true}); }); } resetInatividade(); }
function salvarConfig(){ state.config.msg=document.getElementById('cfgMsg').value; state.config.janela_dias=num('cfgJanela')||30; state.config.media_km_mes_padrao=num('cfgMedia')||1000; const l=document.getElementById('cfgLink'); if(l) state.config.link_manutencao=l.value.trim(); const mr=document.getElementById('cfgMsgReat'); if(mr) state.config.msg_reativacao=mr.value; const lb=document.getElementById('cfgMsgLib'); if(lb) state.config.msg_liberado=lb.value; const rm=document.getElementById('cfgReatMeses'); if(rm){ const v=num('cfgReatMeses'); state.config.reativacao_meses=String(v===''?3:v); } salvar(); if(typeof refreshAtual==='function') refreshAtual(); toast('Ajustes salvos'); }
function exportar(){ const blob=new Blob([JSON.stringify(state,null,2)],{type:'application/json'}); const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='backup-oficina-'+toISO(hoje())+'.json'; a.click(); toast('Backup exportado'); }
function padronizarMaiusculas(){
  confirmar('Padronizar a escrita de TODOS os cadastros já existentes (nomes, endereços, peças, modelos)?\n\nRecomendado exportar um backup antes. Deseja continuar?', function(){
    let n=0;
    (state.clientes||[]).forEach(c=>{ const nn=tc(c.nome||''); if(nn!==c.nome){ c.nome=nn; n++; }
      ['rua','setor','cidade'].forEach(k=>{ if(c[k]){ const v=tc(c[k]); if(v!==c[k]){ c[k]=v; n++; } } });
      if(c.estado){ const uf=(c.estado||'').toUpperCase().slice(0,2); if(uf!==c.estado){ c.estado=uf; } }
      if(Array.isArray(c.contatos)) c.contatos.forEach(ct=>{ if(ct.nome){ const v=tc(ct.nome); if(v!==ct.nome){ ct.nome=v; n++; } } });
      // recompõe endereço
      if(c.rua||c.setor||c.cidade){ const partes=[c.rua]; if(c.numero) partes.push('nº '+c.numero); if(c.quadra) partes.push('Qd '+String(c.quadra).toUpperCase()); if(c.lote) partes.push('Lt '+String(c.lote).toUpperCase()); if(c.complemento) partes.push(c.complemento); if(c.setor) partes.push(c.setor); if(c.cidade) partes.push(c.cidade); c.endereco=partes.filter(Boolean).join(', '); }
      c.atualizado=Date.now();
    });
    (state.veiculos||[]).forEach(v=>{ ['modelo','cor'].forEach(k=>{ if(v[k]){ const nv=tc(v[k]); if(nv!==v[k]){ v[k]=nv; n++; } } }); if(v.placa){ const p=String(v.placa).toUpperCase(); if(p!==v.placa){ v.placa=p; } } v.atualizado=Date.now(); });
    (state.pecas||[]).forEach(p=>{ if(p.nome){ const nv=tc(p.nome); if(nv!==p.nome){ p.nome=nv; n++; } } });
    (state.regras||[]).forEach(r=>{ if(r.nome){ const nv=tc(r.nome); if(nv!==r.nome){ r.nome=nv; n++; } } });
    (state.mecanicos||[]).forEach(m=>{ ['nome','funcao'].forEach(k=>{ if(m[k]){ const nv=tc(m[k]); if(nv!==m[k]){ m[k]=nv; n++; } } }); });
    (state.ordens||[]).forEach(o=>{ (o.itens||[]).forEach(i=>{ if(i.nome){ const nv=tc(i.nome); if(nv!==i.nome){ i.nome=nv; n++; } } });
      (o.pecas_prev||[]).forEach(p=>{ if(p&&p.nome){ const nv=tc(p.nome); if(nv!==p.nome){ p.nome=nv; n++; } } }); });
    salvar(); closeModal(); refreshAtual(); toast('Padronização concluída — '+n+' campos ajustados ✓');
  }, 'Padronizar', 'gold');
}
function importar(ev){ const f=ev.target.files[0]; if(!f) return; const rd=new FileReader();
  rd.onload=()=>{ try{ const d=JSON.parse(rd.result); if(!d.clientes||!d.veiculos){ toast('Arquivo inválido'); return; }
    confirmar('Substituir TODOS os dados atuais por este backup?', function(){
      let db; if(d.ordens){ db=d; } else if(d.atendimentos){ db=upgradeV2toV3(d); } else if(d.servicos){ db=upgradeV2toV3(migrarV1toV2shape(d)); } else db={...novoBanco(),...d};
      db.config={...CONFIG_PADRAO,...(db.config||{})}; db.clientes.forEach(normCliente); db.veiculos.forEach(normVeiculo); db.ordens||=[];
      state=db; cacheSave(); montarNav(); goTab('painel'); toast('Enviando backup para a nuvem…');
      apiPost('replace',{clientes:state.clientes,veiculos:state.veiculos,ordens:state.ordens,regras:state.regras,usuarios:state.usuarios,mecanicos:state.mecanicos,caixa:state.caixa,pecas:state.pecas,fornecedores:state.fornecedores,config:state.config})
        .then(()=>sincronizar()).then(()=>toast('Backup importado')).catch(()=>toast('Falha ao enviar — verifique a conexão'));
    });
  }catch(e){ toast('Não foi possível ler o arquivo'); } }; rd.readAsText(f); ev.target.value=''; }
function limparTudo(){ confirmar('Apagar TODOS os dados da NUVEM? Sem volta.', function(){ confirmar('Tem certeza? Exporte um backup antes.', limparTudoConfirmado); }); }
function limparTudoConfirmado(){
  state=novoBanco(); cacheSave(); montarNav(); goTab('painel');
  apiPost('replace',{clientes:[],veiculos:[],ordens:[],regras:state.regras,usuarios:state.usuarios,mecanicos:state.mecanicos,caixa:state.caixa,pecas:state.pecas,fornecedores:state.fornecedores,config:state.config}).then(()=>sincronizar()).then(()=>toast('Dados apagados')).catch(()=>toast('Falha — verifique a conexão')); }

/* ==================================================================
   UI helpers
================================================================== */
function emptyState(t,s){ return `<div class="empty"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="9"/><path d="M12 8v4M12 16h.01" stroke-linecap="round"/></svg><p>${t}</p>${s?`<span>${s}</span>`:''}</div>`; }
let modalOpts={persist:false}, modalMinimizado=false, modalSaveBtn=null;
function openModal(html){
  const modal=document.getElementById('modal'); modal.innerHTML=html;
  document.getElementById('overlay').classList.remove('topo');
  document.getElementById('overlay').classList.add('open');
  modalMinimizado=false; esconderPill();
  const campo=modal.querySelector('input:not([type=hidden]):not([readonly]), textarea, select');
  modalOpts={persist:!!campo};
  modalSaveBtn=[...modal.querySelectorAll('.form-actions button')].find(b=>!b.classList.contains('ghost') && !/excluir|cancelar|fechar|voltar/i.test(b.textContent)) || null;
}
function closeModal(){ document.getElementById('overlay').classList.remove('open','topo'); modalMinimizado=false; modalOpts={persist:false}; modalSaveBtn=null; esconderPill(); const a=document.getElementById('askClose'); if(a) a.classList.remove('open'); }
function minimizarModal(){ document.getElementById('overlay').classList.remove('open'); modalMinimizado=true; mostrarPill(); }
function restaurarModal(){ if(!modalMinimizado) return; document.getElementById('overlay').classList.add('open'); modalMinimizado=false; esconderPill(); }
function mostrarPill(){ let p=document.getElementById('modalPill'); if(!p){ p=document.createElement('div'); p.id='modalPill'; p.className='modal-pill'; p.innerHTML='📝 Continuar cadastro'; p.onclick=restaurarModal; document.body.appendChild(p); } p.style.display='flex'; }
function esconderPill(){ const p=document.getElementById('modalPill'); if(p) p.style.display='none'; }
function descartarModal(){ if(modalOpts.persist){ mostrarAskClose(); } else { closeModal(); } }
function mostrarAskClose(){
  let a=document.getElementById('askClose');
  if(!a){ a=document.createElement('div'); a.id='askClose'; a.className='overlay'; document.body.appendChild(a); }
  a.innerHTML=`<div class="modal" style="max-width:360px"><h3>Salvar as alterações?</h3>
    <p class="sub">Você tem informações preenchidas neste cadastro.</p>
    <div class="form-actions" style="flex-direction:column;align-items:stretch;gap:8px">
      ${modalSaveBtn?`<button class="btn green" onclick="askSalvar()">💾 Salvar</button>`:''}
      <button class="btn danger" onclick="askDescartar()">🗑️ Descartar</button>
      <button class="btn ghost" onclick="askVoltar()">Voltar ao cadastro</button></div></div>`;
  a.classList.add('open');
}
function askVoltar(){ const a=document.getElementById('askClose'); if(a) a.classList.remove('open'); }
function askDescartar(){ const a=document.getElementById('askClose'); if(a) a.classList.remove('open'); closeModal(); }
function askSalvar(){ const a=document.getElementById('askClose'); if(a) a.classList.remove('open'); if(modalSaveBtn){ modalSaveBtn.click(); } else { closeModal(); } }
function confirmar(msg, onOk, okLabel, okClass){
  openModal(`<h3>Confirmar</h3><p class="sub" style="white-space:pre-line">${esc(msg)}</p>
    <div class="form-actions"><button class="btn ${okClass||'danger'}" id="__cfmOk">${esc(okLabel||'Confirmar')}</button>
      <button class="btn ghost" onclick="closeModal()">Cancelar</button></div>`);
  modalOpts={persist:false};
  const b=document.getElementById('__cfmOk'); if(b) b.onclick=function(){ closeModal(); setTimeout(function(){ if(onOk) onOk(); },40); };
}
document.getElementById('overlay').addEventListener('click',e=>{ if(e.target.id==='overlay'){ if(modalOpts.persist) minimizarModal(); else closeModal(); } });
document.addEventListener('keydown',e=>{ if(e.key!=='Escape') return;
  const ask=document.getElementById('askClose'); if(ask && ask.classList.contains('open')){ askVoltar(); return; }
  if(document.getElementById('overlay').classList.contains('open')){ if(modalOpts.persist) minimizarModal(); else closeModal(); } });
// Mensagem rápida no rodapé: fica mais tempo quanto maior o texto (2,4 s a 8 s).
let toastT; function toast(m){ const t=document.getElementById('toast'); t.textContent=m; t.classList.add('show'); clearTimeout(toastT); toastT=setTimeout(()=>t.classList.remove('show'),Math.min(8000,Math.max(2400,String(m||'').length*60))); }
/* ---- Janelas de aviso do sistema (no lugar das caixas cinza do navegador) ----
   Abrem por cima de qualquer janela, sem fechar o que a pessoa estava preenchendo.
   avisar(texto)                 → só OK
   perguntar(texto, {sim, nao})  → true / false
   pedirTexto(texto, {tipo, valor, ok}) → texto digitado, ou null se cancelar  */
let dlgFila=Promise.resolve();
function abrirDlg({titulo, texto, tipo, botoes, campo}){
  const vez=dlgFila.then(()=>new Promise(resolver=>{
    const ov=document.getElementById('dlgOverlay'), box=document.getElementById('dlg');
    const icone={erro:'⚠️',atencao:'⚠️',info:'ℹ️'}[tipo]||'';
    box.className='dlg '+(tipo||'');
    box.innerHTML=`<h3 id="dlgTitulo">${icone?'<span aria-hidden="true">'+icone+'</span>':''}${esc(titulo||'Aviso')}</h3><div class="dlg-texto" id="dlgTexto">${esc(texto||'')}</div>
      ${campo?`<input id="dlgCampo" type="${campo.tipo==='password'?'password':'text'}" autocomplete="${campo.tipo==='password'?'new-password':'off'}" value="${esc(campo.valor||'')}" ${campo.somenteLeitura?'readonly':''}>`:''}
      <div class="dlg-acoes">${botoes.map((b,i)=>`<button type="button" class="btn ${b.classe||''}" data-i="${i}">${esc(b.rotulo)}</button>`).join('')}</div>`;
    const anterior=document.activeElement;
    const fechar=(valor)=>{ ov.hidden=true; box.innerHTML=''; document.removeEventListener('keydown',tecla,true); try{ if(anterior&&anterior.focus) anterior.focus(); }catch(e){} resolver(valor); };
    const valorDo=(b)=>b.valor==='campo'?(document.getElementById('dlgCampo')||{}).value:b.valor;
    const tecla=(e)=>{ if(e.key==='Escape'){ e.preventDefault(); e.stopPropagation(); const c=botoes.find(b=>b.cancelar)||botoes[botoes.length-1]; fechar(valorDo(c)); }
      else if(e.key==='Enter'&&!(e.target&&e.target.tagName==='BUTTON')){ e.preventDefault(); e.stopPropagation(); const p=botoes.find(b=>b.principal)||botoes[0]; fechar(valorDo(p)); }
      else if(e.key==='Tab'){ const foc=[...box.querySelectorAll('button,input')]; const i=foc.indexOf(document.activeElement); if(e.shiftKey&&i<=0){ e.preventDefault(); foc[foc.length-1].focus(); } else if(!e.shiftKey&&i===foc.length-1){ e.preventDefault(); foc[0].focus(); } } };
    box.querySelectorAll('.dlg-acoes button').forEach(el=>el.onclick=()=>fechar(valorDo(botoes[Number(el.dataset.i)])));
    ov.onclick=(e)=>{ if(e.target===ov){ const c=botoes.find(b=>b.cancelar); if(c) fechar(valorDo(c)); } };
    document.addEventListener('keydown',tecla,true);
    ov.hidden=false;
    const cmp=document.getElementById('dlgCampo'); if(cmp){ cmp.focus(); cmp.select(); } else { const p=box.querySelector('.dlg-acoes button.gold,.dlg-acoes button.green,.dlg-acoes button.danger')||box.querySelector('.dlg-acoes button'); if(p) p.focus(); }
  }));
  dlgFila=vez.catch(()=>{}); return vez;
}
function avisar(texto, opc){ opc=opc||{}; const tipo=opc.tipo||(/^(Não foi possível|Erro|Falha|Usuário criado, mas|Funcionário salvo, mas)/i.test(String(texto||''))?'erro':'info');
  return abrirDlg({titulo:opc.titulo||(tipo==='erro'?'Não deu certo':'Aviso'), texto, tipo, botoes:[{rotulo:'OK', classe:'gold', valor:true, principal:true, cancelar:true}]}); }
function perguntar(texto, opc){ opc=opc||{};
  return abrirDlg({titulo:opc.titulo||'Confirme', texto, tipo:opc.tipo||'atencao', botoes:[{rotulo:opc.nao||'Voltar', classe:'ghost', valor:false, cancelar:true},{rotulo:opc.sim||'Confirmar', classe:opc.perigo?'danger':'gold', valor:true, principal:true}]}); }
function pedirTexto(texto, opc){ opc=opc||{};
  return abrirDlg({titulo:opc.titulo||'Informe', texto, tipo:'info', campo:{tipo:opc.tipo, valor:opc.valor, somenteLeitura:opc.somenteLeitura},
    botoes:opc.somenteLeitura?[{rotulo:'Fechar', classe:'gold', valor:null, principal:true, cancelar:true}]:[{rotulo:'Cancelar', classe:'ghost', valor:null, cancelar:true},{rotulo:opc.ok||'OK', classe:'gold', valor:'campo', principal:true}]}); }

/* ==================================================================
   CONTROLE DE CAIXA (entradas / saídas)
================================================================== */
let cxDe='',cxAte='';
let saldoAte='', saldoAPagarAberto=false;
function renderSaldos(){
  const box=document.getElementById('saldosBox'); if(!box) return;
  if(!saldoAte) saldoAte=toISO(hoje());
  const ate=saldoAte;
  const sc=saldoCaixa(ate), sb=saldoBanco(ate);
  const rec=aReceberList(ate);
  const totalRec=rec.reduce((s,x)=>s+valorBanco(x.m),0);
  const pag=aPagarList(ate);
  const totalPag=pag.reduce((s,m)=>s+(Number(m.valor)||0),0);
  const _loj=lojistasAReceber();
  const _lojCards=_loj.itens.map(x=>`<div class="card"><div class="row"><div class="main click" onclick='go("cliente","${x.c.id}")'><div class="t">🏢 ${esc(x.c.nome)} <span class="badge rev">lojista</span></div><div class="s">${x.n} serviço(s) entregue(s), ainda não pago(s)</div></div><span class="valor-tag" style="color:var(--amber)">${moneyFmt(x.total)}</span></div></div>`).join('');
  const cards=rec.map(x=>{ const m=x.m; const o=m.ordem_id?getOS(m.ordem_id):null; const v=o?getVeiculo(o.veiculo_id):null; const c=v?getCliente(v.cliente_id):null;
    const isBol=m.forma==='boleto';
    const quem=c?(' · '+esc(c.nome)):(m.descricao?(' · '+esc(m.descricao)):'');
    const quando = x.disp ? ('cai em '+fmtBR(parseISO(x.disp))) : (m.vencimento?('vence '+fmtBR(parseISO(m.vencimento))+' · aguardando pagamento'):'aguardando pagamento');
    return `<div class="card"><div class="row"><div><div class="t">${isBol?'📄 Boleto':(m.forma==='cartao'?'💳 Cartão':formaLabel(m.forma))}${quem}</div><div class="s">${quando}</div></div><span class="valor-tag" style="color:var(--amber)">${moneyFmt(valorBanco(m))}</span></div>
      ${isBol?`<div class="form-actions" style="margin-top:8px">${m.pagamento?`<button class="btn sm ghost" onclick='desfazerBoleto("${m.id}")'>Desfazer pagamento</button>`:`<button class="btn sm green" onclick='confirmarBoleto("${m.id}")'>✓ Confirmar pagamento</button>`}</div>`:''}
    </div>`; }).join('');
  const pagCards=(function(){ const grupos={}, avulsos=[]; pag.forEach(m=>{ if(m.parcela_grupo){ (grupos[m.parcela_grupo]=grupos[m.parcela_grupo]||[]).push(m); } else avulsos.push(m); });
    let h='';
    Object.values(grupos).forEach(arr=>{ arr.sort((a,b)=>String(a.vencimento).localeCompare(String(b.vencimento))); const g=arr[0]; const tot=arr.reduce((s,m)=>s+(Number(m.valor)||0),0);
      h+=`<div class="card"><div class="row"><div><div class="t">📄 ${g.nota?('NF '+esc(g.nota)):'Boleto parcelado'}${g.fornecedor_id?(' · 🏭 '+esc(fornecedorNome(g.fornecedor_id))):''}</div><div class="s">${arr.length} parcelas em aberto · ${moneyFmt(tot)}</div></div><button class="btn sm green" onclick='baixarGrupo("${g.parcela_grupo}")'>✓ Baixar todas</button></div>`+
        arr.map(m=>`<div class="row" style="padding:6px 0 0"><div class="main"><div class="s">Parcela ${vencTxt(m)}</div></div><span class="valor-tag" style="color:var(--red)">−${moneyFmt(m.valor)}</span> <button class="btn sm ghost" onclick='baixarConta("${m.id}")'>Baixar</button></div>`).join('')+`</div>`; });
    avulsos.forEach(m=>{ h+=`<div class="card"><div class="row"><div><div class="t">${m.forma==='cartao'?'💳 Cartão':'📄 Boleto'}${m.nota?(' · NF '+esc(m.nota)):''}${m.descricao?(' · '+esc(m.descricao)):''}</div><div class="s">${vencTxt(m)}</div></div><span class="valor-tag" style="color:var(--red)">−${moneyFmt(Number(m.valor)||0)}</span></div><div class="form-actions" style="margin-top:6px"><button class="btn sm green" onclick='baixarConta("${m.id}")'>✓ Dar baixa</button></div></div>`; });
    return h; })();
  box.innerHTML=`
    <div class="field"><label>Posição até a data</label><div class="dt-wrap"><input id="saldoAteInp" type="date" value="${ate}" onchange="saldoAte=this.value; renderSaldos()"><button type="button" class="dt-btn" onmousedown="event.preventDefault(); abrirPicker('saldoAteInp')">📅</button></div></div>
    <div class="saldo-fixo"><div class="sf-grid">
      <div class="sf-item"><span class="sf-l">💵 Caixa</span><b class="sf-v">${moneyFmt(sc)}</b></div>
      <div class="sf-item"><span class="sf-l">🏦 Banco</span><b class="sf-v">${moneyFmt(sb)}</b></div>
      <div class="sf-item"><span class="sf-l">🔴 Contas a pagar</span><b class="sf-v" style="color:var(--red)">${moneyFmt(totalPag)}</b></div>
      <div class="sf-item sf-final"><span class="sf-l">💰 Saldo final</span><b class="sf-v" style="color:var(--gold)">${moneyFmt(sc+sb-totalPag)}</b></div>
    </div></div>
    <div class="section-label">A receber (ainda não caiu)</div>
    ${(rec.length||_loj.itens.length)?(cards+_lojCards):emptyState('Nada a receber','Tudo já caiu até essa data.')}
    ${(rec.length||_loj.itens.length)?`<div class="totline"><span>Total a receber</span><b style="color:var(--amber)">${moneyFmt(totalRec+_loj.total)}</b></div>`:''}
    ${pag.length?`<div class="collapse-head" onclick="toggleAPagar()"><div><div class="t">🔴 Contas a pagar</div><div class="s">${pag.length} conta(s) em aberto · toque para ${saldoAPagarAberto?'recolher':'ver e pagar'}</div></div><div class="ch-right"><b style="color:var(--red)">−${moneyFmt(totalPag)}</b><span class="chev-tog">${saldoAPagarAberto?'▾':'▸'}</span></div></div>${saldoAPagarAberto?`<div class="collapse-body">${pagCards}</div>`:''}`:'<div class="hint" style="margin-top:12px">Nenhuma conta a pagar em aberto.</div>'}`;
}
function toggleAPagar(){ saldoAPagarAberto=!saldoAPagarAberto; renderSaldos(); }
/* ---- Boletos a receber pelas notas emitidas da OS: o sistema sugere, a pessoa confere e dá o ok (functions/_lib/contas-receber.js).
   Nas parcelas, valor = o que o cliente paga no boleto. O ISS retido vai junto, como a taxa do cartão: quita a OS, mas não entra no banco. ---- */
let receberDados=null, receberErro='', receberBuscando=false, receberEm=0, rnItem=null, rnParc=[];
function podeReceberNota(){ return ehAdmin()||(!ehMecRestrito()&&pode('receber')&&pode('valores')); }
let receberUma=null;
async function carregarReceber(oid){ const r=await fetch(API_FISCAL+'/receber_notas'+(oid?'?ordem_id='+encodeURIComponent(oid):'')); const d=await r.json().catch(()=>({})); if(!r.ok||d.error) throw new Error(d.error||('http '+r.status)); if(oid){ receberUma=(d.itens||[])[0]||null; return; } receberDados=d; receberErro=''; receberEm=Date.now(); }
function receberAtualizar(){ return carregarReceber().catch(e=>{ receberErro=e.message; }).then(()=>{ if(document.querySelector('[data-screen="boletos"].active')) renderBoletosReceber(); }); }
function receberNotasHtml(){ if(!podeReceberNota()) return '';
  if((!receberDados||Date.now()-receberEm>120000)&&!receberBuscando&&!receberErro){ receberBuscando=true; receberAtualizar().then(()=>{ receberBuscando=false; }); }
  if(receberErro) return `<div class="note" style="white-space:normal;margin-bottom:10px">Não consegui ler as notas: ${esc(receberErro)} <a href="#" style="color:var(--gold)" onclick="event.preventDefault(); receberErro=''; renderBoletosReceber()">Tentar de novo</a></div>`;
  if(!receberDados) return '<div class="note" style="margin-bottom:10px">Procurando notas para conferir…</div>';
  const its=receberDados.itens.filter(i=>i.pronta&&i.marcado), canc=receberDados.itens.filter(i=>i.alerta_cancelada);
  return `${canc.map(i=>`<div class="note" style="white-space:normal;border-color:var(--red);margin-bottom:8px">⚠️ Uma nota de <b>${esc(i.cliente)}</b> foi cancelada, mas os boletos continuam em aberto. Confira.</div>`).join('')}
    <div class="section-label">🧾 Notas emitidas para conferir${its.length?' ('+its.length+')':''}</div>
    ${its.length?`<div class="rows">${its.map(i=>`<div class="row click" onclick='abrirReceberNota("${i.ordem_id}")'><div class="main"><div class="t">${esc(i.cliente)}</div><div class="s">${esc(i.carro)} · ${i.notas.map(n=>esc(n.tipo)+' '+esc(n.numero)).join(' + ')} · emitida em ${fmtBR(parseISO(i.emissao))}</div></div><span class="valor-tag" style="margin-left:auto">${moneyFmt(i.restante)}</span>${chev()}</div>`).join('')}</div>`
      :`<div class="hint" style="margin:0 2px 8px">${receberDados.clientes.length?'Nenhuma nota para conferir. ✅':'Para começar: abra a OS do cliente e toque em “Gerar contas a receber”, ou use “+ Novo boleto”.'}</div>`}
    ${receberDados.clientes.length?`<details style="margin:8px 2px 12px"><summary style="cursor:pointer;color:var(--muted);font-size:var(--fs-sm)">Clientes que pagam por boleto (${receberDados.clientes.length})</summary><div class="rows" style="margin-top:8px">${receberDados.clientes.map(c=>`<div class="row"><div class="main"><div class="t">${esc(c.nome)}</div><div class="s">${c.prazo?esc(c.prazo)+' dias':'sem prazo guardado'}</div></div><div class="acts"><button class="btn sm ghost" onclick='rnEditarPrazo("${c.id}")'>Mudar prazo</button><button class="btn sm ghost" onclick='rnDesmarcar("${c.id}")'>Tirar</button></div></div>`).join('')}</div></details>`:''}`; }
async function rnEditarPrazo(cid){ const c=receberDados.clientes.find(x=>x.id===cid); if(!c) return; const p=await pedirTexto('Prazo dos boletos, em dias. Exemplo: 30/60/90',{titulo:c.nome,valor:c.prazo,ok:'Guardar'}); if(p==null) return;
  try{ await fiscalPost('receber_nota',{acao:'prazo',cliente_id:cid,prazo:p}); toast('Prazo guardado ✓'); receberAtualizar(); }catch(e){ avisar(e.message,{tipo:'erro'}); } }
async function rnDesmarcar(cid){ const c=receberDados.clientes.find(x=>x.id===cid); if(!c||!await perguntar('As notas de '+c.nome+' deixam de aparecer aqui para conferir. Os boletos já lançados continuam.',{titulo:'Tirar da lista?',sim:'Tirar'})) return;
  try{ await fiscalPost('receber_nota',{acao:'desmarcar',cliente_id:cid}); receberAtualizar(); }catch(e){ avisar(e.message,{tipo:'erro'}); } }
let rnTotalManual=false, rnPedido='', rnEnviando=false;
async function abrirReceberNota(oid){
  try{ await termoSincronizar(); await carregarReceber(oid); }catch(e){ avisar(e.message,{tipo:'erro',titulo:'Boletos a receber'}); return; }
  const i=receberUma; if(!i){ avisar('OS não encontrada.'); return; }
  if(i.lancado){ avisar('Os boletos desta OS já foram lançados'+(i.lancado.quem?' por '+i.lancado.quem:'')+': '+i.lancado.parcelas+' boleto(s), '+moneyFmt(i.lancado.valor)+'.'); return; }
  if(!(i.restante>0)){ avisar('Esta OS não tem mais nada a receber.'); return; }
  if(!['liberado','executado'].includes(i.status)){ avisar('A OS precisa estar liberada ou executada.'); return; }
  rnItem=i; rnParc=i.parcelas.map(p=>({...p})); rnTela(`<p class="sub">${esc(i.cliente)}${i.carro?' · '+esc(i.carro):''}</p>
    <div class="panel"><div class="kv">${i.notas.map(n=>`<span class="k">Nota de ${esc(n.tipo)} ${esc(n.numero)}</span><span class="v">${moneyFmt(n.valor)}</span>`).join('')}<span class="k">Total da OS</span><span class="v">${moneyFmt(i.total)}</span>${i.pago>0?`<span class="k">Já recebido ou lançado</span><span class="v">${moneyFmt(i.pago)}</span>`:''}<span class="k"><b>Falta receber</b></span><span class="v"><b>${moneyFmt(i.restante)}</b></span></div></div>
    ${i.notas.length&&i.difere?`<div class="note" style="white-space:normal;border-color:var(--amber);margin-top:8px">⚠️ As notas somam ${moneyFmt(i.total_notas)}, mas a OS é de ${moneyFmt(i.total)}.</div>`:''}`); }
// Boleto sem OS: escolhe o cliente e digita tudo.
async function abrirReceberAvulso(){ try{ await carregarReceber(); }catch(e){ avisar(e.message,{tipo:'erro'}); return; }
  rnItem={avulso:true,restante:0,iss:0,notas:[],prazo:'',marcado:false,emissao:toISO(hoje())}; rnParc=[{valor:0,venc:''}];
  rnTela(`<div class="field"><label>Cliente</label><select id="rnCli" onchange="rnCliente()"><option value="">— escolha —</option>${(state.clientes||[]).slice().sort((a,b)=>(a.nome||'').localeCompare(b.nome||'')).map(c=>`<option value="${c.id}">${esc(c.nome)}</option>`).join('')}</select></div>
    <div id="rnAviso"></div><div class="field"><label>Descrição (opcional)</label><input id="rnDesc" maxlength="100" placeholder="Ex.: serviços de novembro"></div>`); }
function rnCliente(){ const cid=val('rnCli'), c=(receberDados&&receberDados.clientes||[]).find(x=>x.id===cid);
  rnItem.cliente_id=cid; rnItem.marcado=!!c; rnItem.prazo=c?c.prazo:'';
  document.getElementById('rnMarcar').checked=!!c; document.getElementById('rnPrazo').value=rnItem.prazo; document.getElementById('rnPrazoWrap').style.display=c?'':'none'; if(c&&c.prazo) rnUsarPrazo();
  const abertas=(state.ordens||[]).filter(o=>{ const v=getVeiculo(o.veiculo_id); return v&&v.cliente_id===cid&&['liberado','executado'].includes(osStatus(o))&&restanteOS(o)>0.005; });
  document.getElementById('rnAviso').innerHTML=abertas.length?`<div class="note" style="white-space:normal;border-color:var(--amber);margin-bottom:10px">⚠️ Este cliente tem OS com valor a receber. Se o boleto for de uma delas, toque nela, para a OS não continuar em aberto:
    ${abertas.slice(0,8).map(o=>`<div style="margin-top:8px"><button class="btn sm" onclick='abrirReceberNota("${o.id}")'>${esc(nfeOsRotulo(o))} · ${moneyFmt(restanteOS(o))}</button></div>`).join('')}</div>`:''; }
function rnTela(topo){ const i=rnItem; rnTotalManual=false; rnEnviando=false; rnPedido=uid();
  const venc1=(rnParc[0]&&rnParc[0].venc)||addDiasISO(toISO(hoje()),30);
  rnParc.forEach((p,k)=>{ if(!p.venc) p.venc=addDiasISO(venc1,30*k); });
  openModal(`<h3>Gerar contas a receber (boleto)</h3>${topo}
    <div class="grid2" style="margin-top:10px"><div class="field"><label>Valor total dos boletos</label><input id="rnTot" inputmode="decimal" value="${rnParc.some(p=>p.valor>0)?moneyInput(rnSomaParc()):''}" placeholder="0,00" oninput="rnTotalManual=true; rnDividir()"></div>
      <div class="field"><label>Quantidade de parcelas</label><select id="rnQtd" onchange="rnMudarQtd()">${Array.from({length:24},(_,k)=>`<option value="${k+1}" ${rnParc.length===k+1?'selected':''}>${k+1}x</option>`).join('')}</select></div></div>
    <div class="field"><label>1º vencimento (os outros vão de 30 em 30 dias; depois ajuste cada um)</label><input id="rnVenc1" type="date" value="${venc1}" onchange="rnMudarVenc1()"></div>
    <div id="rnBox"></div>
    <details style="margin-top:12px" ${i.iss>0?'open':''}><summary style="cursor:pointer;color:var(--muted);font-size:var(--fs-sm)">ISS retido pelo cliente</summary>
      <div class="field" style="margin-top:8px"><label>Valor do ISS (o cliente paga à parte; não vem no boleto)</label><input id="rnIss" inputmode="decimal" value="${i.iss?moneyInput(i.iss):''}" placeholder="0,00" oninput="rnMudarIss()"></div></details>
    <div class="field" style="margin-top:10px"><label style="display:flex;gap:8px;align-items:center;cursor:pointer"><input type="checkbox" id="rnMarcar" style="width:18px;height:18px;flex:none;margin:0" ${i.marcado?'checked':''} onchange="document.getElementById('rnPrazoWrap').style.display=this.checked?'':'none'"><span>Este cliente costuma pagar por boleto</span></label>
      <div id="rnPrazoWrap" style="display:${i.marcado?'':'none'};margin-top:8px"><label>Prazo para sugerir da próxima vez, em dias</label><div style="display:flex;gap:8px"><input id="rnPrazo" value="${esc(i.prazo)}" placeholder="30/60/90"><button type="button" class="btn sm" onclick="rnUsarPrazo()">Usar agora</button></div></div></div>
    <div class="form-actions"><button class="btn gold" id="rnOk" onclick="rnLancar()">✅ Ok, lançar em Boletos a receber</button><button class="btn ghost" onclick="descartarModal()">Voltar</button></div>`);
  rnDesenhar(); }
function moneyInput(v){ return (Number(v)||0).toFixed(2).replace('.',','); }
function rnSomaParc(){ return Math.round(rnParc.reduce((s,p)=>s+(Number(p.valor)||0),0)*100)/100; }
function rnIssValor(){ return Math.max(0,moneyParse(val('rnIss'))); }
function rnDesenhar(){ const b=document.getElementById('rnBox'); if(!b) return;
  b.innerHTML=`<div class="lbl-perfil" style="margin:4px 2px 6px">Parcelas — mude o valor e a data de cada uma</div>`+rnParc.map((p,i)=>`<div class="cp-parc"><span class="pr-n">${i+1}ª</span><input class="pr-val" aria-label="Valor da ${i+1}ª parcela" inputmode="decimal" value="${p.valor?moneyInput(p.valor):''}" oninput="rnParc[${i}].valor=moneyParse(this.value); rnSoma()" placeholder="0,00"><input class="pr-date" aria-label="Vencimento da ${i+1}ª parcela" type="date" value="${p.venc||''}" onchange="rnParc[${i}].venc=this.value"></div>`).join('')
    +`<div class="hint" id="rnSoma" style="margin-top:8px"></div>`; rnSoma(); }
function rnDividir(){ const t=Math.round(moneyParse(val('rnTot'))*100), n=rnParc.length, b=Math.floor(t/n); rnParc.forEach((p,i)=>{ p.valor=(i===n-1?t-b*(n-1):b)/100; }); rnDesenhar(); }
function rnMudarQtd(){ const n=Math.max(1,Math.min(24,parseInt(val('rnQtd'))||1)); rnParc.length=Math.min(rnParc.length,n);
  while(rnParc.length<n){ const u=rnParc[rnParc.length-1]; rnParc.push({valor:0,venc:addDiasISO((u&&u.venc)||val('rnVenc1')||toISO(hoje()),30)}); } rnDividir(); }
function rnMudarVenc1(){ const d=val('rnVenc1'); if(!d) return; rnParc.forEach((p,i)=>{ p.venc=addDiasISO(d,30*i); }); rnDesenhar(); }
function rnMudarIss(){ if(!rnItem.avulso&&!rnTotalManual){ document.getElementById('rnTot').value=moneyInput(Math.max(0,rnItem.restante-rnIssValor())); rnDividir(); } else rnSoma(); }
function rnUsarPrazo(){ const s=val('rnPrazo').trim(); if(!/^\d{1,3}(\s*[\/,;]\s*\d{1,3})*$/.test(s)){ toast('Escreva assim: 30/60/90'); return; }
  rnParc=s.split(/\D+/).slice(0,24).map(d=>({valor:0,venc:addDiasISO(rnItem.emissao,Number(d))})); document.getElementById('rnQtd').value=String(rnParc.length); document.getElementById('rnVenc1').value=rnParc[0].venc; rnDividir(); }
function rnTotal(){ return Math.round((rnSomaParc()+rnIssValor())*100)/100; }
function rnSoma(){ const e=document.getElementById('rnSoma'); if(!e||!rnItem) return; const p=rnSomaParc(), digitado=Math.round(moneyParse(val('rnTot'))*100)/100, t=rnTotal(), dif=Math.round((t-rnItem.restante)*100)/100, d2=Math.round((p-digitado)*100)/100;
  e.innerHTML=`Parcelas somam <b>${moneyFmt(p)}</b>${Math.abs(d2)>=0.005?` · <b style="color:var(--amber)">${moneyFmt(Math.abs(d2))} ${d2>0?'a mais':'a menos'} que o total digitado</b>`:' · <b style="color:var(--green)">bate com o total ✓</b>'}${rnItem.avulso?'':'<br>'+(rnIssValor()?'Com o ISS: '+moneyFmt(t)+' · ':'')+'OS: '+moneyFmt(rnItem.restante)+(Math.abs(dif)>=0.005?` · <b style="color:var(--amber)">${moneyFmt(Math.abs(dif))} ${dif>0?'a mais':'a menos'}</b>`:'')}`; }
async function rnLancar(){ if(rnEnviando) return; const i=rnItem;
  if(i.avulso&&!i.cliente_id){ toast('Escolha o cliente'); return; }
  for(let k=0;k<rnParc.length;k++){ if(!(rnParc[k].valor>0)){ toast('Confira o valor da '+(k+1)+'ª parcela'); return; } if(!rnParc[k].venc){ toast('Informe o vencimento da '+(k+1)+'ª parcela'); return; } }
  const p=rnSomaParc(), digitado=Math.round(moneyParse(val('rnTot'))*100)/100;
  if(Math.abs(p-digitado)>=0.005&&!await perguntar('Total digitado: '+moneyFmt(digitado)+'\nParcelas somam: '+moneyFmt(p)+'\n\nVale a soma das parcelas. Está certo?',{titulo:'A soma não bate',sim:'Está certo'})) return;
  const t=rnTotal(), dif=Math.round((t-i.restante)*100)/100;
  if(!i.avulso&&Math.abs(dif)>=0.005&&!await perguntar('Falta receber na OS: '+moneyFmt(i.restante)+'\nVocê vai lançar: '+moneyFmt(t)+(rnIssValor()?' (com o ISS)':'')+'\n\n'+(dif<0?'Vão continuar em aberto na OS '+moneyFmt(-dif)+'.':'São '+moneyFmt(dif)+' a mais que a OS.')+' Está certo?',{titulo:'Valor diferente da OS',sim:'Está certo'})) return;
  const marcar=document.getElementById('rnMarcar').checked, prazo=val('rnPrazo').trim(); const b=document.getElementById('rnOk'); if(b) b.disabled=true; rnEnviando=true;
  try{
    if(marcar!==!!i.marcado||(marcar&&prazo!==i.prazo)) await fiscalPost('receber_nota',{acao:marcar?'prazo':'desmarcar',cliente_id:i.cliente_id,prazo});
    await fiscalPost('receber_nota',{acao:'lancar',...(i.avulso?{cliente_id:i.cliente_id,descricao:val('rnDesc'),pedido:rnPedido}:{ordem_id:i.ordem_id,restante:i.restante}),iss:rnIssValor(),parcelas:rnParc.map(x=>({valor:x.valor,venc:x.venc}))});
  }catch(e){ rnEnviando=false; if(b) b.disabled=false; avisar(e.message,{tipo:'erro',titulo:'Boletos a receber'}); return; }
  closeModal(); toast(rnParc.length===1?'Boleto lançado ✓':rnParc.length+' parcelas lançadas ✓'); await sincronizar();
  // OS liberada e toda coberta pelos boletos: finaliza, igual ao recebimento por boleto feito à mão.
  const o=i.avulso?null:getOS(i.ordem_id); if(o&&osStatus(o)==='liberado'&&restanteOS(o)<=0.005){ const loj=osEhLojista(o); if(loj){ fixarFechamentoOS(o); if(!o.data) o.data=toISO(hoje()); } else { o.data=toISO(hoje()); if(!o.fechado_em) o.fechado_em=toISO(hoje()); }
    o.status='executado'; o.atualizado=Date.now(); logAcao('Recebeu/finalizou OS', o.codigo?('OS '+o.codigo):'OS','boletos '+moneyFmt(t)); salvar(); }
  await receberAtualizar(); refreshAtual(); }
function renderBoletosReceber(){
  const box=document.getElementById('boletosBox'); if(!box) return;
  if(!ehAdmin()&&!pode('editar')&&!pode('valores')){ box.innerHTML='<div class="note empty-note">Você não tem permissão para ver os boletos.</div>'; return; }
  const hojeI=toISO(hoje());
  const bol=(state.caixa||[]).filter(m=>m.tipo==='entrada'&&m.forma==='boleto'&&!m.pagamento).sort((a,b)=>String(a.vencimento||'').localeCompare(String(b.vencimento||'')));
  const total=bol.reduce((s,m)=>s+valorBanco(m),0); // o que o cliente paga (sem o ISS retido)
  const cards=bol.map(m=>{ const o=m.ordem_id?getOS(m.ordem_id):null; const v=o?getVeiculo(o.veiculo_id):null; const c=v?getCliente(v.cliente_id):null;
    const venc=m.vencimento; const atrasado=venc&&venc<hojeI;
    return `<div class="card"><div class="row"><div><div class="t">📄 ${esc((c&&c.nome)||m.descricao||'Boleto')}</div><div class="s">${v?esc(nomeVeiculo(v))+' · ':''}${venc?('vence '+fmtBR(parseISO(venc))):'sem vencimento'}${atrasado?' · <b style="color:var(--red)">vencido</b>':''}${Number(m.taxa)>0?' · ISS retido '+moneyFmt(m.taxa):''}</div></div><span class="valor-tag" style="color:var(--amber)">${moneyFmt(valorBanco(m))}</span></div>
      <div class="form-actions" style="margin-top:8px"><button class="btn sm green" onclick='confirmarBoleto("${m.id}")'>✓ Confirmar pagamento</button>${o?`<button class="btn sm ghost" onclick='go("os","${m.ordem_id}")'>Ver OS</button>`:''}</div></div>`; }).join('');
  box.innerHTML=receberNotasHtml()+`<div class="section-label"><span>Em aberto</span>${podeReceberNota()?'<button class="btn sm gold" onclick="abrirReceberAvulso()">+ Novo boleto</button>':''}</div><div class="hint" style="margin:2px 2px 12px">Boletos que os clientes ainda não pagaram. Ao confirmar o pagamento, o valor cai no banco em 3 dias.</div>
    ${bol.length?cards:emptyState('Nenhum boleto a receber','Tudo em dia por aqui. 👍')}
    ${bol.length?`<div class="totline"><span><b>Total a receber em boletos</b></span><b style="color:var(--amber)">${moneyFmt(total)}</b></div>`:''}`;
}
/* ---- Notas de compra (NF-e de entrada, Distribuição DF-e) ---- */
const API_FISCAL='/gestao/api/fiscal';
let notasCompra=null, notasCompraBusy=false, notasCompraEm=0, notasCompraAtualizando=null;
function notasCompraVelhas(){ return !notasCompraEm||Date.now()-notasCompraEm>20000; }
// Recarrega por trás e redesenha só o que estiver aberto (lista e/ou a nota).
function atualizarNotasCompraSeVelhas(chaveAberta){ if(!notasCompra||!notasCompraVelhas()) return;
  if(!notasCompraAtualizando) notasCompraAtualizando=carregarNotasCompra().finally(()=>{ notasCompraAtualizando=null; });
  notasCompraAtualizando.then(()=>{ if(document.getElementById('nfeLista')) desenharListaNotas();
    const det=document.getElementById('nfeDet'); if(chaveAberta&&det&&det.dataset.chave===chaveAberta) openNotaCompra(chaveAberta); }).catch(()=>{}); }
function nfeFmtData(d){ return d?new Date(d).toLocaleDateString('pt-BR'):'—'; }
/* Alerta de nota de compra nova (chegou da SEFAZ e ninguém abriu): aviso no Painel,
   número no botão Mais e etiqueta NOVA na lista. Atualiza a cada sincronização. */
let alertaCompras={novas:0,lista:[],auto:null}, alertaComprasCarregado=false;
async function atualizarAlertaCompras(){
  if(!usuarioAtual||!telaLiberada('fornecedores')) return;
  try{
    const r=await fetch(API_FISCAL+'/alertas'); if(!r.ok) return; const d=await r.json();
    const subiu=alertaComprasCarregado&&d.novas>alertaCompras.novas;
    alertaCompras=d; alertaComprasCarregado=true;
    aplicarBadgeMais();
    if(subiu) toast('🧾 Chegou nota de compra nova da SEFAZ');
    const tela=(histStack[histStack.length-1]||{}).screen;
    if(tela==='painel'&&!document.querySelector('#overlay.open')) renderPainelTopo();
  }catch(e){}
}
function aplicarBadgeMais(){
  const n=alertaCompras.novas||0;
  document.querySelectorAll('#topnav button[data-go="mais"],#tabbar button[data-go="mais"]').forEach(b=>{
    let s=b.querySelector('.nav-badge-compras');
    if(!n){ if(s) s.remove(); return; }
    if(!s){ s=document.createElement('span'); s.className='nav-badge nav-badge-compras'; s.style.background='#D9A83E'; s.style.color='#0C0E10'; s.style.marginLeft='4px'; (b.querySelector('span')||b).appendChild(s); }
    s.textContent=n; s.title=n+' nota(s) de compra nova(s)';
  });
}
/* Certificado enviado pela tela vencendo (30 dias) ou vencido: aviso no Painel. */
function alertaCertificadoHtml(){
  const v=alertaCompras&&alertaCompras.certificadoVence; if(!v||!telaLiberada('fiscal')) return '';
  const d=diasAte(v); if(d>30) return '';
  return `<div class="alert-lib" style="border-color:${d<0?'#E5675C':'#E8B23A'}"><div class="al-head" style="color:${d<0?'#E5675C':'#E8B23A'}">🔐 Certificado digital ${d<0?'VENCIDO — as notas fiscais não saem':'vence em '+d+' dia(s)'}</div>
    <div class="al-row" onclick='fiscalAba="empresa"; goTab("fiscal")'><div><div class="t">Renove com a certificadora e envie o novo em Fiscal → Empresa →</div></div></div></div>`;
}
function alertaComprasHtml(){
  const a=alertaCompras; if(!a.novas||!telaLiberada('fornecedores')) return '';
  return `<div class="alert-lib" style="border-color:var(--gold)"><div class="al-head" style="color:var(--gold)">🧾${a.novas===1?'Chegou 1 nota de compra nova':'Chegaram '+a.novas+' notas de compra novas'} da SEFAZ</div>`+
    a.lista.map(n=>`<div class="al-row" onclick='abrirNotaPorChave("${n.chave}")'><div><div class="t">${esc(n.nome_emit||'Fornecedor')}</div>
      <div class="s">${n.numero?('NF '+esc(n.numero)+' · '):''}${nfeFmtData(n.dh_emi)} · ${moneyFmt(n.valor)}${n.status==='resumo'?' · aguardando os itens':''}</div></div><span class="chev">›</span></div>`).join('')+
    `<div class="al-row" onclick='nfeSoNovas=true; goTab("notas_compra")'><div><div class="t" style="color:var(--gold)">Conferir ${a.novas>a.lista.length?('todas as '+a.novas):''} em Notas de compra →</div></div></div></div>`;
}
async function conferirTodasCompras(){
  confirmar('Marcar todas as notas novas como conferidas?', async()=>{
    try{ await fiscalPost('conferir',{todas:true}); logAcao('Marcou notas de compra como conferidas','',''); await carregarNotasCompra(); renderNotasCompra(); atualizarAlertaCompras(); }catch(e){ avisar(e.message,{tipo:'erro'}); } });
}

// Ciência recusada por prazo (mais de 10 dias): a SEFAZ não libera mais o XML completo.
function nfeSoResumo(n){ return n.status==='resumo'&&!n.manifestado&&/^596/.test(n.manifesto_msg||''); }
function nfeStatusTag(n){
  return (n.nova?'<span class="badge" style="color:#0C0E10;background:var(--gold);border-color:var(--gold)">NOVA</span> ':'')+nfeStatusTagBase(n);
}
function nfeStatusTagBase(n){
  if(n.status==='cancelada') return '<span class="badge" style="color:var(--red);border-color:var(--red)">Cancelada</span>';
  if(n.status==='manual') return '<span class="badge" style="color:var(--muted);border-color:var(--muted)">Sem nota</span>';
  if(nfeSoResumo(n)) return '<span class="badge" style="color:var(--muted);border-color:var(--muted)">Só resumo</span>';
  if(n.status==='completa') return '<span class="badge" style="color:var(--green);border-color:var(--green)">Completa</span>';
  return '<span class="badge" style="color:var(--gold);border-color:var(--gold)">'+(n.manifestado?'Aguardando XML':'Resumo')+'</span>';
}
async function carregarNotasCompra(){
  const r=await fetch(API_FISCAL+'/notas',{headers:{accept:'application/json'}});
  const d=await r.json().catch(()=>({}));
  if(!r.ok) throw new Error(d.error||('http '+r.status));
  (d.notas||[]).forEach(nfeMarcarFrete);
  notasCompra=d; notasCompraEm=Date.now();
  sincronizarOrigensOS();
}
// Custo calculado no servidor (custo_unit): preço da nota + parte igual, por unidade, do frete,
// despesas e impostos da nota. É a regra antiga, que continua só nas OS abertas até 27/11/2026.
function nfeCustoComFrete(i){ return Number(i.custo_unit!=null?i.custo_unit:i.valor_unit)||0; }
// Regra nova (OS abertas a partir de 28/11/2026): o frete da nota não entra mais no custo da peça
// nem no lucro da OS. O frete por unidade é o mesmo rateio que o servidor fez (frete da nota ÷ unidades).
const CORTE_SEM_FRETE=new Date(2026,10,28).getTime(); // 28/11/2026 00:00, hora do aparelho
function osSemFrete(o){ if(!o) return true; // OS ainda não salva = nova
  const c=typeof o.criado==='number'?o.criado:Date.parse(o.criado||''); return c>=CORTE_SEM_FRETE; }
function nfeMarcarFrete(n){ const its=n.itens||[]; let fr=0;
  if(n.status==='manual'){ const i=its.find(x=>x.custo_unit!=null); fr=i?(Number(i.custo_unit)||0)-(Number(i.valor_unit)||0):0; }
  else{ const un=its.reduce((s,i)=>s+(Number(i.qtde)||0),0); fr=un>0?its.reduce((s,i)=>s+(Number(i.v_frete)||0),0)/un:0; }
  its.forEach(i=>{ i.frete_un=i.custo_unit!=null&&fr>0?fr:0; }); }
// Custo da peça pela regra nova: o que veio do fornecedor na nota, sem o frete rateado.
function nfeCustoItem(i){ return Math.max(0,Math.round((nfeCustoComFrete(i)-(Number(i.frete_un)||0))*10000)/10000); }
function nfeCustoParaOS(i,o){ return osSemFrete(o)?nfeCustoItem(i):nfeCustoComFrete(i); }
function origemDaNota(n,i,d,o){ return {destino_id:d.id,item_id:i.id,chave:n.chave,qtde:Number(d.qtde)||0,fornecedor:n.nome_emit,cnpj:n.cnpj_emit,
  fornecedor_id:n.fornecedor_id,nf:n.numero,serie:n.serie,data:n.dh_emi,custo:nfeCustoParaOS(i,o),preco_nota:i.valor_unit,descricao:i.descricao,
  codigo_forn:i.codigo,ncm:i.ncm,cfop:i.cfop,peca_id:i.peca_id,peca_codigo:i.peca_codigo}; }
// A ligação nota → OS vale pelo que está gravado na nota (servidor). A cópia dentro da OS é
// refeita daqui: entra o que faltar (a OS pode ter sido recarregada antes de salvar), sai o
// que foi desfeito e o custo acompanha o custo real da nota (com ou sem frete, pela data da OS).
function sincronizarOrigensOS(){
  if(!notasCompra||!(state.ordens||[]).length) return;
  const notas=notasCompra.notas||[]; const porDest={}; const carregadas=new Set(notas.map(n=>n.chave));
  notas.forEach(n=>n.itens.forEach(i=>(i.destinos||[]).forEach(d=>{ porDest[d.id]={n,i,d}; })));
  let mudou=false;
  (state.ordens||[]).forEach(o=>(o.itens||[]).forEach(it=>{ if(!it.origens) return; let m=false;
    // Só tira o que é de nota carregada (a lista traz as 500 mais recentes).
    const antes=it.origens.length; it.origens=it.origens.filter(x=>porDest[x.destino_id]||!carregadas.has(x.chave)); if(it.origens.length!==antes) m=true;
    it.origens.forEach(x=>{ const r=porDest[x.destino_id]; if(!r) return; const novo=origemDaNota(r.n,r.i,r.d,o);
      ['custo','qtde','peca_id','peca_codigo'].forEach(k=>{ if(novo[k]!=null&&x[k]!==novo[k]){ x[k]=novo[k]; m=true; } }); });
    // O custo de item ligado é sempre o da nota, mesmo que tenha sido digitado outro por cima.
    const c=custoItemPelasNotas(it); if(c!=null&&Number(it.custo)!==c) m=true;
    if(m){ recalcCustoItemOS(it); o.atualizado=Date.now(); mudou=true; } }));
  Object.values(porDest).forEach(({n,i,d})=>{ const o=getOS(d.ordem_id); const it=o&&(o.itens||[]).find(x=>x.id===d.os_item_id); if(!it) return;
    if((it.origens||[]).some(x=>x.destino_id===d.id)) return;
    if(it.custo_orcado===undefined) it.custo_orcado=(it.custo===undefined?null:it.custo);
    const orig=origemDaNota(n,i,d,o); it.origens=(it.origens||[]).concat([orig]); it.peca_id=orig.peca_id; it.peca_codigo=orig.peca_codigo; it.ncm=orig.ncm;
    recalcCustoItemOS(it); o.atualizado=Date.now(); mudou=true; });
  if(mudou) salvar();
}
// O que a nota cobra além dos produtos (despesas, impostos) é dividido igualmente por unidade comprada.
// O frete não entra no custo (só nas OS abertas até 27/11/2026).
function nfeComposicaoCusto(i){
  const extra=nfeCustoItem(i)-(Number(i.valor_unit)||0), fr=Number(i.frete_un)||0;
  const semFrete=fr>0.004?` <span style="color:var(--muted)">(frete de ${moneyFmt(fr)} por unidade fica fora do custo)</span>`:'';
  if(Math.abs(extra)<0.005) return `${moneyFmt(i.valor_unit)} cada${semFrete}`;
  return `${moneyFmt(i.valor_unit)} ${extra>0?'+':'−'} ${moneyFmt(Math.abs(extra))} ${extra>0?'de despesas/impostos':'de desconto'} da nota (parte igual por unidade) = <b style="color:var(--txt)">custo ${moneyFmt(nfeCustoItem(i))} cada</b>${semFrete}`;
}
function renderNotasCompra(){
  const box=document.getElementById('notasCompraBox'); if(!box) return;
  if(!telaLiberada('fornecedores')){ box.innerHTML='<div class="note empty-note">Sem permissão.</div>'; return; }
  if(!notasCompra){ box.innerHTML='<div class="note">Carregando…</div>'; carregarNotasCompra().then(renderNotasCompra).catch(e=>{ box.innerHTML='<div class="note">Erro ao carregar: '+esc(e.message)+'</div>'; }); return; }
  atualizarNotasCompraSeVelhas();
  const ctl=notasCompra.controle, notas=notasCompra.notas||[];
  const espera=ctl&&ctl.espera_ate>Date.now()?ctl.espera_ate:0;
  const info=!notasCompra.configurada?'⚠️ Ponte fiscal ainda não configurada (certificado A1). Veja docs/certificado-a1.md.'
    : ctl?('Última busca: '+new Date(ctl.ultima_execucao).toLocaleString('pt-BR')+' · '+esc(ctl.ultimo_status||'')
        +(espera?('\nPróxima busca liberada às '+new Date(espera).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})+' (regra da SEFAZ: 1 consulta por hora quando não há nada novo).'):''))
    : 'Nenhuma busca feita ainda. A primeira traz as notas dos últimos 90 dias.';
  const auto=alertaCompras.auto;
  const infoAuto=auto?`\n🔄 Busca automática (de hora em hora): última às ${new Date(auto.quando).toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})}${auto.erro?(' — ⚠️ '+esc(auto.erro)):(' — '+(auto.resumos+auto.completas)+' documento(s)')}`:'';
  const nNovas=notas.filter(n=>n.nova).length;
  if(!nNovas) nfeSoNovas=false; // sem nota nova o filtro some da tela — não pode ficar ligado escondido
  box.innerHTML=`<div class="note" style="margin:0 16px 12px">${info}${infoAuto}</div>
    ${nNovas?`<div class="note" style="margin:0 16px 12px;white-space:normal;border-color:var(--gold)">🧾 <b>${nNovas} nota(s) de compra nova(s)</b> para conferir: abra cada uma (marcadas com <b>NOVA</b>).
      ${pode('editar')?`<a href="#" style="color:var(--gold);margin-left:6px" onclick="event.preventDefault(); conferirTodasCompras()">Marcar todas como conferidas</a>`:''}</div>`:''}
    <div class="section-label"><span>Notas (${notas.length})</span><span>
      ${ehAdmin()?'<button class="btn sm" onclick="diagnosticoFiscal()">Diagnóstico</button> ':''}
      ${pode('editar')?'<button class="btn sm" onclick="abrirEntradaManual()">+ Sem nota</button> ':''}
      <button class="btn sm gold" id="btnBuscarNfe" onclick="buscarNotasSefaz()" ${notasCompraBusy?'disabled':''}>${notasCompraBusy?'Buscando…':'Buscar na SEFAZ'}</button></span></div>
    <div style="margin:0 0 10px"><input id="nfeBusca" placeholder="🔎 Buscar peça, fornecedor ou nº da NF (ex.: valvula, palio, 247997)" value="${esc(nfeFiltro)}"
      oninput="nfeFiltro=this.value; desenharListaNotas()" style="width:100%">
      <label style="display:flex;gap:8px;align-items:center;justify-content:flex-start;text-align:left;font-size:var(--fs-base);margin-top:8px;color:var(--muted);cursor:pointer"><input type="checkbox" style="width:18px;height:18px;flex:none;margin:0" ${nfeSoPend?'checked':''} onchange="nfeSoPend=this.checked; desenharListaNotas()"><span>Só notas com peças ainda sem OS</span></label>
      ${nNovas?`<label style="display:flex;gap:8px;align-items:center;justify-content:flex-start;text-align:left;font-size:var(--fs-base);margin-top:6px;color:var(--muted);cursor:pointer"><input type="checkbox" style="width:18px;height:18px;flex:none;margin:0" ${nfeSoNovas?'checked':''} onchange="nfeSoNovas=this.checked; desenharListaNotas()"><span>Só as novas (${nNovas})</span></label>`:''}</div>
    <div class="rows" id="nfeLista"></div>`;
  desenharListaNotas();
}
let nfeFiltro='', nfeSoPend=false, nfeSoNovas=false;
// Lista das notas com as peças à mostra: nome, quantidade e quanto falta destinar.
function desenharListaNotas(){
  const el=document.getElementById('nfeLista'); if(!el||!notasCompra) return;
  const q=(nfeFiltro||'').trim().toLowerCase();
  const notas=(notasCompra.notas||[]).filter(n=>{
    // Pendência só conta em nota que vale para o estoque (histórico = peças que já saíram).
    if(nfeSoPend&&(n.historico||!n.itens.some(i=>i.saldo>0))) return false;
    if(nfeSoNovas&&!n.nova) return false;
    if(!q) return true;
    return [n.nome_emit,n.numero,n.cnpj_emit].some(v=>String(v||'').toLowerCase().includes(q))
      || n.itens.some(i=>[i.descricao,i.codigo,i.peca_codigo].some(v=>String(v||'').toLowerCase().includes(q)));
  });
  const linhaItem=(i,n)=>{ if(Number(n.devolucao_forn)) return `<div class="s"><b>${nfeQtd(i.qtde)} ${esc(i.unidade||'un')}</b> · ${esc(i.descricao)} <span style="color:var(--muted)">↩ voltou ao fornecedor</span></div>`;
    const dev=Number(i.devolvido)||0, usados=(Number(i.qtde)||0)-(Number(i.saldo)||0)-dev;
    const marca=(dev>0?`<span style="color:var(--muted)">↩ ${nfeQtd(dev)} devolvido${dev>1?'s':''}</span> `:'')+(i.saldo<=0&&usados<=0?'':i.saldo<=0?'<span style="color:var(--green)">✓ na OS</span>':(usados>0?`<span style="color:var(--green)">✓ ${nfeQtd(usados)} na OS</span> · <span style="color:var(--gold)">${nfeQtd(i.saldo)} ${n.historico?'sem OS':'no estoque'}</span>`:''));
    const destaque=q&&String(i.descricao||'').toLowerCase().includes(q)?'font-weight:700;color:var(--txt)':'';
    return `<div class="s" style="${destaque}"><b>${nfeQtd(i.qtde)} ${esc(i.unidade||'un')}</b> · ${esc(i.descricao)} ${marca}</div>`; };
  el.innerHTML=notas.length?notas.map(n=>{ const its=n.itens; const mostra=q?its.filter(i=>String(i.descricao||'').toLowerCase().includes(q)).concat(its.filter(i=>!String(i.descricao||'').toLowerCase().includes(q))):its;
    return `<div class="row click" onclick='openNotaCompra("${n.chave}")'><div class="main"><div class="t">${esc(n.nome_emit||'—')} ${nfeStatusTag(n)}</div>
    <div class="s">${n.numero?('NF '+esc(n.numero)+' · '):''}${nfeFmtData(n.dh_emi)} · ${moneyFmt(n.valor)}</div>
    ${mostra.slice(0,4).map(i=>linhaItem(i,n)).join('')}${its.length>4?`<div class="s">+ ${its.length-4} outras peças</div>`:''}</div>${chev()}</div>`; }).join('')
    :(q||nfeSoPend||nfeSoNovas)?emptyState('Nada encontrado','Nenhuma nota com esse filtro.')+`<div style="text-align:center;margin-top:10px"><button class="btn sm" onclick="limparFiltrosNotas()">Mostrar todas as notas</button></div>`
    :emptyState('Nenhuma nota de compra','Toque em “Buscar na SEFAZ” para puxar as notas emitidas contra o CNPJ da 3M.');
}
function limparFiltrosNotas(){ nfeFiltro=''; nfeSoPend=false; nfeSoNovas=false; renderNotasCompra();
}
async function buscarNotasSefaz(){
  if(notasCompraBusy) return; notasCompraBusy=true; renderNotasCompra();
  const tot={resumos:0,completas:0,ciencias:0,pecas_novas:0}; const avisos=[];
  try{
    // Cada chamada é uma rodada curta; repete até o servidor dizer que acabou.
    for(let i=0;i<10;i++){
      const r=await fetch(API_FISCAL+'/sincronizar',{method:'POST'});
      const d=await r.json().catch(()=>({}));
      if(!r.ok) throw new Error(d.error||('http '+r.status));
      for(const k in tot) tot[k]+=d[k]||0; (d.avisos||[]).forEach(a=>avisos.push(a));
      const b=document.getElementById('btnBuscarNfe'); if(b) b.textContent='Buscando… '+(tot.resumos+tot.completas)+' docs';
      if(d.fim) break;
    }
    logAcao('Buscou notas de compra na SEFAZ', '', tot.completas+' completas, '+tot.ciencias+' ciências, '+tot.pecas_novas+' peças novas');
    toast(`SEFAZ: ${tot.resumos+tot.completas} documentos · ${tot.pecas_novas} peças novas`);
    if(avisos.length) avisar('Avisos da SEFAZ:\n\n'+avisos.slice(0,15).join('\n'));
  }catch(e){ avisar('Não foi possível buscar as notas:\n'+e.message); }
  notasCompraBusy=false;
  try{ await carregarNotasCompra(); }catch(e){}
  if(tot.pecas_novas) sincronizar();
  if(document.querySelector('[data-screen="notas_compra"].active')) renderNotasCompra();
}
async function diagnosticoFiscal(){
  toast('Conferindo certificado e SEFAZ…');
  try{ const r=await fetch(API_FISCAL+'/diagnostico',{method:'POST'}); const d=await r.json(); openModal('<h3>Diagnóstico da ponte fiscal</h3><pre style="white-space:pre-wrap;word-break:break-word;font-size:var(--fs-sm);max-height:60vh;overflow:auto;background:var(--panel,#111);padding:10px;border-radius:8px">'+esc(JSON.stringify(d,null,2))+'</pre><div class="form-actions"><button class="btn" onclick="closeModal()">Fechar</button></div>'); }
  catch(e){ avisar('Erro: '+e.message); }
}
function nfeQtd(n){ return (Number(n)||0).toLocaleString('pt-BR',{maximumFractionDigits:3}); }
function nfeOsRotulo(o){ if(!o) return 'OS removida'; const v=getVeiculo(o.veiculo_id); const c=v?getCliente(v.cliente_id):null;
  return [v&&v.placa, c&&c.nome, o.codigo?('OS '+o.codigo):null].filter(Boolean).join(' · '); }
function openNotaCompra(chave){
  const n=((notasCompra&&notasCompra.notas)||[]).find(x=>x.chave===chave); if(!n) return;
  // Abrir a nota = conferir: sai do alerta para todos.
  if(n.nova){ n.nova=false; fiscalPost('conferir',{chave}).then(()=>{ atualizarAlertaCompras(); if(document.getElementById('nfeLista')) desenharListaNotas(); }).catch(()=>{}); }
  atualizarNotasCompraSeVelhas(chave);
  const podeDest=(n.status==='completa'||n.status==='manual')&&pode('editar');
  const manual=n.status==='manual';
  const retForn=Number(n.devolucao_forn)===1;
  const itens=n.itens.map(i=>{
    const dests=(i.destinos||[]).map(d=>{ const o=getOS(d.ordem_id); const it=o&&(o.itens||[]).find(x=>x.id===d.os_item_id);
      return `<div style="font-size:var(--fs-sm);margin-top:3px;color:var(--green)">→ ${nfeQtd(d.qtde)} para ${esc(nfeOsRotulo(o))}${it?(' · '+esc(it.nome)):''}
        ${pode('editar')?`<a href="#" style="color:var(--red);margin-left:6px" onclick='desfazerDestino(event,"${chave}","${d.id}")'>desfazer</a>`:''}</div>`; }).join('');
    const dev=Number(i.devolvido)||0, naOS=retForn?0:(Number(i.qtde)||0)-(Number(i.saldo)||0)-dev;
    const devForn=(i.devolvido_forn||[]).map(x=>`<div style="font-size:var(--fs-sm);margin-top:3px;color:var(--muted)">↩ ${nfeQtd(x.qtde)} devolvida${x.qtde>1?'s':''} pelo fornecedor na <a href="#" style="color:var(--gold)" onclick='event.preventDefault();openNotaCompra("${x.chave}")'>NF ${esc(x.numero||'')}</a></div>`).join('');
    const devProprio=dev-(i.devolvido_forn||[]).reduce((s,x)=>s+(Number(x.qtde)||0),0);
    const saldoTxt=retForn?'<span style="color:var(--muted)">↩ voltou ao fornecedor (não está no estoque)</span>':(devProprio>0?`<span style="color:var(--muted)">↩ ${nfeQtd(devProprio)} ${esc(i.unidade||'')} devolvido ao fornecedor</span>${i.saldo>0||naOS>0?' · ':''}`:'')
      +(i.saldo>0?(n.historico?'':`<span style="color:var(--gold)">${nfeQtd(i.saldo)} ${esc(i.unidade||'')} no estoque</span>`):(naOS>0?'<span style="color:var(--green)">tudo destinado</span>':''));
    return `<div class="row" style="display:block"><div style="display:flex;gap:8px;align-items:flex-start"><div class="main" style="flex:1">
      <div class="t">${esc(i.descricao)}</div>
      <div style="font-size:var(--fs-lg);margin:4px 0"><b>Quantidade: ${nfeQtd(i.qtde)} ${esc(i.unidade||'un')}</b>${(i.destinos||[]).length?` · <span style="color:var(--green)">${i.saldo>0||dev>0?('✓ '+nfeQtd(naOS)+' na OS'):'✓ todas já na OS'}</span>`:''}</div>
      <div class="s">${i.peca_codigo?('<b>'+esc(i.peca_codigo)+'</b> · '):''}${nfeComposicaoCusto(i)} · NCM ${esc(i.ncm||'—')} · cód. forn. ${esc(i.codigo||'—')}</div>
      ${i.regra?`<div class="s">Na venda: <b>CFOP ${esc(i.regra.cfop)} · CSOSN ${esc(i.regra.csosn)} · PIS/Cofins ${esc(i.regra.pis_cst)}</b>${i.regra.conferir?' <span style="color:var(--gold)">⚠ conferir</span>':''}</div>`:''}
      <div class="s">${saldoTxt}</div>${devForn}${dests}</div>
      ${podeDest&&i.saldo>0?`<button class="btn sm gold" onclick='abrirDestino("${chave}","${i.id}")'>Destinar</button>`:''}</div></div>`; }).join('');
  openModal(`<h3 id="nfeDet" data-chave="${esc(chave)}">${manual?'🧾 Compra sem nota · ':''}${esc(n.nome_emit||'Nota de compra')}</h3>
    ${manual?`<div class="note">Data: ${nfeFmtData(n.dh_emi)} · Total ${moneyFmt(n.valor)}${n.cnpj_emit?('\nCNPJ/CPF '+esc(n.cnpj_emit)):''}${n.obs?('\n'+esc(n.obs)):''}</div>${n.comprovante?`<a href="/gestao/api/midia/${esc(n.comprovante)}" target="_blank"><img src="/gestao/api/midia/${esc(n.comprovante)}" style="max-width:100%;max-height:220px;border-radius:8px;margin-top:8px"></a>`:''}`:`<div class="note">${n.numero?('NF '+esc(n.numero)+' série '+esc(n.serie||'')+'\n'):''}Emissão: ${nfeFmtData(n.dh_emi)} · Total ${moneyFmt(n.valor)}
CNPJ ${esc(n.cnpj_emit||'')}
Chave: ${esc(n.chave)}${n.manifesto_msg?('\nCiência: '+esc(n.manifesto_msg)):''}</div>`}
    ${retForn?`<div class="note" style="margin-top:8px;white-space:normal">↩ <b>Devolução feita pelo fornecedor</b>: é a nota de entrada dele, não uma compra. Não conta no estoque.${n.ref_chave&&n.ref_numero?` As peças saíram da <a href="#" style="color:var(--gold)" onclick='event.preventDefault();openNotaCompra("${n.ref_chave}")'>NF ${esc(n.ref_numero)}</a>.`:(n.ref_chave?' A nota de compra referenciada não está no sistema.':' Não achei a nota de compra dessas peças.')}</div>`
    :n.status==='completa'?`<div class="note" style="margin-top:8px">${n.historico
      ?'📁 <b>Só histórico</b>: não soma no estoque. Ainda dá para ligar as peças às OS (rastreio e garantia).'
      :'📦 <b>Conta no estoque</b>: o que não for destinado a uma OS fica no estoque.'}${pode('editar')?`<br><a href="#" style="color:var(--gold)" onclick='alternarHistorico(event,"${chave}",${n.historico?0:1})'>${n.historico?'Passar a contar no estoque':'Marcar como só histórico'}</a>`:''}</div>`:''}
    ${itens?`<div class="rows" style="margin-top:10px">${itens}</div>`
      :nfeSoResumo(n)?'<div class="note" style="margin-top:10px">📄 <b>Só resumo.</b> A SEFAZ só libera a nota completa (com os itens) quando a ciência é feita em até 10 dias da emissão, e esta nota já passou do prazo. Ficam guardados o fornecedor, a data e o valor. Se precisar dos itens, peça o XML ao fornecedor ou ao contador.</div>'
      :'<div class="note" style="margin-top:10px">Os itens aparecem quando a SEFAZ liberar o XML completo (alguns minutos depois da ciência). Toque em “Buscar na SEFAZ” mais tarde.</div>'}
    ${(n.devolucoes_forn||[]).length?`<div class="note" style="margin-top:8px;white-space:normal">↩ O fornecedor já emitiu nota de devolução de peças desta compra: ${n.devolucoes_forn.map(d=>`<a href="#" style="color:var(--gold)" onclick='event.preventDefault();openNotaCompra("${d.chave}")'>NF ${esc(d.numero||'')}</a>`).join(', ')}. Essas peças já saíram do saldo.</div>`:''}
    ${nfeDevolucoesHtml(n)}
    <div style="display:flex;gap:8px;margin-top:14px;flex-wrap:wrap">${n.status==='completa'&&pode('editar')&&pode('emitir_nota')&&n.itens.some(i=>i.saldo>0)?`<button class="btn gold" onclick='abrirDevolucao("${chave}")'>↩ Devolver itens</button>`:''}${n.status==='completa'&&!retForn&&podeContaNota()?`<button class="btn" onclick='abrirContaNotaDaCompra("${chave}")'>💸 Conta a pagar</button>`:''}${n.status==='completa'?`<a class="btn" href="${API_FISCAL}/xml?chave=${n.chave}">Baixar XML</a>`:''}${manual&&pode('editar')&&!n.itens.some(i=>(i.destinos||[]).length)?`<button class="btn" style="color:var(--red)" onclick='excluirEntradaManual("${chave}")'>Excluir</button>`:''}<button class="btn" onclick="closeModal()">Fechar</button></div>`);
}
/* Devolução ao fornecedor: NF-e de devolução (finalidade 4) de parte dos itens de uma nota de compra. */
function nfeDevolucoesHtml(n){
  const ds=n.devolucoes||[]; if(!ds.length) return '';
  return `<div style="margin-top:12px"><div class="s" style="font-weight:700;margin-bottom:4px">↩ Devoluções desta nota</div><div class="rows">${ds.map(d=>`<div class="row" style="display:block"><div class="main">
    <div class="t">NF-e nº ${d.numero} ${nfeStChip(d.status)} ${nfeAmbChip(d.tp_amb)}</div>
    <div class="s">${moneyFmt(d.valor)} · ${d.dh_emi?new Date(d.dh_emi).toLocaleString('pt-BR'):''}${d.quem?(' · '+esc(d.quem)):''}</div>
    <div class="s">${(d.itens||[]).map(x=>esc(nfeQtd(x.qtde)+' × '+(x.descricao||'')+' (CFOP '+x.cfop+')')).join('<br>')}</div>
    ${d.motivo?`<div class="s">Motivo: ${esc(d.motivo)}</div>`:''}
    ${d.status==='rejeitada'?`<div class="s" style="color:var(--red)">SEFAZ: ${esc(d.cstat||'')} ${esc(d.xmotivo||'')}</div>`:''}
    ${d.status==='cancelada'?`<div class="s">Cancelada: ${esc(d.cancel_just||'')} — as peças voltaram para a nota</div>`:''}
    ${Number(d.tp_amb)!==1&&d.status==='autorizada'?'<div class="s" style="color:var(--gold)">Teste: não mexe no estoque</div>':''}</div>
    ${d.status!=='rejeitada'?`<div class="form-actions" style="margin-top:6px"><a class="btn sm" target="_blank" href="${API_FISCAL}/danfe?id=${d.id}">📄 DANFE / PDF</a>
      <a class="btn sm ghost" href="${API_FISCAL}/xml_saida?id=${d.id}">⬇️ XML</a>
      ${d.status==='autorizada'&&pode('emitir_nota')?`<button class="btn sm ghost" style="color:var(--red)" onclick='cancelarNotaSaida("${d.id}","")'>Cancelar devolução</button>`:''}</div>`:''}</div>`).join('')}</div></div>`;
}
// Sugestão do CFOP: com substituição tributária na compra → 5411; sem → 5202 (o servidor troca 5→6 se o fornecedor for de fora).
function cfopDevolucaoSug(i){ const st=['10','30','60','70','201','202','203','500'].includes(String(i.icms_cst||''))||['5401','5403','5405','6401','6403','6404','5655','6655','5656','6656'].includes(String(i.cfop||''));
  return st?'5411':'5202'; }
async function abrirDevolucao(chave){
  const n=((notasCompra&&notasCompra.notas)||[]).find(x=>x.chave===chave); if(!n) return;
  let cfg=null; try{ cfg=await carregarEmissaoCfg(); }catch(e){}
  const prod=cfg&&cfg.tpAmb===1;
  const its=n.itens.filter(i=>i.saldo>0);
  openModal(`<h3>↩ Devolver ao fornecedor</h3>
    <div class="note" style="white-space:normal">${esc(n.nome_emit||'')} · NF ${esc(n.numero||'')} de ${nfeFmtData(n.dh_emi)}<br>Escolha quanto de cada peça volta para o fornecedor. As que você ficou deixe em 0.</div>
    <div class="note" style="white-space:normal;margin-top:8px;border-color:${prod?'#48B98A':'#E8B23A'}">${prod
      ?'<b>Produção:</b> é uma nota fiscal de verdade, vai para a SEFAZ e as peças devolvidas saem do estoque.'
      :'<b>Homologação (teste):</b> a nota vai para a SEFAZ de teste, sem valor fiscal, e o estoque não muda.'}</div>
    <div class="rows" style="margin-top:10px">${its.map(i=>`<div class="row" style="display:block"><div class="main">
      <div class="t">${esc(i.descricao)}</div>
      <div class="s">${nfeComposicaoCusto(i)} · cód. forn. ${esc(i.codigo||'—')}</div>
      <div style="display:flex;gap:8px;align-items:flex-end;margin-top:6px;flex-wrap:wrap">
        <div class="field" style="margin:0;width:110px"><label>Devolver</label><input id="dv-${i.id}" inputmode="decimal" value="0" oninput="devolucaoTotal('${chave}')"></div>
        <a href="#" class="s" style="color:var(--gold);margin-bottom:10px" onclick="event.preventDefault();document.getElementById('dv-${i.id}').value='${nfeQtd(i.saldo)}';devolucaoTotal('${chave}')">todas (${nfeQtd(i.saldo)} ${esc(i.unidade||'')})</a>
        <div class="field" style="margin:0;min-width:180px"><label>CFOP</label><select id="dvc-${i.id}">${[['5202','5202 — sem ST'],['5411','5411 — com ST']].map(([v,t])=>`<option value="${v}" ${cfopDevolucaoSug(i)===v?'selected':''}>${t}</option>`).join('')}</select></div>
      </div></div></div>`).join('')}</div>
    <div class="field" style="margin-top:10px"><label>Motivo</label><input id="dvMotivo" value="Mercadoria enviada errada"></div>
    <div class="note" style="white-space:normal;font-size:var(--fs-sm)">Vai tudo do XML da compra: código, descrição, NCM e preço, com desconto, ICMS, ST e IPI na proporção devolvida; o frete só volta se a devolução for da nota inteira, e a chave da nota de compra referenciada. CSOSN 900, PIS/Cofins 49. Confira as regras com o contador.</div>
    <div class="s" id="dvTotal" style="margin-top:8px"></div>
    <div class="form-actions"><button class="btn gold" id="dvOk" onclick='emitirDevolucao("${chave}")'>Emitir nota de devolução</button><button class="btn" onclick='openNotaCompra("${chave}")'>Voltar</button></div>`);
  devolucaoTotal(chave);
}
function devolucaoLinhas(chave){
  const n=((notasCompra&&notasCompra.notas)||[]).find(x=>x.chave===chave); if(!n) return [];
  return n.itens.filter(i=>i.saldo>0).map(i=>{ const el=document.getElementById('dv-'+i.id); const q=el?moneyParse(el.value):0;
    return {i, q, cfop:(document.getElementById('dvc-'+i.id)||{}).value}; }).filter(l=>l.q>0);
}
function devolucaoTotal(chave){ const el=document.getElementById('dvTotal'); if(!el) return;
  const ls=devolucaoLinhas(chave); const v=ls.reduce((s,l)=>s+l.q*(Number(l.i.valor_unit)||0),0);
  el.innerHTML=ls.length?`<b>${ls.length} peça${ls.length>1?'s':''}</b> · produtos ${moneyFmt(v)} (o total da nota soma ST e IPI da proporção; frete só na devolução total)`:'Nenhuma peça escolhida.'; }
async function emitirDevolucao(chave){
  const n=((notasCompra&&notasCompra.notas)||[]).find(x=>x.chave===chave); if(!n) return;
  const ls=devolucaoLinhas(chave);
  if(!ls.length){ avisar('Escolha a quantidade de ao menos uma peça.'); return; }
  const passou=ls.find(l=>l.q>l.i.saldo+1e-9); if(passou){ avisar(`"${passou.i.descricao}": só restam ${nfeQtd(passou.i.saldo)} nesta nota.`); return; }
  const motivo=val('dvMotivo');
  const enviar=async()=>{ const b=document.getElementById('dvOk'); if(b){ b.disabled=true; b.textContent='Enviando para a SEFAZ…'; }
    try{
      const r=await fiscalPost('devolver',{chave, motivo, itens:ls.map(l=>({item_id:l.i.id, qtde:l.q, cfop:l.cfop}))});
      logAcao(r.status==='autorizada'?'Emitiu nota de devolução':'Nota de devolução rejeitada', (n.nome_emit||'')+' · NF '+(n.numero||''), 'NF-e nº '+r.numero+' · '+r.cStat+' '+(r.xMotivo||''));
      try{ await carregarNotasCompra(); }catch(e){}
      if(document.getElementById('nfeLista')) desenharListaNotas();
      if(r.status==='autorizada'){
        openModal(`<h3>✓ Devolução autorizada</h3><div class="note" style="white-space:normal">NF-e nº <b>${r.numero}</b> série ${r.serie} ${nfeAmbChip(r.tpAmb)} · ${moneyFmt(r.valor)}<br>Protocolo ${esc(r.nProt||'')}<br>Chave ${esc(r.chave)}</div>
          <div class="note" style="white-space:normal;margin-top:8px">${r.tpAmb===1?'As peças devolvidas saíram do estoque. Mande o DANFE (PDF) e o XML para o fornecedor junto com as peças.':'Teste: o estoque não mudou.'}</div>
          <div class="form-actions"><a class="btn gold" target="_blank" href="${API_FISCAL}/danfe?id=${r.id}">📄 Abrir DANFE / PDF</a><a class="btn" href="${API_FISCAL}/xml_saida?id=${r.id}">⬇️ XML</a><button class="btn" onclick='openNotaCompra("${chave}")'>Voltar à nota</button></div>`);
      } else {
        openModal(`<h3>A SEFAZ recusou a devolução</h3><div class="note" style="white-space:normal;border-color:var(--red)"><b>${esc(r.cStat||'')}</b> ${esc(r.xMotivo||'')}</div>
          <div class="note" style="white-space:normal">Nada foi emitido e o estoque não mudou${r.aviso?(' — '+esc(r.aviso)):''}. Se não souber o que fazer, me mande esta mensagem.</div>
          <div class="form-actions"><button class="btn gold" onclick='abrirDevolucao("${chave}")'>Voltar e corrigir</button><button class="btn" onclick="closeModal()">Fechar</button></div>`);
      }
    }catch(e){ if(b){ b.disabled=false; b.textContent='Tentar de novo'; } avisar('Não foi possível emitir a devolução:\n'+e.message); }
  };
  if(emissaoCfg&&emissaoCfg.tpAmb===1) confirmar(`Emitir a NF-e de devolução de ${ls.length} peça${ls.length>1?'s':''} para ${n.nome_emit||'o fornecedor'}?\n\nÉ nota fiscal de verdade e as peças saem do estoque.`, enviar, 'Emitir', 'gold');
  else enviar();
}
async function fiscalPost(acao,body){
  const r=await fetch(API_FISCAL+'/'+acao,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body||{})});
  const d=await r.json().catch(()=>({})); if(!r.ok) throw new Error(d.error||('http '+r.status)); return d;
}
async function alternarHistorico(ev,chave,valor){ ev.preventDefault();
  try{ await fiscalPost('historico',{chave,valor}); await carregarNotasCompra(); openNotaCompra(chave); renderNotasCompra(); }catch(e){ avisar(e.message,{tipo:'erro'}); } }

/* Destinar: liga parte de um item da nota a um item (peça) de uma OS. */
let destinoCtx=null;
function itemOsVinculado(it){ return (it.origens||[]).reduce((s,x)=>s+(Number(x.qtde)||0),0); }
function abrirDestino(chave,itemId){
  const n=notasCompra.notas.find(x=>x.chave===chave); const i=n&&n.itens.find(x=>x.id===itemId); if(!i) return;
  destinoCtx={chave,itemId,filtro:''}; renderDestinoOS(); }
function renderDestinoOS(){
  const {chave,itemId,filtro}=destinoCtx; const n=notasCompra.notas.find(x=>x.chave===chave); const i=n.itens.find(x=>x.id===itemId);
  const q=(filtro||'').trim().toLowerCase();
  // Peça comprada vai para OS ainda não fechada (liberado inclui: o carro só espera a entrega). Executadas só se pedir.
  const abertas=['agendamento','aguardando','andamento','liberado'];
  const lista=(state.ordens||[]).filter(o=>(o.itens||[]).length&&(destinoCtx.todas?osStatus(o)!=='rejeitado':abertas.includes(osStatus(o))))
    .filter(o=>!q||nfeOsRotulo(o).toLowerCase().includes(q)||(o.itens||[]).some(it=>(it.nome||'').toLowerCase().includes(q)))
    .sort((a,b)=>String(b.data||'').localeCompare(String(a.data||''))).slice(0,40);
  const rows=lista.map(o=>`<div class="row click" onclick='escolherOSDestino("${o.id}")'><div class="main"><div class="t">${esc(nfeOsRotulo(o))}</div>
    <div class="s">${fmtBR(parseISO(o.data))} · ${esc(faseLabel(osStatus(o)))} · ${(o.itens||[]).map(it=>esc(it.nome)).join(', ')}</div></div>${chev()}</div>`).join('');
  openModal(`<h3>Para qual OS vai?</h3>
    <div class="note">${esc(i.descricao)}\n${nfeQtd(i.saldo)} ${esc(i.unidade||'')} disponíveis nesta nota</div>
    <div class="field" style="margin-top:10px"><input id="dstBusca" placeholder="Buscar por placa, cliente, OS ou peça" value="${esc(filtro)}"
      oninput="destinoCtx.filtro=this.value; clearTimeout(window._dstT); window._dstT=setTimeout(()=>{ renderDestinoOS(); const e=document.getElementById('dstBusca'); if(e){ e.focus(); e.setSelectionRange(e.value.length,e.value.length); } },250)"></div>
    <label style="display:flex;gap:8px;align-items:center;justify-content:flex-start;text-align:left;font-size:var(--fs-base);margin:0 0 8px;color:var(--muted);cursor:pointer"><input type="checkbox" style="width:18px;height:18px;flex:none;margin:0" ${destinoCtx.todas?'checked':''} onchange="destinoCtx.todas=this.checked; renderDestinoOS()"><span>Mostrar também OS finalizadas (executadas)</span></label>
    <div class="rows">${rows||emptyState('Nenhuma OS encontrada',destinoCtx.todas?'A OS precisa ter a peça lançada no orçamento.':'Só aparecem OS em agendamento, aguardando orçamento, em andamento ou carro liberado, com a peça lançada no orçamento.')}</div>
    <div style="display:flex;gap:8px;margin-top:14px"><button class="btn" onclick='openNotaCompra("${chave}")'>Voltar</button></div>`);
}
function escolherOSDestino(oid){
  const {chave,itemId}=destinoCtx; const n=notasCompra.notas.find(x=>x.chave===chave); const i=n.itens.find(x=>x.id===itemId); const o=getOS(oid); if(!o) return;
  destinoCtx.oid=oid;
  const opts=(o.itens||[]).map(it=>{ const falta=Math.max(0,(Number(it.qtde)||1)-itemOsVinculado(it));
    return `<option value="${it.id}" data-falta="${falta}">${esc(it.nome)} — ${nfeQtd(it.qtde||1)} no orçamento${itemOsVinculado(it)?(' · '+nfeQtd(itemOsVinculado(it))+' já ligada(s)'):''}</option>`; }).join('');
  const primeiro=(o.itens||[]).find(it=>(Number(it.qtde)||1)>itemOsVinculado(it))||o.itens[0];
  const sugestao=Math.min(i.saldo, Math.max(1,(Number(primeiro.qtde)||1)-itemOsVinculado(primeiro)));
  openModal(`<h3>${esc(nfeOsRotulo(o))}</h3>
    <div class="note">Da nota: ${esc(i.descricao)} (${nfeQtd(i.saldo)} disponíveis · custo ${moneyFmt(nfeCustoParaOS(i,o))} cada${osSemFrete(o)?', sem o frete':', com frete (OS de antes de 28/11/2026)'})</div>
    <div class="field" style="margin-top:10px"><label>Peça do orçamento</label><select id="dstItem" onchange="const f=+this.selectedOptions[0].dataset.falta; if(f>0) document.getElementById('dstQtd').value=Math.min(f,${i.saldo});">${opts}</select></div>
    <div class="field"><label>Quantidade para esta OS</label><input id="dstQtd" inputmode="decimal" value="${sugestao}"></div>
    <div class="note" style="font-size:var(--fs-sm)">O cliente continua vendo só o nome e o valor do orçamento. Fornecedor, nota e custo real ficam guardados por dentro da OS (🔒).${i.saldo>sugestao?' O que sobrar fica no estoque.':''}</div>
    <div style="display:flex;gap:8px;margin-top:14px"><button class="btn gold" id="dstOk" onclick="confirmarDestino()">Confirmar</button><button class="btn" onclick="renderDestinoOS()">Voltar</button></div>`);
  const sel=document.getElementById('dstItem'); if(sel&&primeiro) sel.value=primeiro.id;
}
// Custo unitário do item da OS com notas ligadas: o que veio da nota entra pelo custo da nota
// (total ligado, mesmo que a nota venha em outra unidade — 4 velas para "1 jogo de velas");
// o que ainda falta ligar continua pelo custo lançado à mão no orçamento.
function custoItemPelasNotas(it){
  const os=it.origens||[]; const ligada=os.reduce((s,x)=>s+(Number(x.qtde)||0),0); if(!(ligada>0)) return null;
  const q=Number(it.qtde)||1; const total=os.reduce((s,x)=>s+(Number(x.qtde)||0)*(Number(x.custo)||0),0)+Math.max(0,q-ligada)*(Number(it.custo_orcado)||0);
  return Math.round(total/q*100)/100;
}
function recalcCustoItemOS(it){
  const c=custoItemPelasNotas(it); if(c!=null){ it.custo=c; return; }
  // Sem nenhuma nota ligada: volta ao custo do orçamento.
  if(it.custo_orcado!==undefined){ it.custo=it.custo_orcado; delete it.custo_orcado; }
  delete it.origens; delete it.peca_id; delete it.peca_codigo; delete it.ncm;
}
async function registrarDestino(chave,itemId,oid,osItemId,qtde){
  const u=(typeof usuarioAtual!=='undefined'&&usuarioAtual)||{};
  const orig=await fiscalPost('destinar',{item_id:itemId,ordem_id:oid,os_item_id:osItemId,qtde,quem:u.nome||''});
  // A OS é buscada só agora: a sincronização automática pode ter trocado os objetos durante a espera.
  const o=getOS(oid); const it=o&&(o.itens||[]).find(x=>x.id===osItemId);
  // O servidor devolve o custo com frete; OS nova fica com o preço do fornecedor, sem o frete.
  const nc=notasCompra&&notasCompra.notas.find(x=>x.chave===chave); const nic=nc&&nc.itens.find(x=>x.id===itemId);
  if(nic) orig.custo=nfeCustoParaOS(nic,o);
  if(it){ if(it.custo_orcado===undefined) it.custo_orcado=(it.custo===undefined?null:it.custo);
    it.origens=(it.origens||[]).concat([orig]); it.peca_id=orig.peca_id; it.peca_codigo=orig.peca_codigo; it.ncm=orig.ncm;
    recalcCustoItemOS(it); o.atualizado=Date.now(); salvar(); }
  logAcao('Destinou peça da nota à OS', o&&o.codigo?('OS '+o.codigo):'OS', nfeQtd(qtde)+' × '+(orig.descricao||'')+' · '+(orig.nf?('NF '+orig.nf):'sem nota')+' '+(orig.fornecedor||''));
  const n=notasCompra.notas.find(x=>x.chave===chave); const ni=n&&n.itens.find(x=>x.id===itemId);
  if(ni){ ni.destinos=(ni.destinos||[]).concat([{id:orig.destino_id,item_id:itemId,ordem_id:oid,os_item_id:osItemId,qtde}]); ni.saldo=(Number(ni.saldo)||0)-qtde; }
  return orig;
}
async function confirmarDestino(){
  const {chave,itemId,oid}=destinoCtx; const osItemId=val('dstItem');
  const qtde=parseFloat(String(val('dstQtd')||'').replace(',','.'));
  if(!(qtde>0)){ toast('Informe a quantidade'); return; }
  const btn=document.getElementById('dstOk'); if(btn){ btn.disabled=true; btn.textContent='Salvando…'; }
  try{
    await registrarDestino(chave,itemId,oid,osItemId,qtde);
    // Volta já para a nota (saldo atualizado aqui mesmo) para ligar a próxima peça.
    openNotaCompra(chave); toast('Peça ligada à OS ✓');
    carregarNotasCompra().then(renderNotasCompra).catch(()=>{});
  }catch(e){ if(btn){ btn.disabled=false; btn.textContent='Confirmar'; } avisar('Não foi possível destinar:\n'+e.message); }
}
async function desfazerDestino(ev,chave,destId){ ev.preventDefault();
  confirmar('Desfazer esta ligação? A quantidade volta para o estoque da nota.', async function(){
    try{
      await fiscalPost('desfazer_destino',{id:destId});
      (state.ordens||[]).forEach(o=>(o.itens||[]).forEach(it=>{ if((it.origens||[]).some(x=>x.destino_id===destId)){
        it.origens=it.origens.filter(x=>x.destino_id!==destId); recalcCustoItemOS(it); o.atualizado=Date.now(); } }));
      salvar(); logAcao('Desfez destino de peça', '', destId); toast('Ligação desfeita');
      await carregarNotasCompra(); openNotaCompra(chave); renderNotasCompra();
    }catch(e){ avisar(e.message,{tipo:'erro'}); }
  });
}

/* Compra sem nota (balcão, peça usada, pessoa física): entra no estoque e destina às OS igual a uma nota. */
let manItens=[], manComprovante=null;
function abrirEntradaManual(){ if(!pode('editar')){ toast('Sem permissão'); return; }
  manItens=[{descricao:'',qtde:'1',custo:'',ncm:'',peca_id:''}]; manComprovante=null; renderEntradaManual(); }
function renderEntradaManual(){
  const forn=(state.fornecedores||[]).slice().sort((a,b)=>(a.nome||'').localeCompare(b.nome||''));
  const fSel=document.getElementById('manForn'); const fAtual=fSel?fSel.value:'';
  const vals={nome:val('manFornNome')||'',cnpj:val('manCnpj')||'',data:val('manData')||toISO(hoje()),obs:val('manObs')||'',frete:val('manFrete')||''};
  const linhas=manItens.map((i,ix)=>`<div class="note" style="margin-top:8px;white-space:normal">
      <div class="field"><label>Peça</label><input list="manPecasDL" value="${esc(i.descricao)}" placeholder="Nome da peça" oninput="manSet(${ix},'descricao',this.value)"></div>
      <div style="display:flex;gap:8px">
        <div class="field" style="flex:1"><label>Qtde</label><input inputmode="decimal" value="${esc(i.qtde)}" oninput="manSet(${ix},'qtde',this.value)"></div>
        <div class="field" style="flex:1"><label>Custo unit.</label><input inputmode="decimal" placeholder="R$ 0,00" value="${esc(i.custo)}" oninput="manSet(${ix},'custo',this.value)"></div>
        <div class="field" style="flex:1"><label>NCM (opcional)</label><input inputmode="numeric" id="manNcm-${ix}" value="${esc(i.ncm)}" oninput="manSet(${ix},'ncm',this.value)"></div>
      </div>${manItens.length>1?`<a href="#" style="color:var(--red);font-size:var(--fs-sm)" onclick="event.preventDefault(); manItens.splice(${ix},1); renderEntradaManual();">remover peça</a>`:''}</div>`).join('');
  openModal(`<h3>Compra sem nota</h3>
    <div class="field"><label>Comprado de</label><select id="manForn" onchange="document.getElementById('manNovoBox').style.display=this.value==='__novo__'?'block':'none'">
      <option value="__novo__">➕ Outro / novo (digite abaixo)</option>${forn.map(f=>`<option value="${f.id}">${esc(f.nome)}${f.cnpj?(' · '+esc(f.cnpj)):''}</option>`).join('')}</select></div>
    <div id="manNovoBox"><div class="field"><label>Nome (loja, desmanche ou pessoa)</label><input id="manFornNome" value="${esc(vals.nome)}"></div>
      <div class="field"><label>CNPJ ou CPF (opcional)</label><input id="manCnpj" inputmode="numeric" value="${esc(vals.cnpj)}"></div></div>
    <div class="field"><label>Data da compra</label><input type="date" id="manData" value="${esc(vals.data)}"></div>
    <datalist id="manPecasDL">${(state.pecas||[]).map(p=>`<option value="${esc(p.nome)}">`).join('')}</datalist>
    ${linhas}
    <button class="btn sm" style="margin-top:8px" onclick="manItens.push({descricao:'',qtde:'1',custo:'',ncm:'',peca_id:''}); renderEntradaManual();">➕ Outra peça</button>
    <div class="field" style="margin-top:12px"><label>Foto do recibo ou comprovante (opcional)</label>
      <input type="file" accept="image/*" onchange="manEnviarComprovante(this)"><div id="manCompSt" style="font-size:var(--fs-sm);color:var(--muted)">${manComprovante?'✓ Comprovante anexado':''}</div></div>
    <div class="field"><label>Frete / entrega (opcional)</label><input id="manFrete" inputmode="decimal" placeholder="R$ 0,00" value="${esc(vals.frete)}">
      <div style="font-size:var(--fs-sm);color:var(--muted)">É dividido em partes iguais por unidade comprada e entra no custo das peças.</div></div>
    <div class="field"><label>Observação (opcional)</label><input id="manObs" value="${esc(vals.obs)}" placeholder="Ex.: peça usada, garantia de 90 dias"></div>
    <div style="display:flex;gap:8px;margin-top:14px"><button class="btn gold" id="manSalvar" onclick="salvarEntradaManual()">Salvar entrada</button><button class="btn" onclick="closeModal()">Cancelar</button></div>`);
  const sel=document.getElementById('manForn'); if(sel&&fAtual) sel.value=fAtual;
  document.getElementById('manNovoBox').style.display=sel.value==='__novo__'?'block':'none';
}
function manSet(ix,k,v){ const i=manItens[ix]; if(!i) return; i[k]=v;
  if(k==='descricao'){ const p=(state.pecas||[]).find(p=>(p.nome||'').trim().toLowerCase()===v.trim().toLowerCase());
    i.peca_id=p?p.id:''; if(p&&p.ncm&&!i.ncm){ i.ncm=p.ncm; const e=document.getElementById('manNcm-'+ix); if(e) e.value=p.ncm; } } }
async function manEnviarComprovante(input){ const file=input.files&&input.files[0]; if(!file) return; const st=document.getElementById('manCompSt');
  try{ if(st) st.textContent='Enviando…'; const b=await comprimirImagem(file);
    const d=await uploadComProgresso('/gestao/api/midia/upload', b, b.type||'image/jpeg', 'image', pct=>{ if(st) st.textContent='Enviando… '+pct+'%'; });
    manComprovante=d.key; if(st) st.textContent='✓ Comprovante anexado'; }
  catch(e){ manComprovante=null; if(st) st.textContent='Não foi possível enviar: '+e.message; } }
async function salvarEntradaManual(){
  const fid=val('manForn'); const novo=fid==='__novo__';
  const corpo={ fornecedor_id:novo?null:fid, fornecedor_nome:novo?tc((val('manFornNome')||'').trim()):'', cnpj:novo?val('manCnpj'):'',
    data:val('manData'), obs:val('manObs'), comprovante:manComprovante, frete:moneyParse(val('manFrete')),
    itens:manItens.map(i=>({peca_id:i.peca_id||null, descricao:tc((i.descricao||'').trim()), qtde:parseFloat(String(i.qtde||'').replace(',','.'))||0, custo:moneyParse(i.custo), ncm:i.ncm})) };
  if(novo&&!corpo.fornecedor_nome){ toast('Informe de quem foi comprado'); return; }
  if(!corpo.itens.some(i=>i.descricao&&i.qtde>0)){ toast('Informe a peça e a quantidade'); return; }
  const btn=document.getElementById('manSalvar'); if(btn){ btn.disabled=true; btn.textContent='Salvando…'; }
  try{
    const r=await fiscalPost('entrada_manual',corpo);
    logAcao('Lançou compra sem nota', corpo.fornecedor_nome||fornecedorNome(fid), corpo.itens.map(i=>i.qtde+' × '+i.descricao).join(', '));
    toast('Compra sem nota lançada ✓');
    await carregarNotasCompra(); sincronizar(); renderNotasCompra(); openNotaCompra(r.chave);
  }catch(e){ if(btn){ btn.disabled=false; btn.textContent='Salvar entrada'; } avisar('Não foi possível salvar:\n'+e.message); }
}
async function excluirEntradaManual(chave){
  confirmar('Excluir esta compra sem nota? As peças saem do estoque.', async function(){
    try{ await fiscalPost('excluir_manual',{chave}); logAcao('Excluiu compra sem nota', '', chave); toast('Entrada excluída');
      await carregarNotasCompra(); closeModal(); renderNotasCompra(); }catch(e){ avisar(e.message,{tipo:'erro'}); } }); }

/* ==================================================================
   FISCAL — regra de venda de cada peça e estimativa do Simples (DAS)
   As regras vêm do servidor (nota de compra da SEFAZ + Lei 10.485); aqui só
   se mostra, explica, aprova/ajusta e se calcula a estimativa do mês.
================================================================== */
let fiscalAba='regras', fiscalRegras=null, fiscalFiltro='', fiscalSoConferir=false, simplesMes='';
const FISCAL_STATUS={conferir:['Conferir','#E8B23A'],automatica:['Automática','#9AA3AF'],aprovada:['Aprovada','#48B98A'],ajustada:['Ajustada','#7db4e6']};
function fiscalChip(st){ const [t,c]=FISCAL_STATUS[st]||['—','#9AA3AF']; return `<span class="badge" style="color:${c};border-color:${c}">${t}</span>`; }
function fiscalRegraTxt(r){ return r?`CFOP ${esc(r.cfop)} · CSOSN ${esc(r.csosn)} · PIS/Cofins ${esc(r.pis_cst)}`:'sem regra'; }
async function carregarRegrasFiscais(){
  const r=await fetch(API_FISCAL+'/regras'); const d=await r.json().catch(()=>({})); if(!r.ok) throw new Error(d.error||('http '+r.status));
  fiscalRegras=d.pecas||[];
}
function renderFiscal(){
  const box=document.getElementById('fiscalBox'); if(!box) return;
  // Configuração fiscal, dados da empresa e certificado: só com a permissão "Fiscal". O gestor sem ela vê só a estimativa do Simples.
  const podeFiscal=telaLiberada('fiscal');
  if(!podeFiscal&&!ehGestor()){ box.innerHTML='<div class="note empty-note">Sem permissão. Peça ao administrador a permissão "Fiscal".</div>'; return; }
  const abas=[['regras','Regras das peças'],['emissao','Nota de peças'],['servico','Nota de serviço'],['simples','Simples (estimativa)'],['empresa','Empresa']].filter(a=>a[0]==='simples'?ehGestor():podeFiscal);
  if(!abas.some(a=>a[0]===fiscalAba)) fiscalAba='regras';
  box.innerHTML=`<div class="seg" style="display:flex;gap:6px;margin:0 0 12px;flex-wrap:wrap">${abas.map(a=>`<button class="btn sm ${fiscalAba===a[0]?'gold':''}" onclick="fiscalAba='${a[0]}'; renderFiscal()">${a[1]}</button>`).join('')}</div><div id="fiscalConteudo"><div class="note">Carregando…</div></div>`;
  const pronto=()=>{ if(fiscalAba==='regras') desenharRegrasFiscais(); else if(fiscalAba==='emissao') desenharEmissaoCfg(); else if(fiscalAba==='servico') desenharServicoCfg(); else if(fiscalAba==='empresa') desenharEmpresaCfg(); else desenharSimples(); };
  const precisa=[]; if(!fiscalRegras) precisa.push(carregarRegrasFiscais()); if(fiscalAba==='simples'&&!notasCompra) precisa.push(carregarNotasCompra());
  if(precisa.length) Promise.all(precisa).then(pronto).catch(e=>{ const c=document.getElementById('fiscalConteudo'); if(c) c.innerHTML='<div class="note">Erro ao carregar: '+esc(e.message)+'</div>'; });
  else pronto();
}

/* ---- Regras das peças ---- */
function desenharRegrasFiscais(){
  const el=document.getElementById('fiscalConteudo'); if(!el) return;
  const todas=fiscalRegras||[]; const q=(fiscalFiltro||'').trim().toLowerCase();
  const lista=todas.filter(p=>(!fiscalSoConferir||p.status==='conferir')&&(!q||[p.nome,p.codigo,p.ncm].some(v=>String(v||'').toLowerCase().includes(q))));
  const nConf=todas.filter(p=>p.status==='conferir').length;
  el.innerHTML=`<div class="note" style="margin:0 0 12px;white-space:normal">Para cada peça, o sistema decide sozinho os códigos da nota de venda a partir de <b>como ela foi comprada</b> (nota do fornecedor na SEFAZ) e da <b>Lei 10.485</b> (peças monofásicas). Toque numa peça para ver o motivo. <b>${nConf}</b> peça(s) com dúvida para o contador conferir.
    <div style="margin-top:8px">✓ <b>Peça sem ST</b>: CFOP 5102 (outro estado 6102) e CSOSN 102, confirmado pelo contador em 26/10/2026.<br>
    ✓ <b>Peça comprada com ST já paga</b> (ex.: óleo): CSOSN 500, para o ICMS <b>não ser pago duas vezes</b> no DAS.</div></div>
    <input id="fiscalBusca" placeholder="🔎 Buscar peça, código ou NCM" value="${esc(fiscalFiltro)}" oninput="fiscalFiltro=this.value; desenharRegrasFiscaisLista()" style="width:100%">
    <label style="display:flex;gap:8px;align-items:center;justify-content:flex-start;text-align:left;font-size:var(--fs-base);margin:8px 0;color:var(--muted);cursor:pointer"><input type="checkbox" style="width:18px;height:18px;flex:none;margin:0" ${fiscalSoConferir?'checked':''} onchange="fiscalSoConferir=this.checked; desenharRegrasFiscaisLista()"><span>Só as que precisam conferir</span></label>
    <div class="rows" id="fiscalLista"></div>`;
  desenharRegrasFiscaisLista();
}
function desenharRegrasFiscaisLista(){
  const el=document.getElementById('fiscalLista'); if(!el) return;
  const q=(fiscalFiltro||'').trim().toLowerCase();
  const lista=(fiscalRegras||[]).filter(p=>(!fiscalSoConferir||p.status==='conferir')&&(!q||[p.nome,p.codigo,p.ncm].some(v=>String(v||'').toLowerCase().includes(q))));
  el.innerHTML=lista.length?lista.map(p=>`<div class="row click" onclick='abrirRegraFiscal("${p.peca_id}")'><div class="main">
      <div class="t">${p.codigo?('<b>'+esc(p.codigo)+'</b> · '):''}${esc(p.nome)} ${fiscalChip(p.status)}</div>
      <div class="s">NCM ${esc(p.ncm||'—')} · ${fiscalRegraTxt(p.efetiva)}</div>
      ${p.avisos.length?`<div class="s" style="color:var(--gold)">⚠ ${esc(p.avisos[0])}${p.avisos.length>1?(' (+'+(p.avisos.length-1)+')'):''}</div>`:''}</div>${chev()}</div>`).join('')
    :emptyState('Nenhuma peça aqui','As peças aparecem quando entram por nota de compra ou compra sem nota.');
}
function abrirRegraFiscal(pid){
  const p=(fiscalRegras||[]).find(x=>x.peca_id===pid); if(!p) return; const r=p.efetiva||{};
  const s=p.salva;
  const compras=p.compras.map(c=>`<tr><td>${esc(c.fornecedor||'—')}<div style="color:#999;font-size:var(--fs-xs)">${c.nf?('NF '+esc(c.nf)):'sem nota'} · ${nfeFmtData(c.data)}</div></td><td>${fiscalRegraTxt(c.regra)}</td></tr>`).join('');
  openModal(`<h3>${p.codigo?(esc(p.codigo)+' · '):''}${esc(p.nome)}</h3>
    <div class="note" style="white-space:normal"><div style="font-size:var(--fs-lg);margin-bottom:4px"><b>${fiscalRegraTxt(r)}</b> ${fiscalChip(p.status)}</div>${r.cfop_fora?('Cliente de outro estado: CFOP '+esc(r.cfop_fora)+' · '):''}NCM ${esc(p.ncm||'—')} · ${r.st?'com ST (ICMS já pago)':'sem ST (ICMS no DAS)'} · ${r.mono?'monofásica (PIS/Cofins já pago)':'PIS/Cofins normal'}${r.lubrificante?' · lubrificante':''}</div>
    <div class="section-label">Por que esta regra</div>
    <div class="note" style="white-space:normal">${(r.motivos||[]).map(m=>'• '+esc(m)).join('<br>')}</div>
    ${p.avisos.length?`<div class="section-label">Para o contador conferir</div><div class="note" style="white-space:normal;border-color:var(--gold)">${p.avisos.map(a=>'⚠ '+esc(a)).join('<br>')}</div>`:''}
    ${s?`<div class="note" style="margin-top:8px;white-space:normal">${s.tipo==='aprovada'?'✓ Aprovada':'✎ Ajustada à mão'} por <b>${esc(s.por||'—')}</b> em ${new Date(s.em).toLocaleDateString('pt-BR')}${s.obs?(': '+esc(s.obs)):''}</div>`:''}
    ${compras?`<div class="section-label">Compras desta peça</div><table style="width:100%;font-size:var(--fs-base)">${compras}</table>`:''}
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:14px">
      ${pode('editar')&&p.sugerida&&p.status!=='aprovada'?`<button class="btn gold" onclick='aprovarRegraFiscal("${pid}")'>✓ Aprovar regra</button>`:''}
      ${pode('editar')?`<button class="btn" onclick='ajustarRegraFiscal("${pid}")'>Ajustar</button>`:''}
      ${pode('editar')&&s?`<button class="btn" onclick='limparRegraFiscal("${pid}")'>Voltar ao automático</button>`:''}
      <button class="btn" onclick="closeModal()">Fechar</button></div>`);
}
async function postRegraFiscal(corpo,msg,pid){
  try{ const u=(typeof usuarioAtual!=='undefined'&&usuarioAtual)||{}; await fiscalPost('regra',{...corpo,peca_id:pid,quem:u.nome||''});
    const p=(fiscalRegras||[]).find(x=>x.peca_id===pid); logAcao(msg, p?(p.codigo||p.nome):'', corpo.obs||'');
    await carregarRegrasFiscais(); abrirRegraFiscal(pid); if(document.getElementById('fiscalLista')) desenharRegrasFiscaisLista(); toast(msg+' ✓'); }
  catch(e){ avisar(e.message,{tipo:'erro'}); }
}
function aprovarRegraFiscal(pid){ const p=(fiscalRegras||[]).find(x=>x.peca_id===pid); if(!p||!p.sugerida) return;
  const base=[p.sugerida.cfop,p.sugerida.csosn,p.sugerida.pis_cst].join('/');
  confirmar('Aprovar '+base.replace(/\//g,' · ')+' para esta peça?\n\nUse depois de o contador confirmar. Se uma compra nova mudar a regra, ela volta para "Conferir".',
    ()=>postRegraFiscal({acao:'aprovar',base},'Aprovou regra fiscal',pid),'Aprovar','green'); }
function ajustarRegraFiscal(pid){ const p=(fiscalRegras||[]).find(x=>x.peca_id===pid); if(!p) return; const r=p.efetiva||{};
  openModal(`<h3>Ajustar regra · ${esc(p.nome)}</h3>
    <div class="note" style="white-space:normal">Use só com orientação do contador. A regra ajustada vale em toda venda desta peça até você voltar ao automático.</div>
    <div style="display:flex;gap:8px"><div class="field" style="flex:1"><label>CFOP</label><input id="rfCfop" inputmode="numeric" value="${esc(r.cfop||'')}"></div>
    <div class="field" style="flex:1"><label>CSOSN</label><input id="rfCsosn" inputmode="numeric" value="${esc(r.csosn||'')}"></div>
    <div class="field" style="flex:1"><label>CST PIS/Cofins</label><input id="rfPis" inputmode="numeric" value="${esc(r.pis_cst||'')}"></div></div>
    <div class="field"><label>Motivo (obrigatório)</label><input id="rfObs" placeholder="Ex.: contador orientou em 26/10"></div>
    <div style="display:flex;gap:8px;margin-top:12px"><button class="btn gold" onclick='postRegraFiscal({acao:"ajustar",regra:{cfop:val("rfCfop").trim(),csosn:val("rfCsosn").trim(),pis_cst:val("rfPis").trim()},obs:val("rfObs")},"Ajustou regra fiscal","${pid}")'>Salvar</button>
    <button class="btn" onclick='abrirRegraFiscal("${pid}")'>Voltar</button></div>`); }
function limparRegraFiscal(pid){ confirmar('Voltar esta peça para a regra automática?', ()=>postRegraFiscal({acao:'limpar'},'Voltou regra fiscal ao automático',pid)); }

/* ---- Estimativa do Simples Nacional ----
   LC 123/2006, anexos com a redação da LC 155/2016 (conferidos no Planalto em 26/10/2026).
   Alíquota efetiva = (RBT12 × alíquota nominal − parcela a deduzir) ÷ RBT12 (art. 18, §1º-A).
   Separação de receitas (o que não se paga de novo no DAS):
   • peça com ST já paga → sem a parte do ICMS;  • peça monofásica → sem a parte de PIS e Cofins. */
const SIMPLES_ANEXOS={
  I:{nome:'Anexo I (comércio, peças)', tributos:['IRPJ','CSLL','Cofins','PIS','CPP','ICMS'],
    faixas:[[180000,4.00,0],[360000,7.30,5940],[720000,9.50,13860],[1800000,10.70,22500],[3600000,14.30,87300],[4800000,19.00,378000]],
    rep:[[5.50,3.50,12.74,2.76,41.50,34.00],[5.50,3.50,12.74,2.76,41.50,34.00],[5.50,3.50,12.74,2.76,42.00,33.50],[5.50,3.50,12.74,2.76,42.00,33.50],[5.50,3.50,12.74,2.76,42.00,33.50],[13.50,10.00,28.27,6.13,42.10,0]]},
  III:{nome:'Anexo III (serviço, mão de obra)', tributos:['IRPJ','CSLL','Cofins','PIS','CPP','ISS'],
    faixas:[[180000,6.00,0],[360000,11.20,9360],[720000,13.50,17640],[1800000,16.00,35640],[3600000,21.00,125640],[4800000,33.00,648000]],
    rep:[[4.00,3.50,12.82,2.78,43.40,33.50],[4.00,3.50,14.05,3.05,43.40,32.00],[4.00,3.50,13.64,2.96,43.40,32.50],[4.00,3.50,13.64,2.96,43.40,32.50],[4.00,3.50,12.82,2.78,43.40,33.50],[35.00,15.00,16.03,3.47,30.50,0]]}
};
function simplesFaixa(anexo,rbt12){ const A=SIMPLES_ANEXOS[anexo]; let i=A.faixas.findIndex(f=>rbt12<=f[0]); if(i<0) i=A.faixas.length-1;
  const [,nom,pd]=A.faixas[i]; const ef=rbt12>0?Math.max(0,(rbt12*nom/100-pd)/rbt12*100):nom;
  let rep=A.rep[i].slice();
  // Anexo III, 5ª faixa: ISS limitado a 5% (nota (*) do anexo); a diferença vai para os federais.
  if(anexo==='III'&&ef*rep[5]/100>5){ const x=ef-5; rep=[6.02,5.26,19.28,4.18,65.26].map(p=>p*x/ef); rep.push(5/ef*100); }
  return {faixa:i+1, nominal:nom, deduzir:pd, efetiva:ef, rep}; }
function simplesMesPadrao(){ const d=new Date(); d.setDate(1); d.setMonth(d.getMonth()-1); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0'); }
function simplesMesesAntes(ym,n){ const [y,m]=ym.split('-').map(Number); const d=new Date(y,m-1-n,1); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0'); }
function simplesCfg(k){ try{ return JSON.parse(state.config[k]||'{}'); }catch(e){ return {}; } }
function simplesSalvarCfg(k,mes,v){ const o=simplesCfg(k); if(v===''||v==null||isNaN(v)) delete o[mes]; else o[mes]=v; state.config[k]=JSON.stringify(o); salvar(); desenharSimples(); }
// Regra de cada pedaço de uma peça vendida na OS: a da nota ligada; o resto, a regra da peça.
function simplesRegrasDoItem(it){
  const porItemNota={}; ((notasCompra&&notasCompra.notas)||[]).forEach(n=>n.itens.forEach(i=>{ porItemNota[i.id]=i.regra; }));
  const porPeca={}; (fiscalRegras||[]).forEach(p=>{ porPeca[p.peca_id]=p; });
  const q=Number(it.qtde)||1; const partes=[]; let ligada=0;
  (it.origens||[]).forEach(o=>{ const r=porItemNota[o.item_id]||(porPeca[o.peca_id]&&porPeca[o.peca_id].efetiva); const qq=Math.min(Number(o.qtde)||0,q-ligada); if(qq>0){ partes.push({frac:qq/q, regra:r||null}); ligada+=qq; } });
  if(ligada<q){ const pc=(it.peca_id&&porPeca[it.peca_id])||(fiscalRegras||[]).find(p=>(p.nome||'').trim().toLowerCase()===(it.nome||'').trim().toLowerCase());
    const pAj=pc&&pc.salva&&pc.salva.tipo==='ajustada'?pc.salva.regra:null;
    partes.push({frac:(q-ligada)/q, regra:pAj||(pc?pc.efetiva:null)}); }
  // regra ajustada pelo contador vale também sobre a nota ligada
  return partes.map(p=>{ const pc=it.peca_id&&porPeca[it.peca_id]; return (pc&&pc.salva&&pc.salva.tipo==='ajustada')?{...p,regra:pc.salva.regra}:p; });
}
function simplesApurar(mes){
  const ini=mes+'-01', fim=mes+'-31';
  const oss=(state.ordens||[]).filter(o=>osStatus(o)==='executado'&&o.data&&o.data>=ini&&o.data<=fim);
  const grupos={servico:0,pecaSemST:0,pecaST:0,pecaMono:0,pecaMonoST:0,semRegra:0}; const semRegra=[];
  oss.forEach(o=>{
    const bruto=osTotalBruto(o); const geral=(o.descontos||[]).filter(d=>d.tipo!=='peca'&&d.tipo!=='mdo').reduce((s,d)=>s+(Number(d.valor)||0),0);
    const fatorGeral=bruto>0?Math.max(0,1-geral/bruto):1;
    (o.maodeobra||[]).forEach(m=>{ grupos.servico+=Math.max(0,(Number(m.valor)||0)-descontoAlvo(o,'mdo',m.id))*fatorGeral; });
    (o.itens||[]).forEach(it=>{ const v=Math.max(0,(Number(it.valor)||0)*(Number(it.qtde)||1)-descontoAlvo(o,'peca',it.id))*fatorGeral; if(!v) return;
      simplesRegrasDoItem(it).forEach(p=>{ const val=v*p.frac; const r=p.regra;
        if(!r){ grupos.semRegra+=val; semRegra.push({o,it,val}); return; }
        grupos[r.mono?(r.st?'pecaMonoST':'pecaMono'):(r.st?'pecaST':'pecaSemST')]+=val; }); });
  });
  return {oss,grupos,semRegra};
}
function desenharSimples(){
  const el=document.getElementById('fiscalConteudo'); if(!el) return;
  if(!simplesMes) simplesMes=simplesMesPadrao(); const mes=simplesMes;
  const {oss,grupos,semRegra}=simplesApurar(mes);
  // RBT12 do sistema: OS executadas nos 12 meses anteriores ao mês.
  const de=simplesMesesAntes(mes,12)+'-01', ate=simplesMesesAntes(mes,1)+'-31';
  const rbtSistema=(state.ordens||[]).filter(o=>osStatus(o)==='executado'&&o.data&&o.data>=de&&o.data<=ate).reduce((s,o)=>s+osTotal(o),0);
  const primeira=(state.ordens||[]).filter(o=>osStatus(o)==='executado'&&o.data).map(o=>o.data).sort()[0]||'';
  const historicoCurto=!primeira||primeira>de;
  const rbtCont=simplesCfg('simples_rbt12')[mes]; const issCont=simplesCfg('simples_iss_contador')[mes];
  const rbt=rbtCont!=null?Number(rbtCont):rbtSistema;
  const A1=simplesFaixa('I',rbt), A3=simplesFaixa('III',rbt);
  const pct=n=>(Number(n)||0).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:4})+'%';
  // tributos excluídos por grupo (índices do anexo I: 2 Cofins, 3 PIS, 5 ICMS)
  const linhas=[
    ['Mão de obra (serviço)','III',grupos.servico,[],'Anexo III, com ISS'],
    ['Peças sem ST','I',grupos.pecaSemST,[],'Paga tudo, inclusive o ICMS'],
    ['Peças com ST já paga','I',grupos.pecaST,[5],'Sem o ICMS (já pago pelo fornecedor)'],
    ['Peças monofásicas','I',grupos.pecaMono,[2,3],'Sem PIS e Cofins (já pagos na fábrica)'],
    ['Monofásicas com ST','I',grupos.pecaMonoST,[2,3,5],'Sem ICMS, PIS e Cofins'],
    ['Peças sem regra','I',grupos.semRegra,[],'Calculado como "paga tudo" até ter regra'],
  ].filter(l=>l[2]>0.004);
  const porTributo={}; let total=0, totalSemSeparar=0;
  const calc=linhas.map(([nome,anexo,rec,excl,obs])=>{ const F=anexo==='I'?A1:A3; const A=SIMPLES_ANEXOS[anexo];
    let aliq=0; F.rep.forEach((p,ix)=>{ if(excl.includes(ix)) return; const v=rec*F.efetiva/100*p/100; aliq+=F.efetiva*p/100; const t=A.tributos[ix]; porTributo[t]=(porTributo[t]||0)+v; });
    const das=rec*aliq/100; total+=das; totalSemSeparar+=rec*F.efetiva/100; return {nome,anexo,rec,aliq,das,obs}; });
  const receita=linhas.reduce((s,l)=>s+l[2],0);
  const issEf=A3.efetiva*A3.rep[5]/100;
  el.innerHTML=`
    <div class="note" style="white-space:normal;margin:0 0 12px">⚠️ <b>Estimativa.</b> O valor oficial é o que o contador apura no PGDAS-D. Esta conta usa as OS executadas do mês no sistema, as regras de cada peça e as tabelas da LC 123/2006, e serve para você conferir e não pagar nem a mais nem a menos.</div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:flex-end;margin-bottom:10px">
      <div class="field" style="margin:0"><label>Mês (competência)</label><input type="month" value="${mes}" onchange="simplesMes=this.value; desenharSimples()"></div></div>
    <div class="section-label">Faturamento dos últimos 12 meses (RBT12)</div>
    <div class="note" style="white-space:normal">Pelo sistema: <b>${moneyFmt(rbtSistema)}</b>${historicoCurto?' <span style="color:var(--gold)">· o sistema ainda não tem 12 meses de OS, então esse valor fica abaixo do real</span>':''}
      <div class="field" style="margin:8px 0 0"><label>RBT12 informado pelo contador (está no extrato do PGDAS do mês)</label>
      <input inputmode="decimal" placeholder="R$ 0,00" value="${rbtCont!=null?String(rbtCont).replace('.',','):''}" onchange="simplesSalvarCfg('simples_rbt12','${mes}',this.value===''?'':moneyParse(this.value))"></div>
      <div style="margin-top:6px">Usado na conta: <b>${moneyFmt(rbt)}</b> ${rbtCont!=null?'(do contador)':'(do sistema)'}</div></div>
    <table class="grade-fiscal" style="width:100%;font-size:var(--fs-base);margin:10px 0;border-collapse:collapse">
      <tr><th style="text-align:left">Anexo</th><th>Faixa</th><th>Alíquota nominal</th><th>Parcela a deduzir</th><th>Alíquota efetiva</th></tr>
      ${[['I',A1],['III',A3]].map(([k,F])=>`<tr><td>${SIMPLES_ANEXOS[k].nome}</td><td style="text-align:center">${F.faixa}ª</td><td style="text-align:center">${pct(F.nominal)}</td><td style="text-align:center">${moneyFmt(F.deduzir)}</td><td style="text-align:center"><b>${pct(F.efetiva)}</b></td></tr>`).join('')}
    </table>
    <div class="note" style="white-space:normal">Alíquota de ISS da nota de serviço neste mês: <b>${pct(issEf)}</b> (parte do ISS na alíquota efetiva do Anexo III).
      <div class="field" style="margin:8px 0 0"><label>Alíquota de ISS informada pelo contador</label>
      <input inputmode="decimal" placeholder="Ex.: 2,01" value="${issCont!=null?String(issCont).replace('.',','):''}" onchange="simplesSalvarCfg('simples_iss_contador','${mes}',this.value===''?'':parseFloat(this.value.replace(',','.')))"></div>
      ${issCont!=null?(Math.abs(issCont-issEf)<0.015?'<div style="color:var(--green);margin-top:4px">✓ Bate com a conta do sistema.</div>':`<div style="color:var(--gold);margin-top:4px">⚠ Diferente da conta (${pct(issEf)}). Normal se o RBT12 usado não for o mesmo do contador: informe o RBT12 acima.</div>`):''}</div>
    <div class="section-label">Receita de ${mes.split('-').reverse().join('/')} por tipo (${oss.length} OS executadas)</div>
    <table style="width:100%;font-size:var(--fs-base);border-collapse:collapse">
      <tr style="color:#999;font-size:var(--fs-xs)"><td><b>TIPO</b></td><td style="text-align:right"><b>RECEITA</b></td><td style="text-align:right"><b>ALÍQUOTA</b></td><td style="text-align:right"><b>DAS</b></td></tr>
      ${calc.map(c=>`<tr style="border-top:1px solid var(--line)"><td>${esc(c.nome)}<div style="color:#999;font-size:var(--fs-xs)">${esc(c.obs)}</div></td><td style="text-align:right">${moneyFmt(c.rec)}</td><td style="text-align:right">${pct(c.aliq)}</td><td style="text-align:right">${moneyFmt(c.das)}</td></tr>`).join('')||'<tr><td colspan="4" style="color:#999">Nenhuma OS executada neste mês.</td></tr>'}
      <tr style="border-top:2px solid var(--line2)"><td><b>Total</b></td><td style="text-align:right"><b>${moneyFmt(receita)}</b></td><td style="text-align:right">${receita?pct(total/receita*100):'—'}</td><td style="text-align:right"><b style="font-size:var(--fs-xl)">${moneyFmt(total)}</b></td></tr>
    </table>
    ${totalSemSeparar-total>0.01?`<div class="note" style="white-space:normal;margin-top:10px;border-color:var(--green)">💰 Sem separar ST e monofásicos, o DAS seria <b>${moneyFmt(totalSemSeparar)}</b>. A separação correta economiza <b>${moneyFmt(totalSemSeparar-total)}</b> neste mês. Confira com o contador se ele separa assim no PGDAS.</div>`:''}
    <div class="section-label">Por tributo</div>
    <table style="width:100%;font-size:var(--fs-base);border-collapse:collapse">${Object.entries(porTributo).filter(([,v])=>v>0.004).map(([t,v])=>`<tr style="border-top:1px solid var(--line)"><td>${esc(t)}</td><td style="text-align:right">${moneyFmt(v)}</td></tr>`).join('')}</table>
    ${semRegra.length?`<div class="section-label">Peças sem regra (${semRegra.length})</div><div class="note" style="white-space:normal">Estas peças não estão ligadas a nenhuma nota de compra e não foram achadas no cadastro com nota. Entram na conta como "paga tudo", que é o caso mais caro. Ligue a nota em Notas de compra → Destinar.</div>
      <div class="rows">${semRegra.slice(0,30).map(x=>`<div class="row click" onclick='go("os","${x.o.id}")'><div class="main"><div class="t">${esc(x.it.nome)}</div><div class="s">${esc(nfeOsRotulo(x.o))} · ${moneyFmt(x.val)}</div></div>${chev()}</div>`).join('')}</div>`:''}
    <div class="note" style="white-space:normal;margin-top:12px;font-size:var(--fs-sm);color:var(--muted)">Como a conta é feita: alíquota efetiva = (RBT12 × alíquota nominal − parcela a deduzir) ÷ RBT12 (LC 123/2006, art. 18). Mão de obra no Anexo III; peças no Anexo I. Peça com ST tira a parte do ICMS; peça monofásica tira PIS e Cofins. Descontos da OS já descontados da receita. Não entram: receitas fora das OS, ISS retido pelo cliente e ajustes que só o contador vê.</div>`;
}

/* ==================================================================
   NOTA FISCAL DA OS — peças em NF-e (empresa) ou NFC-e (consumidor),
   serviço em NFS-e (API do Ambiente Nacional).
================================================================== */
const NFE_PAGAMENTOS=[['20','PIX'],['01','Dinheiro'],['03','Cartão de crédito'],['04','Cartão de débito'],['15','Boleto'],['18','Transferência bancária'],['99','Outros']];
let emissaoCfg=null, emissaoCtx=null;
async function carregarEmissaoCfg(){ const r=await fetch(API_FISCAL+'/emissao_config'); const d=await r.json(); if(!r.ok) throw new Error(d.error||'http '+r.status); emissaoCfg=d; return d; }
function nfeAmbChip(tp){ return Number(tp)===1?'<span class="badge" style="color:var(--green);border-color:var(--green)">Produção</span>':'<span class="badge" style="color:var(--gold);border-color:var(--gold)">Homologação (teste)</span>'; }
function nfeStChip(s){ const m={autorizada:['Autorizada','#48B98A'],rejeitada:['Rejeitada','#E5675C'],cancelada:['Cancelada','#9AA3AF']}[s]||[s,'#9AA3AF'];
  return `<span class="badge" style="color:${m[1]};border-color:${m[1]}">${m[0]}</span>`; }
function blocoNotasOS(o){
  const emite=pode('emitir_nota'); const temPecas=emite&&(o.itens||[]).length>0, temMdo=emite&&(o.maodeobra||[]).length>0;
  return `<div class="section-label" style="margin-top:14px"><span>Notas fiscais</span></div>
    <div class="form-actions" style="margin-top:0;flex-wrap:wrap">
      ${temPecas?`<button class="btn sm gold" onclick='abrirEmissaoNota("${o.id}")'>🧾 Emitir nota das peças</button>`:''}
      ${temMdo&&pode('editar')?`<button class="btn sm gold" onclick='abrirNotaServico("${o.id}")'>🧾 Emitir nota de serviço</button>`:''}</div>
    <div id="osNotas-${o.id}" class="rows" style="margin-top:6px">${notasOSCache[o.id]||''}</div>`;
}
// A tela da OS é redesenhada a cada sincronização (1 min): sem esta memória o bloco piscava vazio.
const notasOSCache={};
async function carregarNotasOS(oid){
  try{ const q='?ordem_id='+encodeURIComponent(oid);
    const [r,rs]=await Promise.all([fetch(API_FISCAL+'/saidas'+q), fetch(API_FISCAL+'/nfse_saidas'+q)]); if(!r.ok||!rs.ok) return;
    const [d,ds]=await Promise.all([r.json(), rs.json()]);
    const html=(d.notas||[]).map(n=>linhaNotaSaida(n)).join('')+(ds.notas||[]).map(n=>linhaNfse(n)).join('');
    const el=document.getElementById('osNotas-'+oid);
    if(html===notasOSCache[oid]&&el&&el.innerHTML) return;
    notasOSCache[oid]=html; if(el) el.innerHTML=html; }catch(e){ /* mantém o que já está na tela */ }
}
function linhaNotaSaida(n){
  const tipo=n.modelo==='65'?'NFC-e':'NF-e';
  return `<div class="row" style="display:block"><div class="main"><div class="t">${n.tipo==='devolucao'?'↩ Devolução · ':''}${tipo} nº ${n.numero} ${nfeStChip(n.status)} ${nfeAmbChip(n.tp_amb)}</div>
    <div class="s">${moneyFmt(n.valor)} · ${n.dh_emi?new Date(n.dh_emi).toLocaleString('pt-BR'):''}${n.dest_nome?(' · '+esc(n.dest_nome)):''}</div>
    ${n.status==='rejeitada'?`<div class="s" style="color:var(--red)">SEFAZ: ${esc(n.cstat||'')} ${esc(n.xmotivo||'')}</div>`:''}
    ${n.status==='cancelada'?`<div class="s">Cancelada: ${esc(n.cancel_just||'')}</div>`:''}</div>
    ${n.status!=='rejeitada'?`<div class="form-actions" style="margin-top:6px"><a class="btn sm" target="_blank" href="${API_FISCAL}/danfe?id=${n.id}">📄 DANFE / PDF</a>
      <a class="btn sm ghost" href="${API_FISCAL}/xml_saida?id=${n.id}">⬇️ XML</a>
      ${n.status==='cancelada'?`<a class="btn sm ghost" href="${API_FISCAL}/xml_saida?id=${n.id}&evento=cancelamento">⬇️ XML do cancelamento</a>`:''}
      ${n.status==='autorizada'&&pode('emitir_nota')?`<button class="btn sm ghost" style="color:var(--red)" onclick='cancelarNotaSaida("${n.id}","${n.ordem_id}")'>Cancelar nota</button>`:''}</div>`:''}</div>`;
}
// Linhas da nota a partir da OS: cada peça com a regra da nota de compra ligada (ou da peça);
// o desconto da peça e a parte do desconto geral que cabe a ela.
/* Divide um valor em centavos entre várias partes, proporcional aos pesos, e a soma dá exatamente o total
   (o centavo que sobra do arredondamento vai para quem teve a maior fração). */
function rateioCentavos(totalCent,pesos){ const soma=pesos.reduce((s,p)=>s+Math.max(0,p),0); if(!(soma>0)||!totalCent) return pesos.map(()=>0);
  const brutos=pesos.map(p=>totalCent*Math.max(0,p)/soma); const base=brutos.map(Math.floor); let falta=totalCent-base.reduce((s,v)=>s+v,0);
  brutos.map((v,i)=>[v-base[i],i]).sort((a,b)=>b[0]-a[0]||a[1]-b[1]).forEach(([,i])=>{ if(falta>0){ base[i]++; falta--; } }); return base; }
/* Desconto geral da OS (o que não é de uma peça ou serviço específico) repartido por linha, em reais com centavos exatos.
   Chaves: 'i'+posição da peça, 'm'+posição da mão de obra. Peças da NF-e + serviço da NFS-e = desconto da OS. */
function descontoGeralPorLinha(o){ const geral=r2((o.descontos||[]).filter(d=>d.tipo!=='peca'&&d.tipo!=='mdo').reduce((s,d)=>s+(Number(d.valor)||0),0));
  const linhas=[]; (o.itens||[]).forEach((it,ix)=>{ const v=(Number(it.valor)||0)*(Number(it.qtde)||1); if(v>0) linhas.push(['i'+ix,v]); });
  (o.maodeobra||[]).forEach((m,ix)=>{ const v=Number(m.valor)||0; if(v>0) linhas.push(['m'+ix,v]); });
  const bruto=linhas.reduce((s,l)=>s+l[1],0); const cent=Math.round(Math.min(Math.max(0,geral),bruto)*100);
  const partes=rateioCentavos(cent,linhas.map(l=>l[1])); const r={}; linhas.forEach((l,i)=>{ r[l[0]]=partes[i]/100; }); return r; }
function linhasNotaDaOS(o){
  const geralLinha=descontoGeralPorLinha(o);
  const porItemNota={}; ((notasCompra&&notasCompra.notas)||[]).forEach(n=>n.itens.forEach(i=>{ porItemNota[i.id]={...i,nota:n}; }));
  const linhas=[];
  (o.itens||[]).forEach((it,ix)=>{
    const q=Number(it.qtde)||1, vUn=Number(it.valor)||0; if(!(vUn>0)) return;
    const descItem=r2(descontoAlvo(o,'peca',it.id)+(geralLinha['i'+ix]||0));
    const partes=simplesRegrasDoItem(it); const grupos={};
    partes.forEach(p=>{ const k=p.regra?[p.regra.ncm,p.regra.cfop,p.regra.csosn,p.regra.pis_cst,p.regra.origem].join('|'):'sem'; (grupos[k]||=({regra:p.regra,frac:0})).frac+=p.frac; });
    const pc=(fiscalRegras||[]).find(p=>p.peca_id===it.peca_id)||(fiscalRegras||[]).find(p=>(p.nome||'').trim().toLowerCase()===(it.nome||'').trim().toLowerCase());
    const gs=Object.values(grupos); const descGrupo=rateioCentavos(Math.round(descItem*100),gs.map(g=>g.frac));
    gs.forEach((g,gi)=>{ const r=g.regra;
      linhas.push({ nome:it.nome, codigo:it.peca_codigo||(pc&&pc.codigo)||'', qtde:Math.round(q*g.frac*10000)/10000, valorUnit:vUn,
        desconto:descGrupo[gi]/100, ncm:r&&r.ncm||'', cest:r&&r.cest||'', origem:r?r.origem:'0', regra:r||null, manual:!r }); });
  });
  return linhas;
}
/* ---- Dados da empresa emitente (Fiscal → Empresa; API fiscal/empresa) ---- */
let empresaCfg=null;
async function carregarEmpresaCfg(forcar){ if(!empresaCfg||forcar){ const r=await fetch(API_FISCAL+'/empresa'); const d=await r.json(); if(d.error) throw new Error(d.error); empresaCfg=d; } return empresaCfg; }
const semAcento=t=>String(t||'').normalize('NFD').replace(/[̀-ͯ]/g,'').trim().toLowerCase();
/* Cliente sem cidade, ou na mesma cidade da oficina: usa o código IBGE do município da empresa. */
function cidadeDaEmpresa(c){ return !(c&&c.cidade) || semAcento(c.cidade)===semAcento((empresaCfg||{}).xMun); }

/* ---- Nota de serviço (NFS-e) da mão de obra — API fiscal nfse_* ---- */
function linhaNfse(n){
  let erros=[]; try{ erros=JSON.parse(n.erros||'[]'); }catch(e){}
  return `<div class="row" style="display:block"><div class="main"><div class="t">NFS-e ${n.numero?('nº '+esc(n.numero)):('DPS '+esc(n.n_dps||''))} ${nfeStChip(n.status)} ${nfeAmbChip(n.tp_amb)}${n.iss_retido?' <span class="badge">ISS retido</span>':''}</div>
    <div class="s">Serviço · ${moneyFmt((Number(n.valor)||0)-(Number(n.desconto)||0))} · ${new Date(n.criado).toLocaleString('pt-BR')}${n.tomador_nome?(' · '+esc(n.tomador_nome)):''}</div>
    ${n.status==='rejeitada'&&erros.length?`<div class="s" style="color:var(--red)">Receita: ${erros.map(e=>esc(((e.codigo||'')+' '+(e.mensagem||'')).trim())).join(' · ')}</div>`:''}
    ${n.status==='cancelada'?`<div class="s">Cancelada: ${esc(n.cancel_just||'')}</div>`:''}</div>
    ${n.status!=='rejeitada'?`<div class="form-actions" style="margin-top:6px"><a class="btn sm" target="_blank" href="${API_FISCAL}/nfse_danfse?id=${n.id}">📄 DANFSe / PDF</a><a class="btn sm ghost" href="${API_FISCAL}/nfse_xml?id=${n.id}">⬇️ XML</a>
      ${n.chave?`<button class="btn sm ghost" onclick='copiarTexto("${n.chave}","Chave da NFS-e copiada")'>Copiar chave</button>`:''}
      ${n.status==='cancelada'?`<a class="btn sm ghost" href="${API_FISCAL}/nfse_xml?id=${n.id}&evento=cancelamento">⬇️ XML do cancelamento</a>`:''}
      ${n.status==='autorizada'&&pode('emitir_nota')?`<button class="btn sm ghost" style="color:var(--red)" onclick='cancelarNfseSaida("${n.id}","${n.ordem_id}")'>Cancelar nota</button>`:''}</div>`:''}</div>`;
}
function copiarTexto(t,msg){ try{ navigator.clipboard.writeText(t).then(()=>toast(msg||'Copiado ✓')); }catch(e){ pedirTexto('Não deu para copiar sozinho. Selecione o texto abaixo e copie:',{titulo:'Copiar',valor:t,somenteLeitura:true}); } }
/* Valor da mão de obra e o desconto dela (próprio + parte proporcional do desconto geral, igual às peças). */
function mdoDaNota(o){
  const geralLinha=descontoGeralPorLinha(o);
  const linhas=(o.maodeobra||[]).filter(m=>Number(m.valor)>0);
  const valor=linhas.reduce((s,m)=>s+(Number(m.valor)||0),0);
  const desconto=(o.maodeobra||[]).reduce((s,m,ix)=>Number(m.valor)>0?s+descontoAlvo(o,'mdo',m.id)+(geralLinha['m'+ix]||0):s,0);
  return { linhas, valor:Math.round(valor*100)/100, desconto:Math.round(Math.min(desconto,valor)*100)/100 };
}
let nfseCtx=null, nfseCfg={tpAmb:2,aliquota:2.01};
async function abrirNotaServico(oid){
  const o=getOS(oid); if(!o) return;
  openModal('<div class="note">Carregando…</div>');
  let ja=[];
  try{ const q='?ordem_id='+encodeURIComponent(oid);
    const [cfg,lista]=await Promise.all([fetch(API_FISCAL+'/nfse_config').then(r=>r.json()), fetch(API_FISCAL+'/nfse_saidas'+q).then(r=>r.json()), carregarEmpresaCfg()]);
    if(cfg.error) throw new Error(cfg.error); nfseCfg=cfg; ja=((lista&&lista.notas)||[]).filter(n=>n.status==='autorizada'&&Number(n.tp_amb)===Number(cfg.tpAmb)); }
  catch(e){ openModal(`<div class="note">Não foi possível carregar: ${esc(e.message)}</div><button class="btn" onclick="closeModal()">Fechar</button>`); return; }
  const v=getVeiculo(o.veiculo_id); const c=v?getCliente(v.cliente_id):null; const m=mdoDaNota(o);
  const mesmaCidade=cidadeDaEmpresa(c);
  nfseCtx={ oid, ja, valor:m.valor, desconto:m.desconto, issRetido:false,
    descricao:m.linhas.map(x=>String(x.desc||'Serviço').trim()).join('; ').toUpperCase(),
    info:[o.codigo?('OS '+o.codigo):'', v?[nomeVeiculo(v), v.placa?('placa '+v.placa):''].filter(Boolean).join(' '):''].filter(Boolean).join(' · '),
    tomador:{ doc:normDoc(c&&c.cpf), nome:(c&&(c.razao||c.nome))||'', xLgr:(c&&c.rua)||'', nro:(c&&c.numero)||'SN',
      xCpl:[(c&&c.quadra)?'QD '+c.quadra:'',(c&&c.lote)?'LT '+c.lote:'',(c&&c.complemento)||''].filter(Boolean).join(' '),
      xBairro:(c&&c.setor)||'', cep:normDoc(c&&c.cep), cMun:mesmaCidade?((empresaCfg||{}).cMun||''):'', fone:normDoc(c&&(c.telefone1||c.telefone)) } };
  renderNotaServico();
  const t=nfseCtx.tomador;
  if(!t.cMun&&t.cep.length===8){ try{ const j=await (await fetch('https://viacep.com.br/ws/'+t.cep+'/json/')).json(); if(j&&!j.erro){ t.cMun=j.ibge||''; if(!t.xLgr) t.xLgr=j.logradouro||''; if(!t.xBairro) t.xBairro=j.bairro||''; renderNotaServico(); } }catch(e){} }
}
function renderNotaServico(){
  const x=nfseCtx, t=x.tomador, doc=normDoc(t.doc), cnpj=doc.length===14; if(!cnpj) x.issRetido=false;
  const liq=Math.round((x.valor-x.desconto)*100)/100, aliq=Number(nfseCfg.aliquota)||2.01, iss=x.issRetido?Math.round(liq*aliq)/100:0;
  const endOk=t.cep.length===8&&t.cMun&&t.xLgr&&t.xBairro;
  openModal(`<h3>Nota de serviço (NFS-e)</h3>
    <div class="note" style="white-space:normal">Ambiente: ${nfeAmbChip(nfseCfg.tpAmb)}${nfseCfg.tpAmb===2?' — teste da Receita, <b>sem valor fiscal</b>.':''} Só a <b>mão de obra</b> desta OS; as peças vão na nota de produto.</div>
    ${x.ja.length?`<div class="note" style="white-space:normal;color:var(--gold)">Esta OS já tem ${x.ja.length} nota de serviço autorizada. Emita outra só se for mesmo necessário.</div>`:''}
    <div class="section-label">Cliente (tomador)</div>
    <div class="grid2"><div class="field"><label>CPF ou CNPJ (vazio = consumidor sem identificação)</label><input inputmode="numeric" value="${esc(t.doc)}" oninput="nfseCtx.tomador.doc=this.value" onchange="renderNotaServico()"></div>
      <div class="field"><label>Nome / razão social</label><input value="${esc(t.nome)}" oninput="nfseCtx.tomador.nome=this.value"></div></div>
    ${doc?`<div class="s" style="margin:-4px 0 8px;color:var(--muted)">${endOk?esc([t.xLgr,t.nro,t.xCpl,t.xBairro].filter(Boolean).join(', ')+' · CEP '+t.cep):'Sem endereço completo no cadastro do cliente: a nota sai sem o endereço (é opcional).'}</div>`:''}
    <div class="section-label">Serviço</div>
    <div class="field"><label>Descrição (sai na nota)</label><textarea rows="3" oninput="nfseCtx.descricao=this.value">${esc(x.descricao)}</textarea></div>
    <div class="field"><label>Informação complementar</label><input value="${esc(x.info)}" oninput="nfseCtx.info=this.value"></div>
    <div class="os-total"><span class="l">Mão de obra</span><span class="v">${moneyFmt(x.valor)}</span></div>
    ${x.desconto>0?`<div class="os-total"><span class="l">Desconto</span><span class="v">− ${moneyFmt(x.desconto)}</span></div>`:''}
    <label style="display:flex;gap:8px;align-items:center;justify-content:flex-start;text-align:left;margin:10px 0;cursor:pointer;${cnpj?'':'opacity:.5'}"><input type="checkbox" style="width:18px;height:18px;flex:none;margin:0" ${x.issRetido?'checked':''} ${cnpj?'':'disabled'} onchange="nfseCtx.issRetido=this.checked; renderNotaServico()"><span>ISS retido pelo cliente${cnpj?'':' (só empresa com CNPJ)'}</span></label>
    ${x.issRetido?`<div class="note" style="white-space:normal">ISS retido de ${aliq.toFixed(2).replace('.',',')}%: ${moneyFmt(iss)}. O cliente paga ${moneyFmt(liq-iss)} e recolhe o ISS.</div>`:''}
    <div class="os-total"><span class="l"><b>Valor da nota</b></span><span class="v"><b>${moneyFmt(liq)}</b></span></div>
    <div id="nfseRes"></div>
    <div class="form-actions" style="flex-wrap:wrap"><button class="btn gold" onclick="enviarNotaServico(false)">${nfseCfg.tpAmb===2?'Emitir nota de serviço de teste':'Emitir nota de serviço'}</button>
      <button class="btn" onclick="enviarNotaServico(true)">Testar na Receita (nota de teste, sem valor)</button><button class="btn ghost" onclick="closeModal()">Voltar</button></div>
    <div class="s" style="color:var(--muted);margin-top:6px">A nota vai pela API do Ambiente Nacional da NFS-e (a prefeitura não aceita mais o Simples pelo sistema dela). "Testar na Receita" gera uma nota de teste, sem valor fiscal.</div>`);
}
function errosNfseHtml(l){ return (l||[]).map(e=>`<div><b>${esc(e.codigo||'')}</b> ${esc(e.mensagem||'')}${e.correcao?` <span style="color:var(--muted)">— ${esc(e.correcao)}</span>`:''}</div>`).join(''); }
async function enviarNotaServico(validar){
  const x=nfseCtx, res=document.getElementById('nfseRes'); const bts=[...document.querySelectorAll('#overlay .form-actions button')];
  const liberar=()=>bts.forEach(b=>b.disabled=false); bts.forEach(b=>b.disabled=true);
  res.innerHTML=`<div class="note">${validar?'Enviando a nota de teste para a Receita…':'Enviando para a Receita (Ambiente Nacional da NFS-e)…'}</div>`;
  try{
    const r=await fiscalPost('nfse_emitir',{ ordem_id:x.oid, os:(getOS(x.oid)||{}).codigo||'', tomador:x.tomador, descricao:x.descricao, infoCompl:x.info,
      valor:x.valor, desconto:x.desconto, iss_retido:x.issRetido, validar });
    if(validar){ liberar();
      res.innerHTML=r.ok?`<div class="note" style="white-space:normal;border-color:var(--green);color:var(--green)">✓ A Receita aceitou a nota de teste.${(r.sucesso||[]).length?' <span style="color:var(--muted)">'+esc(r.sucesso.join(' · '))+'</span>':''} Nenhuma nota de verdade foi emitida.${(r.alertas||[]).length?'<br>Avisos:'+errosNfseHtml(r.alertas):''}</div>`
        :`<div class="note" style="white-space:normal;color:var(--red)">A Receita apontou:${errosNfseHtml(r.erros)||'<div>resposta inesperada (guardada para análise)</div>'}</div>`;
      return; }
    carregarNotasOS(x.oid);
    if(r.status==='autorizada'){ logAcao('Emitiu nota de serviço','NFS-e '+(r.numero||''),x.oid);
      openModal(`<h3>✓ Nota de serviço autorizada</h3><div class="note" style="white-space:normal">NFS-e nº <b>${esc(r.numero||'')}</b> ${nfeAmbChip(r.tpAmb)}<br>Chave ${esc(r.chave||'')}</div>
        <div class="form-actions"><a class="btn gold" target="_blank" href="${API_FISCAL}/nfse_danfse?id=${r.id}">📄 Abrir DANFSe / PDF</a><a class="btn" href="${API_FISCAL}/nfse_xml?id=${r.id}">⬇️ XML</a><button class="btn" onclick="closeModal()">Fechar</button></div>`); return; }
    liberar(); res.innerHTML=`<div class="note" style="white-space:normal;color:var(--red)">A Receita recusou a nota (nada foi emitido):${errosNfseHtml(r.erros)||'<div>resposta inesperada (guardada para análise)</div>'}</div>`;
  }catch(e){ liberar(); res.innerHTML=`<div class="note" style="white-space:normal;color:var(--red)">${esc(e instanceof TypeError?'A resposta do servidor não chegou (internet). Antes de tentar de novo, feche e veja na OS se a nota já apareceu.':e.message)}</div>`; }
}
function cancelarNfseSaida(id,oid){
  openModal(`<h3>Cancelar nota de serviço</h3><div class="note" style="white-space:normal">O cancelamento vai para a Receita (Ambiente Nacional da NFS-e) e não pode ser desfeito.</div>
    <div class="field"><label>Motivo</label><select id="nsMot"><option value="1">Erro na emissão</option><option value="2">Serviço não prestado</option><option value="9">Outros</option></select></div>
    <div class="field"><label>Explique (mínimo 15 letras)</label><input id="nsJust" placeholder="Ex.: nota emitida com valor errado"></div>
    <div class="form-actions"><button class="btn" style="color:var(--red)" id="nsOk" onclick='confirmarCancelNfse("${id}","${oid}")'>Cancelar a nota</button><button class="btn" onclick="closeModal()">Voltar</button></div>`);
}
async function confirmarCancelNfse(id,oid){ const b=document.getElementById('nsOk'); if(b){ b.disabled=true; b.textContent='Enviando…'; }
  try{ await fiscalPost('nfse_cancelar',{id, cMotivo:val('nsMot'), xMotivo:val('nsJust')}); logAcao('Cancelou nota de serviço','',id); toast('Nota de serviço cancelada ✓'); closeModal(); carregarNotasOS(oid); }
  catch(e){ if(b){ b.disabled=false; b.textContent='Cancelar a nota'; } carregarNotasOS(oid);
    avisar(e instanceof TypeError?'A resposta não chegou (internet). Veja na OS se a nota já aparece como cancelada antes de tentar de novo.':e.message); } }

async function abrirEmissaoNota(oid){
  const o=getOS(oid); if(!o) return;
  openModal('<div class="note">Carregando dados fiscais…</div>');
  let jaEmitidas=[];
  try{ const [, , , ja]=await Promise.all([carregarEmissaoCfg(), carregarRegrasFiscais(), carregarNotasCompra(), // sempre as regras de agora (não as guardadas no navegador)
      fetch(API_FISCAL+'/saidas?ordem_id='+encodeURIComponent(oid)).then(r=>r.json()), carregarEmpresaCfg()]);
    jaEmitidas=((ja&&ja.notas)||[]).filter(n=>n.status==='autorizada'); }
  catch(e){ openModal(`<div class="note">Não foi possível carregar: ${esc(e.message)}</div><button class="btn" onclick="closeModal()">Fechar</button>`); return; }
  const v=getVeiculo(o.veiculo_id); const c=v?getCliente(v.cliente_id):null;
  const doc=normDoc(c&&c.cpf);
  const E=empresaCfg||{}, mesmaCidade=cidadeDaEmpresa(c);
  emissaoCtx={ oid, jaEmitidas, modelo:doc.length===14?'55':'65', linhas:linhasNotaDaOS(o), pagamento:'20',
    dest:{ doc, nome:(c&&(c.razao||c.nome))||'', IE:'', xLgr:(c&&c.rua)||'', nro:(c&&c.numero)||'SN', xCpl:[(c&&c.quadra)?'QD '+c.quadra:'',(c&&c.lote)?'LT '+c.lote:'',(c&&c.complemento)||''].filter(Boolean).join(' '),
      xBairro:(c&&c.setor)||'', xMun:(c&&c.cidade)||E.xMun||'', UF:(c&&c.estado)||E.uf||'', CEP:normDoc(c&&c.cep), cMun:mesmaCidade?(E.cMun||''):'', fone:normDoc(c&&(c.telefone1||c.telefone)), email:'' } };
  renderEmissaoNota();
  if(!emissaoCtx.dest.cMun&&emissaoCtx.dest.CEP.length===8) buscarCepEmissao();
}
async function buscarCepEmissao(){
  const d=emissaoCtx.dest; const cep=normDoc(d.CEP); if(cep.length!==8) return;
  try{ const r=await fetch('https://viacep.com.br/ws/'+cep+'/json/'); const j=await r.json(); if(j&&!j.erro){
    d.cMun=j.ibge||d.cMun; d.xMun=j.localidade||d.xMun; d.UF=j.uf||d.UF; if(!d.xLgr) d.xLgr=j.logradouro||''; if(!d.xBairro) d.xBairro=j.bairro||''; renderEmissaoNota(); } }catch(e){}
}
function emissaoSet(k,v){ emissaoCtx.dest[k]=v; }
async function regraManualLinha(ix){
  const l=emissaoCtx.linhas[ix]; const ncm=normDoc(val('emNcm'+ix)); const st=val('emSt'+ix);
  l.ncm=ncm; l.st=st; if(ncm.length!==8||!st){ l.regra=null; renderEmissaoNota(); return; }
  try{ const r=await fetch(API_FISCAL+'/regra_ncm?ncm='+ncm+'&st='+(st==='sim'?1:0)+'&desc='+encodeURIComponent(l.nome||'')); const d=await r.json(); l.regra=d.regra; }catch(e){ l.regra=null; }
  renderEmissaoNota();
}
function renderEmissaoNota(){
  const ctx=emissaoCtx; const o=getOS(ctx.oid); const cfg=emissaoCfg; const d=ctx.dest; const nfce=ctx.modelo==='65';
  const tot=ctx.linhas.reduce((s,l)=>s+l.qtde*l.valorUnit-l.desconto,0);
  const proximo=cfg.proximo[`${cfg.tpAmb}-${ctx.modelo}-${cfg.serie[ctx.modelo]}`];
  const pendentes=ctx.linhas.filter(l=>!l.regra||String(l.ncm||'').length!==8);
  const campo=(k,rot,extra)=>`<div class="field" style="flex:1;min-width:120px"><label>${rot}</label><input value="${esc(d[k]||'')}" oninput="emissaoSet('${k}',this.value)" ${extra||''}></div>`;
  openModal(`<h3>Nota das peças · OS ${esc(o.codigo||'')}</h3>
    <div class="note" style="white-space:normal">${nfeAmbChip(cfg.tpAmb)} ${cfg.tpAmb===2?'Nota de <b>teste</b>: vai para a SEFAZ-GO de homologação e <b>não tem valor fiscal</b>.':'<b>Produção</b>: nota fiscal de verdade.'}
      <br>Próximo número: <b>${proximo||'—'}</b> (série ${cfg.serie[ctx.modelo]}).</div>
    ${(ctx.jaEmitidas||[]).length?`<div class="note" style="white-space:normal;border-color:var(--red)">⚠ Esta OS já tem ${ctx.jaEmitidas.map(n=>(n.modelo==='65'?'NFC-e':'NF-e')+' nº '+n.numero+(Number(n.tp_amb)===2?' (teste)':'')).join(', ')} autorizada. Só emita outra se a anterior foi cancelada ou se é outra venda.</div>`:''}
    <div class="field"><label>Tipo de nota</label><select onchange="emissaoCtx.modelo=this.value; renderEmissaoNota()">
      <option value="65" ${nfce?'selected':''}>NFC-e — consumidor (CPF ou sem identificação)</option>
      <option value="55" ${!nfce?'selected':''}>NF-e — empresa (CNPJ) ou quando o cliente pedir</option></select></div>
    <div class="section-label">Cliente</div>
    <div style="display:flex;gap:8px;flex-wrap:wrap">${campo('doc','CPF ou CNPJ'+(nfce?' (opcional)':''),'inputmode="numeric"')}${campo('nome','Nome / razão social')}</div>
    ${!nfce?`<div style="display:flex;gap:8px;flex-wrap:wrap">${campo('IE','Inscrição estadual (se tiver)','inputmode="numeric"')}${campo('email','E-mail (opcional)')}</div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">${campo('CEP','CEP','inputmode="numeric" onchange="emissaoSet(\'CEP\',this.value); buscarCepEmissao()"')}${campo('xLgr','Rua')}${campo('nro','Número')}</div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">${campo('xCpl','Complemento')}${campo('xBairro','Bairro')}</div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">${campo('xMun','Cidade')}${campo('UF','UF')}${campo('cMun','Código IBGE da cidade','inputmode="numeric"')}</div>`:''}
    <div class="section-label">Peças (${ctx.linhas.length})</div>
    <div class="rows">${ctx.linhas.map((l,ix)=>{ const r=l.regra;
      return `<div class="row" style="display:block"><div class="t">${esc(l.nome)} <span style="color:#999;font-weight:400">${l.codigo?esc(l.codigo):''}</span></div>
        <div class="s">${nfeQtd(l.qtde)} × ${moneyFmt(l.valorUnit)}${l.desconto>0?(' − desconto '+moneyFmt(l.desconto)):''} = <b>${moneyFmt(l.qtde*l.valorUnit-l.desconto)}</b></div>
        ${r&&!l.manual?`<div class="s">NCM ${esc(l.ncm)} · CFOP ${esc(r.cfop)} · CSOSN ${esc(r.csosn)} · PIS/Cofins ${esc(r.pis_cst)}${r.conferir?' <span style="color:var(--gold)">⚠ conferir</span>':''}</div>`
        :`<div class="note" style="white-space:normal;border-color:var(--gold);margin-top:6px">Peça sem nota de compra ligada: informe o NCM e se foi comprada com ST. O melhor é ligar a nota em Notas de compra → Destinar.
          <div style="display:flex;gap:8px;margin-top:6px"><div class="field" style="flex:1;margin:0"><label>NCM</label><input id="emNcm${ix}" inputmode="numeric" value="${esc(l.ncm||'')}" onchange="regraManualLinha(${ix})"></div>
          <div class="field" style="flex:1;margin:0"><label>Comprada com ST?</label><select id="emSt${ix}" onchange="regraManualLinha(${ix})"><option value="">—</option><option value="nao" ${l.st==='nao'?'selected':''}>Não</option><option value="sim" ${l.st==='sim'?'selected':''}>Sim</option></select></div></div>
          ${r?`<div class="s" style="margin-top:4px">→ CFOP ${esc(r.cfop)} · CSOSN ${esc(r.csosn)} · PIS/Cofins ${esc(r.pis_cst)}</div>`:''}</div>`}</div>`; }).join('')}</div>
    <div class="field" style="margin-top:10px"><label>Forma de pagamento</label><select onchange="emissaoCtx.pagamento=this.value">${NFE_PAGAMENTOS.map(([c,n])=>`<option value="${c}" ${ctx.pagamento===c?'selected':''}>${n}</option>`).join('')}</select></div>
    <div class="os-total" style="margin-top:6px"><span class="l"><b>Total da nota (só peças)</b></span><span class="v"><b>${moneyFmt(tot)}</b></span></div>
    <div class="note" style="white-space:normal;font-size:var(--fs-sm)">A mão de obra não entra nesta nota: ela vai na nota de serviço.</div>
    ${pendentes.length?`<div class="note" style="white-space:normal;color:var(--gold)">Faltam NCM e regra em ${pendentes.length} peça(s).</div>`:''}
    <div style="display:flex;gap:8px;margin-top:12px"><button class="btn gold" id="emOk" ${pendentes.length||!proximo?'disabled':''} onclick="confirmarEmissaoNota()">${cfg.tpAmb===2?'Emitir nota de teste':'Emitir nota fiscal'}</button>
    <button class="btn" onclick='closeModal()'>Cancelar</button></div>`);
}
async function confirmarEmissaoNota(){
  const ctx=emissaoCtx; const o=getOS(ctx.oid); const btn=document.getElementById('emOk'); if(btn){ btn.disabled=true; btn.textContent='Enviando para a SEFAZ…'; }
  const u=(typeof usuarioAtual!=='undefined'&&usuarioAtual)||{};
  const corpo={ ordem_id:o.id, os:o.codigo||'', modelo:ctx.modelo, pagamento:ctx.pagamento, quem:u.nome||'',
    dest:{...ctx.dest, doc:normDoc(ctx.dest.doc), CEP:normDoc(ctx.dest.CEP), cMun:normDoc(ctx.dest.cMun), IE:normDoc(ctx.dest.IE), fone:normDoc(ctx.dest.fone)},
    itens:ctx.linhas.map(l=>({nome:l.nome, codigo:l.codigo, ncm:normDoc(l.ncm), cest:l.cest, origem:l.origem, qtde:l.qtde, valorUnit:l.valorUnit, desconto:l.desconto, regra:l.regra})) };
  try{
    const r=await fiscalPost('emitir',corpo);
    logAcao(r.status==='autorizada'?'Emitiu nota fiscal':'Nota fiscal rejeitada', 'OS '+(o.codigo||''), (r.modelo==='65'?'NFC-e':'NF-e')+' nº '+r.numero+' · '+r.cStat+' '+(r.xMotivo||''));
    if(r.status==='autorizada'){
      openModal(`<h3>✓ Nota autorizada</h3><div class="note" style="white-space:normal">${r.modelo==='65'?'NFC-e':'NF-e'} nº <b>${r.numero}</b> série ${r.serie} ${nfeAmbChip(r.tpAmb)}<br>Protocolo ${esc(r.nProt||'')}<br>Chave ${esc(r.chave)}</div>
        <div class="form-actions"><a class="btn gold" target="_blank" href="${API_FISCAL}/danfe?id=${r.id}">📄 Abrir DANFE / PDF</a><a class="btn" href="${API_FISCAL}/xml_saida?id=${r.id}">⬇️ XML</a><button class="btn" onclick="closeModal()">Fechar</button></div>`);
    } else {
      openModal(`<h3>A SEFAZ recusou a nota</h3><div class="note" style="white-space:normal;border-color:var(--red)"><b>${esc(r.cStat||'')}</b> ${esc(r.xMotivo||'')}</div>
        <div class="note" style="white-space:normal">Nada foi emitido e o número não foi gasto${r.aviso?(' — '+esc(r.aviso)):''}. Corrija e tente de novo; se não souber o que fazer, me mande esta mensagem.</div>
        <div class="form-actions"><button class="btn gold" onclick="renderEmissaoNota()">Voltar e corrigir</button><button class="btn" onclick="closeModal()">Fechar</button></div>`);
    }
    carregarNotasOS(o.id);
  }catch(e){ if(btn){ btn.disabled=false; btn.textContent='Tentar de novo'; } avisar('Não foi possível emitir:\n'+e.message); }
}
function cancelarNotaSaida(id,oid){
  openModal(`<h3>Cancelar nota</h3><div class="note" style="white-space:normal">O cancelamento vai para a SEFAZ e não pode ser desfeito. Prazo: NFC-e até 30 minutos depois da emissão; NF-e até 24 horas.</div>
    <div class="field"><label>Motivo (mínimo 15 letras)</label><input id="cnJust" placeholder="Ex.: nota emitida com valor errado"></div>
    <div class="form-actions"><button class="btn" style="color:var(--red)" id="cnOk" onclick='confirmarCancelNota("${id}","${oid}")'>Cancelar na SEFAZ</button><button class="btn" onclick="closeModal()">Voltar</button></div>`);
}
async function confirmarCancelNota(id,oid){ const b=document.getElementById('cnOk'); if(b){ b.disabled=true; b.textContent='Enviando…'; }
  try{ await fiscalPost('cancelar_nota',{id, xJust:val('cnJust')}); logAcao('Cancelou nota fiscal', '', id); toast('Nota cancelada ✓'); closeModal(); if(oid) carregarNotasOS(oid);
    if(notasCompra) carregarNotasCompra().then(()=>{ if(document.getElementById('nfeLista')) desenharListaNotas(); }).catch(()=>{}); if(fiscalAba==='emissao') desenharEmissaoCfg(); }
  catch(e){ if(b){ b.disabled=false; b.textContent='Cancelar na SEFAZ'; }
    carregarNotasOS(oid);
    avisar(e instanceof TypeError ? 'A resposta do servidor não chegou (internet caiu ou demorou). Toque em "Cancelar na SEFAZ" de novo: se a SEFAZ já tiver registrado, o sistema reconhece e marca a nota como cancelada.' : e.message); } }

/* ---- Fiscal → Emissão: ambiente, numeração e notas emitidas ---- */
async function desenharEmissaoCfg(){
  const el=document.getElementById('fiscalConteudo'); if(!el) return;
  let notas=[]; try{ await carregarEmissaoCfg(); const r=await fetch(API_FISCAL+'/saidas'); notas=(await r.json()).notas||[]; }catch(e){ el.innerHTML='<div class="note">Erro: '+esc(e.message)+'</div>'; return; }
  const c=emissaoCfg; const linhaNum=(tp,mod)=>{ const id=`${tp}-${mod}-${c.serie[mod]}`; return `<tr style="border-top:1px solid var(--line)"><td>${mod==='65'?'NFC-e':'NF-e'} · série ${c.serie[mod]}</td><td>${tp===1?'Produção':'Homologação'}</td>
    <td style="text-align:right">${ehAdmin()?`<input style="width:90px;text-align:right" inputmode="numeric" value="${c.proximo[id]??''}" onchange='salvarProximoNumero("${id}",this.value)'>`:(c.proximo[id]??'—')}</td></tr>`; };
  el.innerHTML=`<div class="note" style="white-space:normal">Ambiente de emissão: ${nfeAmbChip(c.tpAmb)}<br>${c.tpAmb===2?'As notas vão para a SEFAZ-GO de <b>homologação</b> (teste, sem valor fiscal). Quando os testes estiverem ok, o administrador passa para produção.':'As notas emitidas são <b>notas fiscais de verdade</b>.'}
      ${ehAdmin()?`<div style="margin-top:8px"><button class="btn sm" onclick="trocarAmbienteEmissao(${c.tpAmb===2?1:2})">${c.tpAmb===2?'Passar para produção':'Voltar para homologação'}</button> <button class="btn sm ghost" onclick="testarSefazGo()">Testar conexão com a SEFAZ-GO</button></div>`:''}</div>
    <div class="section-label">Série</div>
    <div style="display:flex;gap:8px;flex-wrap:wrap">${['55','65'].map(m=>`<div class="field" style="margin:0;width:150px"><label>${m==='65'?'NFC-e (cupom)':'NF-e'}</label>${ehAdmin()?`<input id="serie${m}" inputmode="numeric" value="${esc(c.serie[m])}" onchange='salvarSerieEmissao("${m}",this.value)'>`:`<div style="padding:8px 0"><b>${esc(c.serie[m])}</b></div>`}</div>`).join('')}</div>
    <div class="note" style="white-space:normal;font-size:var(--fs-sm)">Cada série tem a sua numeração. Trocou a série, informe abaixo o próximo número de produção dela (série nova, sem uso: 1).</div>
    <div class="section-label">Próximo número</div>
    <table style="width:100%;font-size:var(--fs-base);border-collapse:collapse">${[2,1].map(tp=>['55','65'].map(m=>linhaNum(tp,m)).join('')).join('')}</table>
    <div class="note" style="white-space:normal;font-size:var(--fs-sm)">Se a empresa já emitiu notas por outro sistema, informe aqui o próximo número de produção de cada série (para não repetir número).</div>
    <div class="section-label">Notas emitidas (${notas.length})</div><div class="rows">${notas.map(n=>linhaNotaSaida(n)).join('')||emptyState('Nenhuma nota emitida','Emita pela OS: botão “Emitir nota das peças”.')}</div>`;
}
/* ---- Fiscal → Empresa: dados do emitente usados nas notas (só o administrador edita) ---- */
const UFS='AC AL AM AP BA CE DF ES GO MA MG MS MT PA PB PE PI PR RJ RN RO RR RS SC SE SP TO'.split(' ');
async function desenharEmpresaCfg(){
  const el=document.getElementById('fiscalConteudo'); if(!el) return;
  let e, n;
  try{ [e,n]=await Promise.all([carregarEmpresaCfg(true), fetch(API_FISCAL+'/nfse_config').then(r=>r.json())]); nfseCfg=n; }
  catch(err){ el.innerHTML='<div class="note">Erro: '+esc(err.message)+'</div>'; return; }
  const ed=ehAdmin(), dis=ed?'':'disabled';
  const campo=(k,rot,extra='')=>`<div class="field"><label>${rot}</label><input id="emp_${k}" value="${esc(e[k]??'')}" ${dis} ${extra}></div>`;
  const sel=(k,rot,ops)=>`<div class="field"><label>${rot}</label><select id="emp_${k}" ${dis}>${ops.map(([v,t])=>`<option value="${v}" ${String(e[k])===String(v)?'selected':''}>${t}</option>`).join('')}</select></div>`;
  el.innerHTML=`<div class="section-label">Certificado digital (A1)</div><div id="certBox"><div class="note">Consultando o certificado…</div></div>
    <div class="note" style="white-space:normal">Estes dados saem nas <b>notas de peças</b> (NF-e), nas <b>notas de serviço</b> (NFS-e) e nos PDFs.
      ${ed?'Confira com o cartão CNPJ e com o contador antes de salvar: dado errado faz a SEFAZ ou a prefeitura recusar a nota.':'Só o administrador altera.'}</div>
    <div class="section-label">Empresa</div>
    <div class="grid2">${campo('razao','Razão social')}${campo('fantasia','Nome fantasia')}</div>
    <div class="grid2">${campo('cnpj','CNPJ','inputmode="numeric"')}${campo('ie','Inscrição estadual','inputmode="numeric"')}</div>
    <div class="grid2">${campo('im','Inscrição municipal','inputmode="numeric"')}${sel('crt','Regime tributário (CRT)',[['1','1 — Simples Nacional'],['2','2 — Simples Nacional, excesso de sublimite']])}</div>
    <div class="grid2">${campo('fone','Telefone','inputmode="numeric"')}${campo('email','E-mail')}</div>
    <div class="section-label">Endereço</div>
    <div class="grid2">${campo('xLgr','Logradouro')}${campo('nro','Número')}</div>
    <div class="grid2">${campo('xCpl','Complemento (quadra, lote…)')}${campo('xBairro','Bairro')}</div>
    <div class="grid2">${campo('cep','CEP','inputmode="numeric"')}<div class="field"><label>&nbsp;</label>${ed?'<button class="btn sm" type="button" onclick="empresaBuscarCep()">Preencher cidade pelo CEP</button>':''}</div></div>
    <div class="grid2">${campo('xMun','Município')}${sel('uf','UF',UFS.map(u=>[u,u]))}</div>
    <div class="grid2">${campo('cMun','Código IBGE do município','inputmode="numeric"')}<div></div></div>
    <div class="section-label">Nota de serviço (NFS-e)</div>
    <div class="grid2">${campo('cTribNac','Código de tributação nacional (ex.: 140101)','inputmode="numeric"')}${campo('cTribMun','Código de tributação municipal','inputmode="numeric"')}</div>
    <div class="grid2">${campo('cNBS','Código NBS (ex.: 120013110)','inputmode="numeric"')}</div>
    <div class="grid2">${sel('opSimpNac','Situação no Simples Nacional',[['3','ME / EPP'],['2','MEI'],['1','Não optante']])}${sel('regApTribSN','Apuração no Simples',[['1','Federais e municipal pelo SN'],['2','Federais pelo SN, ISS por fora'],['3','Federais e municipal por fora']])}</div>
    <div class="grid2">${sel('regEspTrib','Regime especial do ISS',[['0','Nenhum'],['1','Ato cooperado'],['2','Estimativa'],['3','Microempresa municipal'],['4','Notário ou registrador'],['5','Profissional autônomo'],['6','Sociedade de profissionais'],['9','Outros']])}<div></div></div>
    <div class="grid2"><div class="field"><label>Alíquota do ISS quando retido (%)</label><input id="emp_aliquota" inputmode="decimal" value="${String(n.aliquota).replace('.',',')}" ${dis}></div>
      <div class="field"><label>Tributos aproximados — Simples (%)</label><input id="emp_pTotTribSN" inputmode="decimal" value="${String(n.pTotTribSN).replace('.',',')}" ${dis}></div></div>
    <div class="section-label">Pix (recebimentos)</div>
    <div class="field"><label>Chave Pix da oficina</label><input id="emp_chavePix" value="${esc(e.chavePix||'')}" ${dis} placeholder="CNPJ, e-mail, telefone ou chave aleatória" oninput="empPixTipo()"><div class="hint" id="empPixTipo" style="margin-top:4px">${e.chavePix?esc(pixChave(e.chavePix).tipo||pixChave(e.chavePix).erro||''):'Com a chave, o recebimento em PIX mostra o QR Code e a mensagem de carro pronto leva o Pix copia e cola. A baixa continua manual.'}</div></div>
    <div class="section-label">Texto da nota de peças</div>
    <div class="field"><label>Informação complementar (Simples Nacional)</label><textarea id="emp_textoSimples" rows="2" ${dis}>${esc(e.textoSimples||'')}</textarea></div>
    ${ed?'<div class="form-actions"><button class="btn gold" onclick="salvarEmpresaCfg()">Salvar dados da empresa</button></div>':''}
    <div class="note" style="white-space:normal;font-size:var(--fs-sm);color:var(--muted);margin-top:12px">Fora desta tela: o <b>CSC</b> da NFC-e fica guardado na ponte fiscal, e a ponte hoje se comunica com a <b>SEFAZ de Goiás</b> (peças) e com o <b>Ambiente Nacional da NFS-e</b> (serviço, vale para qualquer município). Outro estado precisa de ajuste na ponte.</div>`;
  desenharCertificado();
}
/* ---- Certificado digital: enviado pela tela (fica criptografado; só a ponte abre) ---- */
const diasAte=d=>Math.ceil((new Date(d)-Date.now())/86400000);
async function desenharCertificado(){
  const el=document.getElementById('certBox'); if(!el) return;
  let d; try{ const r=await fetch(API_FISCAL+'/certificado'); d=await r.json(); if(d.error) throw new Error(d.error); }
  catch(e){ el.innerHTML='<div class="note">Não foi possível consultar: '+esc(e.message)+'</div>'; return; }
  const p=d.ponte||{}, a=p.atual, ed=ehAdmin();
  const dias=a?diasAte(a.validoAte):null;
  const cor=dias==null?'':dias<0?'#E5675C':dias<=30?'#E8B23A':'#48B98A';
  const situacao=a?`<div class="note" style="white-space:normal;border-color:${cor}">
      <b>${esc(a.titular||'')}</b><br>CNPJ ${esc(a.cnpj||'')} · válido até <b style="color:${cor}">${new Date(a.validoAte).toLocaleDateString('pt-BR')}</b>
      ${dias<0?' — <b>VENCIDO</b>: as notas não saem até trocar.':dias<=30?` — vence em ${dias} dia(s): renove e envie o novo.`:` (${dias} dias)`}
      <br><span style="color:var(--muted);font-size:var(--fs-sm)">${a.origem==='tela'&&d.enviado?`Enviado pela tela em ${new Date(d.enviado.enviadoEm).toLocaleString('pt-BR')}${d.enviado.quem?' por '+esc(d.enviado.quem):''}.`:'Instalado direto na ponte fiscal.'}</span></div>`
    :`<div class="note" style="white-space:normal;color:var(--red)">${d.erroPonte?'A ponte fiscal não respondeu: '+esc(d.erroPonte):'Nenhum certificado: as notas não saem até enviar um.'}</div>`;
  const semProtecao=ed&&p&&p.protecao===false?`<div class="note" style="white-space:normal;color:var(--gold)">A ponte fiscal ainda não tem a chave que protege o certificado enviado pela tela. Peça ao suporte para configurar (CERT_KEK) antes de enviar.</div>`:'';
  el.innerHTML=situacao+semProtecao+(ed?`
    <div class="grid2"><div class="field"><label>Arquivo do certificado (.pfx ou .p12)</label><input id="certArq" type="file" accept=".pfx,.p12,application/x-pkcs12"></div>
      <div class="field"><label>Senha do certificado</label><input id="certSenha" type="password" autocomplete="new-password"></div></div>
    <div class="form-actions" style="flex-wrap:wrap"><button class="btn gold" id="certOk" onclick="enviarCertificado()">Enviar certificado</button>
      ${d.enviado?'<button class="btn ghost" onclick="removerCertificado()">Voltar a usar o da ponte</button>':''}</div>
    <div class="s" style="color:var(--muted);font-size:var(--fs-sm)">A senha só serve para abrir o arquivo e não é guardada. O certificado fica criptografado; só a ponte fiscal consegue usar.</div>`:'');
}
async function enviarCertificado(){
  const f=(document.getElementById('certArq')||{}).files; const arq=f&&f[0]; const senha=val('certSenha');
  if(!arq){ toast('Escolha o arquivo .pfx'); return; } if(!senha){ toast('Digite a senha do certificado'); return; }
  if(arq.size>40000){ avisar('Arquivo grande demais para um certificado A1 (.pfx).'); return; }
  const b=document.getElementById('certOk'); if(b){ b.disabled=true; b.textContent='Conferindo…'; }
  try{
    const pfx=await new Promise((ok,erro)=>{ const fr=new FileReader(); fr.onload=()=>ok(String(fr.result).replace(/^data:[^,]*,/,'')); fr.onerror=()=>erro(new Error('Não foi possível ler o arquivo.')); fr.readAsDataURL(arq); });
    const r=await fiscalPost('certificado',{pfx,senha});
    logAcao('Enviou certificado digital','',r.info.titular||''); toast('Certificado instalado ✓'); desenharCertificado(); atualizarAlertaCompras();
  }catch(e){ if(b){ b.disabled=false; b.textContent='Enviar certificado'; } avisar(e.message,{tipo:'erro'}); }
}
function removerCertificado(){
  confirmar('Voltar a usar o certificado instalado na ponte fiscal?\n\nO certificado enviado pela tela é apagado do sistema.', async()=>{
    try{ await fiscalPost('certificado_remover',{}); logAcao('Removeu certificado enviado pela tela','',''); toast('Certificado removido'); desenharEmpresaCfg(); }catch(e){ avisar(e.message,{tipo:'erro'}); } }, 'Remover', 'red'); }
async function empresaBuscarCep(){ const cep=normDoc(val('emp_cep')); if(cep.length!==8){ toast('CEP com 8 números'); return; }
  try{ const j=await (await fetch('https://viacep.com.br/ws/'+cep+'/json/')).json(); if(!j||j.erro){ toast('CEP não encontrado'); return; }
    const p=(k,v)=>{ const i=document.getElementById('emp_'+k); if(i&&v) i.value=v; };
    p('cMun',j.ibge); p('xMun',j.localidade); p('uf',j.uf); if(!val('emp_xLgr')) p('xLgr',j.logradouro); if(!val('emp_xBairro')) p('xBairro',j.bairro); toast('Cidade preenchida ✓'); }catch(e){ toast('Não foi possível consultar o CEP'); } }
function empPixTipo(){ const el=document.getElementById('empPixTipo'); if(!el) return; const v=val('emp_chavePix').trim(); if(!v){ el.textContent=''; return; } const k=pixChave(v); el.innerHTML=k.erro?'<span style="color:var(--red)">'+esc(k.erro)+'</span>':'Tipo: <b>'+esc(k.tipo)+'</b> · '+esc(k.chave); }
async function salvarEmpresaCfg(){
  const ks=['razao','fantasia','cnpj','ie','im','crt','fone','email','xLgr','nro','xCpl','xBairro','cep','xMun','uf','cMun','cTribNac','cTribMun','cNBS','opSimpNac','regApTribSN','regEspTrib','textoSimples','chavePix'];
  { const cp=val('emp_chavePix').trim(); if(cp){ const k=pixChave(cp); if(k.erro){ avisar(k.erro,{tipo:'erro',titulo:'Chave Pix'}); return; } } }
  const b={}; ks.forEach(k=>{ b[k]=val('emp_'+k); });
  const num=v=>{ const t=String(v||'').trim(); return Number(t.includes(',')?t.replace(/\./g,'').replace(',','.'):t); };
  try{ empresaCfg=await fiscalPost('empresa',b);
    nfseCfg=await fiscalPost('nfse_config',{aliquota:num(val('emp_aliquota')), pTotTribSN:num(val('emp_pTotTribSN'))});
    logAcao('Alterou dados da empresa (fiscal)','',''); toast('Dados da empresa salvos ✓'); desenharEmpresaCfg(); }
  catch(e){ avisar(e.message,{tipo:'erro'}); }
}

/* ---- Fiscal → Nota de serviço: ambiente da NFS-e e notas de serviço emitidas ---- */
async function desenharServicoCfg(){
  const el=document.getElementById('fiscalConteudo'); if(!el) return;
  let notas=[]; try{ const r=await fetch(API_FISCAL+'/nfse_saidas'); const d=await r.json(); if(d.error) throw new Error(d.error); notas=d.notas||[]; }catch(e){ el.innerHTML='<div class="note">Erro: '+esc(e.message)+'</div>'; return; }
  el.innerHTML=`<div id="nfseCfgBox"><div class="note">Carregando…</div></div>
    <div class="section-label">Notas de serviço emitidas (${notas.length})</div><div class="rows">${notas.map(n=>linhaNfse(n)).join('')||emptyState('Nenhuma nota de serviço','Emita pela OS: botão “Emitir nota de serviço”.')}</div>`;
  desenharNfseCfg();
}
async function desenharNfseCfg(){
  const el=document.getElementById('nfseCfgBox'); if(!el) return;
  try{ const r=await fetch(API_FISCAL+'/nfse_config'); nfseCfg=await r.json(); if(nfseCfg.error) throw new Error(nfseCfg.error); }catch(e){ el.innerHTML='<div class="note">Erro: '+esc(e.message)+'</div>'; return; }
  const c=nfseCfg;
  el.innerHTML=`<div class="note" style="white-space:normal">Ambiente: ${nfeAmbChip(c.tpAmb)} — separado da nota de peças.<br>
    ${c.tpAmb===2?'As notas de serviço vão para o ambiente de <b>teste da Receita</b> (sem valor fiscal).':'As notas de serviço são <b>notas fiscais de verdade</b>.'}
    ISS retido: ${Number(c.aliquota).toFixed(2).replace('.',',')}% · tributos aproximados (Simples): ${Number(c.pTotTribSN).toFixed(2).replace('.',',')}%.
    ${ehAdmin()?`<div style="margin-top:8px"><button class="btn sm" onclick="trocarAmbienteNfse(${c.tpAmb===2?1:2})">${c.tpAmb===2?'Passar nota de serviço para produção':'Voltar nota de serviço para homologação'}</button></div>`:''}</div>`;
}
function trocarAmbienteNfse(tp){
  const ir=async()=>{ try{ nfseCfg=await fiscalPost('nfse_config',{tpAmb:tp}); logAcao(tp===1?'Passou nota de serviço para produção':'Voltou nota de serviço para homologação','',''); desenharNfseCfg(); }catch(e){ avisar(e.message,{tipo:'erro'}); } };
  if(tp===1){ confirmar('Passar a nota de serviço para PRODUÇÃO?\n\nA partir daqui as notas de serviço emitidas são notas fiscais de verdade.', ir, 'Passar para produção', 'red'); return; }
  ir();
}
async function salvarProximoNumero(id,valor){ try{ emissaoCfg=await fiscalPost('emissao_config',{proximo:{id,valor:parseInt(valor)}}); toast('Número salvo ✓'); }catch(e){ avisar(e.message,{tipo:'erro'}); } }
function salvarSerieEmissao(modelo,valor){
  const v=parseInt(valor,10), tipo=modelo==='65'?'NFC-e':'NF-e', atual=emissaoCfg&&emissaoCfg.serie[modelo];
  const volta=()=>{ const el=document.getElementById('serie'+modelo); if(el) el.value=atual||''; };
  if(!(v>=1&&v<=889)){ avisar('Série inválida: use um número de 1 a 889.'); volta(); return; }
  if(String(v)===String(atual)) return;
  volta(); // só muda na tela depois de confirmar e gravar
  confirmar(`Trocar a série da ${tipo} de ${atual} para ${v}?\n\nAs próximas ${tipo} saem na série ${v}. Depois informe o próximo número de produção dela (série nunca usada: 1).`,
    async()=>{ try{ emissaoCfg=await fiscalPost('emissao_config',{serie:{modelo,valor:v}}); logAcao('Trocou a série da '+tipo,'',atual+' → '+v); toast('Série salva ✓'); desenharEmissaoCfg(); }catch(e){ avisar(e.message,{tipo:'erro'}); volta(); } },
    'Trocar série','gold');
}
function trocarAmbienteEmissao(tp){
  if(tp===1){ confirmar('Passar a emissão para PRODUÇÃO?\n\nA partir daqui as notas emitidas são notas fiscais de verdade, com valor fiscal.', async()=>{ try{ await fiscalPost('emissao_config',{tpAmb:1}); logAcao('Passou emissão de notas para produção','',''); desenharEmissaoCfg(); }catch(e){ avisar(e.message,{tipo:'erro'}); } }, 'Passar para produção', 'red'); return; }
  fiscalPost('emissao_config',{tpAmb:2}).then(()=>{ logAcao('Voltou emissão de notas para homologação','',''); desenharEmissaoCfg(); }).catch(e=>avisar(e.message,{tipo:'erro'}));
}
async function testarSefazGo(){ toast('Consultando a SEFAZ-GO…'); try{ const r=await fiscalPost('nfe_status',{}); avisar('SEFAZ-GO: '+r.cStat+' '+r.xMotivo+(r.tMed?(' (tempo médio '+r.tMed+'s)'):'')); }catch(e){ avisar('Erro: '+e.message); } }

/* ---- Estoque de peças (saldo das notas que contam no estoque) ---- */
let estoqueDados=null;
function renderEstoque(){
  const box=document.getElementById('estoqueBox'); if(!box) return;
  if(!telaLiberada('fornecedores')){ box.innerHTML='<div class="note empty-note">Sem permissão.</div>'; return; }
  box.innerHTML='<div class="note">Carregando…</div>';
  fetch(API_FISCAL+'/estoque').then(r=>r.json()).then(d=>{ estoqueDados=d.pecas||[]; desenharEstoque(); })
    .catch(e=>{ box.innerHTML='<div class="note">Erro ao carregar: '+esc(e.message)+'</div>'; });
}
function desenharEstoque(){
  const box=document.getElementById('estoqueBox'); if(!box) return; const lista=estoqueDados||[];
  const total=lista.reduce((s,p)=>s+p.saldo*p.custo_medio,0);
  const rows=lista.map((p,ix)=>`<div class="row click" onclick='abrirEstoquePeca(${ix})'><div class="main"><div class="t">${p.codigo?('<b>'+esc(p.codigo)+'</b> · '):''}${esc(p.nome)}</div>
    <div class="s">${nfeQtd(p.saldo)} ${esc(p.unidade||'')} · custo médio ${moneyFmt(p.custo_medio)} · NCM ${esc(p.ncm||'—')}</div></div>${chev()}</div>`).join('');
  box.innerHTML=`<div class="note" style="margin:0 16px 12px">Peças compradas que ainda não foram destinadas a uma OS. Valor em estoque (custo): <b>${moneyFmt(total)}</b></div>
    <div class="section-label"><span>Peças em estoque (${lista.length})</span></div>
    <div class="rows">${lista.length?rows:emptyState('Estoque vazio','As sobras das notas de compra aparecem aqui.')}</div>`;
}
function abrirEstoquePeca(ix){ const p=(estoqueDados||[])[ix]; if(!p) return;
  openModal(`<h3>${p.codigo?(esc(p.codigo)+' · '):''}${esc(p.nome)}</h3>
    <div class="note">${nfeQtd(p.saldo)} ${esc(p.unidade||'')} em estoque · NCM ${esc(p.ncm||'—')}</div>
    <div class="section-label">De onde veio</div>
    <div class="rows">${p.origens.map(o=>`<div class="row click" onclick='abrirNotaPorChave("${o.chave}")'><div class="main"><div class="t">${esc(o.fornecedor||'—')}</div>
      <div class="s">${o.nf?('NF '+esc(o.nf)):'Sem nota'} · ${nfeFmtData(o.data)} · ${nfeQtd(o.saldo)} restantes · custo ${moneyFmt(o.custo)}</div></div>${chev()}</div>`).join('')}</div>
    <div style="display:flex;gap:8px;margin-top:14px"><button class="btn" onclick="closeModal()">Fechar</button></div>`); }
async function abrirNotaPorChave(chave){ try{ if(!notasCompra||notasCompraVelhas()) await carregarNotasCompra(); openNotaCompra(chave); }catch(e){ avisar(e.message,{tipo:'erro'}); } }

/* ---- Fornecedores ---- */
function getFornecedor(id){ return (state.fornecedores||[]).find(f=>f.id===id); }
function fornecedorNome(id){ const f=getFornecedor(id); return f?f.nome:''; }
function renderFornecedores(){
  const box=document.getElementById('fornecedoresBox'); if(!box) return;
  if(!pode('editar')&&!ehAdmin()){ box.innerHTML='<div class="note empty-note">Sem permissão.</div>'; return; }
  const lista=(state.fornecedores||[]).slice().sort((a,b)=>(a.nome||'').localeCompare(b.nome||''));
  const rows=lista.map(f=>`<div class="row click" onclick='openFornecedor("${f.id}")'><div class="main"><div class="t">${esc(f.nome||'—')}</div>
    <div class="s">${f.cnpj?('CNPJ '+esc(f.cnpj)):'sem CNPJ'}${f.telefone?(' · 📲 '+esc(f.telefone)):''}</div></div>${chev()}</div>`).join('');
  box.innerHTML=`<div class="section-label"><span>Fornecedores (${lista.length})</span><button class="btn sm gold" onclick='openFornecedor(null)'>+ Novo fornecedor</button></div>
    <div class="rows">${lista.length?rows:emptyState('Nenhum fornecedor','Cadastre seus lojistas e fornecedores.')}</div>`;
}
function openFornecedor(id){ if(!pode('editar')&&!ehAdmin()){ toast('Sem permissão'); return; }
  const f=id?(getFornecedor(id)||{}):{nome:'',cnpj:'',telefone:'',obs:''};
  openModal(`<h3>${id?'Editar fornecedor':'Novo fornecedor'}</h3>
    <div class="field"><label>Nome / Razão social</label><input id="fnNome" value="${esc(f.nome||'')}" placeholder="Auto Peças Silva"></div>
    <div class="field"><label>CNPJ</label><input id="fnCnpj" value="${esc(f.cnpj||'')}" placeholder="00.000.000/0000-00" inputmode="numeric" oninput="this.value=fmtCNPJ(this.value)"></div>
    <div class="field"><label>Telefone (opcional)</label><input id="fnTel" value="${esc(f.telefone||'')}" placeholder="62 99999-8888" inputmode="tel"></div>
    <div class="field"><label>Observação (opcional)</label><input id="fnObs" value="${esc(f.obs||'')}" placeholder="Ex: peças de suspensão"></div>
    <div class="form-actions"><button class="btn gold" onclick='salvarFornecedor(${id?`"${id}"`:'null'})'>Salvar</button>
      ${id&&pode('excluir')?`<button class="btn danger" onclick='excluirFornecedor("${id}")'>Excluir</button>`:''}
      <button class="btn ghost" onclick="descartarModal()">Cancelar</button></div>`);
}
function salvarFornecedor(id){ const nome=tc(val('fnNome').trim()); if(!nome){ toast('Informe o nome'); return; }
  const dados={nome,cnpj:fmtCNPJ(val('fnCnpj')),telefone:val('fnTel').trim(),obs:val('fnObs').trim(),atualizado:Date.now()};
  if(id){ Object.assign(getFornecedor(id),dados); } else { state.fornecedores.push({id:uid(),...dados,criado:Date.now()}); }
  salvar(); closeModal(); if(document.querySelector('[data-screen="fornecedores"].active')) renderFornecedores(); toast('Fornecedor salvo ✓'); }
function excluirFornecedor(id){ if(!pode('excluir')){ toast('Sem permissão para excluir'); return; } const _f=(state.fornecedores||[]).find(x=>x.id===id); confirmar('Excluir este fornecedor? Os lançamentos antigos continuam registrados.', function(){ logAcao('Excluiu fornecedor', _f?(_f.nome||''):'', ''); state.fornecedores=(state.fornecedores||[]).filter(f=>f.id!==id); salvar(); closeModal(); renderFornecedores(); }); }
/* ===== RELATÓRIOS & DASHBOARD ===== */
let relAba='dashboard', relCxTipo='tudo', relCxAberto=false;
let relPer={de:'',ate:''}, relPerB={de:'',ate:''};
function mesRange(off){ const d=hoje(); const de=new Date(d.getFullYear(),d.getMonth()+off,1), ate=new Date(d.getFullYear(),d.getMonth()+off+1,0); return {de:toISO(de),ate:toISO(ate)}; }
function relInit(){ if(!relPer.de){ relPer=mesRange(0); } if(!relPerB.de){ relPerB=mesRange(-1); } }
function nomeMesCurto(iso){ const M=['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez']; const d=parseISO(iso); return M[d.getMonth()]+'/'+String(d.getFullYear()).slice(2); }
function moneyK(v){ v=Number(v)||0; if(Math.abs(v)>=1000) return 'R$'+(v/1000).toFixed(1).replace('.',',')+'k'; return 'R$'+Math.round(v); }
function catSaidaLabel(cat){ const f=CAT_SAIDA.find(c=>c[0]===cat); return f?f[1]:(cat||'Outros'); }
function osExecPeriodo(de,ate){ return (state.ordens||[]).filter(o=>osStatus(o)==='executado' && o.data && o.data>=de && o.data<=ate); }
function fatPeriodo(de,ate){ return r2(osExecPeriodo(de,ate).reduce((s,o)=>s+osTotal(o),0)); }
/* Data em que o lançamento mexe no caixa: saída paga conta no dia do pagamento; boleto a pagar ainda não saiu. */
function dataCaixa(m){ if(m.tipo==='saida'){ if(m.pagamento) return m.pagamento; if(m.forma==='boleto') return ''; } return m.data||''; }
function boletoAPagar(m){ return m.tipo==='saida'&&m.forma==='boleto'&&!m.pagamento; }
function caixaPeriodo(de,ate,tipo){ return (state.caixa||[]).filter(m=>{ const d=dataCaixa(m); return (!tipo||m.tipo===tipo) && d && d>=de && d<=ate; }); }
function entradasPeriodo(de,ate){ return r2(caixaPeriodo(de,ate,'entrada').reduce((s,m)=>s+(Number(m.valor)||0),0)); }
function saidasPeriodo(de,ate){ return r2(caixaPeriodo(de,ate,'saida').reduce((s,m)=>s+(Number(m.valor)||0),0)); }
function pecasCustoPeriodo(de,ate){ return r2(osExecPeriodo(de,ate).reduce((s,o)=>s+pecasCusto(o),0)); }
function lucroPecasPeriodo(de,ate){ return r2(osExecPeriodo(de,ate).reduce((s,o)=>s+(pecasTotal(o)-pecasCusto(o)),0)); }
function relDateInput(id,v,onch){ return `<div class="dt-wrap"><input id="${id}" type="date" value="${v}" onchange="${onch}"><button type="button" class="dt-btn" onmousedown="event.preventDefault(); abrirPicker('${id}')">📅</button></div>`; }
function relBar(label,valor,max,sub,cor){ const pct=Math.max(2,Math.round((valor/(max||1))*100)); return `<div class="rel-barrow"><div class="rb-top"><span class="rb-l">${esc(label)}</span><span class="rb-v">${moneyFmt(valor)}</span></div><div class="rb-track"><div class="rb-fill" style="width:${pct}%${cor?';background:'+cor:''}"></div></div>${sub?`<div class="rb-sub">${esc(sub)}</div>`:''}</div>`; }
function renderRelatorios(){
  const box=document.getElementById('relBox'); if(!box) return;
  if(!ehGestor()){ box.innerHTML='<div class="note empty-note">Somente gestores têm acesso aos relatórios.</div>'; return; }
  relInit();
  const abas=[['dashboard','📈 Dashboard'],['metas','🎯 Metas'],['dre','📊 DRE'],['contas','💰 Contas'],['cliente','Por cliente'],['mecanico','Por mecânico'],['caixa','Caixa']];
  const tabbar=`<div class="cfg-tabs rel-tabs">${abas.map(([k,r])=>`<button class="${k===relAba?'on':''}" onclick="relTab('${k}')">${r}</button>`).join('')}</div>`;
  let conteudo='';
  if(relAba==='dashboard') conteudo=relDashboard();
  else if(relAba==='metas') conteudo=relMetas();
  else conteudo=relPeriodoBar()+(relAba==='dre'?relDRE():relAba==='contas'?relContas():relAba==='cliente'?relPorCliente():relAba==='mecanico'?relPorMecanico():relCaixa());
  box.innerHTML=tabbar+conteudo;
}
function relTab(k){ relAba=k; renderRelatorios(); }
function relSetMes(off){ relPer=mesRange(off); renderRelatorios(); }
function relSetAno(){ const y=hoje().getFullYear(); relPer={de:y+'-01-01',ate:y+'-12-31'}; renderRelatorios(); }
function relSetComp(t){ if(t==='mes'){ relPer=mesRange(0); relPerB=mesRange(-1); } else { const y=hoje().getFullYear(); relPer={de:y+'-01-01',ate:y+'-12-31'}; relPerB={de:(y-1)+'-01-01',ate:(y-1)+'-12-31'}; } renderRelatorios(); }
function relPeriodoBar(){ return `<div class="panel" style="margin:10px 0 4px"><div class="grid2"><div class="field"><label>De</label>${relDateInput('relDe',relPer.de,"relPer.de=this.value; renderRelatorios()")}</div><div class="field"><label>Até</label>${relDateInput('relAte',relPer.ate,"relPer.ate=this.value; renderRelatorios()")}</div></div><div class="rel-atalhos"><button class="btn sm ghost" onclick="relSetMes(0)">Este mês</button><button class="btn sm ghost" onclick="relSetMes(-1)">Mês passado</button><button class="btn sm ghost" onclick="relSetAno()">Este ano</button></div></div>`; }
function relPorCliente(){ const os=osExecPeriodo(relPer.de,relPer.ate); const map={};
  os.forEach(o=>{ const v=getVeiculo(o.veiculo_id); const cid=v?v.cliente_id:'?'; const d=(map[cid]=map[cid]||{total:0,n:0}); d.total+=osTotal(o); d.n++; });
  const arr=Object.entries(map).map(([cid,d])=>({nome:(getCliente(cid)||{}).nome||'—',...d})).sort((a,b)=>b.total-a.total);
  if(!arr.length) return emptyState('Sem serviços no período','Ajuste as datas acima.');
  const tot=arr.reduce((s,x)=>s+x.total,0), max=Math.max(...arr.map(x=>x.total),1);
  return `<div class="rel-kpi"><div class="rk"><div class="rl">Faturamento</div><div class="rv">${moneyFmt(tot)}</div></div><div class="rk"><div class="rl">Clientes</div><div class="rv">${arr.length}</div></div><div class="rk"><div class="rl">Serviços</div><div class="rv">${arr.reduce((s,x)=>s+x.n,0)}</div></div></div>
    <div class="section-label">Ranking de clientes</div>${arr.slice(0,30).map(x=>relBar(x.nome,x.total,max,`${x.n} OS · ${moneyFmt(x.total/x.n)}/OS`)).join('')}`;
}
function relPorMecanico(){ const os=(state.ordens||[]).filter(o=>{ if(!osFinalizadaComissao(o)) return false; const d=dataFechamentoOS(o); return d && d>=relPer.de && d<=relPer.ate; }); const map={};
  os.forEach(o=>{ (o.maodeobra||[]).forEach(m=>{ const mid=mdoMecanicoId(o,m); if(!mid) return; const d=(map[mid]=map[mid]||{mo:0,oss:new Set()}); d.mo+=(Number(m.valor)||0); d.oss.add(o.id); }); });
  const arr=Object.entries(map).map(([mid,d])=>{ const mec=(state.mecanicos||[]).find(x=>x.id===mid)||{}; const perc=Number(mec.percentual||0); return {nome:mec.nome||'—',mo:d.mo,n:d.oss.size,com:d.mo*perc/100,perc}; }).sort((a,b)=>b.mo-a.mo);
  if(!arr.length) return emptyState('Sem mão de obra no período','Ajuste as datas acima.');
  const max=Math.max(...arr.map(x=>x.mo),1), totMO=arr.reduce((s,x)=>s+x.mo,0), totCom=arr.reduce((s,x)=>s+x.com,0);
  return `<div class="rel-kpi"><div class="rk"><div class="rl">Mão de obra total</div><div class="rv">${moneyFmt(totMO)}</div></div><div class="rk"><div class="rl">Comissões</div><div class="rv">${moneyFmt(totCom)}</div></div></div>
    <div class="section-label">Por mecânico</div>${arr.map(x=>relBar(x.nome,x.mo,max,`${x.n} OS · comissão ${moneyFmt(x.com)} (${x.perc}%)`)).join('')}`;
}
let rcTipo='pagar', rcSit='aberto', rcForn=false, rcAberto=false;
function rcSet(k,v){ if(k==='tipo'){ rcTipo=v; } else if(k==='sit'){ rcSit=v; } else if(k==='forn'){ rcForn=!rcForn; } renderRelatorios(); }
function rcLinha(m,campo){ const d=m[campo]||m.data; const ent=m.tipo==='entrada'; const forn=m.fornecedor_id?(' · 🏭 '+esc(fornecedorNome(m.fornecedor_id))):'';
  return `<div class="row"><div class="main"><div class="t">${esc(m.descricao||(ent?'Entrada':catSaidaLabel(m.categoria)))}</div><div class="s">${d?fmtBR(parseISO(d)):'—'}${m.nota?(' · NF '+esc(m.nota)):''}${forn}</div></div><span class="valor-tag" style="color:${ent?'var(--green)':'var(--red)'}">${ent?'+':'−'}${moneyFmt(m.valor)}</span></div>`; }
function relContas(){ const de=relPer.de,ate=relPer.ate;
  const seg=(lbl,on,cb)=>`<button class="btn sm ${on?'gold':'ghost'}" onclick="${cb}">${lbl}</button>`;
  const barra=`<div class="rel-atalhos" style="margin-top:8px">${seg('💸 A pagar',rcTipo==='pagar',"rcSet('tipo','pagar')")}${seg('💰 A receber',rcTipo==='receber',"rcSet('tipo','receber')")}</div>
    <div class="rel-atalhos" style="margin-top:6px">${seg(rcTipo==='pagar'?'Em aberto':'A receber',rcSit==='aberto',"rcSet('sit','aberto')")}${seg(rcTipo==='pagar'?'Pagos':'Recebidos',rcSit==='ok',"rcSet('sit','ok')")}${rcTipo==='pagar'?seg((rcForn?'✓ ':'')+'Por fornecedor',rcForn,"rcSet('forn')"):''}</div>`;
  let itens=[], campo='data', titulo='', cor='var(--red)', lojExtra=0, lojCards='';
  if(rcTipo==='pagar'){
    if(rcSit==='aberto'){ itens=(state.caixa||[]).filter(m=>m.tipo==='saida'&&(m.forma==='boleto'||m.forma==='cartao')&&!m.pagamento&&m.vencimento).sort((a,b)=>String(a.vencimento).localeCompare(String(b.vencimento))); campo='vencimento'; titulo='Contas a pagar em aberto'; }
    else { itens=(state.caixa||[]).filter(m=>m.tipo==='saida'&&m.pagamento&&m.pagamento>=de&&m.pagamento<=ate).sort((a,b)=>String(b.pagamento).localeCompare(String(a.pagamento))); campo='pagamento'; titulo='Contas pagas no período'; }
  } else { cor='var(--green)';
    if(rcSit==='aberto'){ itens=aReceberList(ate).map(x=>x.m); campo='vencimento'; titulo='Valores a receber';
      const loj=lojistasAReceber(); lojExtra=loj.total; lojCards=loj.itens.map(x=>`<div class="row"><div class="main click" onclick='go("cliente","${x.c.id}")'><div class="t">🏢 ${esc(x.c.nome)} <span class="badge rev">lojista</span></div><div class="s">${x.n} serviço(s) entregue(s), não pago(s)</div></div><span class="valor-tag" style="color:var(--amber)">${moneyFmt(x.total)}</span></div>`).join(''); }
    else { itens=(state.caixa||[]).filter(m=>m.tipo==='entrada'&&m.data>=de&&m.data<=ate).sort((a,b)=>String(b.data).localeCompare(String(a.data))); campo='data'; titulo='Recebidos no período'; }
  }
  const total=itens.reduce((s,m)=>s+(Number(m.valor)||0),0)+lojExtra;
  const qtde=itens.length+(lojCards?lojistasAReceber().itens.length:0);
  let lista;
  if(rcTipo==='pagar'&&rcForn){ const g={}; itens.forEach(m=>{ const k=m.fornecedor_id||'__s'; (g[k]=g[k]||[]).push(m); });
    lista=Object.entries(g).sort((a,b)=>b[1].reduce((s,m)=>s+(+m.valor||0),0)-a[1].reduce((s,m)=>s+(+m.valor||0),0)).map(([k,arr])=>{ const nome=k==='__s'?'Sem fornecedor':fornecedorNome(k); const t=arr.reduce((s,m)=>s+(+m.valor||0),0); return `<div class="section-label" style="display:flex;justify-content:space-between"><span>🏭 ${esc(nome)}</span><span style="color:var(--red)">${moneyFmt(t)}</span></div><div class="rows">${arr.map(m=>rcLinha(m,campo)).join('')}</div>`; }).join('');
  } else { lista=(itens.length||lojCards)?`<div class="rows">${lojCards}${itens.map(m=>rcLinha(m,campo)).join('')}</div>`:emptyState('Nada aqui','Ajuste os filtros ou o período.'); }
  return barra+`<div class="rel-kpi" style="margin-top:10px"><div class="rk"><div class="rl">${titulo}</div><div class="rv" style="color:${cor}">${moneyFmt(total)}</div></div><div class="rk"><div class="rl">Qtde</div><div class="rv">${qtde}</div></div></div>
    <div class="collapse-head" onclick="rcAberto=!rcAberto; renderRelatorios()"><div><div class="t">${titulo}</div><div class="s">${qtde} conta(s) · toque para ${rcAberto?'recolher':'ver a lista'}</div></div><div class="ch-right"><b style="color:${cor}">${moneyFmt(total)}</b><span class="chev-tog">${rcAberto?'▾':'▸'}</span></div></div>
    ${rcAberto?`<div style="margin-top:8px">${(rcSit==='ok')?'<div class="hint" style="margin:0 0 8px">Filtrando pelo período escolhido acima.</div>':'<div class="hint" style="margin:0 0 8px">Tudo em aberto (independente da data).</div>'}${lista}</div>`:''}`;
}
let metaComp='';
function metasAll(){ let raw=(state.config&&state.config.metas_json); if(!raw) return {}; if(typeof raw==='object') return raw; try{ return JSON.parse(raw)||{}; }catch(e){ return {}; } }
function setMetasAll(obj){ if(state.config) state.config.metas_json=JSON.stringify(obj); }
function getMeta(comp){ const all=metasAll(); const m=all[comp]||{}; return {fixos:Number(m.fixos)||0,variaveis:Number(m.variaveis)||0,extras:Number(m.extras)||0,prolabore:m.prolabore!=null?Number(m.prolabore):17000,reserva:Number(m.reserva)||0,dias:Number(m.dias)||22,pct_mo:m.pct_mo!=null?Number(m.pct_mo):50,pct_pec:m.pct_pec!=null?Number(m.pct_pec):50,comissao:m.comissao!=null?Number(m.comissao):45,margem:m.margem!=null?Number(m.margem):30}; }
function temMetaSalva(comp){ return !!metasAll()[comp]; }
function metaPrefill(comp){ const all=metasAll(); if(all[comp]) return {...getMeta(comp),_saved:true}; const keys=Object.keys(all).filter(k=>k<comp).sort(); if(keys.length){ const pc=keys[keys.length-1]; return {...getMeta(pc),_herdado:pc}; } return {...getMeta(comp)}; }
function calcMeta(m){ const R=(Number(m.fixos)||0)+(Number(m.variaveis)||0)+(Number(m.extras)||0)+(Number(m.prolabore)||0)+(Number(m.reserva)||0);
  const pMO=(Number(m.pct_mo)||0)/100, pPec=(Number(m.pct_pec)||0)/100; const kMO=1-((Number(m.comissao)||0)/100), kPec=(Number(m.margem)||0)/100;
  const taxa=kMO*pMO+kPec*pPec; const F=taxa>0?R/taxa:0; const dias=Number(m.dias)||22;
  return {R,taxa,F,metaMO:pMO*F,metaPEC:pPec*F,moDia:(pMO*F)/dias,pecDia:(pPec*F)/dias}; }
function salvarMeta(comp){ const all=metasAll(); all[comp]={fixos:moneyParse(val('mtFix')),variaveis:moneyParse(val('mtVar')),extras:moneyParse(val('mtExt')),prolabore:moneyParse(val('mtPro')),reserva:moneyParse(val('mtRes')),dias:parseInt(val('mtDias'))||22,pct_mo:parseFloat((val('mtPMO')||'0').replace(',','.'))||0,pct_pec:parseFloat((val('mtPPEC')||'0').replace(',','.'))||0,comissao:parseFloat((val('mtCom')||'45').replace(',','.'))||45,margem:parseFloat((val('mtMarg')||'30').replace(',','.'))||30}; setMetasAll(all); if(typeof logAcao==='function') logAcao('Salvou meta',nomeMesComp(comp),''); salvar(); renderRelatorios(); toast('Meta salva \u2713'); }
function excluirMeta(comp){ confirmar('Excluir a meta de '+nomeMesComp(comp)+'?\nSó apaga a meta cadastrada \u2014 as OS e os valores continuam.', function(){ const all=metasAll(); delete all[comp]; setMetasAll(all); if(typeof logAcao==='function') logAcao('Excluiu meta',nomeMesComp(comp),''); salvar(); renderRelatorios(); toast('Meta exclu\u00edda'); }, 'Excluir','danger'); }
function metaMesShift(delta){ if(!metaComp) metaComp=toISO(hoje()).slice(0,7); const [y,m]=metaComp.split('-').map(Number); const d=new Date(y,m-1+delta,1); metaComp=toISO(d).slice(0,7); renderRelatorios(); }
function osExecMes(comp){ const [y,m]=comp.split('-').map(Number); const de=comp+'-01', ate=comp+'-'+String(new Date(y,m,0).getDate()).padStart(2,'0'); return (state.ordens||[]).filter(o=>osStatus(o)==='executado'&&o.data&&o.data>=de&&o.data<=ate); }
function rankMecanicosMes(comp){ const exec=osExecMes(comp); const map={}; exec.forEach(o=>{ const mid=o.mecanico_id; if(!mid) return; const d=(map[mid]=map[mid]||{mo:0,pec:0}); d.mo+=osMdoProprio(o); d.pec+=pecasTotal(o); }); return Object.entries(map).map(([mid,d])=>{ const mec=(state.mecanicos||[]).find(x=>x.id===mid); return {nome:mec?mec.nome:'\u2014',mo:d.mo,pec:d.pec,total:d.mo+d.pec}; }).sort((a,b)=>b.total-a.total); }
let metaVista='mes';
function metaSimplesCard(nome,meta,real,porDia,lblMeta){ lblMeta=lblMeta||'Meta do m\u00eas'; const pct=meta>0?Math.round(real/meta*100):0; const falta=Math.max(0,meta-real); const cor=pct>=100?'var(--green)':pct>=70?'var(--gold)':'var(--red)';
  return `<div class="meta-card"><div class="mc-top"><span class="mc-nome">${nome}</span><span class="mc-pct" style="color:${cor}">${pct}%</span></div>
    <div class="mc-track"><div class="mc-fill" style="width:${Math.min(100,pct)}%;background:${cor}"></div></div>
    <div class="ms-grid"><div><span>${lblMeta}</span><b>${moneyFmt(meta)}</b></div><div><span>J\u00e1 feito</span><b style="color:var(--green)">${moneyFmt(real)}</b></div><div><span>Falta</span><b style="color:${falta>0?'var(--red)':'var(--green)'}">${moneyFmt(falta)}</b></div></div>
    ${porDia?`<div class="hint" style="margin:6px 0 0">Meta por dia: <b>${moneyFmt(porDia)}</b></div>`:''}</div>`; }
function niv(n){ return n?String(n).replace('.',','):''; }
function proporcaoReal(){ const lim=addDiasISO(toISO(hoje()),-90); let mo=0,pec=0;
  (state.ordens||[]).forEach(o=>{ if(osStatus(o)!=='executado') return; if(o.data&&o.data>=lim){ mo+=osMdoTotal(o); pec+=pecasTotal(o); } });
  let t=mo+pec, janela='\u00faltimos 90 dias';
  if(t<=0){ mo=0;pec=0; (state.ordens||[]).forEach(o=>{ if(osStatus(o)!=='executado') return; mo+=osMdoTotal(o); pec+=pecasTotal(o); }); t=mo+pec; janela='todo o hist\u00f3rico'; }
  if(t<=0) return null;
  return { mo, pec, pctMO:Math.round(mo/t*100), pctPec:Math.round(pec/t*100), janela }; }
function aplicarProporcao(pmo,ppec){ const a=document.getElementById('mtPMO'), b=document.getElementById('mtPPEC'); if(a) a.value=pmo; if(b) b.value=ppec; toast('Propor\u00e7\u00e3o aplicada \u2014 confira e salve'); }
function osExecDia(d){ return (state.ordens||[]).filter(o=>osStatus(o)==='executado'&&o.data===d); }
function semanaRange(){ const h=hoje(); const dow=(h.getDay()+6)%7; const ini=new Date(h.getFullYear(),h.getMonth(),h.getDate()-dow); const fim=new Date(ini.getFullYear(),ini.getMonth(),ini.getDate()+6); return [toISO(ini),toISO(fim)]; }
function osExecSemana(){ const [di,df]=semanaRange(); return (state.ordens||[]).filter(o=>osStatus(o)==='executado'&&o.data>=di&&o.data<=df); }
function rankMecanicos(execList){ const map={}; execList.forEach(o=>{ const mid=o.mecanico_id; if(!mid) return; const d=(map[mid]=map[mid]||{mo:0,pec:0}); d.mo+=osMdoProprio(o); d.pec+=pecasTotal(o); }); return Object.entries(map).map(([mid,d])=>{ const mec=(state.mecanicos||[]).find(x=>x.id===mid); return {nome:mec?mec.nome:'\u2014',mo:d.mo,pec:d.pec,total:d.mo+d.pec}; }).sort((a,b)=>b.total-a.total); }
function nMecanicos(){ return Math.max(1,(state.mecanicos||[]).filter(f=>ehMecanicoFunc(f)&&f.ativo!==0&&f.ativo!=='0').length); }
function mesesComCaixa(){ const set=new Set(); (state.caixa||[]).forEach(m=>{ if(m.data) set.add(m.data.slice(0,7)); }); return [...set].sort(); }
function autoDespesas(){ const meses=mesesComCaixa(); const ult=meses.slice(-3); if(ult.length<3) return null; let fixos=0,variaveis=0,prol=0; const n=ult.length;
  (state.caixa||[]).forEach(m=>{ if(m.tipo!=='saida'||!m.data) return; if(!ult.includes(m.data.slice(0,7))) return; const v=Number(m.valor)||0;
    if(m.categoria==='conta_fixa') fixos+=v; else if(m.categoria==='variavel') variaveis+=v; else if(m.categoria==='prolabore') prol+=v; });
  return { fixos:fixos/n, variaveis:variaveis/n, prolabore:prol/n }; }
function aplicarAutoDespesas(){ const a=autoDespesas(); if(!a){ toast('Precisa de 3 meses de dados'); return; } const set=(id,v)=>{ const e=document.getElementById(id); if(e) e.value=niv(Math.round(v*100)/100); }; set('mtFix',a.fixos); set('mtVar',a.variaveis); if(a.prolabore>0) set('mtPro',a.prolabore); toast('Despesas puxadas (m\u00e9dia 3 meses) \u2014 confira e salve'); }
function relMetas(){ if(!metaComp) metaComp=toISO(hoje()).slice(0,7); const comp=metaComp; const pf=metaPrefill(comp); const c=calcMeta(pf); const pr=proporcaoReal();
  const mc=mesesComCaixa(); const podeAuto=mc.length>=3;
  let alvoMO,alvoPEC,exec,lblMeta,lblPer;
  if(metaVista==='dia'){ alvoMO=c.moDia; alvoPEC=c.pecDia; exec=osExecDia(toISO(hoje())); lblMeta='Meta do dia'; lblPer='hoje'; }
  else if(metaVista==='semana'){ alvoMO=c.moDia*6; alvoPEC=c.pecDia*6; exec=osExecSemana(); lblMeta='Meta da semana'; lblPer='na semana'; }
  else { alvoMO=c.metaMO; alvoPEC=c.metaPEC; exec=osExecMes(comp); lblMeta='Meta do m\u00eas'; lblPer='no m\u00eas'; }
  const rMO=exec.reduce((s,o)=>s+osMdoTotal(o),0), rPEC=exec.reduce((s,o)=>s+pecasTotal(o),0);
  const nav=`<div class="rel-atalhos" style="align-items:center;justify-content:center;gap:12px;margin-bottom:8px"><button class="btn sm ghost" onclick="metaMesShift(-1)">\u2039 anterior</button><b style="font-size:var(--fs-xl);min-width:130px;text-align:center">${nomeMesComp(comp)}</b><button class="btn sm ghost" onclick="metaMesShift(1)">pr\u00f3ximo \u203a</button></div>`;
  const vistaBar=`<div class="rel-atalhos" style="margin-bottom:10px">${[['dia','\ud83d\udcc5 Dia'],['semana','\ud83d\uddd3\ufe0f Semana'],['mes','\ud83d\udcc6 M\u00eas']].map(kv=>`<button class="btn sm ${metaVista===kv[0]?'gold':'ghost'}" onclick="metaVista='${kv[0]}'; renderRelatorios()">${kv[1]}</button>`).join('')}</div>`;
  const herd=pf._herdado?`<div class="hint" style="background:rgba(232,178,58,.1);border:1px solid var(--line2);border-radius:10px;padding:9px 11px;margin-bottom:8px">\ud83d\udccb Campos carregados de <b>${nomeMesComp(pf._herdado)}</b>. Ajuste o que mudou e toque em <b>Salvar</b> para gravar este m\u00eas.</div>`:'';
  const autoLinha=podeAuto?`<button type="button" class="btn sm ghost" style="margin-bottom:8px" onclick="aplicarAutoDespesas()">\u26a1 Puxar despesas (m\u00e9dia dos \u00faltimos 3 meses)</button>`:`<div class="hint" style="margin-bottom:8px">\ud83d\udccc Preenchimento manual. O autom\u00e1tico liga com 3 meses de hist\u00f3rico no caixa (voc\u00ea tem ${mc.length}).</div>`;
  const form=`<div class="panel">
    <div class="lbl-perfil" style="margin-bottom:6px">\ud83d\udcb8 Custos do m\u00eas</div>
    ${autoLinha}
    <div class="grid2"><div class="field"><label>Gastos fixos (R$)</label><input id="mtFix" inputmode="decimal" value="${niv(pf.fixos)}" placeholder="0,00"></div>
      <div class="field"><label>Gastos vari\u00e1veis (R$)</label><input id="mtVar" inputmode="decimal" value="${niv(pf.variaveis)}" placeholder="0,00"></div></div>
    <div class="field"><label>Gastos extras (R$)</label><input id="mtExt" inputmode="decimal" value="${niv(pf.extras)}" placeholder="0,00"></div>
    <div class="lbl-perfil" style="margin:8px 0 6px">\ud83d\udc65 Retiradas e reserva</div>
    <div class="grid2"><div class="field"><label>Pr\u00f3-labore (s\u00f3cios/gestores)</label><input id="mtPro" inputmode="decimal" value="${niv(pf.prolabore)}" placeholder="0,00"></div>
      <div class="field"><label>Fundo de reserva (R$)</label><input id="mtRes" inputmode="decimal" value="${niv(pf.reserva)}" placeholder="0,00"></div></div>
    <div class="lbl-perfil" style="margin:8px 0 6px">\u2699\ufe0f Par\u00e2metros</div>
    <div class="grid2"><div class="field"><label>Dias \u00fateis no m\u00eas</label><input id="mtDias" inputmode="numeric" value="${pf.dias||22}"></div>
      <div class="field"><label>% M\u00e3o de obra / % Pe\u00e7as</label><div style="display:flex;gap:6px"><input id="mtPMO" inputmode="decimal" value="${niv(pf.pct_mo)}" placeholder="50" style="flex:1"><input id="mtPPEC" inputmode="decimal" value="${niv(pf.pct_pec)}" placeholder="50" style="flex:1"></div></div></div>
    ${pr?`<div class="hint" style="margin:2px 0 8px;display:flex;align-items:center;gap:8px;flex-wrap:wrap">\ud83d\udcca Sua m\u00e9dia real (${pr.janela}): <b>${pr.pctMO}% MO / ${pr.pctPec}% pe\u00e7as</b><button class="btn sm ghost" style="padding:3px 10px" onclick="aplicarProporcao(${pr.pctMO},${pr.pctPec})">Usar esta</button></div>`:''}
    <div class="grid2"><div class="field"><label>Comiss\u00e3o mec\u00e2nico (%)</label><input id="mtCom" inputmode="decimal" value="${niv(pf.comissao)}" placeholder="45"></div>
      <div class="field"><label>Margem das pe\u00e7as (%)</label><input id="mtMarg" inputmode="decimal" value="${niv(pf.margem)}" placeholder="30"></div></div>
    <div class="form-actions"><button class="btn gold" onclick="salvarMeta('${comp}')">Salvar meta do m\u00eas</button>${temMetaSalva(comp)?`<button class="btn ghost" onclick="excluirMeta('${comp}')">\ud83d\uddd1\ufe0f Excluir</button>`:''}</div></div>`;
  const resumo=`<div class="meta-card"><div class="mc-nome" style="margin-bottom:8px">\ud83e\uddee C\u00e1lculo autom\u00e1tico</div>
    <div class="ms-grid"><div><span>Precisa reter</span><b>${moneyFmt(c.R)}</b></div><div><span>Faturar no m\u00eas</span><b style="color:var(--gold)">${moneyFmt(c.F)}</b></div><div><span>Faturar por dia</span><b style="color:var(--gold)">${moneyFmt(c.F/(pf.dias||22))}</b></div></div>
    <div class="ms-grid" style="margin-top:8px"><div><span>Meta MO / dia</span><b>${moneyFmt(c.moDia)}</b></div><div><span>Meta Pe\u00e7as / dia</span><b>${moneyFmt(c.pecDia)}</b></div><div><span>Retido p/ R$1</span><b>${(c.taxa).toFixed(2).replace('.',',')}</b></div></div></div>`;
  const cards=vistaBar+metaSimplesCard('\ud83d\udd27 M\u00e3o de obra',alvoMO,rMO,c.moDia,lblMeta)+metaSimplesCard('\u2699\ufe0f Pe\u00e7as',alvoPEC,rPEC,c.pecDia,lblMeta)+metaSimplesCard('\ud83d\udcb0 Total',alvoMO+alvoPEC,rMO+rPEC,0,lblMeta);
  const rank=rankMecanicos(exec); const nMec=nMecanicos(); const metaMec=(alvoMO+alvoPEC)/nMec; const med=['\ud83e\udd47','\ud83e\udd48','\ud83e\udd49'];
  const rankHtml=`<div class="section-label">\ud83c\udfc6 Ranking ${lblPer} \u00b7 meta por mec\u00e2nico ${moneyFmt(metaMec)}</div>`+(rank.length?`<div class="rows">${rank.slice(0,5).map((r,i)=>{ const pM=metaMec>0?Math.round(r.total/metaMec*100):0; const fM=Math.max(0,metaMec-r.total); const badge=pM>=100?`<span style="color:var(--green)">\u2705 bateu`:`<span style="color:var(--amber)">faltam ${moneyFmt(fM)}`; return `<div class="row"><div class="main"><div class="t">${i<3?med[i]:((i+1)+'\u00ba')} ${esc(r.nome)}</div><div class="s">\ud83d\udd27 ${moneyFmt(r.mo)} \u00b7 \u2699\ufe0f ${moneyFmt(r.pec)} \u00b7 ${badge} (${pM}%)</span></div></div><span class="valor-tag" style="color:var(--gold)">${moneyFmt(r.total)}</span></div>`; }).join('')}</div>`:emptyState('Sem ranking ainda','Aparece quando houver OS executadas no per\u00edodo.'));
  return nav+herd+form+resumo+cards+rankHtml;
}
function relDRE(){ const de=relPer.de,ate=relPer.ate;
  const entradas=entradasPeriodo(de,ate);
  const catT=cat=>caixaPeriodo(de,ate,'saida').filter(m=>m.categoria===cat).reduce((s,m)=>s+(Number(m.valor)||0),0);
  const forn=catT('fornecedor'), adiant=catT('adiantamento'), fixa=catT('conta_fixa'), varv=catT('variavel'), prol=catT('prolabore'), outrosC=catT('outros');
  const conhecidas=['fornecedor','adiantamento','conta_fixa','variavel','prolabore','outros'];
  const semCat=caixaPeriodo(de,ate,'saida').filter(m=>!conhecidas.includes(m.categoria)).reduce((s,m)=>s+(Number(m.valor)||0),0);
  const outros=outrosC+semCat;
  const saiTotal=forn+adiant+fixa+varv+prol+outros;
  const resultado=entradas-saiTotal;
  const fat=fatPeriodo(de,ate), lucroP=lucroPecasPeriodo(de,ate), custoP=pecasCustoPeriodo(de,ate);
  const linha=(lbl,v)=>`<div class="dre-row"><span>${lbl}</span><span class="dre-v">${moneyFmt(v)}</span></div>`;
  return `<div class="dre">
    <div class="dre-head">Receitas</div>
    ${linha('(+) Entradas recebidas no período', entradas)}
    <div class="dre-head" style="margin-top:12px">(−) Custos e despesas</div>
    ${forn?linha('Fornecedores / peças', forn):''}
    ${adiant?linha('Comissões e adiantamentos', adiant):''}
    ${fixa?linha('Contas fixas', fixa):''}
    ${varv?linha('Despesas variáveis', varv):''}
    ${prol?linha('Pró-labore (sócios)', prol):''}
    ${outros?linha('Outras despesas', outros):''}
    ${saiTotal===0?'<div class="dre-row" style="color:var(--muted)"><span>Sem despesas no período</span><span class="dre-v">R$ 0,00</span></div>':''}
    <div class="dre-row dre-sub"><span>(=) Total de saídas</span><span class="dre-v" style="color:var(--red)">${moneyFmt(saiTotal)}</span></div>
    <div class="dre-final ${resultado>=0?'pos':'neg'}"><span>Resultado do período</span><span>${moneyFmt(resultado)}</span></div>
    <div class="hint" style="margin-top:10px">DRE em <b>regime de caixa</b> — pelo dinheiro que efetivamente entrou e saiu entre as datas escolhidas. ${resultado>=0?'✅ Resultado positivo (lucro).':'⚠️ Resultado negativo (prejuízo).'}</div>
  </div>
  <div class="section-label" style="margin-top:14px">Complemento — serviços do período</div>
  <div class="rel-kpi"><div class="rk"><div class="rl">Faturamento (OS executadas)</div><div class="rv">${moneyFmt(fat)}</div></div><div class="rk"><div class="rl">Custo de peças</div><div class="rv" style="color:var(--red)">${moneyFmt(custoP)}</div></div><div class="rk"><div class="rl">🔒 Lucro em peças</div><div class="rv" style="color:var(--green)">${moneyFmt(lucroP)}</div></div></div>`;
}
function relCaixa(){ const de=relPer.de,ate=relPer.ate; const ent=entradasPeriodo(de,ate),sai=saidasPeriodo(de,ate);
  const catMap={}; caixaPeriodo(de,ate,'saida').forEach(m=>{ const c=catSaidaLabel(m.categoria); catMap[c]=(catMap[c]||0)+(Number(m.valor)||0); });
  const catArr=Object.entries(catMap).map(([k,v])=>({k,v})).sort((a,b)=>b.v-a.v); const maxCat=Math.max(...catArr.map(x=>x.v),1);
  const movs=caixaPeriodo(de,ate, relCxTipo==='tudo'?null:relCxTipo).sort((a,b)=>dataCaixa(b).localeCompare(dataCaixa(a)));
  const filtro=`<div class="rel-atalhos" style="margin-top:8px"><button class="btn sm ${relCxAberto&&relCxTipo==='tudo'?'gold':'ghost'}" onclick="relCxTipo='tudo'; relCxAberto=true; renderRelatorios()">Tudo</button><button class="btn sm ${relCxAberto&&relCxTipo==='entrada'?'gold':'ghost'}" onclick="relCxTipo='entrada'; relCxAberto=true; renderRelatorios()">▲ Entradas</button><button class="btn sm ${relCxAberto&&relCxTipo==='saida'?'gold':'ghost'}" onclick="relCxTipo='saida'; relCxAberto=true; renderRelatorios()">▼ Saídas</button>${relCxAberto?`<button class="btn sm ghost" onclick="relCxAberto=false; renderRelatorios()">Recolher ▴</button>`:''}</div>`;
  return `<div class="rel-kpi"><div class="rk"><div class="rl">Entradas</div><div class="rv" style="color:var(--green)">${moneyFmt(ent)}</div></div><div class="rk"><div class="rl">Saídas</div><div class="rv" style="color:var(--red)">${moneyFmt(sai)}</div></div><div class="rk"><div class="rl">Saldo</div><div class="rv" style="color:${ent-sai>=0?'var(--green)':'var(--red)'}">${moneyFmt(ent-sai)}</div></div><div class="rk"><div class="rl">🔒 Lucro em peças</div><div class="rv" style="color:var(--green)">${moneyFmt(lucroPecasPeriodo(de,ate))}</div></div></div>
    ${catArr.length?`<div class="section-label">Saídas por categoria</div>${catArr.map(x=>relBar(x.k,x.v,maxCat,'',(x.k==='Fornecedor'?'var(--red)':undefined))).join('')}`:''}
    <div class="section-label">Lançamentos ${relCxAberto?('· '+(relCxTipo==='tudo'?'todos':relCxTipo==='entrada'?'entradas':'saídas')+' ('+movs.length+')'):'(toque para ver)'}</div>${filtro}
    ${relCxAberto?(movs.length?`<div class="rows" style="margin-top:8px">${movs.map(m=>{ const ent=m.tipo==='entrada'; return `<div class="row"><div class="main"><div class="t">${ent?'▲':'▼'} ${esc(m.descricao||(ent?'Entrada':catSaidaLabel(m.categoria)))}</div><div class="s">${fmtBR(parseISO(dataCaixa(m)))} · ${esc((FORMAS.find(f=>f[0]===m.forma)||[,m.forma])[1]||m.forma)}${m.fornecedor_id?(' · 🏭 '+esc(fornecedorNome(m.fornecedor_id))):''}</div></div><span class="valor-tag" style="color:${ent?'var(--green)':'var(--red)'}">${ent?'+':'−'}${moneyFmt(m.valor)}</span></div>`; }).join('')}</div>`:'<div class="hint" style="margin-top:8px">Nada no período.</div>'):'<div class="hint" style="margin-top:6px">Toque em <b>Entradas</b> ou <b>Saídas</b> para ver todos os lançamentos do período.</div>'}`;
}
function relDashboard(){ const A=relPer,B=relPerB;
  const kpi=p=>{ const fat=fatPeriodo(p.de,p.ate); const nos=osExecPeriodo(p.de,p.ate).length; const ent=entradasPeriodo(p.de,p.ate); const sai=saidasPeriodo(p.de,p.ate); const custoP=pecasCustoPeriodo(p.de,p.ate); const lucroP=lucroPecasPeriodo(p.de,p.ate); return {fat,nos,tk:nos?fat/nos:0,ent,sai,lucro:ent-sai,custoP,lucroP}; };
  const a=kpi(A),b=kpi(B);
  const delta=(x,y)=>{ if(!y&&!x) return ''; if(!y) return '<span class="dl up">novo</span>'; const p=Math.round(((x-y)/Math.abs(y))*100); return `<span class="dl ${p>=0?'up':'down'}">${p>=0?'▲':'▼'} ${Math.abs(p)}%</span>`; };
  const card=(lbl,va,vb,fmt,cor)=>`<div class="dash-card"><div class="dc-lbl">${lbl}</div><div class="dc-val"${cor?` style="color:${cor}"`:''}>${fmt(va)}</div><div class="dc-cmp">${delta(va,vb)}<span class="dc-prev">antes ${fmt(vb)}</span></div></div>`;
  const perSel=`<div class="panel" style="margin:10px 0"><div class="rp-tit">Período A (principal)</div><div class="grid2"><div class="field"><label>De</label>${relDateInput('raDe',A.de,"relPer.de=this.value; renderRelatorios()")}</div><div class="field"><label>Até</label>${relDateInput('raAte',A.ate,"relPer.ate=this.value; renderRelatorios()")}</div></div>
    <div class="rp-tit" style="margin-top:8px">Período B (comparar com)</div><div class="grid2"><div class="field"><label>De</label>${relDateInput('rbDe',B.de,"relPerB.de=this.value; renderRelatorios()")}</div><div class="field"><label>Até</label>${relDateInput('rbAte',B.ate,"relPerB.ate=this.value; renderRelatorios()")}</div></div>
    <div class="rel-atalhos"><button class="btn sm ghost" onclick="relSetComp('mes')">Mês atual × passado</button><button class="btn sm ghost" onclick="relSetComp('ano')">Ano atual × passado</button></div></div>`;
  const kpis=`<div class="dash-grid">${card('Faturamento',a.fat,b.fat,moneyFmt)}${card('OS executadas',a.nos,b.nos,x=>String(x))}${card('Ticket médio',a.tk,b.tk,moneyFmt)}${card('Custo de peças',a.custoP,b.custoP,moneyFmt,'var(--red)')}${card('Lucro em peças',a.lucroP,b.lucroP,moneyFmt,'var(--green)')}${card('Entradas',a.ent,b.ent,moneyFmt,'var(--green)')}${card('Saídas',a.sai,b.sai,moneyFmt,'var(--red)')}${card('Lucro (caixa)',a.lucro,b.lucro,moneyFmt,a.lucro>=0?'var(--green)':'var(--red)')}</div>`;
  const meses=[]; for(let i=5;i>=0;i--){ const r=mesRange(-i); meses.push({label:nomeMesCurto(r.de),val:fatPeriodo(r.de,r.ate)}); }
  const maxM=Math.max(...meses.map(m=>m.val),1);
  const chartMes=`<div class="section-label">Faturamento — últimos 6 meses</div><div class="bar-cols">${meses.map(m=>`<div class="bc"><div class="bc-v">${m.val?moneyK(m.val):''}</div><div class="bc-bar" style="height:${Math.max(3,Math.round((m.val/maxM)*100))}%"></div><div class="bc-l">${m.label}</div></div>`).join('')}</div>`;
  const maxES=Math.max(a.ent,a.sai,1);
  const es=`<div class="section-label">Entradas × Saídas (Período A)</div>${relBar('Entradas',a.ent,maxES,'','var(--green)')}${relBar('Saídas',a.sai,maxES,'','var(--red)')}`;
  return perSel+`<div class="hint" style="margin:0 2px 10px">Comparando <b>${fmtBR(parseISO(A.de))}–${fmtBR(parseISO(A.ate))}</b> com <b>${fmtBR(parseISO(B.de))}–${fmtBR(parseISO(B.ate))}</b>.</div>`+kpis+chartMes+es;
}
/* ===== CONTAS A PAGAR ===== */
function contasPagarAbertas(){ return (state.caixa||[]).filter(m=>m.tipo==='saida'&&(m.forma==='cartao'||m.forma==='boleto')&&!m.pagamento); }
// Conta sem grupo (uma parcela só) usa a chave '_'+id.
function contaDoGrupo(x,key){ return x.parcela_grupo?x.parcela_grupo===key:(x.id===key||'_'+x.id===key); }
function contasPagarGrupos(){ const map={}; contasPagarAbertas().forEach(m=>{ const k=m.parcela_grupo||('_'+m.id); (map[k]=map[k]||[]).push(m); });
  return Object.entries(map).map(([k,list])=>{ list.sort((a,b)=>String(a.vencimento||'').localeCompare(String(b.vencimento||''))); const g=list[0]; return {key:k,list,total:list.reduce((s,m)=>s+(Number(m.valor)||0),0),prox:list[0].vencimento,nota:g.nota,fornecedor_id:g.fornecedor_id,desc:g.descricao}; }).sort((a,b)=>String(a.prox||'').localeCompare(String(b.prox||''))); }
let audFiltroUser='', audBusca='';
let audModo='tela';
function audAbas(){ return `<div class="seg-chips" style="margin-bottom:10px"><button class="${audModo==='tela'?'on':''}" onclick="audModo='tela'; renderAuditoria()">Ações</button><button class="${audModo==='servidor'?'on':''}" onclick="audModo='servidor'; renderAuditoria()">Alterações gravadas</button></div>`; }
function renderAuditoria(){ const box=document.getElementById('auditoriaBox'); if(!box) return;
  if(!ehAdmin()&&!pode('auditoria')){ box.innerHTML='<div class="note empty-note">Somente o proprietário vê o registro de auditoria.</div>'; return; }
  if(audModo==='servidor'){ renderHistoricoServidor(box); return; }
  const logs=(state.logs||[]).slice().sort((a,b)=>(b.quando||0)-(a.quando||0));
  const users=[...new Set(logs.map(l=>l.quem_nome).filter(Boolean))].sort();
  let lista=logs;
  if(audFiltroUser) lista=lista.filter(l=>l.quem_nome===audFiltroUser);
  const q=audBusca.toLowerCase().trim();
  if(q) lista=lista.filter(l=>((l.acao||'')+' '+(l.alvo||'')+' '+(l.detalhe||'')+' '+(l.quem_nome||'')).toLowerCase().includes(q));
  const filtro=`<div class="grid2"><div class="field"><label>Usuário</label><select onchange="audFiltroUser=this.value; renderAuditoria()"><option value="">Todos</option>${users.map(u=>`<option value="${esc(u)}" ${audFiltroUser===u?'selected':''}>${esc(u)}</option>`).join('')}</select></div><div class="field"><label>Buscar</label><input value="${esc(audBusca)}" oninput="audBusca=this.value; renderAuditoria()" placeholder="ação, OS, valor…"></div></div>
    <div class="rel-atalhos" style="margin-bottom:6px"><button class="btn sm ghost" onclick="sincronizar().then(()=>renderAuditoria())">🔄 Atualizar</button></div>`;
  const icon=a=>(a.startsWith('Excluiu')||a.startsWith('Removeu'))?'🗑️':(a.startsWith('Recebeu')||a.startsWith('Lançou'))?'💰':a.startsWith('Liberou')?'🚗':a.startsWith('Adiantamento')?'💵':'✎';
  const linhas=lista.slice(0,600).map(l=>{ const d=new Date(l.quando||0); const dt=fmtBR(d)+' '+String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0'); const del=(l.acao||'').startsWith('Excluiu')||(l.acao||'').startsWith('Removeu');
    return `<div class="row"${del?' style="border-left:3px solid var(--red)"':''}><div class="main"><div class="t">${icon(l.acao||'')} ${esc(l.acao||'')}${l.alvo?(' — '+esc(l.alvo)):''}</div><div class="s">👤 ${esc(l.quem_nome||'—')} · ${dt}${l.detalhe?(' · '+esc(l.detalhe)):''}</div></div></div>`; }).join('');
  box.innerHTML=audAbas()+filtro+`<div class="hint" style="margin:8px 0">${lista.length} registro(s). As exclusões aparecem com barra vermelha.</div>`+(lista.length?`<div class="rows">${linhas}</div>`:emptyState('Sem registros ainda','As ações passam a ser gravadas a partir de agora.'));
}
/* ---- Histórico gravado pelo servidor (quem, quando, antes → depois) ---- */
function histCurto(v){ if(v==null||v==='') return ''; const s=typeof v==='object'?(Array.isArray(v)?v.map(x=>x&&(x.nome||x.desc)||'').filter(Boolean).join(', '):JSON.stringify(v)):String(v); return s.length>80?s.slice(0,79)+'…':s; }
const HIST_OP={conflito:['⚠️','Alteração ao mesmo tempo'],criou:['➕','Criou'],alterou:['✎','Alterou'],excluiu:['🗑️','Excluiu'],restaurou:['↩','Restaurou'],recusou:['⛔','Recusado']};
function histQuando(t){ const d=new Date(t||0); return fmtBR(d)+' '+String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0'); }
function histLinha(h,comTipo){ const op=HIST_OP[h.operacao]||['•',h.operacao]; const per=h.ate&&h.ate-h.quando>60000?(' até '+histQuando(h.ate).slice(-5)):'';
  const cor=h.operacao==='conflito'?'var(--amber)':h.operacao==='excluiu'||h.operacao==='recusou'?'var(--red)':h.operacao==='restaurou'?'var(--green)':'';
  const det=(h.mudancas||[]).map(m=>'<div class="s" style="margin-top:2px">'+esc(histTextoMud(m))+'</div>').join('');
  return `<div class="row" style="display:block${cor?';border-left:3px solid '+cor:''}"><div class="main"><div class="t">${op[0]} ${op[1]}${comTipo?(' '+esc((h.tipo||'').toLowerCase())+(h.rotulo?': '+esc(h.rotulo):'')):''}</div>
    <div class="s">👤 ${esc(h.quem_nome||'—')} · ${histQuando(h.quando)}${per}</div>${det}</div></div>`; }
function histTextoMud(m){ const nome=(HIST_CAMPOS[m.campo]||m.campo); if(m.campo==='motivo') return m.para||''; if(m.campo==='orcamento') return 'Orçamento: '+(m.para||''); if(/^termo(#|$)/.test(m.campo)) return 'Termo de serviço: '+(m.para||'');
  if('mantido' in m) return nome+': ficou '+histVal(m.campo,histCurto(m.mantido))+'; a versão gravada depois ('+histVal(m.campo,histCurto(m.descartado))+') não entrou';
  if(m.lista){ const p=[]; if(m.lista.add.length) p.push('+ '+m.lista.add.join(', ')); if(m.lista.rem.length) p.push('− '+m.lista.rem.join(', '));
    m.lista.alt.forEach(a=>p.push(a.nome+' ('+Object.entries(a.campos).map(([k,v])=>(HIST_CAMPOS[k]||k)+' '+histVal(k,v[0])+' → '+histVal(k,v[1])).join('; ')+')')); return nome+': '+p.join(' · '); }
  return nome+': '+histVal(m.campo,m.de)+' → '+histVal(m.campo,m.para); }
function histVal(campo,v){ if(v===''||v==null) return 'vazio'; if(['valor','custo','taxa','liquido','salario'].includes(campo)&&!isNaN(Number(v))) return moneyFmt(Number(v));
  if(campo==='status') return faseLabel(v); if(campo==='mecanico_id'||campo==='mecanico'){ const m=(state.mecanicos||[]).find(x=>x.id===v); return m?m.nome:v; } return v; }
const HIST_CAMPOS={status:'Status',data:'Data',km:'KM',reclamacao:'Reclamação',obs_mecanico:'Laudo do mecânico',obs_admin:'Obs. interna',obs_geral:'Observação geral',itens:'Peças',maodeobra:'Mão de obra',descontos:'Descontos',mecanico_id:'Mecânico responsável',agenda_data:'Data agendada',agenda_hora:'Hora agendada',fechado_em:'Data de fechamento',pecas_prev:'Peças anotadas',midias:'Fotos/vídeos',veiculo_id:'Veículo',valor:'Valor',custo:'Custo',qtde:'Qtd',nome:'Nome',desc:'Descrição',taxa:'Taxa',liquido:'Líquido',forma:'Forma',descricao:'Descrição',vencimento:'Vencimento',pagamento:'Pagamento',telefone1:'Telefone',cpf:'CPF/CNPJ',placa:'Placa',modelo:'Modelo',km_atual:'KM atual',salario:'Salário',percentual:'Comissão %',motivo:'Motivo',motivo_rejeicao:'Motivo da recusa'};
async function abrirHistorico(tabela,id){ openModal('<div class="note">Carregando histórico…</div>');
  try{ const r=await fetch(API+'/historico?tabela='+encodeURIComponent(tabela)+'&id='+encodeURIComponent(id)); const d=await r.json(); if(!r.ok) throw new Error(d.error||('http '+r.status));
    const it=d.itens||[];
    openModal(`<h3>🕘 Histórico de alterações</h3><p class="sub">Gravado pelo servidor: quem fez, quando e o que mudou. Ninguém apaga nem edita este registro.</p>
      ${it.length?'<div class="rows">'+it.map(h=>histLinha(h,false)).join('')+'</div>':emptyState('Sem alterações registradas','O histórico começa a ser gravado a partir de agora.')}
      <div class="form-actions"><button class="btn ghost" onclick="closeModal()">Fechar</button></div>`); }
  catch(e){ openModal(`<div class="note">Não foi possível carregar: ${esc(e.message)}</div><button class="btn" onclick="closeModal()">Fechar</button>`); } }
let histItens=null, histBusca='';
async function renderHistoricoServidor(box,recarregar){
  if(!histItens||recarregar){ box.innerHTML=audAbas()+'<div class="note">Carregando…</div>';
    try{ const r=await fetch(API+'/historico'); const d=await r.json(); if(!r.ok) throw new Error(d.error||('http '+r.status)); histItens=d.itens||[]; }
    catch(e){ box.innerHTML=audAbas()+'<div class="note">Não foi possível carregar: '+esc(e.message)+'</div>'; return; } }
  const q=histBusca.toLowerCase().trim();
  const lista=q?histItens.filter(h=>((h.rotulo||'')+' '+(h.tipo||'')+' '+(h.quem_nome||'')+' '+(h.resumo||'')+' '+((HIST_OP[h.operacao]||[])[1]||'')).toLowerCase().includes(q)):histItens;
  box.innerHTML=audAbas()+`<div class="field"><label>Buscar</label><input value="${esc(histBusca)}" placeholder="Pessoa, OS, cliente, campo…" oninput="histBusca=this.value; renderHistoricoServidor(document.getElementById('auditoriaBox'))"></div>
    <div class="rel-atalhos" style="margin-bottom:6px"><button class="btn sm ghost" onclick="renderHistoricoServidor(document.getElementById('auditoriaBox'),true)">🔄 Atualizar</button></div>
    <div class="hint" style="margin:8px 0">${lista.length} registro(s), gravados pelo servidor. ⛔ = tentativa recusada por falta de permissão.</div>`
    +(lista.length?'<div class="rows">'+lista.slice(0,500).map(h=>histLinha(h,true)).join('')+'</div>':emptyState('Nada registrado ainda','As alterações passam a ser gravadas a partir de agora.'));
}
/* ---- Lixeira (só o administrador): o servidor guarda uma cópia de tudo que é excluído ---- */
let lixeiraItens=null, lixeiraBusca='';
async function renderLixeira(recarregar){ const box=document.getElementById('lixeiraBox'); if(!box) return;
  if(!ehAdmin()){ box.innerHTML='<div class="note empty-note">Somente o administrador vê a lixeira.</div>'; return; }
  if(!lixeiraItens||recarregar){ box.innerHTML='<div class="note">Carregando…</div>';
    try{ const r=await fetch(API+'/lixeira',{headers:{accept:'application/json'}}); const d=await r.json(); if(!r.ok) throw new Error(d.error||('http '+r.status)); lixeiraItens=d.itens||[]; }
    catch(e){ box.innerHTML='<div class="note">Não foi possível carregar a lixeira: '+esc(e.message)+'</div>'; return; } }
  // Uma exclusão = um grupo (cliente com os carros e as OS dele volta junto).
  const grupos=[]; const porGrupo={};
  lixeiraItens.forEach(i=>{ let g=porGrupo[i.grupo]; if(!g){ g=porGrupo[i.grupo]={grupo:i.grupo,itens:[],quando:i.quando,quem:i.quem_nome,restaurado_em:i.restaurado_em,restaurado_por:i.restaurado_por}; grupos.push(g); } g.itens.push(i); });
  const q=lixeiraBusca.toLowerCase().trim();
  const lista=q?grupos.filter(g=>g.itens.some(i=>((i.rotulo||'')+' '+(i.tipo||'')+' '+(g.quem||'')).toLowerCase().includes(q))):grupos;
  const quando=t=>{ const d=new Date(t||0); return fmtBR(d)+' '+String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0'); };
  const linhas=lista.slice(0,300).map(g=>{ const prin=g.itens[0]; const junto=g.itens.length-1;
    const resumo=junto?(' <span class="badge">+ '+junto+' junto'+(junto>1?'s':'')+'</span>'):'';
    const det=junto?'<div class="s" style="margin-top:2px">'+g.itens.slice(1,6).map(i=>esc(i.tipo+': '+i.rotulo)).join(' · ')+(junto>5?' …':'')+'</div>':'';
    const acao=g.restaurado_em?'<span class="badge" style="color:var(--green);border-color:var(--green)">Restaurado '+quando(g.restaurado_em)+(g.restaurado_por?' · '+esc(g.restaurado_por):'')+'</span>'
      :`<button class="btn sm green" onclick='restaurarLixeira("${g.grupo}")'>↩ Restaurar</button>`;
    return `<div class="row" style="display:block${g.restaurado_em?';opacity:.6':''}"><div class="main"><div class="t">🗑️ ${esc(prin.tipo)}: ${esc(prin.rotulo||'')}${resumo}</div>
      <div class="s">Excluído por ${esc(g.quem||'—')} em ${quando(g.quando)}</div>${det}</div><div class="form-actions" style="margin-top:6px">${acao}</div></div>`; }).join('');
  box.innerHTML=`<div class="field"><label>Buscar</label><input value="${esc(lixeiraBusca)}" placeholder="Nome, placa, OS, descrição…" oninput="lixeiraBusca=this.value; renderLixeira()"></div>
    <div class="rel-atalhos" style="margin-bottom:6px"><button class="btn sm ghost" onclick="renderLixeira(true)">🔄 Atualizar</button></div>
    <div class="hint" style="margin:8px 0">${lista.length} exclusão(ões). Restaurar devolve o registro exatamente como estava; se já existir de novo, não é sobrescrito.</div>`
    +(lista.length?`<div class="rows">${linhas}</div>`:emptyState('Lixeira vazia','O que for excluído a partir de agora aparece aqui.'));
}
function restaurarLixeira(grupo){ const itens=(lixeiraItens||[]).filter(i=>i.grupo===grupo); if(!itens.length) return;
  const txt=itens.length>1?(itens[0].tipo+' "'+itens[0].rotulo+'" e mais '+(itens.length-1)+' registro(s) excluídos junto'):(itens[0].tipo+' "'+itens[0].rotulo+'"');
  confirmar('Restaurar '+txt+'?\nVolta exatamente como estava quando foi excluído.', async function(){
    try{ const r=await fetch(API+'/restaurar',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({grupo})}); const d=await r.json(); if(!r.ok||d.error) throw new Error(d.error||('http '+r.status));
      await sincronizar(); await renderLixeira(true);
      toast(d.restaurados+' registro(s) restaurado(s) ✓'+(d.ja_existiam?' · '+d.ja_existiam+' já existiam':'')); }
    catch(e){ toast('Não foi possível restaurar: '+e.message); } }, 'Restaurar', 'green'); }
/* ---- Contas a pagar pela nota de compra: o sistema monta a conta, a pessoa confere (pode mudar valor, data e parcelas) e dá o ok.
   Antes do ok nada entra em Contas a Pagar. Regras e gravação em functions/_lib/contas-nota.js. ---- */
let contasNota=null, contasNotaErro='', contasNotaVer='', cnParc=[], cnItem=null, contasNotaEm=0;
function podeContaNota(){ return ehAdmin()||(!ehMecRestrito()&&pode('valores')&&(pode('financeiro')||pode('boletos'))); }
async function carregarContasNota(){ const r=await fetch(API_FISCAL+'/contas_notas'); const d=await r.json().catch(()=>({})); if(!r.ok||d.error) throw new Error(d.error||('http '+r.status));
  contasNota=d.itens||[]; contasNotaErro=''; contasNotaEm=Date.now(); }
function contasNotaAtualizar(){ return carregarContasNota().catch(e=>{ contasNotaErro=e.message; }).then(()=>{ if(document.querySelector('[data-screen="contas_pagar"].active')) renderContasPagar(); }); }
let contasNotaBuscando=false;
function cnTotal(l){ return Math.round(l.reduce((s,p)=>s+(Number(p.valor)||0),0)*100)/100; }
function cnLinha(i){ const ps=i.parcelas||[]; const aviso=(i.parecidas||[]).length?'<span style="color:var(--amber)">⚠️ parece já lançada</span>':i.difere?'<span style="color:var(--amber)">⚠️ parcelas não somam o total</span>':ps.some(p=>!p.venc)?'<span style="color:var(--amber)">falta a data</span>':'';
  return `<div class="row click" onclick='abrirContaNota("${i.chave}")'><div class="main"><div class="t">${esc(i.nome||'Fornecedor')}</div>
    <div class="s">NF ${esc(i.numero||'')} · ${nfeFmtData(i.dh_emi)} · ${ps.length===1?'1 parcela':ps.length+' parcelas'}${i.formas&&i.formas.length?' · '+esc(i.formas.join(', ')):''}</div>${aviso?`<div class="s">${aviso}</div>`:''}</div><span class="valor-tag" style="margin-left:auto">${moneyFmt(i.valor)}</span>${chev()}</div>`; }
function contasNotaHtml(){ if(!podeContaNota()) return '';
  if((!contasNota||Date.now()-contasNotaEm>120000)&&!contasNotaBuscando&&!contasNotaErro){ contasNotaBuscando=true; contasNotaAtualizar().then(()=>{ contasNotaBuscando=false; }); }
  if(contasNotaErro) return `<div class="note" style="white-space:normal">Não consegui ler as notas: ${esc(contasNotaErro)} <a href="#" style="color:var(--gold)" onclick="event.preventDefault(); contasNotaErro=''; renderContasPagar()">Tentar de novo</a></div>`;
  if(!contasNota) return '<div class="note">Procurando notas para conferir…</div>';
  const novas=contasNota.filter(i=>i.situacao==='conferir'), feitas=contasNota.filter(i=>['lancada','ligada','dispensada'].includes(i.situacao)), canc=contasNota.filter(i=>i.alerta_cancelada);
  const aba=(k,t,n)=>n?`<button class="${contasNotaVer===k?'on':''}" onclick="contasNotaVer=contasNotaVer==='${k}'?'':'${k}'; renderContasPagar()">${t} (${n})</button>`:'';
  const lista=contasNotaVer==='feitas'?feitas.map(i=>`<div class="row click" onclick='abrirContaNota("${i.chave}")'><div class="main"><div class="t">${esc(i.nome||'')}</div><div class="s">NF ${esc(i.numero||'')} · ${{lancada:'✅ em Contas a Pagar',ligada:'🔗 já estava lançada',dispensada:'🚫 não lançar: '+esc(i.motivo||'')}[i.situacao]}${i.quem?' · '+esc(i.quem.split(' ')[0]):''}</div></div><span class="valor-tag" style="margin-left:auto">${moneyFmt(i.valor_lancado!=null?i.valor_lancado:i.valor)}</span>${chev()}</div>`).join(''):'';
  return `${canc.map(i=>`<div class="note" style="white-space:normal;border-color:var(--red);margin-bottom:8px">⚠️ A NF ${esc(i.numero||'')} de ${esc(i.nome||'')} foi <b>cancelada pelo fornecedor</b>, mas a conta continua em aberto. Confira antes de pagar.</div>`).join('')}
    <div class="section-label">🧾 Notas para conferir${novas.length?' ('+novas.length+')':''}</div>
    ${novas.length?`<div class="hint" style="margin:0 2px 8px">Só entram em Contas a Pagar depois do ok.</div><div class="rows">${novas.map(cnLinha).join('')}</div>`:'<div class="hint" style="margin:0 2px 8px">Nenhuma nota nova para conferir. ✅</div>'}
    ${feitas.length?`<div class="seg-chips" style="margin:10px 0">${aba('feitas','Já conferidas',feitas.length)}</div>${lista?`<div class="rows">${lista}</div>`:''}`:''}`; }
function alertaContasNota(){ const n=(alertaCompras&&alertaCompras.contas)||0; if(!n||!podeContaNota()) return '';
  return `<div class="alert-lib" style="border-color:var(--gold)"><div class="al-row" onclick='goTab("contas_pagar")'><div><div class="t" style="color:var(--gold)">🧾 ${n===1?'1 nota esperando':n+' notas esperando'} o ok para entrar em Contas a Pagar</div></div><span class="al-go">Conferir ›</span></div></div>`; }
async function abrirContaNotaDaCompra(chave){ try{ await carregarContasNota(); abrirContaNota(chave); }catch(e){ avisar(e.message,{tipo:'erro'}); } }
function abrirContaNota(chave){ const i=(contasNota||[]).find(x=>x.chave===chave); if(!i){ avisar('Esta nota não gera conta a pagar (anterior a novembro de 2026, devolução, cancelada ou ainda incompleta).'); return; }
  cnItem=i;
  if(['lancada','ligada','dispensada'].includes(i.situacao)){
    openModal(`<h3>${esc(i.nome||'')} · NF ${esc(i.numero||'')}</h3><div class="note" style="white-space:normal">${{lancada:'✅ Já está em Contas a Pagar',ligada:'🔗 Ligada a uma saída que já estava lançada',dispensada:'🚫 Marcada para não lançar: '+esc(i.motivo||'')}[i.situacao]}.<br>Valor da nota: ${moneyFmt(i.valor)}${i.valor_lancado!=null?' · lançado: '+moneyFmt(i.valor_lancado):''}<br>Conferida por ${esc(i.quem||'')} em ${quandoBR(i.quando)}.</div>
      <div class="form-actions">${i.situacao!=='lancada'?`<button class="btn ghost" onclick="cnReabrir()">Conferir de novo</button>`:''}<button class="btn" onclick="closeModal()">Fechar</button></div>`); return; }
  cnParc=(i.parcelas||[]).map(p=>({valor:p.valor,venc:p.venc}));
  const par=i.parecidas||[];
  openModal(`<h3>Conferir conta · NF ${esc(i.numero||'')}</h3><p class="sub">${esc(i.nome||'')} · emitida em ${nfeFmtData(i.dh_emi)} · ${moneyFmt(i.valor)}</p>
    <div class="note" style="white-space:normal">${i.da_nota?'As parcelas abaixo vieram da nota.':'A nota não traz parcelas, então montei uma conta só.'}${i.formas&&i.formas.length?' Forma na nota: <b>'+esc(i.formas.join(', '))+'</b>.':''} Confira com o boleto e mude o que precisar.</div>
    ${i.situacao==='sem_cobranca'?'<div class="note" style="white-space:normal;border-color:var(--amber);margin-top:8px">⚠️ A nota diz que não há pagamento. Só lance se tiver certeza.</div>':''}
    ${i.difere?`<div class="note" style="white-space:normal;border-color:var(--amber);margin-top:8px">⚠️ As parcelas da nota somam ${moneyFmt(i.soma)}, mas o total é ${moneyFmt(i.valor)}.</div>`:''}
    ${i.conta_excluida?'<div class="note" style="white-space:normal;margin-top:8px">A conta desta nota já tinha sido lançada e foi excluída.</div>':''}
    ${par.length?`<div class="note" style="white-space:normal;border-color:var(--amber);margin-top:8px">⚠️ <b>Parece que já foi lançada</b> (${esc(par[0].por)}). Se for, marque e toque em “É esta”:
      ${par.map(c=>`<label style="display:flex;gap:8px;align-items:center;margin-top:8px"><input type="checkbox" style="width:18px;height:18px;flex:none;margin:0" data-cnp="${c.id}" ${par.length===1||c.por!=='mesmo valor e data próxima'?'checked':''}><span>${fmtBR(parseISO(c.data))} · ${moneyFmt(c.valor)} · ${esc(c.descricao||'')}${c.nota?' · NF '+esc(c.nota):''}${c.vencimento?' · vence '+fmtBR(parseISO(c.vencimento)):''}</span></label>`).join('')}
      <button class="btn sm" style="margin-top:8px" onclick="cnLigar()">🔗 É esta, não lançar de novo</button></div>`:''}
    <div id="cnBox"></div>
    <div class="form-actions"><button class="btn gold" id="cnOk" onclick="cnLancar()">✅ Ok, mandar para Contas a Pagar</button><button class="btn ghost" onclick="cnJaPaga()">Já paga</button><button class="btn ghost" onclick="cnDispensar()">Não lançar</button><button class="btn ghost" onclick="descartarModal()">Voltar</button></div>`);
  cnDesenhar(); }
function cnDesenhar(){ const b=document.getElementById('cnBox'); if(!b) return;
  b.innerHTML=`<div class="lbl-perfil" style="margin:12px 2px 6px">Parcelas</div>`+cnParc.map((p,i)=>`<div class="cp-parc"><span class="pr-n">${i+1}ª</span><input class="pr-val" aria-label="Valor da ${i+1}ª parcela" inputmode="decimal" value="${p.valor?Number(p.valor).toFixed(2).replace('.',','):''}" oninput="cnParc[${i}].valor=moneyParse(this.value); cnSoma()" placeholder="0,00"><input class="pr-date" aria-label="Vencimento da ${i+1}ª parcela" type="date" value="${p.venc||''}" onchange="cnParc[${i}].venc=this.value">${cnParc.length>1?`<button type="button" class="btn sm ghost" aria-label="Tirar a ${i+1}ª parcela" onclick="cnParc.splice(${i},1); cnDesenhar()">✕</button>`:''}</div>`).join('')
    +`${cnParc.length<24?'<button type="button" class="btn sm ghost" onclick="cnMais()">+ Parcela</button>':''}<div class="hint" id="cnSoma" style="margin-top:8px"></div>`; cnSoma(); }
function cnMais(){ const u=cnParc[cnParc.length-1]; cnParc.push({valor:0,venc:u&&u.venc?addDiasISO(u.venc,30):''}); cnDesenhar(); }
function cnSoma(){ const e=document.getElementById('cnSoma'); if(!e||!cnItem) return; const t=cnTotal(cnParc), dif=Math.round((t-Number(cnItem.valor))*100)/100;
  e.innerHTML=`Soma: <b style="color:${Math.abs(dif)<0.005?'var(--green)':'var(--amber)'}">${moneyFmt(t)}</b> · nota: ${moneyFmt(cnItem.valor)}${Math.abs(dif)>=0.005?` · diferença de <b>${moneyFmt(Math.abs(dif))}</b> ${dif>0?'a mais':'a menos'}`:''}`; }
async function cnEnviar(corpo,msg){ const b=document.getElementById('cnOk'); if(b) b.disabled=true;
  try{ await fiscalPost('contas_nota',{chave:cnItem.chave,...corpo}); }
  catch(e){ if(b) b.disabled=false; avisar(e.message,{tipo:'erro',titulo:'Contas a Pagar'}); contasNotaAtualizar(); return false; }
  closeModal(); toast(msg); await sincronizar(); await contasNotaAtualizar(); atualizarAlertaCompras(); return true; }
async function cnLancar(){ const i=cnItem;
  for(let k=0;k<cnParc.length;k++){ if(!(cnParc[k].valor>0)){ toast('Confira o valor da '+(k+1)+'ª parcela'); return; } if(!cnParc[k].venc){ toast('Informe o vencimento da '+(k+1)+'ª parcela'); return; } }
  const t=cnTotal(cnParc), dif=Math.abs(t-Number(i.valor))>=0.005;
  if((i.parecidas||[]).length&&!await perguntar('Achei uma saída parecida com esta nota. Se lançar, a mesma compra pode entrar duas vezes.\n\nLançar mesmo assim?',{titulo:'Pode ser repetida',sim:'Lançar assim mesmo'})) return;
  if(dif&&!await perguntar('Na nota: '+moneyFmt(i.valor)+'\nVocê vai lançar: '+moneyFmt(t)+'\n\nEstá certo?',{titulo:'Valor diferente da nota',sim:'Está certo'})) return;
  await cnEnviar({acao:'lancar',parcelas:cnParc.map(p=>({valor:p.valor,venc:p.venc}))},cnParc.length===1?'Conta lançada ✓':cnParc.length+' parcelas lançadas ✓'); }
async function cnLigar(){ const ids=[...document.querySelectorAll('[data-cnp]:checked')].map(e=>e.dataset.cnp); if(!ids.length){ toast('Marque a saída que é desta nota'); return; }
  await cnEnviar({acao:'ligar',caixa_ids:ids},'Nota ligada à saída ✓'); }
async function cnDispensar(){ const m=await pedirTexto('Por que esta nota não vai para Contas a Pagar?',{titulo:'Não lançar',ok:'Não lançar'}); if(m==null) return; if(String(m).trim().length<3){ toast('Escreva o motivo'); return; }
  await cnEnviar({acao:'dispensar',motivo:m},'Nota marcada para não lançar'); }
async function cnJaPaga(){ if(!await perguntar('A nota sai desta lista e nada é lançado: nem conta a pagar, nem saída no caixa.\n\nSe o pagamento ainda não está no caixa, lance a saída do jeito de sempre.',{titulo:'Esta nota já foi paga?',sim:'Já foi paga'})) return;
  await cnEnviar({acao:'dispensar',motivo:'Já paga'},'Nota marcada como já paga'); }
async function cnReabrir(){ await cnEnviar({acao:'reabrir'},'Nota voltou para conferir'); }
function renderContasPagar(){ const box=document.getElementById('contasPagarBox'); if(!box) return;
  if(!ehGestor()&&!pode('valores')){ box.innerHTML='<div class="note empty-note">Sem permissão.</div>'; return; }
  const grupos=contasPagarGrupos(); const total=grupos.reduce((s,g)=>s+g.total,0); const hoje0=toISO(hoje());
  const cards=grupos.map(g=>{ const atrasado=g.prox&&g.prox<hoje0;
    return `<div class="card click" onclick='openPagarNota("${g.key}")'><div class="row"><div><div class="t">${g.nota?('NF '+esc(g.nota)):'📄 Boleto'}${g.fornecedor_id?(' · 🏭 '+esc(fornecedorNome(g.fornecedor_id))):(g.desc?(' · '+esc(g.desc)):'')}</div><div class="s">${g.list.length} parcela(s) · próx. ${g.prox?fmtBR(parseISO(g.prox)):'—'}${atrasado?' <b style="color:var(--red)">⚠ vencido</b>':''}</div></div><span class="valor-tag" style="color:var(--red)">${moneyFmt(g.total)}</span></div></div>`; }).join('');
  box.innerHTML=contasNotaHtml()+`<div class="section-label"><span>Em aberto</span><button class="btn sm gold" onclick="openContaPagar()">+ Nova conta</button></div>
    ${grupos.length?`<div class="rel-kpi"><div class="rk"><div class="rl">Total a pagar</div><div class="rv" style="color:var(--red)">${moneyFmt(total)}</div></div><div class="rk"><div class="rl">Notas / boletos</div><div class="rv">${grupos.length}</div></div></div>${cards}`:emptyState('Nada a pagar','Toque em "+ Nova conta" para cadastrar um boleto.')}`;
}
let cpParc=[];
function cpN(){ return Math.max(1,Math.min(24,parseInt(val('cpParcN'))||1)); }
function openContaPagar(){ cpParc=[];
  openModal(`<h3>Nova conta a pagar</h3><p class="sub">Cadastre o boleto/nota. Ajuste valores e datas antes de salvar.</p>
    <div class="field"><label>Fornecedor</label><select id="cpForn" onchange="cpFornChange()"><option value="">— nenhum —</option>${(state.fornecedores||[]).slice().sort((a,b)=>(a.nome||'').localeCompare(b.nome||'')).map(x=>`<option value="${x.id}">${esc(x.nome)}${x.cnpj?(' · '+esc(x.cnpj)):''}</option>`).join('')}<option value="__novo__">➕ Cadastrar novo</option></select></div>
    <div id="cpFornNovo" style="display:none"><div class="grid2"><div class="field"><label>Nome</label><input id="cpFornNome" placeholder="Auto Peças Silva"></div><div class="field"><label>CNPJ</label><input id="cpFornCnpj" placeholder="00.000.000/0000-00" inputmode="numeric" oninput="this.value=fmtCNPJ(this.value)"></div></div></div>
    <div class="grid2"><div class="field"><label>Número da nota (NF)</label><input id="cpNF" placeholder="Ex: 12345"></div>
      <div class="field"><label>Descrição (opcional)</label><input id="cpDesc" placeholder="Ex: peças"></div></div>
    <div class="grid2"><div class="field"><label>Valor total</label><input id="cpTotal" inputmode="decimal" placeholder="0,00" oninput="cpRebuild()"></div>
      <div class="field"><label>Nº de parcelas</label><select id="cpParcN" onchange="cpBuild(true)">${[1,2,3,4,5,6,7,8,9,10,11,12].map(n=>`<option value="${n}">${n}x</option>`).join('')}</select></div></div>
    <div class="field"><label>Vencimento da 1ª parcela</label><div class="dt-wrap"><input id="cpVenc1" type="date" value="${toISO(hoje())}" onchange="cpRebuild()"><button type="button" class="dt-btn" onmousedown="event.preventDefault(); abrirPicker('cpVenc1')">📅</button></div></div>
    <div id="cpParcBox"></div>
    <div class="form-actions"><button class="btn gold" onclick="salvarContaPagar()">Salvar conta a pagar</button><button class="btn ghost" onclick="descartarModal()">Cancelar</button></div>`);
  cpBuild(true);
}
function cpFornChange(){ const w=document.getElementById('cpFornNovo'); if(w) w.style.display=(val('cpForn')==='__novo__')?'':'none'; }
function cpBuild(reset){ const n=cpN(); if(reset||cpParc.length!==n){ cpParc=[]; for(let i=0;i<n;i++) cpParc.push({valor:0,venc:'',manualV:false,manualD:false}); } cpRebuild(); }
function cpRebuild(){ const box=document.getElementById('cpParcBox'); if(!box) return; const n=cpN(); if(cpParc.length!==n){ cpParc=[]; for(let i=0;i<n;i++) cpParc.push({valor:0,venc:'',manualV:false,manualD:false}); }
  const total=moneyParse(val('cpTotal')); let usados=0,auto=[]; cpParc.forEach((p,i)=>{ if(p.manualV) usados+=p.valor; else auto.push(i); });
  const resto=Math.max(0,total-usados); const cada=auto.length?Math.floor((resto/auto.length)*100)/100:0;
  auto.forEach((i,idx)=>{ cpParc[i].valor=(idx===auto.length-1)?Math.round((resto-cada*(auto.length-1))*100)/100:cada; });
  const base=val('cpVenc1'); if(base) cpParc.forEach((p,i)=>{ if(!p.manualD) p.venc=addDiasISO(base,30*i); });
  renderCpParc(); }
function cpSetValor(i,v){ if(!cpParc[i])return; cpParc[i].valor=moneyParse(v); cpParc[i].manualV=(String(v).trim()!==''); cpRebuild(); }
function cpSetVenc(i,d){ if(!cpParc[i])return; cpParc[i].venc=d; cpParc[i].manualD=!!d; renderCpParc(); }
function renderCpParc(){ const box=document.getElementById('cpParcBox'); if(!box) return;
  const soma=cpParc.reduce((s,p)=>s+(Number(p.valor)||0),0); const total=moneyParse(val('cpTotal'));
  box.innerHTML=`<div class="lbl-perfil" style="margin:8px 2px 6px">Parcelas — edite valores e datas</div>`+
    cpParc.map((p,i)=>`<div class="cp-parc"><span class="pr-n">${i+1}ª</span><input class="pr-val" inputmode="decimal" value="${p.valor?p.valor.toFixed(2).replace('.',','):''}" oninput="cpSetValor(${i},this.value)" placeholder="0,00"><input class="pr-date" type="date" value="${p.venc||''}" onchange="cpSetVenc(${i},this.value)"></div>`).join('')+
    `<div class="hint" style="margin-top:6px">Soma: <b style="color:${Math.abs(soma-total)<0.02?'var(--green)':'var(--red)'}">${moneyFmt(soma)}</b> de ${moneyFmt(total)}. Digite o valor de uma parcela que o resto se ajusta; a data você edita direto em cada uma.</div>`;
}
function salvarContaPagar(){ let fornecedor_id=val('cpForn');
  if(fornecedor_id==='__novo__'){ const fn=tc((val('cpFornNome')||'').trim()); if(fn){ fornecedor_id=uid(); state.fornecedores.push({id:fornecedor_id,nome:fn,cnpj:fmtCNPJ(val('cpFornCnpj')),telefone:'',obs:'',criado:Date.now()}); } else fornecedor_id=''; }
  const total=moneyParse(val('cpTotal')); if(total<=0){ toast('Informe o valor total'); return; }
  const soma=cpParc.reduce((s,p)=>s+(Number(p.valor)||0),0); if(Math.abs(soma-total)>0.05){ toast('A soma das parcelas não bate com o total'); return; }
  if(cpParc.some(p=>!p.venc)){ toast('Defina a data de todas as parcelas'); return; }
  const nota=(val('cpNF')||'').trim(); const desc=(val('cpDesc')||'').trim(); const n=cpParc.length; const grupo=uid(); const hoje0=toISO(hoje());
  cpParc.forEach((p,i)=>{ const v=Math.round((Number(p.valor)||0)*100)/100;
    state.caixa.push({id:uid(),ordem_id:null,tipo:'saida',data:hoje0,valor:v,forma:'boleto',taxa:0,liquido:v,descricao:(desc||'Conta a pagar')+(nota?(' · NF '+nota):'')+(n>1?(' ('+(i+1)+'/'+n+')'):''),categoria:'fornecedor',funcionario_id:'',socio:'',conta:'banco',vencimento:p.venc,pagamento:'',fornecedor_id,parcela_grupo:grupo,nota,criado:Date.now()}); });
  salvar(); closeModal(); renderContasPagar(); toast(n>1?(n+' parcelas cadastradas ✓'):'Conta cadastrada ✓'); }
function openPagarNota(key){ const arr=(state.caixa||[]).filter(x=>!x.pagamento&&contaDoGrupo(x,key)).sort((a,b)=>String(a.vencimento||'').localeCompare(String(b.vencimento||''))); if(!arr.length){ toast('Nada em aberto'); return; }
  const g=arr[0];
  openModal(`<h3>Pagar — ${g.nota?('NF '+esc(g.nota)):'Boleto'}</h3><p class="sub">${g.fornecedor_id?esc(fornecedorNome(g.fornecedor_id)):(g.descricao?esc(g.descricao):'')} · marque o que vai pagar</p>
    ${arr.map(m=>`<label class="tog-perfil"><span>Vence ${fmtBR(parseISO(m.vencimento))} · <b>${moneyFmt(m.valor)}</b></span><input type="checkbox" data-pg="${m.id}" checked onchange="pgnTotal()"></label>`).join('')}
    <div class="totline" style="margin:8px 0"><span>Selecionado</span><b id="pgnTot" style="color:var(--red)">${moneyFmt(arr.reduce((s,m)=>s+(Number(m.valor)||0),0))}</b></div>
    <div class="grid2"><div class="field"><label>Como vai pagar?</label><select id="pgnForma"><option value="pix">PIX (sai do banco)</option><option value="dinheiro">Dinheiro (sai do caixa)</option><option value="cartao">Cartão (sai do banco)</option></select></div>
      <div class="field"><label>Data do pagamento</label><div class="dt-wrap"><input id="pgnData" type="date" value="${toISO(hoje())}"><button type="button" class="dt-btn" onmousedown="event.preventDefault(); abrirPicker('pgnData')">📅</button></div></div></div>
    <div class="form-actions"><button class="btn green" onclick='confirmarPagarNota("${key}")'>Pagar selecionadas</button>${pode('excluir')?`<button class="btn danger" onclick='excluirContaPagar("${key}")'>🗑️ Excluir fatura</button>`:''}<button class="btn ghost" onclick="descartarModal()">Cancelar</button></div>`);
}
function pgnTotal(){ let t=0; document.querySelectorAll('[data-pg]:checked').forEach(e=>{ const m=(state.caixa||[]).find(x=>x.id===e.dataset.pg); if(m) t+=Number(m.valor)||0; }); const el=document.getElementById('pgnTot'); if(el) el.textContent=moneyFmt(t); }
function excluirContaPagar(key){ if(!pode('excluir')){ toast('Sem permissão para excluir'); return; }
  const arr=(state.caixa||[]).filter(x=>!x.pagamento&&contaDoGrupo(x,key)); if(!arr.length){ toast('Nada em aberto para excluir'); return; }
  const g=arr[0];
  confirmar('Excluir esta fatura'+(g.nota?(' (NF '+g.nota+')'):'')+' e suas '+arr.length+' parcela(s) em aberto? As parcelas já pagas, se houver, continuam no caixa.', function(){
    const ids=new Set(arr.map(x=>x.id));
    logAcao('Excluiu fatura (contas a pagar)', (g.nota?('NF '+g.nota):'Boleto')+' · '+arr.length+' parc.', g.fornecedor_id?fornecedorNome(g.fornecedor_id):'');
    state.caixa=(state.caixa||[]).filter(x=>!ids.has(x.id)); salvar(); closeModal(); renderContasPagar(); toast('Fatura excluída'); }, 'Excluir', 'danger'); }
function confirmarPagarNota(key){ const ids=[...document.querySelectorAll('[data-pg]:checked')].map(e=>e.dataset.pg); if(!ids.length){ toast('Selecione ao menos uma parcela'); return; }
  const forma=val('pgnForma')||'pix'; const data=val('pgnData')||toISO(hoje()); const conta=['dinheiro','especie'].includes(forma)?'caixa':'banco'; let tot=0,n=0;
  ids.forEach(id=>{ const m=(state.caixa||[]).find(x=>x.id===id); if(m&&!m.pagamento){ m.pagamento=data; m.forma=forma; m.conta=conta; m.atualizado=Date.now(); tot+=Number(m.valor)||0; n++; } });
  salvar(); closeModal(); renderContasPagar(); toast(n+' parcela(s) paga(s) · '+moneyFmt(tot)+' ✓'); }
function imprimirCaixaHTML(de,ate,tipo,det){
  const d1=de||'0000-00-00', d2=ate||'9999-99-99';
  const ents = tipo!=='saida' ? caixaPeriodo(d1,d2,'entrada').slice().sort((a,b)=>String(a.data).localeCompare(String(b.data))) : [];
  const sais = tipo!=='entrada' ? caixaPeriodo(d1,d2,'saida').slice().sort((a,b)=>dataCaixa(a).localeCompare(dataCaixa(b))) : [];
  const totEnt=ents.reduce((s,m)=>s+(Number(m.valor)||0),0), totSai=sais.reduce((s,m)=>s+(Number(m.valor)||0),0);
  const fLabel=f=>(FORMAS.find(x=>x[0]===f)||[,f||'—'])[1];
  const grupo=(arr,key)=>{ const g={}; arr.forEach(m=>{ const k=key(m); g[k]=(g[k]||0)+(Number(m.valor)||0); }); return Object.entries(g).sort((a,b)=>b[1]-a[1]); };
  const periodoTxt=(de?fmtBR(parseISO(de)):'início')+' até '+(ate?fmtBR(parseISO(ate)):'hoje');
  const tipoTxt=tipo==='entrada'?'Somente entradas':tipo==='saida'?'Somente saídas':'Entradas e saídas';
  let b=`<div class="top"><div><h1>Relatório de Caixa</h1><div class="muted">Período: ${periodoTxt} · ${tipoTxt} · ${det?'Detalhado':'Simplificado'}</div></div><div class="logo">3M</div></div>`;
  b+=`<div class="tot-box">`;
  if(tipo!=='saida') b+=`<div class="r"><span>Total de entradas</span><span>${moneyFmt(totEnt)}</span></div>`;
  if(tipo!=='entrada') b+=`<div class="r"><span>Total de saídas</span><span>− ${moneyFmt(totSai)}</span></div>`;
  if(tipo==='tudo') b+=`<div class="r final"><span>SALDO DO PERÍODO</span><span class="v">${moneyFmt(totEnt-totSai)}</span></div>`;
  b+=`</div>`;
  if(tipo!=='saida' && ents.length) b+=`<h2>Entradas por forma</h2><table>${grupo(ents,m=>fLabel(m.forma)).map(([k,v])=>`<tr><td>${esc(k)}</td><td class="num">${moneyFmt(v)}</td></tr>`).join('')}</table>`;
  if(tipo!=='entrada' && sais.length) b+=`<h2>Saídas por categoria</h2><table>${grupo(sais,m=>catSaidaLabel(m.categoria)).map(([k,v])=>`<tr><td>${esc(k)}</td><td class="num">${moneyFmt(v)}</td></tr>`).join('')}</table>`;
  if(det){
    if(tipo!=='saida' && ents.length){ b+=`<h2>Entradas — detalhado (${ents.length})</h2><table><tr><td><b>Data</b></td><td><b>Descrição</b></td><td><b>Forma</b></td><td class="num"><b>Valor</b></td></tr>`;
      ents.forEach(m=>{ b+=`<tr><td>${fmtBR(parseISO(m.data))}</td><td>${esc(m.descricao||'Entrada')}</td><td>${esc(fLabel(m.forma))}</td><td class="num">${moneyFmt(m.valor)}</td></tr>`; }); b+=`</table>`; }
    if(tipo!=='entrada' && sais.length){ b+=`<h2>Saídas — detalhado (${sais.length})</h2><table><tr><td><b>Data</b></td><td><b>Descrição</b></td><td><b>Categoria</b></td><td class="num"><b>Valor</b></td></tr>`;
      sais.forEach(m=>{ b+=`<tr><td>${fmtBR(parseISO(dataCaixa(m)))}</td><td>${esc(m.descricao||catSaidaLabel(m.categoria))}${m.fornecedor_id?(' · '+esc(fornecedorNome(m.fornecedor_id))):''}</td><td>${esc(catSaidaLabel(m.categoria))}</td><td class="num">${moneyFmt(m.valor)}</td></tr>`; }); b+=`</table>`; }
  }
  b+=`<div class="foot">3M Centro Automotivo · Gerado em ${fmtBR(hoje())}</div>`;
  return `<!doctype html><html><head><meta charset="utf-8"><title>Caixa 3M</title><style>${FICHA_CSS} .num{text-align:right;white-space:nowrap}</style></head><body>${b}</body></html>`;
}
function abrirImprimirCaixa(){ const de=cxDe||'', ate=cxAte||toISO(hoje());
  openModal(`<h3>🖨️ Imprimir caixa</h3>
    <div class="grid2"><div class="field"><label>De</label><div class="dt-wrap"><input id="impDe" type="date" value="${de}"><button type="button" class="dt-btn" onmousedown="event.preventDefault(); abrirPicker('impDe')">📅</button></div></div>
      <div class="field"><label>Até</label><div class="dt-wrap"><input id="impAte" type="date" value="${ate}"><button type="button" class="dt-btn" onmousedown="event.preventDefault(); abrirPicker('impAte')">📅</button></div></div></div>
    <div class="field"><label>O que incluir</label><select id="impTipo"><option value="tudo">Entradas e saídas</option><option value="entrada">Somente entradas</option><option value="saida">Somente saídas</option></select></div>
    <div class="field"><label>Formato</label><select id="impDet"><option value="simples">Simplificado (só o resumo)</option><option value="det">Detalhado (com a lista completa)</option></select></div>
    <div class="form-actions"><button class="btn gold" onclick="gerarImprimirCaixa()">Gerar impressão</button><button class="btn ghost" onclick="descartarModal()">Cancelar</button></div>`);
}
function gerarImprimirCaixa(){ const de=val('impDe'), ate=val('impAte'), tipo=val('impTipo')||'tudo', det=(val('impDet')==='det'); closeModal();
  const w=window.open('','_blank'); if(!w){ toast('Permita pop-ups para imprimir'); return; }
  w.document.write(imprimirCaixaHTML(de,ate,tipo,det)); w.document.close();
  w.onload=()=>{ w.focus(); w.print(); }; setTimeout(()=>{ try{ w.focus(); w.print(); }catch(e){} }, 500);
}
function renderCaixa(){
  const box=document.getElementById('caixaBox'); if(!box) return;
  if(!(ehAdmin()||pode('valores'))){ box.innerHTML='<div class="note empty-note">Sem permissão.</div>'; return; }
  if(!cxAte) cxAte=toISO(hoje());
  box.innerHTML=`<div class="section-label"><span>Controle de caixa</span>
      <span><button class="btn sm green" onclick="movimentoModal('entrada',null)">+ Entrada</button>
        <button class="btn sm danger" onclick="movimentoModal('saida',null)">+ Saída</button></span></div>
    <div class="grid2"><div class="field"><label>De</label><div class="dt-wrap"><input id="cxDe" type="date" value="${cxDe||''}" onchange="cxFiltrar()"><button type="button" class="dt-btn" onmousedown="event.preventDefault(); abrirPicker('cxDe')">📅</button></div></div>
      <div class="field"><label>Até</label><div class="dt-wrap"><input id="cxAte" type="date" value="${cxAte||''}" onchange="cxFiltrar()"><button type="button" class="dt-btn" onmousedown="event.preventDefault(); abrirPicker('cxAte')">📅</button></div></div></div>
    <div style="margin:0 0 10px"><button class="btn sm ghost" onclick="abrirImprimirCaixa()">🖨️ Imprimir relatório</button></div>
    <div id="caixaResumo"></div><div id="caixaLista"></div>`;
  cxFiltrar();
}
function cxFiltrar(){ cxDe=val('cxDe')||''; cxAte=val('cxAte')||''; const de=cxDe||'0000-00-00', ate=cxAte||'9999-99-99';
  const movs=caixaPeriodo(de,ate).sort((a,b)=>dataCaixa(b).localeCompare(dataCaixa(a))||(b.criado||0)-(a.criado||0));
  // Boletos lançados no período que ainda não foram pagos: aparecem na lista, mas fora dos totais.
  const abertos=(state.caixa||[]).filter(m=>boletoAPagar(m)&&(m.data||'')>=de&&(m.data||'')<=ate);
  const somaForma=(tipo)=>{ const r={pix:0,dinheiro:0,cartao:0}; movs.filter(m=>m.tipo===tipo).forEach(m=>{ const f=m.forma||'outros'; r[f]=(r[f]||0)+(tipo==='entrada'?(Number(m.liquido)||Number(m.valor)||0):(Number(m.valor)||0)); }); return r; };
  const entF=somaForma('entrada'), saiF=somaForma('saida');
  const entBruto=movs.filter(m=>m.tipo==='entrada').reduce((s,m)=>s+(Number(m.valor)||0),0);
  const entLiq=movs.filter(m=>m.tipo==='entrada').reduce((s,m)=>s+(Number(m.liquido)||Number(m.valor)||0),0);
  const taxas=movs.filter(m=>m.tipo==='entrada').reduce((s,m)=>s+(Number(m.taxa)||0),0);
  const saiTot=movs.filter(m=>m.tipo==='saida').reduce((s,m)=>s+(Number(m.valor)||0),0);
  const saldo=entLiq-saiTot;
  // Todas as formas: antes só PIX/Dinheiro/Cartão apareciam e o boleto (e o que não tem forma) sumia da conta, embora entrasse no saldo.
  const linhaForma=(r)=>{ const base=['pix','dinheiro','cartao']; const outras=Object.keys(r).filter(k=>!base.includes(k)&&Math.abs(r[k])>0.004);
    return [...base,...outras].map(k=>`${k==='outros'?'Outros':formaLabel(k)} ${moneyFmt(r[k]||0)}`).join(' · '); };
  document.getElementById('caixaResumo').innerHTML=`
    <div class="sf-grid" style="margin-bottom:8px">
      <div class="sf-item"><span class="sf-l">▲ Entradas (líq.)</span><b class="sf-v" style="color:var(--green)">${moneyFmt(entLiq)}</b></div>
      <div class="sf-item"><span class="sf-l">▼ Saídas</span><b class="sf-v" style="color:var(--red)">${moneyFmt(saiTot)}</b></div>
    </div>
    <div class="sf-item sf-final" style="margin-bottom:10px;flex-direction:row;justify-content:space-between;align-items:center"><span class="sf-l" style="font-size:var(--fs-base)">💰 Saldo do período</span><b class="sf-v" style="color:${saldo>=0?'var(--green)':'var(--red)'}">${moneyFmt(saldo)}</b></div>
    <div class="panel" style="margin-bottom:12px">
      <div class="cx-mini"><b>Entradas:</b> ${linhaForma(entF)}</div>
      <div class="cx-mini"><b>Saídas:</b> ${linhaForma(saiF)}</div>
      ${taxas>0?`<div class="cx-mini" style="color:var(--amber)">Taxas de cartão: ${moneyFmt(taxas)} (bruto ${moneyFmt(entBruto)} → líquido ${moneyFmt(entLiq)})</div>`:''}
    </div>`;
  const lista=document.getElementById('caixaLista');
  if(!movs.length&&!abertos.length){ lista.innerHTML='<div class="note empty-note">Nenhum lançamento no período.</div>'; return; }
  lista.innerHTML=(abertos.length?`<div class="note" style="white-space:normal;border-color:var(--gold);margin-bottom:8px">⏳ <b>${abertos.length} boleto(s) a pagar</b> lançado(s) no período (${moneyFmt(abertos.reduce((s,m)=>s+(Number(m.valor)||0),0))}): não entram nas saídas nem no saldo até a baixa em <b>Contas a Pagar</b>.</div>`:'')+'<div class="rows">'+abertos.concat(movs).map(m=>{ const ent=m.tipo==='entrada'; const cartao=m.forma==='cartao';
    return `<div class="row"><div class="main"><div class="t">${ent?'▲':'▼'} ${esc(m.descricao||(ent?'Entrada':'Saída'))} <span class="badge">${formaLabel(m.forma)}${cartao&&m.parcelas>1?(' '+m.parcelas+'x'):''}</span>${!ent&&m.categoria?` <span class="badge">${catSaidaLabel(m.categoria)}</span>`:''}</div>
      <div class="s">${boletoAPagar(m)?`<b style="color:var(--gold)">⏳ a pagar</b> · lançado ${fmtBR(parseISO(m.data))}`:fmtBR(parseISO(dataCaixa(m)))}${cartao&&m.taxa?(' · taxa '+moneyFmt(m.taxa)+' · líq. '+moneyFmt(m.liquido)):''}${m.forma==='boleto'&&m.tipo==='entrada'?(' · '+(m.pagamento?('pago '+fmtBR(parseISO(m.pagamento))):('vence '+(m.vencimento?fmtBR(parseISO(m.vencimento)):'—')+' · a receber'))):''}${boletoAPagar(m)?(' · vence '+(m.vencimento?fmtBR(parseISO(m.vencimento)):'—')):(m.tipo==='saida'&&m.pagamento?(' · pago em '+fmtBR(parseISO(m.pagamento))):(m.tipo==='saida'&&m.forma==='cartao'&&m.vencimento?(' · fatura vence '+fmtBR(parseISO(m.vencimento))):''))}${m.tipo==='saida'?(' · '+(contaMov(m)==='banco'?'🏦 banco':'💵 caixa')):''}${m.ordem_id?' · OS':''}${m.funcionario_id?(' · '+esc((state.mecanicos.find(x=>x.id===m.funcionario_id)||{}).nome||'func.')):''}${m.competencia?(' · abate '+nomeMesComp(m.competencia)):''}${m.socio?(' · '+esc(m.socio)):''}${m.fornecedor_id?(' · 🏭 '+esc(fornecedorNome(m.fornecedor_id))):''}</div></div>
      <div class="acts"><span class="valor-tag" style="color:${ent?'var(--green)':(boletoAPagar(m)?'#E8B23A':'var(--red)')}">${ent?'+':'−'}${moneyFmt(m.valor)}</span>
        ${!m.ordem_id?`<button class="btn sm ghost" onclick='movimentoModal("${m.tipo}","${m.id}")'>Editar</button>`:`<button class="btn sm ghost" onclick='go("os","${m.ordem_id}")'>Ver OS</button>`}</div></div>`;
  }).join('')+'</div>';
}
const CAT_SAIDA=[['conta_fixa','Conta fixa'],['fornecedor','Fornecedor'],['variavel','Variável'],['prolabore','Pró-labore'],['adiantamento','Adiantamento a funcionário'],['outros','Outros']];
const SOCIOS=['João','Paulo'];
function catSaidaLabel(c){ const x=CAT_SAIDA.find(y=>y[0]===c); return x?x[1]:(c||'—'); }
function movimentoModal(tipo,id){ const m=id?(state.caixa.find(x=>x.id===id)||{}):{tipo,data:toISO(hoje()),forma:'pix',valor:'',taxa:0,descricao:'',categoria:'',funcionario_id:'',socio:'',conta:'',fornecedor_id:''};
  const ent=tipo==='entrada';
  openModal(`<h3>${id?'Editar':ent?'Nova entrada':'Nova saída'}</h3>
    <div class="grid2">${dtField('mvData','date',(m.data||toISO(hoje())),'Data')}
      <div class="field"><label>Valor${''}</label><input id="mvValor" inputmode="decimal" value="${m.valor?String(m.valor).replace('.',','):''}" placeholder="0,00" oninput="mvParcRebuild()"></div></div>
    <div class="field"><label>Forma</label><select id="mvForma" onchange="mvToggleTaxa()">${FORMAS.map(f=>`<option value="${f[0]}" ${m.forma===f[0]?'selected':''}>${f[1]}</option>`).join('')}</select></div>
    <div class="field" id="mvTaxaWrap" style="display:${ent&&m.forma==='cartao'?'':'none'}"><label>Valor a receber (líquido)</label><input id="mvLiquido" inputmode="decimal" value="${(m.taxa&&m.valor)?String(m.valor-m.taxa).replace('.',','):''}" placeholder="0,00" oninput="mvCalcTaxa()"><div class="hint" id="mvTaxaInfo" style="margin:4px 0 0"></div></div>
    ${!ent?`<div class="hint" style="margin:-2px 0 11px">De onde sai: <b>Dinheiro</b> → 💵 caixa · <b>PIX, cartão e boleto</b> → 🏦 banco (definido pela forma acima).</div>
    <div class="field"><label>Tipo de saída</label><select id="mvCat" onchange="mvToggleFunc()">${CAT_SAIDA.filter(c=>c[0]!=='prolabore'||m.categoria==='prolabore').map(c=>`<option value="${c[0]}" ${m.categoria===c[0]?'selected':''}>${c[1]}</option>`).join('')}</select></div>
    <div class="field" id="mvFuncWrap" style="display:${m.categoria==='adiantamento'?'':'none'}"><label>Funcionário</label><select id="mvFunc"><option value="">—</option>${(state.mecanicos||[]).map(x=>`<option value="${x.id}" ${m.funcionario_id===x.id?'selected':''}>${esc(x.nome)}</option>`).join('')}</select><div style="margin-top:10px">${dtField('mvComp','month',m.competencia||'','Abate do fechamento de')}</div><div class="hint" style="margin:-6px 0 0">Em branco, segue a data. Preencha ao pagar um mês já encerrado (ex.: pago em novembro, quitando outubro): a saída continua no caixa pela data acima.</div></div>
    <div id="mvFornWrap" style="display:${m.categoria==='fornecedor'?'':'none'}">
      <div class="field"><label>Fornecedor</label><select id="mvForn" onchange="mvFornChange()"><option value="">— nenhum —</option>${(state.fornecedores||[]).slice().sort((a,b)=>(a.nome||'').localeCompare(b.nome||'')).map(x=>`<option value="${x.id}" ${m.fornecedor_id===x.id?'selected':''}>${esc(x.nome)}${x.cnpj?(' · '+esc(x.cnpj)):''}</option>`).join('')}<option value="__novo__">➕ Cadastrar novo fornecedor</option></select></div>
      <div id="mvFornNovoWrap" style="display:none"><div class="grid2"><div class="field"><label>Nome do fornecedor</label><input id="mvFornNome" placeholder="Auto Peças Silva"></div>
        <div class="field"><label>CNPJ</label><input id="mvFornCnpj" placeholder="00.000.000/0000-00" inputmode="numeric" oninput="this.value=fmtCNPJ(this.value)"></div></div></div></div>
    <div class="field" id="mvSocioWrap" style="display:${m.categoria==='prolabore'?'':'none'}"><label>Sócio (pró-labore)</label><select id="mvSocio"><option value="">— escolha —</option>${SOCIOS.map(s=>`<option value="${esc(s)}" ${m.socio===s?'selected':''}>${esc(s)}</option>`).join('')}</select></div>
    <div class="field" id="mvVencWrap" style="display:${(m.forma==='cartao'||m.forma==='boleto')?'':'none'}"><label id="mvVencLbl">${m.forma==='boleto'?'Vencimento da 1ª parcela':'Data de pagamento (vencimento da fatura/boleto)'}</label><div class="dt-wrap"><input id="mvVenc" type="date" value="${m.vencimento||''}" onchange="mvParcRebuild()"><button type="button" class="dt-btn" onmousedown="event.preventDefault(); abrirPicker('mvVenc')">📅</button></div><div class="hint" style="margin:4px 0 0">O valor só sai do banco nessa data. Até lá, aparece em "A pagar" no Saldos.</div></div>
    <div id="mvParcWrap" style="display:${m.forma==='boleto'?'':'none'}">
      <div class="grid2"><div class="field"><label>Número da nota (NF)</label><input id="mvNota" value="${esc(m.nota||'')}" placeholder="Ex: 12345"></div>
        <div class="field"><label>Nº de parcelas</label><select id="mvParc" onchange="mvBuildParcelas(true)">${[1,2,3,4,5,6,7,8,9,10,11,12].map(n=>`<option value="${n}">${n}x</option>`).join('')}</select></div></div>
      <div id="mvParcBox"></div></div>`:''}
    <div class="field"><label>Descrição</label><input id="mvDesc" value="${esc(m.descricao||'')}" placeholder="${ent?'Ex: Venda de peça avulsa':'Ex: Aluguel, óleo, adiantamento…'}"></div>
    <div class="form-actions"><button class="btn ${ent?'green':'danger'}" onclick='salvarMovimento(${id?`"${id}"`:'null'},"${tipo}")'>Salvar</button>
      ${id&&pode('excluir')?`<button class="btn danger" onclick='excluirMovimento("${id}")'>Excluir</button>`:''}
      <button class="btn ghost" onclick="descartarModal()">Cancelar</button></div>`);
  mvToggleTaxa();
}
function mvToggleTaxa(){ const f=val('mvForma'); const ent=!document.getElementById('mvCat');
  const w=document.getElementById('mvTaxaWrap'); if(w) w.style.display=(ent&&f==='cartao')?'':'none';
  const vw=document.getElementById('mvVencWrap'); if(vw) vw.style.display=(!ent&&(f==='cartao'||f==='boleto'))?'':'none';
  const pw=document.getElementById('mvParcWrap'); if(pw) pw.style.display=(!ent&&f==='boleto')?'':'none';
  const vl=document.getElementById('mvVencLbl'); if(vl) vl.textContent=(f==='boleto')?'Vencimento da 1ª parcela':'Data de pagamento (vencimento da fatura/boleto)';
  if(!ent&&f==='boleto') mvBuildParcelas(false);
  mvCalcTaxa(); }
let mvParcelas=[];
function mvParcN(){ return Math.max(1,Math.min(12,parseInt(val('mvParc'))||1)); }
function mvBuildParcelas(reset){ const n=mvParcN(); if(reset||mvParcelas.length!==n){ mvParcelas=[]; for(let i=0;i<n;i++) mvParcelas.push({valor:0,venc:'',manualV:false}); } mvParcRebuild(); }
function mvParcRebuild(){ if(val('mvForma')!=='boleto'||document.getElementById('mvCat')===null) {} const box=document.getElementById('mvParcBox'); if(!box) return;
  const n=mvParcN(); if(mvParcelas.length!==n){ mvParcelas=[]; for(let i=0;i<n;i++) mvParcelas.push({valor:0,venc:'',manualV:false}); }
  const total=moneyParse(val('mvValor')); const base=val('mvVenc');
  let usados=0, auto=[]; mvParcelas.forEach((p,i)=>{ if(p.manualV) usados+=p.valor; else auto.push(i); });
  const resto=Math.max(0,total-usados); const cada=auto.length?Math.floor((resto/auto.length)*100)/100:0;
  auto.forEach((i,idx)=>{ mvParcelas[i].valor=(idx===auto.length-1)?Math.round((resto-cada*(auto.length-1))*100)/100:cada; });
  if(base) mvParcelas.forEach((p,i)=>{ p.venc=addDiasISO(base,30*i); });
  renderMvParcelas(); }
function mvParcSetValor(i,v){ if(!mvParcelas[i])return; mvParcelas[i].valor=moneyParse(v); mvParcelas[i].manualV=(String(v).trim()!==''); mvParcRebuild(); }
function renderMvParcelas(){ const box=document.getElementById('mvParcBox'); if(!box) return;
  if(mvParcN()<=1){ box.innerHTML='<div class="hint" style="margin-top:2px">Uma parcela só. Aumente acima para dividir o boleto.</div>'; return; }
  const soma=mvParcelas.reduce((s,p)=>s+(Number(p.valor)||0),0); const total=moneyParse(val('mvValor'));
  box.innerHTML=`<div class="lbl-perfil" style="margin:8px 2px 6px">Parcelas — digite o valor de uma que o resto se ajusta</div>`+
    mvParcelas.map((p,i)=>`<div class="parc-row"><span class="pr-n">${i+1}ª</span><input class="pr-val" inputmode="decimal" value="${p.valor?p.valor.toFixed(2).replace('.',','):''}" oninput="mvParcSetValor(${i},this.value)" placeholder="0,00"><span class="pr-venc">${p.venc?('vence '+fmtBR(parseISO(p.venc))):'defina o 1º venc.'}</span></div>`).join('')+
    `<div class="hint" style="margin-top:6px">Soma: <b style="color:${Math.abs(soma-total)<0.02?'var(--green)':'var(--red)'}">${moneyFmt(soma)}</b> de ${moneyFmt(total)} · vencimentos de 30 em 30 dias a partir da 1ª parcela.</div>`; }
function mvCalcTaxa(){ const v=moneyParse(val('mvValor')); const liqRaw=val('mvLiquido'); const liq=liqRaw&&liqRaw.trim()?moneyParse(liqRaw):v; const taxa=Math.max(0,v-liq); const el=document.getElementById('mvTaxaInfo'); if(el) el.innerHTML=`Taxa (desconto): <b>${moneyFmt(taxa)}</b>`; }
function mvToggleFunc(){ const c=val('mvCat'); const wF=document.getElementById('mvFuncWrap'); if(wF) wF.style.display=(c==='adiantamento')?'':'none'; const wS=document.getElementById('mvSocioWrap'); if(wS) wS.style.display=(c==='prolabore')?'':'none'; const wForn=document.getElementById('mvFornWrap'); if(wForn) wForn.style.display=(c==='fornecedor')?'':'none'; }
function mvFornChange(){ const v=val('mvForn'); const w=document.getElementById('mvFornNovoWrap'); if(w) w.style.display=(v==='__novo__')?'':'none'; }
async function salvarMovimento(id,tipo){ const data=val('mvData')||toISO(hoje()); const valor=moneyParse(val('mvValor')); const forma=val('mvForma');
  const taxa=(tipo==='entrada'&&forma==='cartao')?r2(Math.max(0,valor-(val('mvLiquido').trim()?moneyParse(val('mvLiquido')):valor))):0; const descricao=val('mvDesc').trim();
  const categoria=tipo==='saida'?(val('mvCat')||'outros'):''; const funcionario_id=(categoria==='adiantamento')?(val('mvFunc')||''):''; const competencia=(categoria==='adiantamento')?(val('mvComp')||''):'';
  const socio=(categoria==='prolabore')?(val('mvSocio')||''):'';
  const conta=['dinheiro','especie'].includes(forma)?'caixa':'banco';
  const vencimento=(tipo==='saida'&&(forma==='cartao'||forma==='boleto'))?(val('mvVenc')||''):'';
  let fornecedor_id='';
  if(categoria==='fornecedor'){ const sel=val('mvForn');
    if(sel==='__novo__'){ const fn=tc(val('mvFornNome').trim()); if(fn){ fornecedor_id=uid(); state.fornecedores.push({id:fornecedor_id,nome:fn,cnpj:fmtCNPJ(val('mvFornCnpj')),telefone:'',obs:'',criado:Date.now()}); } }
    else fornecedor_id=sel||''; }
  if(valor<=0){ toast('Informe o valor'); return; }
  if(tipo==='entrada'&&forma==='cartao'&&!(await cartaoLiquidoConferido(valor,val('mvLiquido')))) return;
  if(categoria==='adiantamento' && !funcionario_id){ toast('Escolha o funcionário do adiantamento'); return; }
  if(categoria==='prolabore' && !socio){ toast('Escolha o sócio do pró-labore'); return; }
  if(!id && tipo==='saida' && forma==='boleto' && mvParcN()>1){
    const nota=val('mvNota').trim(); const n=mvParcN(); const grupo=uid();
    if(!val('mvVenc')){ toast('Informe o vencimento da 1ª parcela'); return; }
    const soma=mvParcelas.reduce((s,p)=>s+(Number(p.valor)||0),0);
    if(Math.abs(soma-valor)>0.05){ toast('A soma das parcelas não bate com o total'); return; }
    mvParcelas.forEach((p,i)=>{ const v=Math.round((Number(p.valor)||0)*100)/100;
      state.caixa.push({id:uid(),ordem_id:null,tipo:'saida',data,valor:v,forma:'boleto',taxa:0,liquido:v,descricao:(descricao||catSaidaLabel(categoria))+(nota?(' · NF '+nota):'')+' ('+(i+1)+'/'+n+')',categoria,funcionario_id:'',socio:'',conta:'banco',vencimento:p.venc,pagamento:'',fornecedor_id,parcela_grupo:grupo,nota,criado:Date.now()}); });
    logAcao('Lançou saída parcelada', moneyFmt(valor)+' em '+n+'x', descricao||catSaidaLabel(categoria)); salvar(); closeModal(); renderCaixa(); toast(n+' parcelas lançadas ✓'); return;
  }
  const dados={tipo,data,valor,forma,taxa,liquido:r2(valor-taxa),descricao,categoria,funcionario_id,competencia,socio,conta,vencimento,fornecedor_id,nota:(tipo==='saida'&&forma==='boleto')?val('mvNota').trim():'',atualizado:Date.now()};
  if(id){ Object.assign(state.caixa.find(x=>x.id===id),dados); } else { state.caixa.push({id:uid(),ordem_id:null,criado:Date.now(),...dados}); }
  logAcao(id?'Editou lançamento':(tipo==='entrada'?'Lançou entrada':'Lançou saída'), (tipo==='entrada'?'Entrada ':'Saída ')+moneyFmt(valor), descricao||catSaidaLabel(categoria)); salvar(); closeModal(); renderCaixa(); renderFolha(); toast('Lançamento salvo'); }
function excluirMovimento(id){ if(!pode('excluir')){ toast('Sem permissão para excluir'); return; } const _m=state.caixa.find(x=>x.id===id); confirmar('Excluir este lançamento do caixa?', function(){ logAcao('Excluiu lançamento', _m?((_m.tipo==='entrada'?'Entrada ':'Saída ')+moneyFmt(_m.valor)):'lançamento', _m?(_m.descricao||''):''); state.caixa=state.caixa.filter(x=>x.id!==id); salvar(); closeModal(); renderCaixa(); renderFolha(); toast('Lançamento excluído'); }); }

/* ==================================================================
   FOLHA DE PAGAMENTO (regra do dia 8)
   Adiantamento antes do dia 8  -> entra no pagamento do dia 8 do mês corrente
   Adiantamento no dia 8 ou depois -> entra no pagamento do dia 8 do mês seguinte
================================================================== */
let folhaComp='';
const MESES_PT=['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
function compAtual(){ const d=hoje(); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0'); }
function competenciaDe(iso){ const d=parseISO(iso); let y=d.getFullYear(), m=d.getMonth(); if(d.getDate()<=8){ m--; if(m<0){ m=11; y--; } } return y+'-'+String(m+1).padStart(2,'0'); }
function nomeMesComp(comp){ const p=comp.split('-'); return MESES_PT[parseInt(p[1])-1]+'/'+p[0]; }
function adiantamentosFunc(fid,comp){ const [y,m]=comp.split('-').map(Number); const de=comp+'-01'; const ate=comp+'-'+String(new Date(y,m,0).getDate()).padStart(2,'0'); return (state.caixa||[]).filter(x=>x.tipo==='saida'&&x.categoria==='adiantamento'&&x.funcionario_id===fid&&x.data&&x.data>=de&&x.data<=ate); }
function folhaMudarMes(){ const v=val('folhaMes'); if(v) folhaComp=v; renderFolha(); }
function ehSocioFunc(f){ return f && (f.socio==='1'||f.socio===1||f.socio===true); }
// Recebimento depois da entrega não pode mudar o mês da comissão: guarda a data antes de mexer em "atualizado".
function fixarFechamentoOS(o){ if(!o.fechado_em) o.fechado_em=dataFechamentoOS(o)||toISO(hoje()); }
function dataFechamentoOS(o){ if(o.fechado_em) return o.fechado_em; if(restanteOS(o)>0.005 && o.atualizado){ try{ return toISO(new Date(o.atualizado)); }catch(e){} } return o.data||''; }
function osFinalizadaComissao(o){ const st=osStatus(o); return osEhLojista(o) ? (st==='liberado'||st==='executado') : (st==='executado'); }
function bannerFechamento(o,st){ if(!['liberado','executado'].includes(st)) return ''; if(!ehAdmin()&&!pode('valores')) return ''; const d=dataFechamentoOS(o); return `<div class="panel" style="margin-top:8px"><div class="row" style="align-items:center"><div class="main"><div class="t">Data de fechamento <span style="color:var(--muted);font-weight:400">(conta a comissão)</span></div><div class="s">${d?fmtBR(parseISO(d)):'—'}</div></div><button class="btn sm ghost" onclick='editarFechamento("${o.id}")'>&#9998; Ajustar</button></div></div>`; }
function editarFechamento(oid){ const o=getOS(oid); if(!o) return; const atual=dataFechamentoOS(o); openModal(`<h3>Data de fechamento</h3><p class="sub">Dia em que o servi&ccedil;o foi finalizado/entregue. &Eacute; por esta data que a comiss&atilde;o do mec&acirc;nico entra no m&ecirc;s.</p><div class="field"><label>Data</label><div class="dt-wrap"><input id="fchData" type="date" value="${atual||toISO(hoje())}"><button type="button" class="dt-btn" onmousedown="event.preventDefault(); abrirPicker('fchData')">&#128197;</button></div></div><div class="form-actions"><button class="btn green" onclick='salvarFechamento("${oid}")'>Salvar</button><button class="btn ghost" onclick="descartarModal()">Cancelar</button></div>`); }
function salvarFechamento(oid){ const o=getOS(oid); if(!o) return; const d=val('fchData'); if(!d){ toast('Escolha a data'); return; } o.fechado_em=d; o.atualizado=Date.now(); logAcao('Ajustou data de fechamento', o.codigo?('OS '+o.codigo):'OS', fmtBR(parseISO(d))); salvar(); closeModal(); renderOsDet(oid); toast('Data de fechamento salva \u2713'); }
function comissaoFunc(fid,comp){ const [y,m]=comp.split('-').map(Number); const de=comp+'-01'; const ate=comp+'-'+String(new Date(y,m,0).getDate()).padStart(2,'0');
  const mec=(state.mecanicos||[]).find(x=>x.id===fid); const perc=Number((mec&&mec.percentual)||0); if(perc<=0) return 0;
  let mo=0; (state.ordens||[]).forEach(o=>{ if(!osFinalizadaComissao(o)) return; const dref=dataFechamentoOS(o); if(!dref||dref<de||dref>ate) return; (o.maodeobra||[]).forEach(l=>{ const mid=mdoMecanicoId(o,l); if(mid&&mid===fid) mo+=(Number(l.valor)||0); }); });
  return Math.round(mo*perc/100*100)/100; }
function ehMecanicoFunc(f){ return Number(f&&f.percentual||0)>0; }
function adiantCalend(fid,comp){ const [y,m]=comp.split('-').map(Number); const de=comp+'-01'; const ate=comp+'-'+String(new Date(y,m,0).getDate()).padStart(2,'0'); return (state.caixa||[]).filter(x=>x.tipo==='saida'&&x.categoria==='adiantamento'&&x.funcionario_id===fid&&x.data&&(x.competencia?x.competencia===comp:(x.data>=de&&x.data<=ate))); }
function adiantDia8(fid,comp){ return (state.caixa||[]).filter(x=>x.tipo==='saida'&&x.categoria==='adiantamento'&&x.funcionario_id===fid&&(x.competencia||competenciaDe(x.data))===comp); }
function folhaMontar(f,comp){ const adis=ehMecanicoFunc(f)?adiantCalend(f.id,comp):adiantDia8(f.id,comp); const adiado=adis.reduce((s,m)=>s+(Number(m.valor)||0),0); const men=(f.folha_mensal&&f.folha_mensal[comp])||{}; const meta=Number(men.meta||0); const assidVal=Number(f.assiduidade||0); const assid=(assidVal>0 && men.assid_ok!==false)?assidVal:0; return {f,sal:Number(f.salario||0),com:ehMecanicoFunc(f)?comissaoFunc(f.id,comp):0,meta,assid,assidVal,assid_ok:men.assid_ok!==false,adiado,adis,socio:false}; }
function ajustarFolhaMes(fid){ const f=(state.mecanicos||[]).find(x=>x.id===fid); if(!f) return; const comp=folhaComp; const men=(f.folha_mensal&&f.folha_mensal[comp])||{}; const meta=Number(men.meta||0); const assidVal=Number(f.assiduidade||0); const assidOk=men.assid_ok!==false;
  openModal(`<h3>Folha de ${esc(f.nome)} — ${nomeMesComp(comp)}</h3>
    <div class="field"><label>Comissão por meta (R$) — deste mês</label><input id="fmMeta" inputmode="decimal" value="${meta?String(meta).replace('.',','):''}" placeholder="0,00"></div>
    ${assidVal>0?`<label class="check-row" style="display:flex;align-items:center;gap:9px;background:var(--bg2);border:1px solid var(--line2);border-radius:11px;padding:11px 13px;margin-bottom:8px;cursor:pointer"><input type="checkbox" id="fmAssid" ${assidOk?'checked':''} style="width:18px;height:18px"><span><b>Recebeu a assiduidade</b> (${moneyFmt(assidVal)})<br><span style="color:var(--muted);font-size:var(--fs-sm)">Desmarque se faltou neste mês.</span></span></label>`:`<div class="hint">Sem valor de assiduidade no cadastro. Para usar, defina a "Assiduidade fixa" no cadastro do funcionário (Equipe).</div>`}
    <div class="form-actions"><button class="btn green" onclick='salvarFolhaMes("${fid}")'>Salvar</button><button class="btn ghost" onclick="descartarModal()">Cancelar</button></div>`);
}
function salvarFolhaMes(fid){ const f=(state.mecanicos||[]).find(x=>x.id===fid); if(!f) return; const comp=folhaComp; const meta=moneyParse(val('fmMeta')); const assidEl=document.getElementById('fmAssid'); const assidOk=assidEl?assidEl.checked:true; f.folha_mensal=Object.assign({},f.folha_mensal||{}); f.folha_mensal[comp]={meta,assid_ok:assidOk}; f.atualizado=Date.now(); logAcao('Ajustou folha do mês', f.nome+' · '+nomeMesComp(comp), 'meta '+moneyFmt(meta)+(assidOk?' · assiduidade sim':' · assiduidade não')); salvar(); closeModal(); renderFolha(); toast('Folha do mês salva ✓'); }
function folhaLinha(x){ const {f,sal,com,meta=0,assid=0,adiado,adis,socio}=x; const rest=sal+com+meta+assid-adiado;
  const det=adis.length?('<div class="cx-mini">'+adis.slice().sort((a,b)=>(a.data||'').localeCompare(b.data||'')).map(m=>`<div class="adi-item" onclick='event.stopPropagation(); movimentoModal("saida","${m.id}")'>${fmtBR(parseISO(m.data))} · ${moneyFmt(m.valor)}${m.descricao?(' ('+esc(m.descricao)+')'):''} <span class="adi-ed">✎ editar/excluir</span></div>`).join('')+'</div>'):'';
  let sub; if(socio){ sub=sal>0?('Pró-labore '+moneyFmt(sal)+' · retirado '+moneyFmt(adiado)):('Retiradas no mês: '+moneyFmt(adiado)); }
  else { const p=[]; if(sal>0)p.push('Salário '+moneyFmt(sal)); if(com>0)p.push('Comissão '+moneyFmt(com)); if(meta>0)p.push('Comissão meta '+moneyFmt(meta)); if(assid>0)p.push('Assiduidade '+moneyFmt(assid)); p.push('adiantado '+moneyFmt(adiado)); sub=p.join(' · '); }
  return `<div class="row" style="flex-wrap:wrap"><div class="main"><div class="t">${esc(f.nome)}${socio?' <span class="badge rev">gestor</span>':''}${f.funcao?` · <span style="color:var(--muted)">${esc(f.funcao)}</span>`:''}</div><div class="s">${sub}</div>${det}</div><div class="acts">${(!socio||sal>0)?`<span class="valor-tag" style="color:${rest>=0?'var(--green)':'var(--red)'}"><b>${moneyFmt(rest)}</b></span>`:''}${!socio?`<button class="btn sm ghost" onclick='ajustarFolhaMes("${f.id}")'>✎ Mês</button>`:''}${(!socio&&rest>0.005&&folhaComp<compAtual())?`<button class="btn sm green" onclick='adiantamentoFuncModal("${f.id}",${Math.round(rest*100)/100})'>💵 Pagar saldo</button>`:''}<button class="btn sm ghost" onclick='adiantamentoFuncModal("${f.id}")'>+ ${socio?'Retirada':'Adiantamento'}</button></div></div>`; }
function folhaPainelTot(arr){ let sal=0,com=0,meta=0,assid=0,adi=0; arr.forEach(x=>{ sal+=x.sal; com+=x.com; meta+=(x.meta||0); assid+=(x.assid||0); adi+=x.adiado; }); const rest=sal+com+meta+assid-adi;
  return `<div class="panel" style="margin-top:10px">${sal>0?`<div class="fin-kv"><span>Salários</span><b>${moneyFmt(sal)}</b></div>`:''}${com>0?`<div class="fin-kv"><span>Comissões</span><b>${moneyFmt(com)}</b></div>`:''}${meta>0?`<div class="fin-kv"><span>Comissão por meta</span><b>${moneyFmt(meta)}</b></div>`:''}${assid>0?`<div class="fin-kv"><span>Assiduidade</span><b>${moneyFmt(assid)}</b></div>`:''}<div class="fin-kv" style="color:var(--amber)"><span>Adiantado</span><b>${moneyFmt(adi)}</b></div><div class="fin-kv" style="border-top:1px solid var(--line2);margin-top:6px;padding-top:6px"><span><b>Saldo a pagar</b></span><b style="color:var(--green)">${moneyFmt(rest)}</b></div></div>`; }
function renderFolha(){
  const box=document.getElementById('folhaBox'); if(!box) return;
  if(!ehAdmin()&&!pode('folha')){ box.innerHTML='<div class="note empty-note">Você não tem permissão para ver a folha.</div>'; return; }
  if(!folhaComp) folhaComp=toISO(hoje()).slice(0,7);
  const comp=folhaComp; const soAdmin=ehGestor();
  const todos=(state.mecanicos||[]).filter(f=>!ehSocioFunc(f) && f.ativo!==0 && f.ativo!=='0');
  const mecs=todos.filter(ehMecanicoFunc).map(f=>folhaMontar(f,comp));
  const assal=todos.filter(f=>!ehMecanicoFunc(f)).map(f=>folhaMontar(f,comp));
  const socios= soAdmin ? (state.mecanicos||[]).filter(ehSocioFunc).map(f=>{ const adis=adiantCalend(f.id,comp); return {f,sal:Number(f.salario||0),com:0,adiado:adis.reduce((s,m)=>s+(Number(m.valor)||0),0),adis,socio:true}; }) : [];
  const secMec = mecs.length?`<div class="section-label" style="margin-top:6px"><span>🔧 Mecânicos — fecham dia 30</span></div><div class="rows">${mecs.map(folhaLinha).join('')}</div>${folhaPainelTot(mecs)}`:'';
  const secAss = assal.length?`<div class="section-label" style="margin-top:16px"><span>👤 Funcionários (salário) — fecham dia 8</span></div><div class="rows">${assal.map(folhaLinha).join('')}</div>${folhaPainelTot(assal)}`:'';
  const secSoc = (soAdmin&&socios.length)?`<div class="section-label" style="margin-top:16px"><span>🔒 Sócios / gestores (só você vê)</span></div><div class="rows">${socios.map(folhaLinha).join('')}</div><div class="panel" style="margin-top:10px"><div class="fin-kv"><span><b>Total retirado pelos sócios</b></span><b style="color:var(--amber)">${moneyFmt(socios.reduce((s,x)=>s+x.adiado,0))}</b></div></div>`:'';
  const vazio = (!mecs.length&&!assal.length&&!socios.length);
  box.innerHTML=`<div class="section-label"><span>Folha de ${nomeMesComp(comp)}</span></div>
    <div class="field"><label>Mês do fechamento</label><div class="dt-wrap"><input id="folhaMes" type="month" value="${comp}" onchange="folhaMudarMes()"><button type="button" class="dt-btn" onmousedown="event.preventDefault(); abrirPicker('folhaMes')">📅</button></div></div>
    <div class="hint"><b>Mecânicos</b> fecham dia 30. A comissão conta o serviço <b>finalizado</b> no mês. Para <b>lojista/parceiro</b>, conta assim que o carro é <b>entregue ou liberado</b>, mesmo que a empresa ainda não tenha recebido. <b>Funcionários com salário</b> fecham dia 8: os adiantamentos seguem a regra do dia 8 — <b>até o dia 8 contam no mês anterior</b>; do dia 9 em diante, no mês atual. Adiantamentos abatem do saldo.</div>
    ${vazio?'<div class="note empty-note" style="margin-top:10px">Ninguém com movimento neste mês.</div>':secMec+secAss+secSoc}`;
}
let adEhMec=false;
function adiantamentoFuncModal(fid,saldo){ const f=(state.mecanicos||[]).find(x=>x.id===fid); if(!f) return; adEhMec=ehMecanicoFunc(f)||ehSocioFunc(f);
  const hojeISO=toISO(hoje()); const compHoje=adEhMec?hojeISO.slice(0,7):competenciaDe(hojeISO); const compIni=(folhaComp&&folhaComp<compHoje)?folhaComp:'';
  openModal(`<h3>${saldo?'Pagar saldo':'Adiantamento'} — ${esc(f.nome)}</h3><p class="sub">A data é o dia em que o dinheiro saiu: é nela que aparece no caixa. O abatimento vale para o fechamento escolhido abaixo.</p>
    <div class="grid2">${dtField('adData','date',toISO(hoje()),'Data')}
      <div class="field"><label>Valor</label><input id="adValor" inputmode="decimal" placeholder="0,00" value="${saldo?String(saldo.toFixed(2)).replace('.',','):''}"></div></div>
    <div class="field"><label>Forma</label><select id="adForma">${FORMAS.map(x=>`<option value="${x[0]}">${x[1]}</option>`).join('')}</select></div>
    <div class="field"><label>Observação (opcional)</label><input id="adDesc" placeholder="Ex: vale, adiantamento" value="${saldo?esc('Pagamento do saldo de '+nomeMesComp(folhaComp)):''}"></div>
    ${dtField('adMes','month',compIni,'Abate do fechamento de <span style="color:var(--muted);font-weight:400">— em branco, segue a data</span>')}
    <div class="hint" id="adComp"></div>
    <div class="form-actions"><button class="btn green" onclick='salvarAdiantamentoFunc("${fid}")'>Registrar adiantamento</button>
      <button class="btn ghost" onclick="descartarModal()">Cancelar</button></div>`);
  setTimeout(function(){ const el=document.getElementById('adData'); const mes=document.getElementById('adMes'); if(mes) mes.addEventListener('change', mostrarCompAd); if(el){ el.addEventListener('change', mostrarCompAd); mostrarCompAd(); } },30);
}
function mostrarCompAd(){ const d=val('adData'); const el=document.getElementById('adComp'); if(d&&el){ const comp=val('adMes')||(adEhMec?d.slice(0,7):competenciaDe(d)); el.innerHTML='Entra no fechamento de <b>'+nomeMesComp(comp)+'</b>.'; } }
function salvarAdiantamentoFunc(fid){ const f=(state.mecanicos||[]).find(x=>x.id===fid); if(!f) return;
  const data=val('adData')||toISO(hoje()); const valor=moneyParse(val('adValor')); const forma=val('adForma'); const desc=val('adDesc').trim(); const competencia=val('adMes')||'';
  if(valor<=0){ toast('Informe o valor'); return; }
  state.caixa.push({id:uid(),tipo:'saida',data,valor,forma,taxa:0,liquido:valor,descricao:desc||('Adiantamento '+f.nome),categoria:'adiantamento',funcionario_id:fid,competencia,ordem_id:null,criado:Date.now()});
  logAcao('Adiantamento a funcionário', f.nome+' · '+moneyFmt(valor), desc||''); salvar(); closeModal(); renderFolha(); toast('Adiantamento registrado ✓'); }

/* ==================================================================
   MECÂNICOS + RELATÓRIO FINANCEIRO DE MÃO DE OBRA
================================================================== */
function renderMecanicos(){
  const box=document.getElementById('mecanicosBox'); if(!box) return;
  if(!ehAdmin()){ box.innerHTML='<div class="note empty-note">Apenas administradores.</div>'; return; }
  const rows=(state.mecanicos||[]).slice().sort((a,b)=>a.nome.localeCompare(b.nome)).map(m=>{
    const on=m.ativo!==0&&m.ativo!==false;
    return `<div class="row"><div class="main"><div class="t">${esc(m.nome)} ${on?'':'<span class="badge st-bloqueado">inativo</span>'}</div>
      <div class="s">Recebe ${m.percentual!=null?m.percentual:50}% da mão de obra${m.telefone?(' · 📲 '+esc(m.telefone)):' · sem telefone'}</div></div>
      <div class="acts"><button class="switch ${on?'on':''}" title="${on?'Inativar':'Ativar'}" onclick='toggleMecanico("${m.id}")'></button>
        <button class="btn sm ghost" onclick='editMecanico("${m.id}")'>Editar</button></div></div>`;
  }).join('');
  box.innerHTML=`<div class="section-label"><span>Mecânicos</span><button class="btn sm gold" onclick="editMecanico(null)">+ Cadastrar</button></div>
    <div class="hint">Cada mecânico recebe uma porcentagem da mão de obra (padrão 50%). Eles aparecem no lançamento da OS e no relatório financeiro.</div>
    <div class="rows">${rows||emptyState('Nenhum mecânico cadastrado','')}</div>`;
}
function editMecanico(id){ const m=id?(state.mecanicos.find(x=>x.id===id)||{}):{nome:'',percentual:50,telefone:'',salario:0,funcao:'',socio:''};
  const isSocio=(m.socio==='1'||m.socio===1||m.socio===true);
  const u=id?(state.usuarios||[]).find(x=>x.mecanico_id===id):null; const temUser=!!u; const perfilAtual=(u&&u.perfil)||'mecanico';
  openModal(`<h3>${id?'Editar funcionário':'Novo funcionário'}</h3>
    <div class="grid2"><div class="field"><label>Nome</label><input id="mNome" value="${esc(m.nome||'')}" placeholder="Nome"></div>
      <div class="field"><label>Função</label><input id="mFuncao" value="${esc(m.funcao||'')}" placeholder="Mecânico, Secretária…"></div></div>
    <div class="grid2"><div class="field"><label>% da mão de obra</label><input id="mPerc" inputmode="numeric" value="${m.percentual!=null?m.percentual:50}" placeholder="50"></div>
      <div class="field"><label>Telefone (WhatsApp)</label><input id="mTel" inputmode="tel" value="${esc(m.telefone||'')}" placeholder="62 99999-8888"></div></div>
    <div class="field"><label>Salário fixo mensal (R$)</label><input id="mSalario" inputmode="decimal" value="${m.salario?String(m.salario).replace('.',','):''}" placeholder="0,00"></div>
    <div class="field"><label>Assiduidade fixa (R$) <span style="color:var(--muted);font-weight:400">— valor cheio; na folha você marca se recebeu no mês</span></label><input id="mAssid" inputmode="decimal" value="${m.assiduidade?String(m.assiduidade).replace('.',','):''}" placeholder="0,00"></div>
    <label class="check-row" style="display:flex;align-items:center;gap:9px;background:var(--bg2);border:1px solid var(--line2);border-radius:11px;padding:11px 13px;margin-bottom:8px;cursor:pointer"><input type="checkbox" id="mSocio" ${isSocio?'checked':''} style="width:18px;height:18px"><span><b>Sócio / gestor</b><br><span style="color:var(--muted);font-size:var(--fs-sm)">A folha e as saídas desta pessoa ficam visíveis só para o gestor (admin) — o administrativo não vê.</span></span></label>
    <div class="hint">O % é para quem ganha por mão de obra. O salário fixo entra na Folha (os adiantamentos abatem do pagamento do dia 8). Pode ter os dois, um só, ou nenhum.</div>
    ${ehAdmin()?`<div class="lbl-perfil" style="margin-top:4px">Acesso ao sistema (login)</div>
    <label class="check-row" style="display:flex;align-items:center;gap:9px;background:var(--bg2);border:1px solid var(--line2);border-radius:11px;padding:11px 13px;margin-bottom:8px;cursor:pointer"><input type="checkbox" id="mAcesso" ${temUser?'checked':''} onchange="mAcessoToggle()" style="width:18px;height:18px"><span><b>Dar acesso ao app</b><br><span style="color:var(--muted);font-size:var(--fs-sm)">Cria login e senha para essa pessoa entrar no sistema.</span></span></label>
    <div id="mAcessoBox" style="display:${temUser?'':'none'}">
      <div class="grid2"><div class="field"><label>Login</label><input id="mLogin" value="${esc(u?u.login:'')}" placeholder="ex: joao"></div>
        <div class="field"><label>${temUser?'Nova senha (em branco = manter)':'Senha'}</label><input id="mSenha" type="password" placeholder="senha"></div></div>
      <div class="field"><label>Perfil de acesso (liberações)</label><div style="display:flex;gap:8px;align-items:stretch"><select id="mPerfil" style="flex:1">${getPerfis().filter(p=>p.id!=='admin').map(p=>`<option value="${p.id}" ${perfilAtual===p.id?'selected':''}>${p.icone||''} ${esc(p.nome)}</option>`).join('')}</select><button type="button" class="btn ghost" style="flex:none" onclick="abrirLiberacoesPerfil()">⚙️ Liberações</button></div>
        <div class="hint" style="margin-top:6px">O perfil define o que a pessoa vê e faz. Toque em <b>⚙️ Liberações</b> para ajustar as permissões desse perfil.</div></div>
    </div>`:''}
    <div class="form-actions"><button class="btn gold" onclick='salvarMecanico(${id?`"${id}"`:'null'})'>Salvar</button>
      ${id&&pode('excluir')?`<button class="btn danger" onclick='excluirMecanico("${id}")'>Excluir</button>`:''}
      <button class="btn ghost" onclick="descartarModal()">Cancelar</button></div>`);
}
function mAcessoToggle(){ const on=document.getElementById('mAcesso')&&document.getElementById('mAcesso').checked; const box=document.getElementById('mAcessoBox'); if(box) box.style.display=on?'':'none'; }
function abrirLiberacoesPerfil(){ if(!ehAdmin()){ toast('Apenas o administrador'); return; } const pid=val('mPerfil'); if(!pid){ toast('Escolha o perfil'); return; } editarPerfil(pid); }
async function salvarMecanico(id){ const nome=tc(val('mNome').trim()); if(!nome){ toast('Informe o nome'); return; }
  const perc=Math.max(0,Math.min(100,num('mPerc')||0)); const telefone=val('mTel').trim(); const salario=moneyParse(val('mSalario'))||0; const funcao=tc(val('mFuncao').trim()); const assiduidade=moneyParse(val('mAssid'))||0;
  const socio=(document.getElementById('mSocio')&&document.getElementById('mSocio').checked)?'1':'';
  let mecId=id;
  if(id){ Object.assign(state.mecanicos.find(x=>x.id===id),{nome,percentual:perc,telefone,salario,funcao,socio,assiduidade,atualizado:Date.now()}); }
  else { mecId=uid(); state.mecanicos.push({id:mecId,nome,percentual:perc,telefone,salario,funcao,socio,assiduidade,ativo:1,criado:Date.now()}); }
  const acesso=document.getElementById('mAcesso')&&document.getElementById('mAcesso').checked;
  if(ehAdmin() && acesso){
    const login=val('mLogin').trim().toLowerCase(); const senha=val('mSenha'); const perfil=val('mPerfil')||'mecanico'; const pf=getPerfil(perfil);
    if(!login){ toast('Informe o login para o acesso'); return; }
    let u=(state.usuarios||[]).find(x=>x.mecanico_id===mecId);
    const outro=usuarioPorLogin(login);
    if(outro && (!u || outro.id!==u.id)){ toast('Esse login já existe'); return; }
    if(senha){ const ruim=problemaSenha(senha,{login,nome}); if(ruim){ toast(ruim); return; } }
    if(u){ u.login=login; u.nome=nome; u.perfil=perfil; u.papel=(perfil==='admin'?'admin':'operador'); u.modo_mec=((pf&&pf.flags.modo_mec)?'1':'0'); u.status='ativo'; u.atualizado=Date.now(); }
    else { if(!senha){ toast('Defina a senha do novo acesso'); return; }
      u={id:uid(),nome,login,email:'',status:'ativo',papel:(perfil==='admin'?'admin':'operador'),perfil,perms:permsPadrao(),reset:'',mecanico_id:mecId,modo_mec:((pf&&pf.flags.modo_mec)?'1':'0'),criado:Date.now()};
      state.usuarios.push(u); }
    salvar(); closeModal(); renderMecanicos();
    if(senha){ try{ await definirSenhaServidor(u.id,senha); }catch(e){ avisar('Funcionário salvo, mas a senha do acesso não foi gravada: '+e.message); return; } }
    toast('Funcionário salvo'); return;
  }
  salvar(); closeModal(); renderMecanicos(); toast('Funcionário salvo'); }
function toggleMecanico(id){ const m=state.mecanicos.find(x=>x.id===id); if(!m) return; m.ativo=(m.ativo!==0&&m.ativo!==false)?0:1; m.atualizado=Date.now(); salvar(); renderMecanicos(); }
function excluirMecanico(id){ if(!pode('excluir')){ toast('Sem permissão para excluir'); return; } const _mec=(state.mecanicos||[]).find(x=>x.id===id); confirmar('Excluir este mecânico? As OS antigas mantêm o registro do serviço.', function(){ logAcao('Excluiu funcionário', _mec?(_mec.nome||''):'', ''); state.mecanicos=state.mecanicos.filter(x=>x.id!==id); salvar(); closeModal(); renderMecanicos(); }); }

let finDe='',finAte='',finMec='',finStatus='executado';
function renderFinanceiro(){
  const box=document.getElementById('financeiroBox'); if(!box) return;
  if(!ehAdmin() && !pode('relatorios')){ box.innerHTML='<div class="note empty-note">Sem permissão para ver relatórios.</div>'; return; }
  const mecs=(state.mecanicos||[]).slice().sort((a,b)=>a.nome.localeCompare(b.nome));
  const _h=hoje(); const _anoA=_h.getFullYear(); const _mesA=_h.getMonth()+1; const _anos=[_anoA-2,_anoA-1,_anoA,_anoA+1];
  box.innerHTML=`<div class="section-label">Relatório de mão de obra</div>
    <div class="grid2"><div class="field"><label>Mês</label><select id="finQzMes">${MESES_PT.map((nm,i)=>`<option value="${i+1}" ${(i+1)===_mesA?'selected':''}>${nm}</option>`).join('')}</select></div>
      <div class="field"><label>Ano</label><select id="finQzAno">${_anos.map(a=>`<option value="${a}" ${a===_anoA?'selected':''}>${a}</option>`).join('')}</select></div></div>
    <div class="field"><label>Quinzena</label><div class="qz-row">
      <label class="qz-chip"><input type="radio" name="finQz" value="1" checked> <span>1ª quinzena <span class="qz-sub">1 ao 15</span></span></label>
      <label class="qz-chip"><input type="radio" name="finQz" value="2"> <span>2ª quinzena <span class="qz-sub">16 ao fim</span></span></label>
      <label class="qz-chip"><input type="radio" name="finQz" value="0"> <span>Mês inteiro</span></label></div></div>
    <div class="grid2"><div class="field"><label>Mecânico</label><select id="finMec"><option value="">Todos os mecânicos</option>${mecs.map(m=>`<option value="${m.id}" ${finMec===m.id?'selected':''}>${esc(m.nome)}</option>`).join('')}</select></div>
      <div class="field"><label>Situação</label><select id="finStatus">
        <option value="executado" ${finStatus==='executado'?'selected':''}>Executados (finalizados)</option>
        <option value="andamento" ${finStatus==='andamento'?'selected':''}>Aprovados (em andamento)</option>
        <option value="rejeitado" ${finStatus==='rejeitado'?'selected':''}>Rejeitados (orçamento)</option>
        <option value="todos" ${finStatus==='todos'?'selected':''}>Todos</option></select></div></div>
    <input type="hidden" id="finDe"><input type="hidden" id="finAte">
    <div class="form-actions" style="margin:8px 0 14px"><button class="btn gold" style="min-width:190px" onclick="gerarPorQuinzena()">Gerar relatório</button></div>
    <div id="finResultado"></div>`;
}
function gerarPorQuinzena(){
  const mes=parseInt(val('finQzMes'))||((hoje()).getMonth()+1);
  const ano=parseInt(val('finQzAno'))||((hoje()).getFullYear());
  const qzEl=document.querySelector('input[name=finQz]:checked'); const qz=qzEl?qzEl.value:'0';
  const mm=String(mes).padStart(2,'0'); const ult=new Date(ano,mes,0).getDate();
  let de,ate;
  if(qz==='1'){ de=`${ano}-${mm}-01`; ate=`${ano}-${mm}-15`; }
  else if(qz==='2'){ de=`${ano}-${mm}-16`; ate=`${ano}-${mm}-${String(ult).padStart(2,'0')}`; }
  else { de=`${ano}-${mm}-01`; ate=`${ano}-${mm}-${String(ult).padStart(2,'0')}`; }
  const elDe=document.getElementById('finDe'); const elAte=document.getElementById('finAte');
  if(elDe) elDe.value=de; if(elAte) elAte.value=ate;
  gerarFinanceiro();
}
function gerarFinanceiro(){
  finDe=val('finDe')||''; finAte=val('finAte')||''; finMec=val('finMec')||''; finStatus=val('finStatus')||'executado';
  const de=finDe||'0000-00-00', ate=finAte||'9999-99-99';
  const porMec={};
  state.ordens.forEach(o=>{
    const st=osStatus(o);
    if(finStatus==='todos'){ if(!['executado','andamento','rejeitado'].includes(st)) return; }
    else if(st!==finStatus) return;
    const dref = (st==='executado') ? dataFechamentoOS(o) : o.data;
    if(!dref||dref<de||dref>ate) return;
    (o.maodeobra||[]).forEach(m=>{ if(m.terc) return; const mid0=mdoMecanicoId(o,m); if(finMec && mid0!==finMec) return;
      const mec=(state.mecanicos||[]).find(x=>x.id===mid0); const key=mid0||'__sem__';
      porMec[key]=porMec[key]||{nome:mec?mec.nome:'Sem mecânico definido',perc:mec?(mec.percentual!=null?mec.percentual:50):50,total:0,itens:[]};
      const vLiq=Math.max(0,(Number(m.valor)||0)-descontoMdoLinha(o,m.id));
      porMec[key].total+=vLiq; porMec[key].itens.push({o,m,vLiq,dref}); }); });
  // Acerto do mês: comissão do mês inteiro x pagamentos (adiantamentos) já feitos ao mecânico
  const compRel=(finDe||'').slice(0,7); const acertoOk=(finStatus==='executado' && /^\d{4}-\d{2}$/.test(compRel) && (finAte||'').slice(0,7)===compRel);
  // Comissão do mês x saídas referentes a ela: adiantamentos com "Abate do fechamento de" = este mês,
  // ou, com o campo em branco, com data dentro do mês. Um pagamento feito no mês seguinte para quitar este mês entra aqui.
  function acertoMesMec(mid,perc){ const [y,mo]=compRel.split('-').map(Number); const de1=compRel+'-01', ate1=compRel+'-'+String(new Date(y,mo,0).getDate()).padStart(2,'0');
    let mdo=0; (state.ordens||[]).forEach(o=>{ if(osStatus(o)!=='executado') return; const d=dataFechamentoOS(o); if(!d||d<de1||d>ate1) return;
      (o.maodeobra||[]).forEach(m=>{ if(m.terc) return; if(mdoMecanicoId(o,m)!==mid) return; mdo+=Math.max(0,(Number(m.valor)||0)-descontoMdoLinha(o,m.id)); }); });
    const pags=(state.caixa||[]).filter(x=>x.tipo==='saida'&&x.categoria==='adiantamento'&&x.funcionario_id===mid&&x.data&&((x.competencia||x.data.slice(0,7))===compRel)).sort((a,b)=>(a.data||'').localeCompare(b.data||''));
    const receber=Math.round(mdo*perc/100*100)/100; const pago=pags.reduce((s,x)=>s+(Number(x.valor)||0),0);
    return {mdo,receber,pago,falta:Math.round((receber-pago)*100)/100,pags}; }
  function acertoHtml(a){ const nm=nomeMesComp(compRel);
    const lista=a.pags.length?a.pags.map(x=>`<div class="row click" onclick='movimentoModal("saida","${x.id}")'><div class="main"><div class="t">${fmtBR(parseISO(x.data))}${x.descricao?(' · '+esc(x.descricao)):''}</div>${x.data.slice(0,7)!==compRel?`<div class="s">pago em ${nomeMesComp(x.data.slice(0,7))}, referente a ${nm}</div>`:''}</div><span class="valor-tag">${moneyFmt(x.valor)}</span></div>`).join(''):'<div class="cx-mini" style="padding:6px 0">Nenhuma saída referente a '+nm+'.</div>';
    return `<div style="border-top:1px solid var(--line2);margin-top:10px;padding-top:8px"><div class="cx-mini" style="margin-bottom:4px"><b>Acerto de ${nm}</b> (mês inteiro)</div>
      <div class="fin-kv"><span>Comissão do mês</span><b>${moneyFmt(a.receber)}</b></div>
      <div class="fin-kv" style="color:var(--amber)"><span>Já pago (${a.pags.length})</span><b>${moneyFmt(a.pago)}</b></div>
      <div class="fin-kv"><span><b>${a.falta>=0?'Falta pagar':'Pago a mais'}</b></span><b style="color:${a.falta>=0?'var(--green)':'var(--red)'}">${moneyFmt(Math.abs(a.falta))}</b></div>
      <details style="margin-top:6px"><summary>Ver pagamentos (${a.pags.length})</summary><div class="rows" style="margin-top:8px">${lista}</div></details></div>`; }
  const box=document.getElementById('finResultado'); const keys=Object.keys(porMec);
  const rotulo=finStatus==='executado'?'executada (finalizada)':finStatus==='andamento'?'aprovada (em andamento)':finStatus==='rejeitado'?'de orçamento (rejeitada)':'(todas)';
  if(!keys.length){ box.innerHTML=`<div class="note empty-note">Nenhuma mão de obra ${rotulo} nesse período.</div>`; return; }
  let totalGeral=0, totalReceber=0, totPago=0, totFalta=0, temAcerto=false;
  const blocos=keys.sort((a,b)=>porMec[b].total-porMec[a].total).map(k=>{ const g=porMec[k]; const receber=g.total*g.perc/100; totalGeral+=g.total; totalReceber+=receber;
    const ac=(acertoOk&&k!=='__sem__')?acertoMesMec(k,Number(g.perc)||0):null; if(ac){ temAcerto=true; totPago+=ac.pago; totFalta+=ac.falta; }
    const det=g.itens.sort((a,b)=>(a.dref||'').localeCompare(b.dref||'')).map(({o,m,vLiq,dref})=>{ const v=getVeiculo(o.veiculo_id); const c=v?getCliente(v.cliente_id):null;
      return `<div class="row click" onclick='go("os","${o.id}")'><div class="main"><div class="t">${esc(m.desc||'Mão de obra')} <span class="valor-tag">${moneyFmt(vLiq)}${vLiq<(Number(m.valor)||0)?` <span class="cx-mini">(c/ desc.)</span>`:''}</span></div>
        <div class="s">${dref?fmtBR(parseISO(dref)):'—'} · ${esc(c?.nome||'')} · ${esc(v?nomeVeiculo(v):'')} ${esc(v?.placa||'')}</div></div></div>`; }).join('');
    return `<div class="panel" style="margin-bottom:10px"><div class="fin-h"><b>👨‍🔧 ${esc(g.nome)}</b><span class="badge prev">${g.perc}%</span></div>
      <div class="fin-kv"><span>Mão de obra total</span><b>${moneyFmt(g.total)}</b></div>
      <div class="fin-kv green"><span>A receber (${g.perc}%)</span><b>${moneyFmt(receber)}</b></div>
      <details style="margin-top:8px"><summary>Ver ${g.itens.length} lançamento(s)</summary><div class="rows" style="margin-top:8px">${det}</div></details>${ac?acertoHtml(ac):''}</div>`;
  }).join('');
  box.innerHTML=blocos+`<div class="os-total" style="border-top:1px solid var(--line2);margin-top:6px;padding-top:10px"><span class="l"><b>Total de mão de obra no período</b></span><span class="v"><b>${moneyFmt(totalGeral)}</b></span></div>
    <div class="os-total"><span class="l green"><b>Total a pagar aos mecânicos</b></span><span class="v green"><b>${moneyFmt(totalReceber)}</b></span></div>${temAcerto?`
    <div class="os-total"><span class="l" style="color:var(--amber)"><b>Já pago da comissão de ${nomeMesComp(compRel)}</b></span><span class="v" style="color:var(--amber)"><b>${moneyFmt(totPago)}</b></span></div>
    <div class="os-total"><span class="l"><b>Falta pagar de ${nomeMesComp(compRel)} (mês inteiro)</b></span><span class="v" style="color:${totFalta>=0?'var(--green)':'var(--red)'}"><b>${moneyFmt(totFalta)}</b></span></div>`:''}`;
}

/* ==================================================================
   AUTENTICAÇÃO (login / cadastro / aprovação)
================================================================== */
const AUTH_KEY='oficina_auth';
let usuarioAtual=null;
async function sha256hex(str){ const buf=await crypto.subtle.digest('SHA-256', new TextEncoder().encode(str)); return [...new Uint8Array(buf)].map(b=>b.toString(16).padStart(2,'0')).join(''); }
function randSalt(){ const a=new Uint8Array(16); crypto.getRandomValues(a); return [...a].map(b=>b.toString(16).padStart(2,'0')).join(''); }
async function hashSenha(senha,salt){ return sha256hex((salt||'')+'::'+(senha||'')); }
function toggleSenha(id,btn){ const i=document.getElementById(id); if(!i) return; const ver=i.type==='password'; i.type=ver?'text':'password'; if(btn) btn.textContent=ver?'🙈':'👁️'; }
function getUsuario(id){ return state.usuarios.find(u=>u.id===id); }
function usuarioPorLogin(login){ const l=(login||'').trim().toLowerCase(); return state.usuarios.find(u=>(u.login||'').toLowerCase()===l); }
const gateEl=()=>document.getElementById('authGate');
function mostrarGate(html){ const g=gateEl(); g.innerHTML=`<div class="garage"></div>`+html; g.style.display='flex'; }
function esconderGate(){ gateEl().style.display='none'; }
function authMsg(txt,pref){ const el=document.getElementById((pref||'')+'authMsg'); if(el) el.textContent=txt||''; }

// Login no servidor (functions/gestao/api/_middleware.js): a API só responde com sessão.
// Se qualquer chamada voltar 401, a sessão acabou: volta para a tela de login.
const _fetchOriginal=window.fetch.bind(window);
window.fetch=async function(entrada,opcoes){
  const r=await _fetchOriginal(entrada,opcoes);
  try{ const url=typeof entrada==='string'?entrada:((entrada&&entrada.url)||'');
    if(r.status===401&&/\/gestao\/api\//.test(url)&&!/\/gestao\/api\/auth\//.test(url)) sessaoExpirada(); }catch(e){}
  return r;
};
function sessaoExpirada(){
  if(!usuarioAtual) return;
  sessionStorage.removeItem(AUTH_KEY); usuarioAtual=null; atualizarHeaderUser(); mostrarLogin('Sua sessão terminou. Entre de novo.');
}
async function authPost(rota,corpo){
  const r=await _fetchOriginal(API+'/auth/'+rota,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(corpo||{})});
  const d=await r.json().catch(()=>({})); return {r,d};
}
async function iniciarSessao(){
  try{
    const r=await _fetchOriginal(API+'/auth/eu',{headers:{accept:'application/json'}});
    if(r.ok){ const d=await r.json(); sessionStorage.setItem(AUTH_KEY,d.usuario.id);
      if(!getUsuario(d.usuario.id)) await sincronizar();
      verificarAuth(); sincronizar(); return; }
    if(r.status===401){ sessionStorage.removeItem(AUTH_KEY); usuarioAtual=null; atualizarHeaderUser(); mostrarLogin(); return; }
  }catch(e){}
  verificarAuth(); // sem internet: usa o que já está no aparelho
}
// Senha definida no servidor (o usuário precisa já ter subido para o banco).
async function definirSenhaServidor(usuarioId,nova){
  clearTimeout(syncTimer);
  for(let i=0;i<40&&syncing;i++) await new Promise(r=>setTimeout(r,250));
  await enviarMudancas();
  const {r,d}=await authPost('senha',{usuario_id:usuarioId,nova});
  if(!r.ok) throw new Error(d.error||('http '+r.status));
}
/* Regra de senha: a mesma de functions/_lib/senha.js (o teste confere que são iguais). */
const OBVIAS = ['12345678', '123456789', '1234567890', '87654321', '11223344', '12341234', 'senha123', 'senha1234', 'senhasenha',
  'password', 'password1', 'qwerty123', 'qwertyui', 'abc12345', 'abcd1234', 'oficina1', 'oficina123', 'mudar123', 'trocar123', 'admin123', 'teste123'];

/** Devolve o motivo de a senha não servir, ou '' se serve. ctx: { login, nome } de quem vai usar. */
function problemaSenha(senha, ctx = {}) {
  const s = String(senha || '');
  if (s.length < 8) return 'A senha precisa ter pelo menos 8 caracteres.';
  const b = s.toLowerCase();
  if (/^(.)\1+$/.test(b)) return 'A senha não pode ser um caractere repetido.';
  if (OBVIAS.includes(b)) return 'Essa senha é fácil de adivinhar. Escolha outra.';
  if (/^\d+$/.test(b)) {
    const asc = '01234567890123456789', desc = '98765432109876543210';
    if (asc.includes(b) || desc.includes(b)) return 'A senha não pode ser uma sequência de números.';
  }
  const login = String(ctx.login || '').toLowerCase().trim();
  const nome = String(ctx.nome || '').toLowerCase().trim().split(/\s+/)[0] || '';
  for (const p of [login, nome]) {
    if (p.length >= 3 && (b === p || b.replace(/[\d\W_]+$/, '') === p)) return 'A senha não pode ser o seu login ou nome (nem com números no fim).';
  }
  return '';
}
/* Entrou com senha que não passaria na regra de hoje: sugere trocar (não obriga). */
function sugerirTrocarSenha(){ if(document.getElementById('overlay').classList.contains('open')) return;
  openModal(`<h3>🔑 Sua senha está fraca</h3><p class="sub">Ela é curta ou fácil de adivinhar. Para proteger o caixa e os dados dos clientes, troque por uma de pelo menos 8 caracteres, que não seja o seu nome nem uma sequência como 12345678.</p>
    <div class="form-actions"><button class="btn gold" onclick="trocarMinhaSenha()">Trocar agora</button><button class="btn ghost" onclick="closeModal()">Depois</button></div>`); }
function trocarMinhaSenha(){
  openModal(`<h3>Trocar minha senha</h3>
    <div class="field"><label>Senha atual</label><input id="tsAtual" type="password" autocomplete="current-password"></div>
    <div class="field"><label>Nova senha <span style="color:var(--muted);font-weight:400">(mínimo 8, sem o seu nome nem sequência)</span></label><input id="tsNova" type="password" autocomplete="new-password"></div>
    <div class="field"><label>Repita a nova senha</label><input id="tsNova2" type="password" autocomplete="new-password"></div>
    <div class="form-actions"><button class="btn gold" onclick="salvarMinhaSenha()">Salvar</button><button class="btn ghost" onclick="closeModal()">Cancelar</button></div>`);
}
async function salvarMinhaSenha(){
  const atual=val('tsAtual'), nova=val('tsNova');
  { const ruim=problemaSenha(nova,usuarioAtual||{}); if(ruim){ toast(ruim); return; } }
  if(nova!==val('tsNova2')){ toast('As duas senhas não conferem'); return; }
  const {r,d}=await authPost('senha',{atual,nova});
  if(!r.ok){ toast(d.error||'Não foi possível trocar a senha'); return; }
  closeModal(); toast('Senha trocada ✓');
}

function verificarAuth(){
  const id=sessionStorage.getItem(AUTH_KEY);
  const u=id?getUsuario(id):null;
  if(u && u.status==='ativo'){ usuarioAtual=u; esconderGate(); atualizarHeaderUser(); aplicarPermissoesUI(); refreshAtual(); checarPendencias(); return; }
  if(u && u.status!=='ativo'){ usuarioAtual=null; atualizarHeaderUser(); mostrarEspera(u); return; }
  usuarioAtual=null; atualizarHeaderUser(); mostrarLogin();
}
// Chamado após sincronização de fundo: NÃO redesenha a tela se o usuário está digitando ou com um formulário aberto (evita apagar o que está sendo preenchido)
function revalidarAposSync(){
  const id=sessionStorage.getItem(AUTH_KEY); const u=id?getUsuario(id):null;
  if(!u){ if(usuarioAtual){ fazerLogout(); } return; }
  if(u.status!=='ativo'){ usuarioAtual=null; atualizarHeaderUser(); mostrarEspera(u); return; }
  const trocou=!usuarioAtual||usuarioAtual.id!==u.id;
  usuarioAtual=u;
  if(trocou){ atualizarHeaderUser(); aplicarPermissoesUI(); closeModal(); refreshAtual(); return; } // outro usuário entrou neste navegador
  const overAberto=(document.getElementById('overlay')||{}).classList && document.getElementById('overlay').classList.contains('open');
  const ae=document.activeElement; const editando = ae && (ae.tagName==='INPUT'||ae.tagName==='TEXTAREA'||ae.tagName==='SELECT');
  if(overAberto || editando || modalMinimizado) return; // não redesenha enquanto edita
  const atual=(histStack[histStack.length-1]||{}).screen;
  if(['fiscal','estoque','notas_compra'].includes(atual)) return; // dados do fiscal: atualizam ao abrir a tela, não piscam a cada minuto
  if(atual==='financeiro' && finAtiva==='relatorio') return; // relatório gerado fica parado na tela; "Gerar relatório" já usa os dados novos
  refreshAtual();
}
let pendJaMostrada=false;
function checarPendencias(){
  if(!ehAdmin()||pendJaMostrada) return;
  const pend=state.usuarios.filter(u=>u.status==='pendente');
  const resets=state.usuarios.filter(u=>u.reset);
  if(!pend.length && !resets.length) return;
  pendJaMostrada=true;
  const linhaP=u=>`<div class="row"><div class="main"><div class="t">${esc(u.nome)} <span class="badge st-pendente">novo cadastro</span></div><div class="s">login: ${esc(u.login||'—')}${u.email?(' · '+esc(u.email)):''}</div></div>
    <div class="acts"><button class="btn sm green" onclick='pendLiberar("${u.id}")'>Liberar</button><button class="btn sm danger" onclick='pendExcluir("${u.id}")'>Recusar</button></div></div>`;
  const linhaR=u=>`<div class="row"><div class="main"><div class="t">${esc(u.nome)} <span class="badge st-pendente">pediu nova senha</span></div><div class="s">login: ${esc(u.login||'—')}</div></div>
    <div class="acts"><button class="btn sm ghost" onclick='adminRedefinirSenha("${u.id}")'>Redefinir senha</button></div></div>`;
  openModal(`<h3>Pendências para liberar</h3><p class="sub">Cadastros novos e pedidos de senha aguardando você.</p>
    ${pend.length?`<div class="section-label">Novos cadastros (${pend.length})</div><div class="rows">${pend.map(linhaP).join('')}</div>`:''}
    ${resets.length?`<div class="section-label">Pedidos de senha (${resets.length})</div><div class="rows">${resets.map(linhaR).join('')}</div>`:''}
    <div class="form-actions" style="margin-top:14px"><button class="btn gold" onclick="closeModal()">Fechar</button></div>`);
}
function pendLiberar(id){ const u=getUsuario(id); if(!u) return; u.status='ativo'; u.perms=u.perms||permsPadrao(); u.atualizado=Date.now(); salvar(); toast(u.nome+' liberado'); pendJaMostrada=false; checarPendencias(); if(document.querySelector('[data-screen="equipe"].active')) renderUsuariosAdmin(); }
function pendExcluir(id){ const u=getUsuario(id); if(!u) return; state.usuarios=state.usuarios.filter(x=>x.id!==id); salvar(); toast('Cadastro recusado'); pendJaMostrada=false; checarPendencias(); }
function mostrarLogin(msg){
  mostrarGate(`<div class="auth-card">
    <div class="logo">3M</div><h2>Gestão da Oficina</h2><p class="sub">Acesso restrito · Centro Automotivo</p>
    <div class="field"><label>Usuário (login)</label><input id="authLogin" autocomplete="username" placeholder="seu login"></div>
    <div class="field"><label>Senha</label><div class="pass-wrap"><input id="authSenha" type="password" autocomplete="current-password" placeholder="sua senha" onkeydown="if(event.key==='Enter')fazerLogin()"><button type="button" class="pass-eye" onclick="toggleSenha('authSenha',this)" aria-label="Ver senha">👁️</button></div></div>
    <div class="auth-msg" id="authMsg">${msg?esc(msg):''}</div>
    <button class="btn gold" onclick="fazerLogin()">Entrar</button>
    <div class="auth-alt"><a onclick="mostrarReset()">Esqueci minha senha</a></div>
    <div class="auth-alt">Não tem acesso? <a onclick="mostrarCadastro()">Cadastre-se</a></div>
    ${appInstalado()?'':'<button type="button" class="inst-btn" onclick="instalarApp()">📲 Instalar app no celular</button>'}
  </div>`);
}
// Esqueci a senha: só pede. Quem define a nova é o administrador (Equipe → Redefinir senha).
function mostrarReset(){
  mostrarGate(`<div class="auth-card">
    <div class="logo">3M</div><h2>Esqueci minha senha</h2><p class="sub">Informe seu login. O responsável pela oficina vai definir uma nova senha para você.</p>
    <div class="field"><label>Seu login ou e-mail</label><input id="resLogin" placeholder="login ou e-mail" onkeydown="if(event.key==='Enter')fazerReset()"></div>
    <div class="auth-msg" id="resauthMsg" style="color:var(--muted)"></div>
    <button class="btn gold" onclick="fazerReset()">Pedir nova senha</button>
    <div class="auth-alt"><a onclick="mostrarLogin()">Voltar ao login</a></div>
  </div>`);
}
async function fazerReset(){
  const login=(val('resLogin')||'').trim();
  if(!login){ authMsg('Informe seu login','res'); return; }
  try{ await authPost('pedir_senha',{login}); }catch(e){}
  authMsg('✅ Pedido enviado. Avise o responsável: ele define a nova senha e te passa.','res');
}
function mostrarCadastro(){
  mostrarGate(`<div class="auth-card">
    <div class="logo">3M</div><h2>Criar acesso</h2><p class="sub">Seu cadastro passa por aprovação do responsável</p>
    <div class="field"><label>Seu nome</label><input id="regNome" placeholder="Nome completo"></div>
    <div class="field"><label>Usuário (login)</label><input id="regLogin" placeholder="ex: joao"></div>
    <div class="field"><label>E-mail</label><input id="regEmail" placeholder="voce@email.com"></div>
    <div class="field"><label>Senha</label><div class="pass-wrap"><input id="regSenha" type="password" placeholder="crie uma senha (mínimo 8)"><button type="button" class="pass-eye" onclick="toggleSenha('regSenha',this)" aria-label="Ver senha">👁️</button></div></div>
    <div class="auth-msg" id="regauthMsg"></div>
    <button class="btn gold" onclick="fazerCadastro()">Cadastrar</button>
    <div class="auth-alt">Já tem acesso? <a onclick="mostrarLogin()">Entrar</a></div>
  </div>`);
}
function mostrarEspera(u){
  const bloqueado = u.status==='bloqueado';
  mostrarGate(`<div class="auth-card auth-espera">
    <div class="ico">${bloqueado?'🔒':'⏳'}</div>
    <h2>${bloqueado?'Acesso bloqueado':'Aguardando liberação'}</h2>
    <p class="sub">Olá, ${esc(u.nome||'')}. ${bloqueado?'Seu acesso está desativado. Fale com o responsável da oficina.':'Seu cadastro foi enviado! O responsável precisa liberar seu acesso. Assim que liberar, é só entrar.'}</p>
    <button class="btn gold" onclick="mostrarLogin()">Já fui liberado — entrar</button>
    <div class="auth-alt"><a onclick="fazerLogout()">Sair / trocar de usuário</a></div>
  </div>`);
}
async function entrouNoServidor(usuario){
  sessionStorage.setItem(AUTH_KEY,usuario.id);
  await sincronizar();
  usuarioAtual=getUsuario(usuario.id)||usuario; esconderGate(); atualizarHeaderUser(); aplicarPermissoesUI(); refreshAtual(); checarPendencias();
}
async function fazerLogin(){
  const login=val('authLogin').trim(), senha=val('authSenha');
  if(!login||!senha){ authMsg('Preencha usuário e senha'); return; }
  authMsg('Entrando…');
  try{
    const {r,d}=await authPost('login',{login,senha});
    if(d.espera){ mostrarEspera(d.usuario); return; }
    if(!r.ok||!d.ok){ authMsg(d.error||'Não foi possível entrar'); return; }
    await entrouNoServidor(d.usuario);
    if(d.usuario&&d.usuario.trocar_senha) setTimeout(sugerirTrocarSenha,1200);
  }catch(e){ authMsg('Sem conexão com o servidor. Tente de novo.'); }
}
async function fazerCadastro(){
  const nome=val('regNome').trim(), login=val('regLogin').trim(), senha=val('regSenha');
  if(!nome||!login||!senha){ authMsg('Preencha nome, login e senha','reg'); return; }
  { const ruim=problemaSenha(senha,{login,nome}); if(ruim){ authMsg(ruim,'reg'); return; } }
  try{
    const {r,d}=await authPost('cadastro',{nome,login,email:val('regEmail').trim(),senha});
    if(d.espera){ mostrarEspera(d.usuario); return; }
    if(!r.ok||!d.ok){ authMsg(d.error||'Não foi possível cadastrar','reg'); return; }
    await entrouNoServidor(d.usuario); toast('Bem-vindo! Você é o administrador.');
  }catch(e){ authMsg('Sem conexão com o servidor. Tente de novo.','reg'); }
}
async function fazerLogout(){
  try{ if(syncAgendado){ clearTimeout(syncTimer); await enviarMudancas(); } }catch(e){}
  try{ await _fetchOriginal(API+'/auth/sair',{method:'POST'}); }catch(e){}
  try{ localStorage.removeItem(CACHE_KEY); }catch(e){} // dados da oficina não ficam no aparelho depois de sair
  try{ closeModal(); }catch(e){}
  sessionStorage.removeItem(AUTH_KEY); usuarioAtual=null; pendJaMostrada=false; if(inatividadeTimer) clearTimeout(inatividadeTimer); document.body.classList.remove('sem-valores'); atualizarHeaderUser(); mostrarLogin(); }
function atualizarHeaderUser(){
  const wrap=document.getElementById('userWrap'); if(!wrap) return;
  fecharMenuUsuario();
  const bb=document.getElementById('buscaBtn');
  if(!usuarioAtual){ wrap.hidden=true; if(bb) bb.hidden=true; return; }
  wrap.hidden=false; if(bb) bb.hidden=false;
  const partes=String(usuarioAtual.nome||'?').trim().split(/\s+/);
  document.getElementById('userIni').textContent=(partes[0][0]||'?').toUpperCase();
  const pid=usuarioAtual.papel==='admin'?'admin':(usuarioAtual.perfil||perfilPadraoLegado(usuarioAtual)); const pf=getPerfil(pid);
  const sync=document.getElementById('syncDot');
  document.getElementById('userMenu').innerHTML=`<div class="um-head"><div class="um-nome">${esc(usuarioAtual.nome||'')}</div>
      <div class="um-sub">${esc(pf?pf.nome:(usuarioAtual.papel==='admin'?'Administrador':'Acesso'))}${usuarioAtual.login?' · '+esc(usuarioAtual.login):''}</div>
      <div class="um-sync"><i id="userSyncCor" style="background:${sync?sync.style.background||'':''}"></i><span id="userSyncTxt">${esc(sync?sync.title:'')}</span></div></div>
    <button type="button" role="menuitem" onclick="fecharMenuUsuario(); trocarMinhaSenha()">🔑 Trocar minha senha</button>
    <button type="button" role="menuitem" class="inst-item" onclick="fecharMenuUsuario(); instalarApp()">📲 Instalar o app neste aparelho</button>
    <button type="button" role="menuitem" class="um-sair" onclick="fecharMenuUsuario(); fazerLogout()">Sair</button>`;
  if(appInstalado()) esconderInstalar();
}
function alternarMenuUsuario(ev){ if(ev) ev.stopPropagation(); const m=document.getElementById('userMenu'); if(!m) return; if(m.hidden) abrirMenuUsuario(); else fecharMenuUsuario(); }
function abrirMenuUsuario(){ const m=document.getElementById('userMenu'), b=document.getElementById('userBtn'); if(!m) return;
  m.hidden=false; b.setAttribute('aria-expanded','true'); const p=m.querySelector('button'); if(p) p.focus(); }
function fecharMenuUsuario(){ const m=document.getElementById('userMenu'), b=document.getElementById('userBtn'); if(!m||m.hidden) return;
  m.hidden=true; if(b) b.setAttribute('aria-expanded','false'); }
document.addEventListener('click',e=>{ const w=document.getElementById('userWrap'); if(w&&!w.contains(e.target)) fecharMenuUsuario(); });
document.addEventListener('keydown',e=>{ if(e.key==='Escape'){ const m=document.getElementById('userMenu'); if(m&&!m.hidden){ fecharMenuUsuario(); const b=document.getElementById('userBtn'); if(b) b.focus(); } } });

/* ---- Painel de usuários (só admin, dentro de Ajustes) ---- */
function ehAdmin(){ return usuarioAtual && usuarioAtual.papel==='admin'; }
function renderUsuariosAdmin(){
  const box=document.getElementById('usuariosAdmin'); if(!box) return;
  if(!ehAdmin()){ box.innerHTML='<div class="note empty-note">Apenas administradores.</div>'; return; }
  const badge=s=>`<span class="badge st-${s}">${s==='ativo'?'Ativo':s==='pendente'?'Pendente':'Bloqueado'}</span>`;
  const rows=state.usuarios.slice().sort((a,b)=>((a.status==='pendente')?-1:0)-((b.status==='pendente')?-1:0)||a.nome.localeCompare(b.nome)).map(u=>{
    const eu=usuarioAtual&&u.id===usuarioAtual.id;
    const pid=u.papel==='admin'?'admin':(u.perfil||perfilPadraoLegado(u)); const pp=getPerfil(pid);
    const perfBadge=pp?`<span class="badge" style="border-color:var(--gold);color:var(--gold)">${pp.icone||''} ${esc(pp.nome)}</span>`:'';
    return `<div class="row" style="flex-wrap:wrap; gap:8px"><div class="main"><div class="t">${esc(u.nome)} ${badge(u.status)} ${perfBadge}${u.mecanico_id?' <span class="badge" style="border-color:var(--green);color:var(--green)">mecânico</span>':''}${u.reset?' <span class="badge st-pendente">pediu senha</span>':''}${Number(u.senha_fraca)===1?' <span class="badge st-pendente" title="Entrou com senha curta ou fácil; o sistema sugere trocar">senha fraca</span>':''}</div>
      <div class="s">login: ${esc(u.login||'—')}${u.email?(' · '+esc(u.email)):''}${eu?' · (você)':''}</div></div>
      <div class="acts">
        <button class="switch ${u.status==='ativo'?'on':''}" title="${u.status==='ativo'?'Inativar':'Ativar'}" ${eu?'disabled style="opacity:.4"':''} onclick='adminToggle("${u.id}")'></button>
        <button class="btn sm gold" ${eu?'disabled style="opacity:.4"':''} onclick='adminPerfilUsuario("${u.id}")'>Perfil</button>
        <button class="btn sm ghost" onclick='adminVincularMec("${u.id}")'>Mecânico</button>
        <button class="btn sm ghost" onclick='adminRedefinirSenha("${u.id}")'>${u.reset?'Redefinir ⚠':'Redefinir senha'}</button>
        <button class="btn sm danger" ${eu?'disabled style="opacity:.4"':''} onclick='adminExcluir("${u.id}")'>Excluir</button>
      </div></div>`;
  }).join('');
  box.innerHTML=`<div class="section-label"><span>Usuários (acesso ao sistema)</span><button class="btn sm gold" onclick="adminCadastrar()">+ Cadastrar</button></div>
    <div class="hint">Botão verde = liga/desliga o acesso. <b>Perfil</b> define o que a pessoa vê e faz (edite os perfis na aba <b>Perfis</b>). <b>Mecânico</b> vincula à comissão. Você é o Administrador Geral e não pode se rebaixar.</div>
    <div class="rows">${rows||emptyState('Nenhum usuário','')}</div>`;
}
function adminPerfilUsuario(id){ const u=getUsuario(id); if(!u) return; if(usuarioAtual&&u.id===usuarioAtual.id){ toast('Você não pode alterar o próprio perfil'); return; }
  const atual=u.papel==='admin'?'admin':(u.perfil||perfilPadraoLegado(u));
  openModal(`<h3>Perfil de ${esc(u.nome)}</h3><p class="sub">Escolha o que essa pessoa pode acessar.</p>
    <div class="field"><label>Perfil de acesso</label><select id="upPerfil">${getPerfis().map(p=>`<option value="${p.id}" ${p.id===atual?'selected':''}>${p.icone||''} ${esc(p.nome)}</option>`).join('')}</select></div>
    <div class="hint">Para editar o que cada perfil enxerga, use a aba <b>Perfis</b>. Se escolher <b>Mecânico</b>, lembre de vincular a pessoa ao mecânico dela (botão "Mecânico").</div>
    <div class="form-actions"><button class="btn gold" onclick='salvarPerfilUsuario("${id}")'>Salvar</button><button class="btn ghost" onclick="descartarModal()">Cancelar</button></div>`);
}
function salvarPerfilUsuario(id){ const u=getUsuario(id); if(!u) return; const perfil=val('upPerfil')||'atendente'; const pf=getPerfil(perfil);
  u.perfil=perfil; u.papel=(perfil==='admin')?'admin':'operador'; if(pf) u.modo_mec=(pf.flags.modo_mec?'1':'0'); u.atualizado=Date.now();
  salvar(); closeModal(); renderUsuariosAdmin(); toast('Perfil atualizado ✓'); }
function adminToggle(id){ const u=getUsuario(id); if(!u) return; if(usuarioAtual&&u.id===usuarioAtual.id){ toast('Você não pode alterar o próprio acesso'); return; }
  u.status = u.status==='ativo'?'bloqueado':'ativo'; u.atualizado=Date.now(); salvar(); renderUsuariosAdmin(); toast(u.status==='ativo'?'Acesso liberado':'Acesso inativado'); }
function adminExcluir(id){ const u=getUsuario(id); if(!u) return; if(usuarioAtual&&u.id===usuarioAtual.id){ toast('Você não pode se excluir'); return; }
  confirmar('Excluir o acesso de '+u.nome+'? (não afeta clientes, veículos ou ordens)', function(){ state.usuarios=state.usuarios.filter(x=>x.id!==id); salvar(); renderUsuariosAdmin(); toast('Usuário excluído'); }); }
function adminCadastrar(){
  openModal(`<h3>Cadastrar usuário</h3><p class="sub">Criado já liberado (ativo).</p>
    <div class="field"><label>Nome</label><input id="nuNome" placeholder="Nome"></div>
    <div class="grid2"><div class="field"><label>Login</label><input id="nuLogin" placeholder="ex: maria"></div>
      <div class="field"><label>E-mail</label><input id="nuEmail" placeholder="maria@email.com"></div></div>
    <div class="grid2"><div class="field"><label>Senha</label><input id="nuSenha" type="password" placeholder="senha"></div>
      <div class="field"><label>Perfil de acesso</label><select id="nuPerfil">${getPerfis().map(p=>`<option value="${p.id}" ${p.id==='atendente'?'selected':''}>${p.icone||''} ${esc(p.nome)}</option>`).join('')}</select></div></div>
    <div class="field"><label>Vincular a um mecânico (para comissão)</label><select id="nuMec"><option value="">— não é mecânico —</option>${mecanicosAtivos().map(m=>`<option value="${m.id}">${esc(m.nome)}</option>`).join('')}</select>
      <div class="hint" style="margin-bottom:0">O <b>perfil</b> define o que a pessoa vê e faz. Vincule ao mecânico se ela ganha comissão de mão de obra (necessário para o perfil Mecânico ver só as OS dela).</div></div>
    <div class="form-actions"><button class="btn gold" onclick="salvarNovoUsuario()">Salvar</button><button class="btn ghost" onclick="descartarModal()">Cancelar</button></div>`);
}
async function salvarNovoUsuario(){
  const nome=val('nuNome').trim(), login=val('nuLogin').trim(), senha=val('nuSenha');
  if(!nome||!login||!senha){ toast('Preencha nome, login e senha'); return; }
  if(usuarioPorLogin(login)){ toast('Esse login já existe'); return; }
  { const ruim=problemaSenha(senha,{login,nome}); if(ruim){ toast(ruim); return; } }
  const mecId=val('nuMec')||''; const novoId=uid();
  const perfil=val('nuPerfil')||'atendente'; const pf=getPerfil(perfil);
  state.usuarios.push({id:novoId,nome,login,email:val('nuEmail').trim(),status:'ativo',papel:(perfil==='admin'?'admin':'operador'),perfil,perms:permsPadrao(),reset:'',mecanico_id:mecId,modo_mec:((pf&&pf.flags.modo_mec)?'1':'0'),criado:Date.now()});
  salvar(); closeModal(); renderUsuariosAdmin();
  try{ await definirSenhaServidor(novoId,senha); toast('Usuário cadastrado'); }
  catch(e){ avisar('Usuário criado, mas a senha não foi gravada: '+e.message+'\nUse "Redefinir senha" nele.'); }
}
function adminPermissoes(id){
  const u=getUsuario(id); if(!u) return; const p=u.perms||permsPadrao();
  openModal(`<h3>Permissões — ${esc(u.nome)}</h3><p class="sub">Marque o que este usuário pode fazer.</p>
    ${PERMS.map(([k,r])=>`<label class="ent-row ${p[k]?'on':''}" style="grid-template-columns:22px 1fr" data-perm="${k}"><input type="checkbox" ${p[k]?'checked':''} onchange="this.closest('.ent-row').classList.toggle('on',this.checked)"><span class="en">${r}</span></label>`).join('')}
    <div class="form-actions" style="margin-top:12px"><button class="btn gold" onclick='salvarPermissoes("${id}")'>Salvar permissões</button><button class="btn ghost" onclick="descartarModal()">Cancelar</button></div>`);
}
function salvarPermissoes(id){
  const u=getUsuario(id); if(!u) return; const p={};
  document.querySelectorAll('#modal .ent-row[data-perm]').forEach(el=>{ p[el.dataset.perm]=el.querySelector('input').checked; });
  u.perms=p; u.atualizado=Date.now(); salvar(); closeModal(); renderUsuariosAdmin();
  if(usuarioAtual&&usuarioAtual.id===id) aplicarPermissoesUI();
  toast('Permissões salvas');
}
function adminVincularMec(id){ const u=getUsuario(id); if(!u) return;
  openModal(`<h3>Mecânico / comissão — ${esc(u.nome)}</h3><p class="sub">Vincule para a comissão de mão de obra dele ser calculada. O "modo mecânico" (visão simplificada) é opcional.</p>
    <div class="field"><label>Mecânico (para comissão)</label><select id="vmMec"><option value="">— não é mecânico —</option>${mecanicosAtivos().map(m=>`<option value="${m.id}" ${u.mecanico_id===m.id?'selected':''}>${esc(m.nome)}</option>`).join('')}</select></div>
    <label class="ent-row ${modoMecRestrito(u.modo_mec)?'on':''}" style="grid-template-columns:22px 1fr" data-mm><input type="checkbox" id="vmModo" ${modoMecRestrito(u.modo_mec)?'checked':''} onchange="this.closest('.ent-row').classList.toggle('on',this.checked)"><span class="en">Modo mecânico simplificado (vê só as OS dele, sem valores). <b>Desmarque</b> se ele também é gestor/atendente e precisa do acesso completo.</span></label>
    <div class="hint">Se desmarcar, o acesso dele passa a seguir as <b>Permissões</b> normais (botão Permissões), mesmo sendo mecânico.</div>
    <div class="form-actions"><button class="btn gold" onclick='salvarVincMec("${id}")'>Salvar</button><button class="btn ghost" onclick="descartarModal()">Cancelar</button></div>`);
}
function salvarVincMec(id){ const u=getUsuario(id); if(!u) return; const mid=val('vmMec')||''; const modo=document.getElementById('vmModo'); u.mecanico_id=mid; u.modo_mec = mid ? ((modo && modo.checked)?'1':'0') : '0'; u.atualizado=Date.now();
  salvar(); closeModal(); renderUsuariosAdmin(); if(usuarioAtual&&usuarioAtual.id===id) aplicarPermissoesUI(); toast('Vínculo atualizado'); }
async function adminRedefinirSenha(id){
  const u=getUsuario(id); if(!u) return;
  const nova=await pedirTexto('Nova senha para '+u.nome+'.\nPelo menos 8 caracteres, sem o nome nem sequência (ex.: 12345678).',{titulo:'Redefinir senha',tipo:'password',ok:'Salvar senha'}); if(nova==null||!nova.trim()) return;
  { const ruim=problemaSenha(nova.trim(),u); if(ruim){ avisar(ruim); return; } }
  try{ await definirSenhaServidor(id,nova.trim()); u.reset=''; renderUsuariosAdmin(); toast('Senha redefinida'); }
  catch(e){ avisar('Não foi possível redefinir: '+e.message); }
}

/* boot */
montarNav(); renderPainel(); iniciarSessao();
window.addEventListener('focus', ()=>{ if(!syncing) sincronizar(); });
setInterval(()=>{ if(!syncing && document.visibilityState==='visible') sincronizar(); }, 60000);

/* app no celular (PWA): registra o service worker e o botão "Instalar app" (topo e tela de login) */
if('serviceWorker' in navigator) window.addEventListener('load', ()=>{ navigator.serviceWorker.register('/gestao/sw.js',{scope:'/gestao/'}).catch(()=>{}); });
var promptInstalar=null;
function appInstalado(){ return !!((window.matchMedia&&matchMedia('(display-mode: standalone)').matches) || navigator.standalone); }
function ehIOS(){ return /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints>1); }
function navegadorInterno(){ return /FBAN|FBAV|FB_IAB|Instagram|WhatsApp|Line\/|; wv\)/i.test(navigator.userAgent); }
function esconderInstalar(){ document.querySelectorAll('.inst-btn,.inst-item').forEach(b=>b.style.display='none'); }
if(appInstalado()) esconderInstalar();
window.addEventListener('beforeinstallprompt', ev=>{ ev.preventDefault(); promptInstalar=ev; });
window.addEventListener('appinstalled', ()=>{ promptInstalar=null; esconderInstalar(); fecharInstalar(); toast('App instalado! Procure o ícone 3M na tela inicial'); });
async function instalarApp(){
  if(promptInstalar){ const p=promptInstalar; promptInstalar=null; p.prompt(); try{ const r=await p.userChoice; if(r&&r.outcome==='accepted') esconderInstalar(); }catch(e){} return; }
  const passo=(n,html)=>`<div style="display:flex;gap:12px;align-items:flex-start;margin:0 0 14px"><div style="flex:none;width:30px;height:30px;border-radius:50%;background:var(--gold);color:#14161A;font-weight:800;display:grid;place-items:center">${n}</div><div style="padding-top:4px;line-height:1.45">${html}</div></div>`;
  const chip=t=>`<span style="display:inline-flex;align-items:center;gap:6px;background:#2c3038;border:1px solid var(--line2);border-radius:8px;padding:2px 9px;font-weight:700;white-space:nowrap">${t}</span>`;
  const icoShare=`<svg width="16" height="18" viewBox="0 0 16 18" fill="none" stroke="#5B93E0" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M8 11V1M4.5 4.5 8 1l3.5 3.5"/><path d="M5 7H2.5v9.5h11V7H11"/></svg>`;
  const icoMais=`<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="#5B93E0" stroke-width="1.8" stroke-linejoin="round"><rect x="1.5" y="1.5" width="13" height="13" rx="3"/><path d="M8 5v6M5 8h6" stroke-linecap="round"/></svg>`;
  const linkBtn=`<button class="btn" style="width:100%;margin-top:4px" onclick="copiarTexto('https://www.3mcentroautomotivo.com.br/gestao/')">📋 Copiar o endereço do app</button>`;
  let corpo;
  if(ehIOS()){
    if(navegadorInterno() || /CriOS|FxiOS|EdgiOS|OPiOS|GSA\//.test(navigator.userAgent)){
      corpo=`<div style="background:var(--amber-bg);border:1px solid var(--amber);border-radius:12px;padding:12px 14px;margin-bottom:16px">⚠️ No iPhone, só o <b>Safari</b> consegue instalar o app. Você está em outro navegador${navegadorInterno()?' (dentro do WhatsApp/Instagram)':''}.</div>
        ${passo(1,'Toque no botão abaixo para copiar o endereço.')}${passo(2,'Abra o <b>Safari</b> (a bússola azul), cole o endereço na barra e entre.')}${passo(3,'No Safari, toque de novo em '+chip('📲 Instalar app')+' e siga o passo a passo.')}${linkBtn}`;
    } else {
      corpo=`${passo(1,'Toque no botão '+chip(icoShare+' Compartilhar')+' do Safari.<div style="color:var(--muted);font-size:var(--fs-base);margin-top:4px">Fica na barra de baixo (ou no topo, no iPad). Se não aparecer, toque em '+chip('⋯')+' ao lado do endereço e depois em Compartilhar.</div>')}
        ${passo(2,'Role a lista para baixo e toque em '+chip(icoMais+' Adicionar à Tela de Início')+'.<div style="color:var(--muted);font-size:var(--fs-base);margin-top:4px">Não achou? No fim da lista, toque em “Editar Ações” e ative essa opção.</div>')}
        ${passo(3,'Toque em '+chip('Adicionar')+' no canto superior direito.')}
        ${passo(4,'Pronto! Abra pelo ícone <b>Oficina 3M</b> na tela inicial.')}`;
    }
  } else if(navegadorInterno()){
    corpo=`<div style="background:var(--amber-bg);border:1px solid var(--amber);border-radius:12px;padding:12px 14px;margin-bottom:16px">⚠️ Você abriu o sistema dentro de outro aplicativo (WhatsApp/Instagram). Por aqui não dá para instalar.</div>
      ${passo(1,'Toque em '+chip('⋮')+' no canto da tela e escolha “Abrir no Chrome” (ou “Abrir no navegador”).')}${passo(2,'No Chrome, toque de novo em '+chip('📲 Instalar app')+'.')}${linkBtn}`;
  } else if(/Android/i.test(navigator.userAgent)){
    corpo=`${passo(1,'Toque em '+chip('⋮')+' no canto superior direito do Chrome.')}${passo(2,'Escolha '+chip('Instalar app')+' ou '+chip('Adicionar à tela inicial')+'.')}${passo(3,'Confirme em '+chip('Instalar')+'. O ícone <b>Oficina 3M</b> aparece na tela inicial.')}`;
  } else {
    corpo=`${passo(1,'No Chrome ou Edge, clique no ícone de instalar no fim da barra de endereço (um monitor com seta) ou no menu '+chip('⋮')+' → “Instalar Gestão da Oficina”.')}${passo(2,'No celular, abra este endereço e toque em '+chip('📲 Instalar app')+'.')}${linkBtn}`;
  }
  fecharInstalar();
  const o=document.createElement('div'); o.id='instOverlay';
  o.style.cssText='position:fixed;inset:0;z-index:400;background:rgba(6,7,9,.78);backdrop-filter:blur(3px);display:flex;align-items:flex-end;justify-content:center;padding:12px';
  o.innerHTML=`<div style="width:100%;max-width:440px;max-height:92vh;overflow:auto;background:var(--panel);border:1px solid var(--line2);border-radius:18px;padding:20px 18px calc(18px + env(safe-area-inset-bottom,0))">
    <div style="display:flex;align-items:center;gap:12px;margin-bottom:16px"><img src="/gestao/icones/icone-192.png" alt="" style="width:46px;height:46px;border-radius:11px"><div><div style="font-family:var(--disp);font-weight:700;font-size:var(--fs-3xl);line-height:1.1">Instalar o app Oficina 3M</div><div style="color:var(--muted);font-size:var(--fs-base)">Fica com ícone na tela inicial, igual a um aplicativo</div></div></div>
    ${corpo}<button class="btn gold" style="width:100%;margin-top:8px" onclick="fecharInstalar()">Fechar</button></div>`;
  o.addEventListener('click', e=>{ if(e.target===o) fecharInstalar(); });
  document.body.appendChild(o);
}
function fecharInstalar(){ const o=document.getElementById('instOverlay'); if(o) o.remove(); }
