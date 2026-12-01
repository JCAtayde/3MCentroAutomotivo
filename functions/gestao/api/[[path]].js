/**
 * API do sistema da oficina (Cloudflare Pages Function + D1).
 * Rota: /gestao/api/*   |   Binding do banco: DB (D1)
 * Só responde com sessão de login (functions/gestao/api/_middleware.js); o usuário
 * da sessão chega em context.data.usuario.
 * O que cada login recebe e pode gravar é conferido aqui (functions/_lib/permissoes.js),
 * não só na tela: o mecânico recebe só as OS dele e ninguém exclui sem a permissão "Excluir".
 */
import { permissoesDoUsuario, filtrarEstado, conferirGravacao, podeExcluir, conferirConfig } from '../../_lib/permissoes.js';

const SCHEMA = {
  clientes: { cols:['id','nome','tipo','telefone1','telefone2','endereco','obs','contatos','nascimento','zap_num','lead','cpf','rua','setor','cidade','estado','cep','quadra','lote','numero','complemento','categoria','razao','reativado_em','criado','atualizado'], json:['contatos'] },
  veiculos: { cols:['id','cliente_id','placa','modelo','ano','cor','km_atual','media_km_mes','entrevista','inspecao','cambio','criado','atualizado'], json:['entrevista','inspecao'] },
  ordens:   { cols:['id','veiculo_id','data','km','reclamacao','obs_mecanico','obs_admin','itens','maodeobra','status','agenda_data','agenda_hora','mecanico_id','midias','codigo','pecas_prev','descontos','retorno_de','faltou','motivo_rejeicao','fechado_em','revisao_de','revisada_para','criado','atualizado'], json:['itens','maodeobra','midias','pecas_prev','descontos','faltou'] },
  regras:   { cols:['id','nome','km','meses','ordem','preco'], json:[] },
  mecanicos:{ cols:['id','nome','percentual','ativo','telefone','salario','funcao','socio','assiduidade','folha_mensal','criado','atualizado'], json:['folha_mensal'] },
  caixa:    { cols:['id','tipo','data','valor','forma','taxa','liquido','descricao','ordem_id','parcelas','categoria','funcionario_id','cartao_tipo','socio','conta','vencimento','pagamento','fornecedor_id','parcela_grupo','nota','competencia','criado','atualizado'], json:[] },
  // senha_hash e salt ficam de fora de propósito: senha só muda pelas rotas /gestao/api/auth/*.
  usuarios: { cols:['id','nome','login','status','papel','email','perms','reset','mecanico_id','modo_mec','perfil','criado','atualizado'], json:['perms'] },
  pecas:    { cols:['id','nome','preco','criado','atualizado'], json:[] },
  fornecedores: { cols:['id','nome','cnpj','telefone','obs','criado','atualizado'], json:[] },
};

const jsonResp = (o, s = 200) =>
  new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });

function parse(v, def) { if (v == null) return def; try { return JSON.parse(v); } catch (e) { return def; } }

