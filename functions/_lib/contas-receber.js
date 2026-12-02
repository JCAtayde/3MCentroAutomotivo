/**
 * Boletos a receber: de uma OS (com ou sem nota) ou avulsos, de um cliente. Só lê as notas emitidas; não mexe na emissão.
 * O sistema sugere as parcelas; só entram em "Boletos a receber" depois do ok, sempre em aberto.
 *  - A pessoa confere e muda o valor de cada BOLETO (o que o cliente vai pagar), as datas e o número de parcelas.
 *  - ISS retido: o cliente paga esse imposto no lugar da oficina. Ele fica no campo taxa (igual à taxa do cartão):
 *    valor = boleto + ISS (quita a OS), líquido = boleto (o que entra no banco).
 *  - Uma OS tem um lançamento só por aqui (chave única): dois oks ao mesmo tempo não viram dois.
 * O boleto em si continua sendo gerado no banco, pela oficina. Este arquivo não exporta onRequest, então não vira rota.
 */
import { SQL_TABELA_HISTORICO } from './historico.js';
import { totaisOS } from './contas-os.js';
import { conferirParcelas } from './contas-nota.js';
import { umaVez } from './esquema.js';

const cent = (v) => Math.round((Number(v) || 0) * 100);
const brl = (v) => (Number(v) || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const hojeBR = (agora = Date.now()) => new Date(agora - 3 * 36e5).toISOString().slice(0, 10);
const diaBR = (s) => (/^\d{4}-\d{2}-\d{2}/.test(String(s || '')) ? String(s).slice(0, 10) : '');
const maisDias = (iso, n) => { const d = new Date(iso + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const STATUS = ['liberado', 'executado'];

export async function garantirReceber(DB) {
  await umaVez('contas-receber', () => DB.batch([
    DB.prepare(`CREATE TABLE IF NOT EXISTS os_boletos (ordem_id TEXT PRIMARY KEY, id TEXT, grupo TEXT, notas TEXT, iss REAL, valor_os REAL, valor_boletos REAL, quem TEXT, quem_nome TEXT, quando INTEGER)`),
    DB.prepare('CREATE TABLE IF NOT EXISTS cliente_boleto (cliente_id TEXT PRIMARY KEY, prazo TEXT)'),
  ]));
}
export const podeReceberNota = (perm) => !!(perm.admin || (!perm.semDados && perm.flags.receber && perm.flags.valores));

/** "30/60/90" → [30,60,90]; '' se vazio; null se não der para entender. */
export function lerPrazo(txt) {
  const s = String(txt || '').trim(); if (!s) return [];
  if (!/^\d{1,3}(\s*[\/,;]\s*\d{1,3})*$/.test(s)) return null;
  const l = s.split(/\D+/).map(Number);
  return l.length <= 24 && l.every((n, i) => n <= 365 && (!i || n > l[i - 1])) ? l : null;
}

/** Sugestão: o que falta da OS menos o ISS retido, dividido igual (a sobra dos centavos vai na última). */
export function sugerirParcelas(restante, iss, prazo, emissao) {
  const dias = prazo && prazo.length ? prazo : [null], total = Math.max(0, cent(restante) - cent(iss)), base = Math.floor(total / dias.length);
  return dias.map((d, i) => ({ valor: (i === dias.length - 1 ? total - base * (dias.length - 1) : base) / 100, venc: d == null || !emissao ? '' : maisDias(emissao, d) }));
}

/** Divide o ISS entre as parcelas, na proporção, sem perder centavo. */
export function dividirIss(parcelas, iss) {
  const total = parcelas.reduce((s, p) => s + cent(p.valor), 0); let resto = cent(iss);
  return parcelas.map((p, i) => { const parte = i === parcelas.length - 1 ? resto : Math.min(resto, total ? Math.floor(cent(iss) * cent(p.valor) / total) : 0); resto -= parte;
    return { ...p, taxa: parte / 100, bruto: (cent(p.valor) + parte) / 100 }; });
}

/** Notas que valem da OS: autorizadas em produção, sem as de devolução. */
async function notasPorOS(DB, ordemId) {
  const f = ordemId ? ' AND ordem_id=?' : '', b = (q) => (ordemId ? DB.prepare(q).bind(ordemId) : DB.prepare(q));
  const [pecas, serv] = await Promise.all([
    b("SELECT id,ordem_id,numero,valor,dh_emi,status FROM nfe_saida WHERE tp_amb=1 AND status='autorizada' AND COALESCE(tipo,'')<>'devolucao' AND ordem_id<>''" + f).all(),
    b("SELECT id,ordem_id,numero,valor,desconto,iss_retido,criado,substr(xml,instr(xml,'<vTotalRet>'),40) AS ret,substr(xml,instr(xml,'<dhEmi>')+7,10) AS emi,xml LIKE '%<vTotalRet>%' AS tem FROM nfse_saida WHERE tp_amb=1 AND status='autorizada' AND ordem_id<>''" + f).all(),
  ]);
  const m = new Map(), por = (id) => { if (!m.has(id)) m.set(id, []); return m.get(id); };
  (pecas.results || []).forEach(n => por(n.ordem_id).push({ id: n.id, tipo: 'peças', numero: n.numero, valor: Number(n.valor) || 0, iss: 0, data: diaBR(n.dh_emi) }));
  (serv.results || []).forEach(n => por(n.ordem_id).push({ id: n.id, tipo: 'serviço', numero: n.numero, valor: (cent(n.valor) - cent(n.desconto)) / 100,
    iss: Number(n.iss_retido) === 1 && Number(n.tem) ? cent((String(n.ret).match(/<vTotalRet>([\d.]+)/) || [])[1]) / 100 : 0, data: diaBR(n.emi) || hojeBR(Number(n.criado) || Date.now()) }));
  return m;
}

function montar(o, notas, cx, cliente, veiculo, prazoTxt) {
  const total = totaisOS(o).total, pago = cx.filter(c => c.ordem_id === o.id).reduce((s, c) => s + cent(c.valor), 0) / 100;
  const restante = Math.max(0, cent(total) - cent(pago)) / 100, iss = notas.reduce((s, n) => s + cent(n.iss), 0) / 100, totalNotas = notas.reduce((s, n) => s + cent(n.valor), 0) / 100;
  const emissao = notas.map(n => n.data).sort().pop() || hojeBR(), issVale = Math.min(iss, restante);
  return { ordem_id: o.id, codigo: o.codigo, status: o.status || 'aguardando', cliente_id: cliente && cliente.id, cliente: (cliente && cliente.nome) || '', carro: [veiculo && veiculo.modelo, veiculo && veiculo.placa].filter(Boolean).join(' · '),
    notas, total, pago, restante, iss: issVale, total_notas: totalNotas, difere: cent(totalNotas) !== cent(total), emissao, marcado: prazoTxt != null, prazo: prazoTxt || '', parcelas: sugerirParcelas(restante, issVale, lerPrazo(prazoTxt) || [], emissao) };
}

export async function listarReceber(DB, soOS) {
  await garantirReceber(DB);
  const notas = await notasPorOS(DB, soOS);
  const [ord, vei, cli, cx, feitos, prazos, st1, st2] = await Promise.all([
    soOS ? DB.prepare('SELECT * FROM ordens WHERE id=?').bind(soOS).all() : DB.prepare("SELECT * FROM ordens WHERE id IN (SELECT ordem_id FROM nfe_saida WHERE tp_amb=1 AND status='autorizada' UNION SELECT ordem_id FROM nfse_saida WHERE tp_amb=1 AND status='autorizada' UNION SELECT ordem_id FROM os_boletos)").all(),
    DB.prepare('SELECT id,cliente_id,modelo,placa FROM veiculos').all(), DB.prepare('SELECT id,nome FROM clientes').all(),
    DB.prepare("SELECT id,ordem_id,valor,forma,pagamento,parcela_grupo FROM caixa WHERE tipo='entrada' AND ordem_id<>''").all(),
    DB.prepare('SELECT * FROM os_boletos').all(), DB.prepare('SELECT * FROM cliente_boleto').all(),
    DB.prepare('SELECT id FROM nfe_saida WHERE status=\'autorizada\'').all(), DB.prepare('SELECT id FROM nfse_saida WHERE status=\'autorizada\'').all(),
  ]);
  const V = new Map((vei.results || []).map(v => [v.id, v])), C = new Map((cli.results || []).map(c => [c.id, c])), F = new Map((feitos.results || []).map(f => [f.ordem_id, f])), P = new Map((prazos.results || []).map(p => [p.cliente_id, p.prazo || '']));
  const validas = new Set([...(st1.results || []), ...(st2.results || [])].map(x => x.id)), caixa = cx.results || [];
  const itens = (ord.results || []).map(o => {
    const v = V.get(o.veiculo_id), c = v && C.get(v.cliente_id), i = montar(o, notas.get(o.id) || [], caixa, c, v, c ? P.get(c.id) : null), f = F.get(o.id);
    const linhas = f ? caixa.filter(x => x.parcela_grupo === f.grupo) : [];
    if (f && linhas.length) Object.assign(i, { lancado: { quem: f.quem_nome, quando: f.quando, valor: f.valor_boletos, parcelas: linhas.length, abertas: linhas.filter(x => !x.pagamento).length },
      alerta_cancelada: linhas.some(x => !x.pagamento) && JSON.parse(f.notas || '[]').some(n => !validas.has(n.id)) });
    i.pronta = !i.lancado && i.notas.length > 0 && i.restante > 0 && STATUS.includes(i.status);
    return i;
  });
  return { itens, clientes: [...P].map(([id, prazo]) => ({ id, nome: (C.get(id) || {}).nome || '', prazo })).filter(x => x.nome) };
}

export async function decidirReceber(DB, usuario, b) {
  const erro = (error, status = 400) => ({ error, status });
  await garantirReceber(DB);
  const q = (usuario && usuario.id) || '', qn = (usuario && usuario.nome) || '', agora = Date.now();
  const log = (acao, alvo, det) => DB.prepare('INSERT INTO logs (id,quando,quem,quem_nome,acao,alvo,detalhe) VALUES (?,?,?,?,?,?,?)').bind(crypto.randomUUID(), agora, q, qn, acao, alvo, det);

  if (b.acao === 'prazo' || b.acao === 'desmarcar') {
    const c = await DB.prepare('SELECT id,nome FROM clientes WHERE id=?').bind(String(b.cliente_id || '')).first();
    if (!c) return erro('Cliente não encontrado.', 404);
    if (b.acao === 'desmarcar') { await DB.batch([DB.prepare('DELETE FROM cliente_boleto WHERE cliente_id=?').bind(c.id), log('Cliente deixou de pagar por boleto', c.nome, '')]); return { ok: true }; }
    const p = lerPrazo(b.prazo); if (!p) return erro('Escreva o prazo em dias, assim: 30/60/90.');
    await DB.batch([DB.prepare('INSERT INTO cliente_boleto (cliente_id,prazo) VALUES (?,?) ON CONFLICT(cliente_id) DO UPDATE SET prazo=excluded.prazo').bind(c.id, p.join('/')), log('Marcou cliente que paga por boleto', c.nome, p.join('/'))]);
    return { ok: true };
  }
  if (b.acao !== 'lancar') return erro('Ação inválida.');

  // Avulso: sem OS. O aparelho manda um número de pedido; repetir o mesmo pedido (toque duplo) não lança duas vezes.
  const avulso = !b.ordem_id;
  let i;
  if (avulso) {
    const c = await DB.prepare('SELECT id,nome FROM clientes WHERE id=?').bind(String(b.cliente_id || '')).first();
    if (!c) return erro('Escolha o cliente.');
    if (!/^[0-9a-zA-Z-]{16,60}$/.test(String(b.pedido || ''))) return erro('Abra a tela de novo.');
    if (await DB.prepare('SELECT id FROM os_boletos WHERE ordem_id=?').bind('avulso:' + b.pedido).first()) return erro('Estes boletos já foram lançados.', 409);
    i = { ordem_id: 'avulso:' + b.pedido, cliente: c.nome, carro: String(b.descricao || '').trim().slice(0, 100), notas: [], restante: null };
  } else i = (await listarReceber(DB, String(b.ordem_id))).itens[0];
  if (!i) return erro('OS não encontrada.', 404);
  if (i.lancado) return erro('Os boletos desta OS já foram lançados' + (i.lancado.quem ? ' por ' + i.lancado.quem : '') + '.', 409);
  if (!avulso && !STATUS.includes(i.status)) return erro('A OS precisa estar liberada ou executada.');
  if (!avulso && !(i.restante > 0)) return erro('Esta OS não tem mais nada a receber.', 409);
  // A conta que a pessoa viu na tela precisa ser a de agora (alguém pode ter recebido uma parte no meio tempo).
  if (!avulso && b.restante != null && cent(b.restante) !== cent(i.restante)) return erro('O valor a receber desta OS mudou. Abra de novo para conferir.', 409);
  const c = conferirParcelas(b.parcelas); if (c.erro) return erro(c.erro);
  const iss = cent(b.iss) / 100; if (!(iss >= 0) || cent(iss) > c.parcelas.reduce((s, p) => s + cent(p.valor), 0) * 0.12) return erro('Confira o ISS retido.');
  const linhas = dividirIss(c.parcelas, iss), bruto = linhas.reduce((s, l) => s + cent(l.bruto), 0) / 100, boletos = (cent(bruto) - cent(iss)) / 100;
  if (!avulso && cent(bruto) > cent(i.restante) * 1.5) return erro('O total ficou muito acima do que falta receber. Confira.');

  const grupo = crypto.randomUUID(), hoje = hojeBR(agora), n = linhas.length, nums = i.notas.map(x => x.numero).join(', ');
  const velho = await DB.prepare('SELECT id FROM os_boletos WHERE ordem_id=?').bind(i.ordem_id).first(); // lançamento antigo, já excluído do caixa
  await DB.batch(SQL_TABELA_HISTORICO.map(s => DB.prepare(s)));
  const stmts = [
    ...(velho ? [DB.prepare('DELETE FROM os_boletos WHERE ordem_id=? AND id=?').bind(i.ordem_id, velho.id)] : []),
    DB.prepare('INSERT INTO os_boletos (ordem_id,id,grupo,notas,iss,valor_os,valor_boletos,quem,quem_nome,quando) VALUES (?,?,?,?,?,?,?,?,?,?)')
      .bind(i.ordem_id, crypto.randomUUID(), grupo, JSON.stringify(i.notas.map(x => ({ id: x.id, numero: x.numero, tipo: x.tipo }))), iss, avulso ? bruto : i.restante, boletos, q, qn, agora),
  ];
  linhas.forEach((l, k) => { const id = crypto.randomUUID(), desc = `${avulso ? 'Boleto' : 'OS (boleto)'} ${k + 1}/${n} ${i.cliente}${i.carro ? ' — ' + i.carro : ''}`.slice(0, 200);
    stmts.push(DB.prepare(`INSERT INTO caixa (id,tipo,data,valor,forma,taxa,liquido,descricao,ordem_id,parcelas,cartao_tipo,conta,vencimento,pagamento,parcela_grupo,nota,criado,atualizado,versao) VALUES (?,'entrada',?,?,'boleto',?,?,?,?,?,'','banco',?,'',?,?,?,?,1)`)
      .bind(id, hoje, l.bruto, l.taxa, l.valor, desc, avulso ? null : i.ordem_id, n, l.venc, grupo, nums, agora, agora));
    stmts.push(DB.prepare('INSERT INTO historico (id,quando,ate,quem,quem_nome,tabela,registro_id,rotulo,operacao,mudancas) VALUES (?,?,?,?,?,?,?,?,?,?)').bind(crypto.randomUUID(), agora, agora, q, qn, 'caixa', id, desc, 'criou', '[]')); });
  stmts.push(log('Deu ok nos boletos a receber', (i.codigo ? 'OS ' + i.codigo + ' · ' : '') + i.cliente, `${n} boleto(s), ${brl(boletos)}` + (iss ? ` + ISS retido ${brl(iss)}` : '') + (nums ? ` · notas ${nums}` : '')));
  try { await DB.batch(stmts); } catch (e) { if (/UNIQUE|constraint/i.test(String(e && e.message))) return erro('Outra pessoa acabou de lançar os boletos desta OS.', 409); throw e; }
  return { ok: true, parcelas: n, total: boletos };
}
