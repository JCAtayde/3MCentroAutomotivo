/**
 * Histórico gravado pelo servidor: a cada gravação, exclusão, restauração ou gravação recusada,
 * o servidor anota sozinho quem foi (pela sessão), quando e o que mudou (antes → depois).
 * O aparelho não escreve aqui, então não dá para apagar nem falsificar pela tela.
 *
 * Alterações seguidas da mesma pessoa no mesmo registro (ex.: o laudo que salva enquanto o
 * mecânico digita) viram uma linha só durante JANELA_MS, guardando o primeiro "antes" e o último "depois".
 * Este arquivo não exporta onRequest, então não vira rota.
 */

export const SQL_TABELA_HISTORICO = [
  `CREATE TABLE IF NOT EXISTS historico (id TEXT PRIMARY KEY, quando INTEGER, ate INTEGER, quem TEXT, quem_nome TEXT,
    tabela TEXT, registro_id TEXT, rotulo TEXT, operacao TEXT, mudancas TEXT)`,
  'CREATE INDEX IF NOT EXISTS historico_registro ON historico (tabela, registro_id, quando)',
  'CREATE INDEX IF NOT EXISTS historico_quando ON historico (quando)',
];
export const JANELA_MS = 15 * 60 * 1000;

const IGNORAR = new Set(['id', 'criado', 'atualizado', 'versao']);

export const NOMES_CAMPOS = {
  status: 'Status', data: 'Data', km: 'KM', reclamacao: 'Reclamação', obs_mecanico: 'Laudo do mecânico', obs_admin: 'Obs. interna', obs_geral: 'Observação geral',
  itens: 'Peças', maodeobra: 'Mão de obra', descontos: 'Descontos', mecanico_id: 'Mecânico responsável', agenda_data: 'Data agendada',
  agenda_hora: 'Hora agendada', fechado_em: 'Data de fechamento', pecas_prev: 'Peças anotadas', midias: 'Fotos/vídeos', veiculo_id: 'Veículo',
  valor: 'Valor', custo: 'Custo', qtde: 'Qtd', nome: 'Nome', desc: 'Descrição', taxa: 'Taxa', liquido: 'Líquido', forma: 'Forma',
  descricao: 'Descrição', vencimento: 'Vencimento', pagamento: 'Pagamento', telefone1: 'Telefone', telefone2: 'Telefone 2', cpf: 'CPF/CNPJ',
  placa: 'Placa', modelo: 'Modelo', km_atual: 'KM atual', salario: 'Salário', percentual: 'Comissão %', folha_mensal: 'Folha do mês',
  termo: 'Termo de serviço', motivo_rejeicao: 'Motivo da recusa', faltou: 'Não compareceu', terc: 'Terceirizado', prestador: 'Prestador', mecanico: 'Mecânico',
};
const nomeCampo = (c) => NOMES_CAMPOS[c] || c;

const comoValor = (v) => {
  if (v === undefined || v === null || v === '') return '';
  if (typeof v === 'object') return JSON.stringify(v);
  return String(v);
};
const curto = (v, n = 120) => { const s = comoValor(v); return s.length > n ? s.slice(0, n - 1) + '…' : s; };
const lerJson = (v) => { if (v == null || v === '') return null; if (typeof v !== 'string') return v; try { return JSON.parse(v); } catch { return v; } };
const mesmo = (a, b) => {
  if (comoValor(a) === comoValor(b)) return true;
  const na = Number(a), nb = Number(b); // 10 e "10", 189.9 e "189.90"
  return a !== '' && b !== '' && a != null && b != null && !Number.isNaN(na) && !Number.isNaN(nb) && na === nb;
};
const nomeItem = (x) => String((x && (x.nome || x.desc || x.descricao || x.chave || x.tipo)) || 'item').trim();