export async function onRequest(context) {
  const { request, env } = context;
  const DB = env.DB;
  if (!DB) return jsonResp({ error: 'Banco D1 não conectado (binding DB ausente).' }, 500);
  await DB.prepare('CREATE TABLE IF NOT EXISTS logs (id TEXT PRIMARY KEY, quando INTEGER, quem TEXT, quem_nome TEXT, acao TEXT, alvo TEXT, detalhe TEXT)').run();
  // Coluna de "não compareceu" (adicionada de forma segura; ignora se já existir)
  try { await DB.prepare('ALTER TABLE ordens ADD COLUMN faltou TEXT').run(); } catch (e) { /* coluna já existe */ }
  try { await DB.prepare('ALTER TABLE ordens ADD COLUMN motivo_rejeicao TEXT').run(); } catch (e) { /* coluna já existe */ }
  try { await DB.prepare('ALTER TABLE ordens ADD COLUMN fechado_em TEXT').run(); } catch (e) { /* coluna já existe */ }
  try { await DB.prepare('ALTER TABLE mecanicos ADD COLUMN assiduidade REAL').run(); } catch (e) { /* coluna já existe */ }
  try { await DB.prepare('ALTER TABLE mecanicos ADD COLUMN folha_mensal TEXT').run(); } catch (e) { /* coluna já existe */ }
  try { await DB.prepare('ALTER TABLE clientes ADD COLUMN reativado_em INTEGER').run(); } catch (e) { /* coluna já existe */ }
  try { await DB.prepare('ALTER TABLE ordens ADD COLUMN revisao_de TEXT').run(); } catch (e) { /* coluna já existe */ }
  try { await DB.prepare('ALTER TABLE ordens ADD COLUMN revisada_para TEXT').run(); } catch (e) { /* coluna já existe */ }
  try { await DB.prepare('ALTER TABLE caixa ADD COLUMN competencia TEXT').run(); } catch (e) { /* coluna já existe */ }

  const url = new URL(request.url);
  const parts = url.pathname.split('/').filter(Boolean); // ['gestao','api','<acao>']
  const acao = parts[2] || '';
  const usuario = context.data.usuario || null;
  const perm = await permissoesDoUsuario(DB, usuario);

  try {
    if (request.method === 'GET' && acao === 'state') {
      const [cli, vei, ord, reg, cfg, usu, mec, cxa, pec, forn, lgs] = await Promise.all([
        DB.prepare('SELECT * FROM clientes').all(),
        DB.prepare('SELECT * FROM veiculos').all(),
        DB.prepare('SELECT * FROM ordens').all(),
        DB.prepare('SELECT * FROM regras ORDER BY ordem').all(),
        DB.prepare('SELECT * FROM config').all(),
        DB.prepare('SELECT * FROM usuarios').all(),
        DB.prepare('SELECT * FROM mecanicos').all(),
        DB.prepare('SELECT * FROM caixa').all(),
        DB.prepare('SELECT * FROM pecas').all(),
        DB.prepare('SELECT * FROM fornecedores').all(),
        DB.prepare('SELECT * FROM logs ORDER BY quando DESC LIMIT 1500').all(),
      ]);
      const config = {};
      (cfg.results || []).forEach(r => { config[r.chave] = r.valor; });
      return jsonResp(filtrarEstado({
        clientes: (cli.results || []).map(r => ({ ...r, contatos: parse(r.contatos, []) })),
        veiculos: (vei.results || []).map(r => ({ ...r, entrevista: parse(r.entrevista, null), inspecao: parse(r.inspecao, {}) })),
        ordens:   (ord.results || []).map(r => ({ ...r, itens: parse(r.itens, []), maodeobra: parse(r.maodeobra, []), midias: parse(r.midias, []), pecas_prev: parse(r.pecas_prev, []), descontos: parse(r.descontos, []), faltou: parse(r.faltou, null) })),
        regras:   (reg.results || []),
        usuarios: (usu.results || []).map(({ senha_hash, salt, ...r }) => ({ ...r, perms: parse(r.perms, null) })),
        mecanicos:(mec.results || []).map(r => ({ ...r, folha_mensal: parse(r.folha_mensal, {}) })),
        caixa:    (cxa.results || []),
        pecas:    (pec.results || []),
        fornecedores: (forn.results || []),
        logs: (lgs.results || []),
        sessao: context.data.usuario ? context.data.usuario.id : null, // quem o servidor diz que está logado
        app_versao: '2026-10-10.1',
        config,
      }, perm, usuario && usuario.id));
    }

    if (request.method === 'POST' && acao === 'log') {
      const body = await request.json().catch(() => ({}));
      const e = body.entry || {};
      if (e && e.id) {
        // Quem fez é o login da sessão, não o que o aparelho mandou.
        await DB.prepare('INSERT OR IGNORE INTO logs (id,quando,quem,quem_nome,acao,alvo,detalhe) VALUES (?,?,?,?,?,?,?)')
          .bind(String(e.id), Date.now(), usuario ? usuario.id : '', usuario ? usuario.nome : '', String(e.acao || '').slice(0, 200), String(e.alvo || '').slice(0, 300), String(e.detalhe || '').slice(0, 2000)).run();
      }
      return jsonResp({ ok: true });
    }

    if (request.method === 'POST') {
      const body = await request.json().catch(() => ({}));
      // Gravação sem permissão é descartada sem erro (ok + ignorado), para a sincronização do aparelho
      // não travar nas outras tabelas; na próxima sincronização o aparelho recebe de volta o que vale.
      if (acao === 'upsert') {
        if (!SCHEMA[body.table]) return jsonResp({ error: 'tabela inválida' }, 400);
        const rows = Array.isArray(body.rows) ? body.rows.filter(r => r && r.id) : [];
        const existentes = await existentesParaConferir(DB, body.table, rows, perm);
        const c = conferirGravacao(body.table, rows, perm, existentes);
        if (c.linhas.length) await upsertRows(DB, body.table, c.linhas, c.colunas);
        const ignorado = rows.length - c.linhas.length;
        return jsonResp(ignorado ? { ok: true, ignorado, motivo: c.motivo || 'sem permissão' } : { ok: true });
      }
      if (acao === 'delete') {
        if (!SCHEMA[body.table]) return jsonResp({ error: 'tabela inválida' }, 400);
        if (!podeExcluir(body.table, perm)) return jsonResp({ ok: true, ignorado: true, motivo: 'sem permissão para excluir' });
        await deleteRows(DB, body.table, body.ids || []); return jsonResp({ ok: true });
      }
      if (acao === 'config')  {
        await saveConfig(DB, conferirConfig(body.config || {}, perm)); return jsonResp({ ok: true });
      }
      if (acao === 'replace') {
        if (!perm.admin) return jsonResp({ error: 'Só o administrador pode substituir a base inteira.' }, 403);
        await replaceAll(DB, body); return jsonResp({ ok: true });
      }
    }

    return jsonResp({ error: 'rota não encontrada' }, 404);
  } catch (e) {
    return jsonResp({ error: String((e && e.message) || e) }, 500);
  }
}

