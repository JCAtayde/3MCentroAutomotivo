/**
 * Contas a pagar a partir da nota de compra.
 * O sistema lê as parcelas da nota e monta a conta, mas ela só entra em Contas a Pagar depois do ok de alguém
 * (que pode mudar valores, datas e número de parcelas). Nada é lançado sozinho, nem Pix ou à vista.
 *  - Antes do ok nada é gravado: a conta "para conferir" é montada na hora, a partir do XML.
 *  - O ok grava as parcelas e a marca da nota juntas; a chave da nota é única, então dois oks não viram duas contas.
 *  - Se a compra já foi lançada à mão, dá para só ligar a nota à saída que existe (nenhum valor muda).
 * Este arquivo não exporta onRequest, então não vira rota.
 */
import { SQL_TABELA_HISTORICO } from './historico.js';
import { umaVez } from './esquema.js';

export const SQL_CONTAS_NOTA = `CREATE TABLE IF NOT EXISTS nfe_contas (chave TEXT PRIMARY KEY, id TEXT, situacao TEXT, grupo TEXT, caixa_ids TEXT,
  valor_nota REAL, valor_lancado REAL, motivo TEXT, quem TEXT, quem_nome TEXT, quando INTEGER)`;

const cent = (v) => Math.round((Number(v) || 0) * 100);
const brl = (v) => (Number(v) || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const dia = (s) => String(s || '').slice(0, 10);
export const dataValida = (s) => { if (!/^\d{4}-\d{2}-\d{2}$/.test(String(s || ''))) return false; const d = new Date(s + 'T12:00:00Z'); return !isNaN(d) && d.toISOString().slice(0, 10) === s && s >= '2020-01-01' && s <= '2100-12-31'; };
const hojeBR = (agora = Date.now()) => new Date(agora - 3 * 36e5).toISOString().slice(0, 10);

const FORMAS = { '01': 'Dinheiro', '02': 'Cheque', '03': 'Cartão de crédito', '04': 'Cartão de débito', '05': 'Crédito da loja', 14: 'Duplicata', 15: 'Boleto', 16: 'Depósito', 17: 'Pix', 18: 'Transferência', 20: 'Pix', 90: 'Sem pagamento', 91: 'Pagamento a combinar', 99: 'Outra forma' };
const A_VISTA = ['01', '04', '16', '17', '18', '20', '99'];

/** Lê a cobrança da nota. Devolve { parcelas:[{valor, venc}], formas:[...], soma, difere, semCobranca, devolucao }. */
export function lerCobranca(n) {
  const cobr = String(n.cobr || '').split('</cobr>')[0], pag = String(n.pag || '').split('</pag>')[0];
  const t = (s, k) => (s.match(new RegExp('<' + k + '>([^<]*)</' + k + '>')) || [])[1] || '';
  const codigos = [...pag.matchAll(/<tPag>(\d+)<\/tPag>/g)].map(m => m[1].padStart(2, '0'));
  const valor = cent(n.valor) / 100;
  let parcelas = [...cobr.matchAll(/<dup>([\s\S]*?)<\/dup>/g)].map(m => ({ valor: cent(t(m[1], 'vDup')) / 100, venc: dataValida(t(m[1], 'dVenc')) ? t(m[1], 'dVenc') : '' })).filter(p => p.valor > 0);
  const daNota = parcelas.length > 0;
  // Sem parcelas na nota: uma conta só. À vista vence no dia da nota; o resto fica sem data, para a pessoa preencher.
  if (!daNota) parcelas = [{ valor, venc: codigos.some(c => A_VISTA.includes(c)) ? dia(n.dh_emi) : '' }];
  const soma = parcelas.reduce((s, p) => s + cent(p.valor), 0) / 100;
  const devolucao = Number(n.devolucao_forn) === 1 || String(n.tp_nf) === '0' || t(String(n.fin || ''), 'finNFe') === '4';
  return { parcelas, daNota, formas: [...new Set(codigos.map(c => FORMAS[c] || 'Outra forma'))], soma, difere: cent(soma) !== cent(valor),
    devolucao, semCobranca: !daNota && codigos.length > 0 && codigos.every(c => c === '90') };
}

const numeros = (s) => String(s || '').split(/\D+/).map(x => x.replace(/^0+/, '')).filter(Boolean);
/** Saídas que parecem ser esta compra: pelo número da nota, pelas parcelas iguais ou pelo valor e data próxima. */
export function parecidas(nota, cob, saidas, ligadas = new Set()) {
  const num = String(nota.numero || '').replace(/\D/g, '').replace(/^0+/, ''), t0 = Date.parse(dia(nota.dh_emi));
  const livres = saidas.filter(c => !ligadas.has(c.id));
  const porNumero = num ? livres.filter(c => numeros(c.nota).includes(num) && (!c.fornecedor_id || !nota.fornecedor_id || c.fornecedor_id === nota.fornecedor_id)) : [];
  if (porNumero.length) return porNumero.map(c => ({ ...c, por: 'número da nota' }));
  const perto = (c) => { const d = Date.parse(dia(c.data)); return d >= t0 - 3 * 864e5 && d <= t0 + 20 * 864e5; };
  const outraNota = (c) => num && numeros(c.nota).length > 0; // saída que já diz ser de outra nota não serve
  const porParcela = cob.daNota ? cob.parcelas.map(p => p.venc && livres.find(c => !outraNota(c) && cent(c.valor) === cent(p.valor) && dia(c.vencimento) === p.venc)) : [];
  if (porParcela.length && porParcela.every(Boolean) && new Set(porParcela.map(c => c.id)).size === porParcela.length) return porParcela.map(c => ({ ...c, por: 'parcelas iguais' }));
  return livres.filter(c => !outraNota(c) && cent(c.valor) === cent(nota.valor) && perto(c)).slice(0, 8).map(c => ({ ...c, por: 'mesmo valor e data próxima' }));
}

/** Confere as parcelas que vieram da tela. Devolve { parcelas } em centavos certos ou { erro }. */
export function conferirParcelas(lista) {
  if (!Array.isArray(lista) || !lista.length) return { erro: 'Informe pelo menos uma parcela.' };
  if (lista.length > 24) return { erro: 'São no máximo 24 parcelas.' };
  const parcelas = [];
  for (let i = 0; i < lista.length; i++) {
    const v = cent(lista[i] && lista[i].valor), venc = String((lista[i] && lista[i].venc) || '');
    if (!(v > 0) || v > 1e8) return { erro: `Confira o valor da ${i + 1}ª parcela.` };
    if (!dataValida(venc)) return { erro: `Informe o vencimento da ${i + 1}ª parcela.` };
    parcelas.push({ valor: v / 100, venc });
  }
  return { parcelas };
}

const SQL_NOTA = `SELECT chave,status,numero,serie,nome_emit,fornecedor_id,dh_emi,valor,tp_nf,devolucao_forn,
  CASE WHEN xml LIKE '%<cobr>%' THEN substr(xml,instr(xml,'<cobr>'),6000) ELSE '' END AS cobr,
  CASE WHEN xml LIKE '%<pag>%' THEN substr(xml,instr(xml,'<pag>'),1500) ELSE '' END AS pag,
  CASE WHEN xml LIKE '%<finNFe>%' THEN substr(xml,instr(xml,'<finNFe>'),40) ELSE '' END AS fin FROM nfe_entrada`;

/** Tabela e a data de corte: as notas aparecem como novas a partir do dia 1º do mês em que o recurso foi ligado. */
export async function garantirContasNota(DB) {
  await umaVez('contas-nota', () => DB.batch([DB.prepare(SQL_CONTAS_NOTA), DB.prepare('CREATE TABLE IF NOT EXISTS fiscal_config (chave TEXT PRIMARY KEY, valor TEXT)'),
    DB.prepare("INSERT OR IGNORE INTO fiscal_config (chave,valor) VALUES ('contas_desde',?)").bind(hojeBR().slice(0, 8) + '01'),
    // O dono pediu (02/12/2026): contas pela nota só de novembro de 2026 em diante.
    DB.prepare("UPDATE fiscal_config SET valor='2026-11-01' WHERE chave='contas_desde' AND valor='2026-12-01'")]));
}
async function desde(DB) {
  return (await DB.prepare("SELECT valor FROM fiscal_config WHERE chave='contas_desde'").first()).valor;
}

export async function listarContasNota(DB) {
  await garantirContasNota(DB);
  const corte = await desde(DB);
  const [notas, decididas, saidas] = await Promise.all([
    DB.prepare(SQL_NOTA + " WHERE status IN ('completa','cancelada') ORDER BY dh_emi DESC LIMIT 600").all(),
    DB.prepare('SELECT * FROM nfe_contas').all(),
    DB.prepare("SELECT id,data,valor,forma,descricao,vencimento,pagamento,nota,fornecedor_id,parcela_grupo FROM caixa WHERE tipo='saida'").all(),
  ]);
  const cx = saidas.results || [], grupos = new Map(), porId = new Set(cx.map(c => c.id));
  cx.forEach(c => { if (c.parcela_grupo) grupos.set(c.parcela_grupo, (grupos.get(c.parcela_grupo) || []).concat(c)); });
  const dec = new Map((decididas.results || []).map(d => [d.chave, { ...d, ids: JSON.parse(d.caixa_ids || '[]') }]));
  const ligadas = new Set();
  dec.forEach(d => { if (d.situacao === 'ligada') d.ids.forEach(i => ligadas.add(i)); if (d.situacao === 'lancada') (grupos.get(d.grupo) || []).forEach(c => ligadas.add(c.id)); });
  const itens = [];
  for (const n of notas.results || []) {
    const d = dec.get(n.chave), cob = lerCobranca(n);
    const base = { chave: n.chave, numero: n.numero, nome: n.nome_emit, fornecedor_id: n.fornecedor_id, dh_emi: n.dh_emi, valor: n.valor };
    const vivas = d ? (d.situacao === 'lancada' ? (grupos.get(d.grupo) || []) : d.ids.filter(i => porId.has(i))) : [];
    const vale = d && (d.situacao === 'dispensada' || vivas.length > 0);
    if (vale) { itens.push({ ...base, situacao: d.situacao, valor_lancado: d.valor_lancado, motivo: d.motivo, quem: d.quem_nome, quando: d.quando, grupo: d.grupo, formas: cob.formas,
      alerta_cancelada: n.status === 'cancelada' && d.situacao === 'lancada' && vivas.some(c => !c.pagamento) }); continue; }
    if (n.status !== 'completa' || cob.devolucao || dia(n.dh_emi) < corte) continue; // antes do corte não aparece
    itens.push({ ...base, situacao: cob.semCobranca ? 'sem_cobranca' : 'conferir', parcelas: cob.parcelas, da_nota: cob.daNota, formas: cob.formas, soma: cob.soma,
      difere: cob.difere, conta_excluida: !!d, parecidas: parecidas(n, cob, cx, ligadas) });
  }
  return { itens, desde: corte };
}

/** Quantas notas novas esperam o ok (conta leve, para o aviso do Painel). */
export async function contarParaConferir(DB) {
  await garantirContasNota(DB);
  const r = await DB.prepare(`SELECT COUNT(*) AS n FROM nfe_entrada e WHERE e.status='completa' AND COALESCE(e.devolucao_forn,0)=0 AND COALESCE(e.tp_nf,'1')<>'0'
    AND substr(e.dh_emi,1,10) >= (SELECT valor FROM fiscal_config WHERE chave='contas_desde') AND e.xml NOT LIKE '%<finNFe>4</finNFe>%'
    AND (e.xml LIKE '%<dup>%' OR e.xml NOT LIKE '%<tPag>90</tPag>%') AND NOT EXISTS (SELECT 1 FROM nfe_contas c WHERE c.chave=e.chave)`).first();
  return (r && r.n) || 0;
}
export const podeContaNota = (perm) => !!(perm.admin || (!perm.semDados && perm.flags.valores && (perm.flags.financeiro || perm.flags.boletos)));

async function registrar(DB, usuario, acao, alvo, detalhe, linhas = []) {
  const agora = Date.now(), q = (usuario && usuario.id) || '', nome = (usuario && usuario.nome) || '';
  await DB.batch(SQL_TABELA_HISTORICO.map(s => DB.prepare(s)));
  await DB.batch([
    DB.prepare('INSERT INTO logs (id,quando,quem,quem_nome,acao,alvo,detalhe) VALUES (?,?,?,?,?,?,?)').bind(crypto.randomUUID(), agora, q, nome, acao, alvo, detalhe),
    ...linhas.map(l => DB.prepare('INSERT INTO historico (id,quando,ate,quem,quem_nome,tabela,registro_id,rotulo,operacao,mudancas) VALUES (?,?,?,?,?,?,?,?,?,?)')
      .bind(crypto.randomUUID(), agora, agora, q, nome, 'caixa', l.id, l.rotulo, 'criou', '[]')),
  ]);
}

/** Decide a nota: acao = lancar | ligar | dispensar | reabrir. Devolve { ok } ou { error, status }. */
export async function decidirContaNota(DB, usuario, b) {
  const erro = (error, status = 400) => ({ error, status });
  await garantirContasNota(DB);
  const n = await DB.prepare(SQL_NOTA + ' WHERE chave=?').bind(String(b.chave || '')).first();
  if (!n) return erro('Nota não encontrada.', 404);
  const alvo = 'NF ' + (n.numero || '') + ' · ' + (n.nome_emit || '');
  const d = await DB.prepare('SELECT * FROM nfe_contas WHERE chave=?').bind(n.chave).first();
  let vivas = 0;
  if (d && d.situacao === 'lancada') vivas = (await DB.prepare('SELECT COUNT(*) AS n FROM caixa WHERE parcela_grupo=?').bind(d.grupo).first()).n;
  else if (d && d.situacao === 'ligada') { const ids = JSON.parse(d.caixa_ids || '[]'); if (ids.length) vivas = (await DB.prepare(`SELECT COUNT(*) AS n FROM caixa WHERE id IN (${ids.map(() => '?').join(',')})`).bind(...ids).first()).n; }

  if (b.acao === 'reabrir') {
    if (!d) return { ok: true };
    if (d.situacao === 'lancada' && vivas) return erro('Esta nota já está em Contas a Pagar. Exclua a conta lá antes de conferir de novo.', 409);
    await DB.prepare('DELETE FROM nfe_contas WHERE chave=? AND id=?').bind(n.chave, d.id).run();
    await registrar(DB, usuario, 'Voltou nota para conferir', alvo, '');
    return { ok: true };
  }
  if (d && (d.situacao === 'lancada' || d.situacao === 'ligada') && vivas) return erro('Esta nota já foi conferida' + (d.quem_nome ? ' por ' + d.quem_nome : '') + '.', 409);
  if (n.status !== 'completa') return erro(n.status === 'cancelada' ? 'Esta nota foi cancelada pelo fornecedor.' : 'A nota ainda não chegou completa.');
  const cob = lerCobranca(n);
  if (cob.devolucao && b.acao !== 'dispensar') return erro('Nota de devolução não gera conta a pagar.');

  const id = crypto.randomUUID(), agora = Date.now();
  // A marca antiga (conta excluída ou dispensada) sai na mesma operação em que a nova entra; chave única segura o resto.
  const antes = d ? [DB.prepare('DELETE FROM nfe_contas WHERE chave=? AND id=?').bind(n.chave, d.id)] : [];
  const marca = (situacao, grupo, ids, lancado, motivo) => DB.prepare('INSERT INTO nfe_contas (chave,id,situacao,grupo,caixa_ids,valor_nota,valor_lancado,motivo,quem,quem_nome,quando) VALUES (?,?,?,?,?,?,?,?,?,?,?)')
    .bind(n.chave, id, situacao, grupo, JSON.stringify(ids), n.valor, lancado, motivo, (usuario && usuario.id) || '', (usuario && usuario.nome) || '', agora);
  const gravar = async (stmts) => { try { await DB.batch(stmts); return null; } catch (e) { if (/UNIQUE|constraint/i.test(String(e && e.message))) return erro('Outra pessoa acabou de conferir esta nota.', 409); throw e; } };

  if (b.acao === 'dispensar') {
    const motivo = String(b.motivo || '').trim().slice(0, 300);
    if (motivo.length < 3) return erro('Escreva o motivo.');
    const e = await gravar([...antes, marca('dispensada', '', [], null, motivo)]); if (e) return e;
    await registrar(DB, usuario, 'Nota sem conta a pagar', alvo, motivo);
    return { ok: true };
  }
  if (b.acao === 'ligar') {
    const ids = [...new Set((b.caixa_ids || []).map(String))].slice(0, 30);
    if (!ids.length) return erro('Escolha a saída que já foi lançada.');
    const r = await DB.prepare(`SELECT id, valor FROM caixa WHERE tipo='saida' AND id IN (${ids.map(() => '?').join(',')})`).bind(...ids).all();
    if ((r.results || []).length !== ids.length) return erro('A saída escolhida não existe mais.');
    const usadas = new Set(((await DB.prepare("SELECT caixa_ids FROM nfe_contas WHERE situacao='ligada' AND chave<>?").bind(n.chave).all()).results || []).flatMap(x => JSON.parse(x.caixa_ids || '[]')));
    if (ids.some(i => usadas.has(i))) return erro('Esta saída já foi ligada a outra nota.', 409);
    const total = r.results.reduce((s, c) => s + cent(c.valor), 0) / 100;
    const e = await gravar([...antes, marca('ligada', '', ids, total, '')]); if (e) return e;
    await registrar(DB, usuario, 'Ligou nota a saída já lançada', alvo, brl(total));
    return { ok: true };
  }
  if (b.acao === 'lancar') {
    const c = conferirParcelas(b.parcelas); if (c.erro) return erro(c.erro);
    const total = c.parcelas.reduce((s, p) => s + cent(p.valor), 0) / 100, np = c.parcelas.length, grupo = crypto.randomUUID(), hoje = hojeBR(agora);
    const linhas = c.parcelas.map((p, i) => ({ id: crypto.randomUUID(), ...p, rotulo: `${n.nome_emit || 'Fornecedor'} · NF ${n.numero || ''}${np > 1 ? ` (${i + 1}/${np})` : ''}`.slice(0, 200) }));
    const e = await gravar([...antes, marca('lancada', grupo, linhas.map(l => l.id), total, ''),
      ...linhas.map(l => DB.prepare(`INSERT INTO caixa (id,tipo,data,valor,forma,taxa,liquido,descricao,ordem_id,parcelas,categoria,funcionario_id,socio,conta,vencimento,pagamento,fornecedor_id,parcela_grupo,nota,criado,atualizado,versao)
        VALUES (?,'saida',?,?,'boleto',0,?,?,NULL,1,'fornecedor','','','banco',?,'',?,?,?,?,?,1)`).bind(l.id, hoje, l.valor, l.valor, l.rotulo, l.venc, n.fornecedor_id || '', grupo, String(n.numero || ''), agora, agora))]);
    if (e) return e;
    await registrar(DB, usuario, 'Deu ok na conta da nota', alvo, `${np} parcela(s), ${brl(total)}` + (cent(total) !== cent(n.valor) ? ` (na nota: ${brl(n.valor)})` : ''), linhas);
    return { ok: true, parcelas: np, total };
  }
  return erro('Ação inválida.');
}