/** Diferença entre duas listas (peças, mão de obra, descontos…): casadas por id e, se não, pelo nome. */
function diffLista(antes, depois) {
  antes = Array.isArray(antes) ? antes : []; depois = Array.isArray(depois) ? depois : [];
  const usados = new Set(); const add = [], alt = [];
  const acharPar = (d) => {
    let i = d && d.id != null ? antes.findIndex((a, k) => !usados.has(k) && a && a.id === d.id) : -1;
    if (i < 0) i = antes.findIndex((a, k) => !usados.has(k) && nomeItem(a).toLowerCase() === nomeItem(d).toLowerCase());
    return i;
  };
  for (const d of depois) {
    const i = acharPar(d);
    if (i < 0) { add.push(nomeItem(d)); continue; }
    usados.add(i);
    const a = antes[i]; const campos = {};
    for (const k of new Set([...Object.keys(a || {}), ...Object.keys(d || {})])) {
      if (k === 'id' || k.startsWith('_') || typeof (d || {})[k] === 'object' || typeof (a || {})[k] === 'object') continue;
      if (!mesmo((a || {})[k], (d || {})[k])) campos[k] = [curto((a || {})[k], 60), curto((d || {})[k], 60)];
    }
    if (Object.keys(campos).length) alt.push({ nome: nomeItem(d), campos });
  }
  const rem = antes.filter((_, k) => !usados.has(k)).map(nomeItem);
  return (add.length || rem.length || alt.length) ? { add, rem, alt } : null;
}

/**
 * O que mudou numa linha. antes/depois: a linha do banco (JSON em texto) e a que chegou (objetos).
 * jsonCols: colunas que guardam listas/objetos. Devolve [{ campo, de, para } | { campo, lista: { add, rem, alt } }].
 */
export function diffLinha(antes, depois, jsonCols = []) {
  const mud = [];
  for (const c of Object.keys(depois || {})) {
    if (IGNORAR.has(c)) continue;
    if (jsonCols.includes(c)) {
      const a = lerJson((antes || {})[c]), d = lerJson(depois[c]);
      if (Array.isArray(a) || Array.isArray(d)) { const l = diffLista(a, d); if (l) mud.push({ campo: c, lista: l }); }
      else if (comoValor(a) !== comoValor(d)) mud.push({ campo: c, de: curto(a), para: curto(d) });
      continue;
    }
    if (!mesmo((antes || {})[c], depois[c])) mud.push({ campo: c, de: curto((antes || {})[c]), para: curto(depois[c]) });
  }
  return mud;
}

/** Junta alterações seguidas: guarda o primeiro "de" e o último "para"; some o que voltou ao que era. */
export function mesclar(anteriores, novas) {
  const r = (anteriores || []).map(m => ({ ...m, lista: m.lista ? { add: [...m.lista.add], rem: [...m.lista.rem], alt: [...m.lista.alt] } : undefined }));
  for (const n of novas || []) {
    const e = r.find(m => m.campo === n.campo);
    if (!e) { r.push(n); continue; }
    if (n.lista && e.lista) {
      for (const x of n.lista.add) { const i = e.lista.rem.indexOf(x); if (i >= 0) e.lista.rem.splice(i, 1); else e.lista.add.push(x); }
      for (const x of n.lista.rem) { const i = e.lista.add.indexOf(x); if (i >= 0) e.lista.add.splice(i, 1); else e.lista.rem.push(x); }
      for (const x of n.lista.alt) { const a = e.lista.alt.find(y => y.nome === x.nome); if (!a) e.lista.alt.push(x); else for (const [k, v] of Object.entries(x.campos)) a.campos[k] = a.campos[k] ? [a.campos[k][0], v[1]] : v; }
    } else { e.para = n.para; }
  }
  return r.filter(m => (m.lista ? (m.lista.add.length || m.lista.rem.length || m.lista.alt.length) : m.de !== m.para));
}

/** Texto curto de uma lista de mudanças (para a tela e para o registro). */
export function resumo(mudancas) {
  return (mudancas || []).map(m => {
    if (m.campo === 'motivo') return m.para || '';
    if (m.campo === 'orcamento') return 'Orçamento: ' + (m.para || '');
    if (/^termo(#|$)/.test(m.campo)) return 'Termo de serviço: ' + (m.para || '');
    if ('mantido' in m) return nomeCampo(m.campo) + ': ficou ' + (curto(m.mantido, 80) || 'vazio') + '; a versão gravada depois (' + (curto(m.descartado, 80) || 'vazio') + ') não entrou';
    if (m.lista) {
      const p = [];
      if (m.lista.add.length) p.push('+ ' + m.lista.add.join(', '));
      if (m.lista.rem.length) p.push('− ' + m.lista.rem.join(', '));
      for (const a of m.lista.alt) p.push(a.nome + ' (' + Object.entries(a.campos).map(([k, v]) => nomeCampo(k) + ' ' + (v[0] || 'vazio') + ' → ' + (v[1] || 'vazio')).join('; ') + ')');
      return nomeCampo(m.campo) + ': ' + p.join(' · ');
    }
    return nomeCampo(m.campo) + ': ' + (m.de || 'vazio') + ' → ' + (m.para || 'vazio');
  }).join(' | ');
}
