/**
 * Estrutura do banco (tabelas e colunas que o sistema precisa), conferida uma vez por processo do servidor.
 * Antes cada pedido tentava criar de novo umas 20 colunas que já existiam: 4 a 7 segundos por tela e mais
 * processamento do que a Cloudflare permite (erro 503). Agora uma consulta só diz o que já existe.
 * Este arquivo não exporta onRequest, então não vira rota.
 */
const feitos = new Set();
let colunas = null, lendo = null;

/** Roda fn uma vez por processo. Se falhar, tenta de novo no próximo pedido. */
export async function umaVez(nome, fn) {
  if (feitos.has(nome)) return false;
  await fn();
  feitos.add(nome);
  return true;
}

async function lerColunas(DB) {
  const r = await DB.prepare("SELECT m.name AS t, p.name AS c FROM sqlite_master m JOIN pragma_table_info(m.name) p WHERE m.type='table' AND m.name NOT LIKE '\\_cf%' ESCAPE '\\' AND m.name NOT LIKE 'sqlite%'").all();
  return new Set((r.results || []).map(x => x.t + '.' + x.c));
}

/** Garante a coluna. def: 'nome TIPO'. Só mexe no banco se ela ainda não existe. */
export async function coluna(DB, tabela, def) {
  const chave = tabela + '.' + def.split(' ')[0];
  if (!colunas) { // pedidos ao mesmo tempo esperam a mesma leitura
    lendo ||= lerColunas(DB).finally(() => { lendo = null; });
    const lidas = await lendo;
    colunas ||= lidas;
  }
  if (colunas.has(chave)) return;
  try { await DB.prepare(`ALTER TABLE ${tabela} ADD COLUMN ${def}`).run(); }
  catch (e) { const m = String(e && e.message); if (/no such table/i.test(m)) return; if (!/duplicate column/i.test(m)) throw e; } // banco ocupado: avisa e refaz no próximo pedido
  colunas.add(chave);
}