/** Para o mecânico: as OS que ele quer gravar, como estão no banco (para saber se são dele). */
async function existentesParaConferir(DB, table, rows, perm) {
  const mapa = new Map();
  if (perm.admin || !perm.semDados || !rows.length || table !== 'ordens') return mapa;
  const ids = rows.map(r => r.id); const q = ids.map(() => '?').join(',');
  const r = await DB.prepare(`SELECT id, mecanico_id, maodeobra FROM ordens WHERE id IN (${q})`).bind(...ids).all();
  (r.results || []).forEach(o => mapa.set(o.id, { ...o, maodeobra: parse(o.maodeobra, []) }));
  return mapa;
}

async function upsertRows(DB, table, rows, soColunas) {
  const s = SCHEMA[table];
  if (!s) throw new Error('tabela inválida: ' + table);
  if (!rows.length) return;
  // soColunas: grava só essas colunas (o resto da linha que já existe fica como está).
  const cols = soColunas ? s.cols.filter(c => soColunas.includes(c)) : s.cols;
  const placeholders = cols.map(() => '?').join(',');
  const updates = cols.filter(c => c !== 'id').map(c => `${c}=excluded.${c}`).join(',');
  const sql = `INSERT INTO ${table} (${cols.join(',')}) VALUES (${placeholders}) ON CONFLICT(id) DO UPDATE SET ${updates}`;
  const stmts = rows.map(row => {
    const vals = cols.map(c => {
      let v = row[c];
      if (s.json.includes(c)) return v === undefined ? null : JSON.stringify(v);
      return v === undefined ? null : v;
    });
    return DB.prepare(sql).bind(...vals);
  });
  await DB.batch(stmts);
}

async function deleteRows(DB, table, ids) {
  if (!SCHEMA[table]) throw new Error('tabela inválida: ' + table);
  if (!ids.length) return;
  const q = ids.map(() => '?').join(',');
  const stmts = [];
  if (table === 'clientes') {
    stmts.push(DB.prepare(`DELETE FROM ordens WHERE veiculo_id IN (SELECT id FROM veiculos WHERE cliente_id IN (${q}))`).bind(...ids));
    stmts.push(DB.prepare(`DELETE FROM veiculos WHERE cliente_id IN (${q})`).bind(...ids));
    stmts.push(DB.prepare(`DELETE FROM clientes WHERE id IN (${q})`).bind(...ids));
  } else if (table === 'veiculos') {
    stmts.push(DB.prepare(`DELETE FROM ordens WHERE veiculo_id IN (${q})`).bind(...ids));
    stmts.push(DB.prepare(`DELETE FROM veiculos WHERE id IN (${q})`).bind(...ids));
  } else {
    stmts.push(DB.prepare(`DELETE FROM ${table} WHERE id IN (${q})`).bind(...ids));
  }
  await DB.batch(stmts);
}

async function saveConfig(DB, config) {
  const entries = Object.entries(config);
  if (!entries.length) return;
  const stmts = entries.map(([k, v]) =>
    DB.prepare('INSERT INTO config (chave,valor) VALUES (?,?) ON CONFLICT(chave) DO UPDATE SET valor=excluded.valor').bind(k, String(v)));
  await DB.batch(stmts);
}

async function replaceAll(DB, body) {
  await DB.batch([
    DB.prepare('DELETE FROM clientes'), DB.prepare('DELETE FROM veiculos'),
    DB.prepare('DELETE FROM ordens'),   DB.prepare('DELETE FROM regras'),
  ]);
  await upsertRows(DB, 'clientes', body.clientes || []);
  await upsertRows(DB, 'veiculos', body.veiculos || []);
  await upsertRows(DB, 'ordens',   body.ordens   || []);
  await upsertRows(DB, 'regras',   body.regras   || []);
  if (body.usuarios) await upsertRows(DB, 'usuarios', body.usuarios);
  if (body.mecanicos) await upsertRows(DB, 'mecanicos', body.mecanicos);
  if (body.caixa) await upsertRows(DB, 'caixa', body.caixa);
  if (body.pecas) await upsertRows(DB, 'pecas', body.pecas);
  if (body.fornecedores) await upsertRows(DB, 'fornecedores', body.fornecedores);
  if (body.config) await saveConfig(DB, body.config);
}
