/* Contas de dinheiro da OS: valor digitado, centavos, peças, mão de obra, desconto, total, lucro, pago e restante.
   Faz parte do /gestao (gestao/index.html carrega contas.js e depois app.js, nessa ordem).
   Os testes (scripts/testes) leem estes arquivos; o pre-push não publica se algum falhar. */
// Valor digitado → número. "1.500" é mil e quinhentos (ponto de milhar, como se escreve no Brasil); "1.5" e "42.50" continuam decimais.
function moneyParse(s){ if(s==null||s==='') return 0; if(typeof s==='number') return isFinite(s)?s:0; s=(''+s).replace(/[^\d,.-]/g,'');
  if(s.includes(',')) s=s.replace(/\./g,'').replace(',','.'); else if(/^-?\d{1,3}(\.\d{3})+$/.test(s)) s=s.replace(/\./g,''); return parseFloat(s)||0; }
// Arredonda para centavos sem o erro do computador (1,005 → 1,01; 0,1 + 0,2 → 0,30).
function r2(n){ n=Number(n)||0; const sinal=n<0?-1:1; return sinal*Math.round(Math.abs(n)*100+1e-7)/100; }
function moneyFmt(n){ return (Number(n)||0).toLocaleString('pt-BR',{style:'currency',currency:'BRL'}); }

function getCliente(id){ return state.clientes.find(c=>c.id===id); }
function getVeiculo(id){ return state.veiculos.find(v=>v.id===id); }
function getRegra(id){ return state.regras.find(r=>r.id===id); }
function getOS(id){ return state.ordens.find(o=>o.id===id); }
function veiculosDe(cid){ return state.veiculos.filter(v=>v.cliente_id===cid); }
function ordensDe(vid){ return state.ordens.filter(o=>o.veiculo_id===vid).sort((a,b)=>b.data.localeCompare(a.data)); }
function nomeVeiculo(v){ return (v.modelo||'Veículo')+(v.ano?(' '+v.ano):''); }
function pecasTotal(o){ return r2((o.itens||[]).reduce((s,i)=>s+(Number(i.valor)||0)*(Number(i.qtde)||1),0)); }
function pecasCusto(o){ return r2((o.itens||[]).reduce((s,i)=>s+(Number(i.custo)||0)*(Number(i.qtde)||1),0)); }
function markupPecasOS(o){ const c=pecasCusto(o); const v=pecasTotal(o); return c>0?Math.round(((v-c)/c)*100):0; }
// Margem de lucro sobre a venda das peças: de cada R$ 100 vendidos em peças, quanto sobra depois do custo.
function margemPecasOS(o){ const c=pecasCusto(o); const v=pecasTotal(o); return (c>0&&v>0)?Math.round(((v-c)/v)*100):0; }
// Mão de obra terceirizada (alinhamento, retífica…): o cliente paga como serviço, a oficina paga o prestador.
// Não gera comissão de mecânico e o valor pago sai do lucro da OS.
function tercCusto(o){ return r2((o.maodeobra||[]).filter(m=>m.terc).reduce((s,m)=>s+(Number(m.custo)||0),0)); }
function mdoMecanicoId(o,m){ return m.terc?'':(m.mecanico_id||o.mecanico_id||''); }
function osMdoProprio(o){ return r2((o.maodeobra||[]).filter(m=>!m.terc).reduce((s,m)=>s+(Number(m.valor)||0),0)); }
function osLucro(o){ return r2(osTotal(o)-pecasCusto(o)-tercCusto(o)); }
function osLucroPct(o){ const t=osTotal(o); return t>0?Math.round((osLucro(o)/t)*100):0; }
function itemLucro(i){ return r2(((Number(i.valor)||0)-(Number(i.custo)||0))*(Number(i.qtde)||1)); }
function osMdoTotal(o){ return r2((o.maodeobra||[]).reduce((s,m)=>s+(Number(m.valor)||0),0)); }
function descontoTotal(o){ return r2((o.descontos||[]).reduce((s,d)=>s+(Number(d.valor)||0),0)); }
function descontoMdoLinha(o,mid){ return r2((o.descontos||[]).filter(d=>d.tipo==='mdo'&&d.ref===mid).reduce((s,d)=>s+(Number(d.valor)||0),0)); }
function osTotalBruto(o){ return r2(pecasTotal(o)+osMdoTotal(o)); }
function osTotal(o){ return Math.max(0, r2(osTotalBruto(o)-descontoTotal(o))); }
function osStatus(o){ return o.status||'aguardando'; }
const OS_FASES={agendamento:{lbl:'Agendamento',cor:'#7db4e6'},aguardando:{lbl:'Aguardando orçamento',cor:'#E8B23A'},andamento:{lbl:'Em andamento',cor:'#48B98A'},liberado:{lbl:'Carro liberado',cor:'#3FB6C4'},executado:{lbl:'Executado',cor:'#48B98A'},rejeitado:{lbl:'Rejeitado',cor:'#E5675C'},faltou:{lbl:'Não compareceu',cor:'#E5675C'}};
function faseLabel(s){ return (OS_FASES[s]||{}).lbl||s; }
function faseCor(s){ return (OS_FASES[s]||{}).cor||'#9AA3AF'; }
function osExecutada(o){ return ['andamento','liberado','executado'].includes(osStatus(o)); }
function pagamentosOS(oid){ return (state.caixa||[]).filter(m=>m.ordem_id===oid && m.tipo==='entrada'); }
function pagoOS(oid){ return r2(pagamentosOS(oid).reduce((s,m)=>s+(Number(m.valor)||0),0)); }
function restanteOS(o){ return Math.max(0, r2(osTotal(o)-pagoOS(o.id))); }
