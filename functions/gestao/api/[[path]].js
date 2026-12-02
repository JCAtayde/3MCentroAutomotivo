/**
 * API do sistema da oficina (Cloudflare Pages Function + D1).
 * Rota: /gestao/api/*   |   Binding do banco: DB (D1)
 * Só responde com sessão de login (functions/gestao/api/_middleware.js); o usuário
 * da sessão chega em context.data.usuario.
 * O que cada login recebe e pode gravar é conferido aqui (functions/_lib/permissoes.js),
 * não só na tela: o mecânico recebe só as OS dele e ninguém exclui sem a permissão "Excluir".
 */
import { SQL_TABELA_LIXEIRA, linhasLixeira, ordemRestauracao, NOME_TABELA, rotulo } from '../../_lib/lixeira.js';
import { mesclarLinha, precisaMesclar } from '../../_lib/mesclar.js';
import { SQL_TABELA as SQL_ORCAMENTO, DIAS_VALIDADE, novoToken, faltasAprovacao } from '../../_lib/orcamento-link.js';
import { totaisOS, impressaoOrcamento } from '../../_lib/contas-os.js';
import { garantirTermos } from '../../_lib/termo.js';
import { rotaTermo, listaTermos } from '../../_lib/termo-rotas.js';
import { SQL_TABELA_HISTORICO, JANELA_MS, diffLinha, mesclar, resumo } from '../../_lib/historico.js';
import { permissoesDoUsuario, filtrarEstado, conferirGravacao, podeExcluir, conferirConfig } from '../../_lib/permissoes.js';

const SCHEMA = {
  clientes: { cols:['id','nome','tipo','telefone1','telefone2','endereco','obs','contatos','nascimento','zap_num','lead','cpf','rua','setor','cidade','estado','cep','quadra','lote','numero','complemento','categoria','razao','reativado_em','criado','atualizado','versao'], json:['contatos'] },
  veiculos: { cols:['id','cliente_id','placa','modelo','ano','cor','km_atual','media_km_mes','entrevista','inspecao','cambio','criado','atualizado','versao'], json:['entrevista','inspecao'] },
  ordens:   { cols:['id','veiculo_id','data','km','reclamacao','obs_mecanico','obs_admin','itens','maodeobra','status','agenda_data','agenda_hora','mecanico_id','midias','codigo','pecas_prev','descontos','retorno_de','faltou','motivo_rejeicao','fechado_em','revisao_de','revisada_para','criado','atualizado','versao'], json:['itens','maodeobra','midias','pecas_prev','descontos','faltou'] },
  regras:   { cols:['id','nome','km','meses','ordem','preco'], json:[] },
  mecanicos:{ cols:['id','nome','percentual','ativo','telefone','salario','funcao','socio','assiduidade','folha_mensal','criado','atualizado','versao'], json:['folha_mensal'] },
  caixa:    { cols:['id','tipo','data','valor','forma','taxa','liquido','descricao','ordem_id','parcelas','categoria','funcionario_id','cartao_tipo','socio','conta','vencimento','pagamento','fornecedor_id','parcela_grupo','nota','competencia','criado','atualizado','versao'], json:[] },
  // senha_hash e salt ficam de fora de propósito: senha só muda pelas rotas /gestao/api/auth/*.
  usuarios: { cols:['id','nome','login','status','papel','email','perms','reset','mecanico_id','modo_mec','perfil','criado','atualizado'], json:['perms'] },
  pecas:    { cols:['id','nome','preco','criado','atualizado'], json:[] },
  fornecedores: { cols:['id','nome','cnpj','telefone','obs','criado','atualizado'], json:[] },
};

const TABELAS_COM_VERSAO = ['clientes', 'veiculos', 'ordens', 'mecanicos', 'caixa'];

const jsonResp = (o, s = 200) =>
  new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });

function parse(v, def) { if (v == null) return def; try { return JSON.parse(v); } catch (e) { return def; } }

export async function onRequest(context) {
  const { request, env } = context;
  const DB = env.DB;
  if (!DB) return jsonResp({ error: 'Banco D1 não conectado (binding DB ausente).' }, 500);
  await DB.prepare('CREATE TABLE IF NOT EXISTS logs (id TEXT PRIMARY KEY, quando INTEGER, quem TEXT, quem_nome TEXT, acao TEXT, alvo TEXT, detalhe TEXT)').run();
  await DB.prepare(SQL_TABELA_LIXEIRA).run();
  await DB.batch(SQL_TABELA_HISTORICO.map(q => DB.prepare(q)));
  await DB.prepare(SQL_ORCAMENTO).run();
  await garantirTermos(DB);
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
  // Versão de cada linha, aumentada pelo servidor a cada gravação (para juntar o que dois aparelhos mudaram).
  for (const t of TABELAS_COM_VERSAO) { try { await DB.prepare(`ALTER TABLE ${t} ADD COLUMN versao INTEGER`).run(); } catch (e) { /* coluna já existe */ } }

  const url = new URL(request.url);
  const parts = url.pathname.split('/').filter(Boolean); // ['gestao','api','<acao>']
  const acao = parts[2] || '';
  const usuario = context.data.usuario || null;
  const perm = await permissoesDoUsuario(DB, usuario);

  try {
    if (request.method === 'GET' && acao === 'state') {
      const [cli, vei, ord, reg, cfg, usu, mec, cxa, pec, forn, lgs, orc] = await Promise.all([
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
        DB.prepare('SELECT ordem_id, criado, criado_por_nome, expira, total, decisao, nome, motivo, quando, visto FROM orcamento_links WHERE criado > ? ORDER BY criado DESC LIMIT 500').bind(Date.now() - 60 * 864e5).all(),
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
        orcamentos: (orc.results || []),
        termos: await listaTermos(DB, ord.results || []),
        sessao: context.data.usuario ? context.data.usuario.id : null, // quem o servidor diz que está logado
        app_versao: '2026-12-01.2',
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

    // Orçamento por link: gerar o link (quem edita e vê valores) e marcar resposta como vista.
    if (request.method === 'POST' && (acao === 'orcamento_link' || acao === 'orcamento_visto')) {
      const body = await request.json().catch(() => ({}));
      const podeLink = perm.admin || (!perm.semDados && perm.flags.editar && (perm.flags.valores || perm.flags.receber));
      if (!podeLink) return jsonResp({ error: 'Sem permissão para enviar orçamento.' }, 403);
      const os = await DB.prepare('SELECT * FROM ordens WHERE id=?').bind(String(body.ordem_id || '')).first();
      if (!os) return jsonResp({ error: 'OS não encontrada.' }, 404);
      if (acao === 'orcamento_visto') {
        await DB.prepare('UPDATE orcamento_links SET visto=? WHERE ordem_id=? AND decisao IS NOT NULL AND visto IS NULL').bind(Date.now(), os.id).run();
        return jsonResp({ ok: true });
      }
      if ((os.status || 'aguardando') !== 'aguardando') return jsonResp({ error: 'Só dá para mandar o link com a OS em "Aguardando orçamento".' }, 400);
      const v = await DB.prepare('SELECT * FROM veiculos WHERE id=?').bind(os.veiculo_id).first();
      const c = v ? await DB.prepare('SELECT * FROM clientes WHERE id=?').bind(v.cliente_id).first() : null;
      const faltas = faltasAprovacao(c, v);
      if (faltas.length) return jsonResp({ error: 'Complete antes de mandar o orçamento: ' + faltas.join(', ') + '.' }, 400);
      const t = totaisOS(os);
      if (!(t.total > 0)) return jsonResp({ error: 'O orçamento está sem valor. Lance as peças e a mão de obra antes.' }, 400);
      const token = novoToken(), agora = Date.now(), expira = agora + DIAS_VALIDADE * 864e5;
      await DB.prepare('INSERT INTO orcamento_links (token,ordem_id,criado,criado_por,criado_por_nome,expira,impressao,total) VALUES (?,?,?,?,?,?,?,?)')
        .bind(token, os.id, agora, usuario ? usuario.id : '', usuario ? usuario.nome : '', expira, await impressaoOrcamento(os), t.total).run();
      await anotar(DB, usuario, [{ tabela: 'ordens', registro_id: os.id, rotulo: rotulo('ordens', os), operacao: 'alterou', mudancas: [{ campo: 'orcamento', de: '', para: 'link do orçamento enviado ao cliente (' + t.total.toFixed(2).replace('.', ',') + ')' }] }]);
      return jsonResp({ ok: true, url: url.origin + '/orcamento/' + token, expira, total: t.total, telefone: c.telefone1 || '', nome: c.nome || '' });
    }

    // Termo de serviço com fotos (functions/_lib/termo-rotas.js).
    if (acao.startsWith('termo_')) return await rotaTermo({ acao, request, env, url, DB, usuario, perm, anotar, rotulo });

    // Lixeira: só o administrador vê e restaura.
    if (request.method === 'GET' && acao === 'lixeira') {
      if (!perm.admin) return jsonResp({ error: 'Só o administrador vê a lixeira.' }, 403);
      const r = await DB.prepare('SELECT id, tabela, registro_id, grupo, rotulo, quem_nome, quando, restaurado_em, restaurado_por FROM lixeira ORDER BY quando DESC LIMIT 1000').all();
      return jsonResp({ itens: (r.results || []).map(i => ({ ...i, tipo: NOME_TABELA[i.tabela] || i.tabela })) });
    }
    // Histórico gravado pelo servidor: administrador ou quem tem "Registro de auditoria".
    if (request.method === 'GET' && acao === 'historico') {
      if (!perm.admin && !perm.flags.auditoria) return jsonResp({ error: 'Sem permissão para o histórico.' }, 403);
      const tab = url.searchParams.get('tabela'), id = url.searchParams.get('id');
      const r = tab && id
        ? await DB.prepare('SELECT * FROM historico WHERE tabela=? AND registro_id=? ORDER BY quando DESC LIMIT 300').bind(tab, id).all()
        : await DB.prepare('SELECT * FROM historico ORDER BY quando DESC LIMIT 500').all();
      return jsonResp({ itens: (r.results || []).map(h => { const m = parse(h.mudancas, []); return { ...h, mudancas: m, resumo: resumo(m), tipo: NOME_TABELA[h.tabela] || h.tabela }; }) });
    }
    if (request.method === 'POST' && acao === 'restaurar') {
      if (!perm.admin) return jsonResp({ error: 'Só o administrador restaura da lixeira.' }, 403);
      const body = await request.json().catch(() => ({}));
      return jsonResp(await restaurar(DB, String(body.grupo || ''), usuario));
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
        const antes = c.linhas.length ? await linhasPorId(DB, body.table, c.linhas.map(r => r.id)) : new Map();
        // Junta com o que outro aparelho gravou no meio tempo e dá versão nova a cada linha.
        const comVersao = TABELAS_COM_VERSAO.includes(body.table);
        const versoes = {}, doServidor = {}, conflitos = [];
        const finais = c.linhas.map(r => {
          const a = antes.get(r.id); let linha = r;
          if (comVersao && !c.colunas && precisaMesclar(a, r)) {
            const m = mesclarLinha(a, r, r._base, SCHEMA[body.table].cols, SCHEMA[body.table].json);
            linha = m.linha;
            if (Object.keys(m.doServidor).length) doServidor[r.id] = m.doServidor;
            if (m.conflitos.length) conflitos.push({ id: r.id, rotulo: rotulo(body.table, { ...(a || {}), ...linha }), conflitos: m.conflitos });
          }
          if (comVersao) { linha = { ...linha, versao: (Number(a && a.versao) || 0) + 1 }; versoes[r.id] = linha.versao; }
          return linha;
        });
        if (finais.length) await upsertRows(DB, body.table, finais, c.colunas);
        const ignorado = rows.length - c.linhas.length;
        const quemAntes = conflitos.length ? await ultimosAutores(DB, body.table, conflitos.map(x => x.id)) : {};
        await anotar(DB, usuario, [
          ...conflitos.map(x => ({ tabela: body.table, registro_id: x.id, rotulo: x.rotulo, operacao: 'conflito',
            mudancas: x.conflitos.map(k => ({ campo: k.campo, mantido: k.mantido, descartado: k.descartado, de: '', para: '' })) })),
          ...finais.map(r => {
            const a = antes.get(r.id);
            const cols = c.colunas || SCHEMA[body.table].cols; const depois = Object.fromEntries(Object.entries(r).filter(([k]) => cols.includes(k)));
            return a ? { tabela: body.table, registro_id: r.id, rotulo: rotulo(body.table, { ...a, ...depois }), operacao: 'alterou', mudancas: diffLinha(a, depois, SCHEMA[body.table].json) }
              : { tabela: body.table, registro_id: r.id, rotulo: rotulo(body.table, r), operacao: 'criou', mudancas: [] };
          }),
          ...(ignorado ? [{ tabela: body.table, registro_id: rows.filter(r => !c.linhas.includes(r)).map(r => r.id).slice(0, 5).join(','), rotulo: '',
            operacao: 'recusou', mudancas: [{ campo: 'motivo', de: '', para: (c.motivo || 'sem permissão') + ' (' + ignorado + ' registro(s))' }] }] : []),
        ]);
        const resp = { ok: true };
        if (comVersao) resp.versoes = versoes;
        if (Object.keys(doServidor).length) resp.doServidor = doServidor;
        if (conflitos.length) resp.conflitos = conflitos.map(x => ({ id: x.id, rotulo: x.rotulo, campos: x.conflitos.map(k => k.campo), quem: quemAntes[x.id] || 'outra pessoa' }));
        if (ignorado) Object.assign(resp, { ignorado, motivo: c.motivo || 'sem permissão' });
        return jsonResp(resp);
      }
      if (acao === 'delete') {
        if (!SCHEMA[body.table]) return jsonResp({ error: 'tabela inválida' }, 400);
        const ids = (body.ids || []).map(String);
        if (!podeExcluir(body.table, perm)) {
          await anotar(DB, usuario, [{ tabela: body.table, registro_id: ids.slice(0, 5).join(','), rotulo: '', operacao: 'recusou', mudancas: [{ campo: 'motivo', de: '', para: 'tentou excluir sem permissão (' + ids.length + ' registro(s))' }] }]);
          return jsonResp({ ok: true, ignorado: true, motivo: 'sem permissão para excluir' });
        }
        const apagados = await deleteRows(DB, body.table, ids, usuario);
        await anotar(DB, usuario, apagados.map(a => ({ tabela: a.tabela, registro_id: String(a.linha.id), rotulo: rotulo(a.tabela, a.linha), operacao: 'excluiu', mudancas: [] })));
        return jsonResp({ ok: true, na_lixeira: apagados.length });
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

/** Nome de quem gravou por último cada linha (pelo histórico), para o aviso de conflito. */
async function ultimosAutores(DB, table, ids) {
  const r = {};
  for (const id of ids) {
    const h = await DB.prepare("SELECT quem_nome FROM historico WHERE tabela=? AND registro_id=? AND operacao IN ('alterou','criou','restaurou') ORDER BY ate DESC LIMIT 1").bind(table, id).first();
    if (h && h.quem_nome) r[id] = h.quem_nome;
  }
  return r;
}

/** Linhas atuais do banco por id (em lotes: o D1 aceita até 100 valores por consulta). */
async function linhasPorId(DB, table, ids) {
  const mapa = new Map(); ids = [...new Set(ids)];
  for (let i = 0; i < ids.length; i += 90) {
    const parte = ids.slice(i, i + 90);
    const r = await DB.prepare(`SELECT * FROM ${table} WHERE id IN (${parte.map(() => '?').join(',')})`).bind(...parte).all();
    (r.results || []).forEach(l => mapa.set(l.id, l));
  }
  return mapa;
}

/**
 * Anota no histórico. Alteração da mesma pessoa no mesmo registro dentro da janela vira a mesma linha.
 * Nunca derruba a gravação: se o histórico falhar, a gravação já feita continua valendo.
 */
async function anotar(DB, quem, entradas) {
  try {
    entradas = (entradas || []).filter(e => e && (e.operacao !== 'alterou' || (e.mudancas && e.mudancas.length)));
    if (!entradas.length) return;
    const agora = Date.now(), qid = (quem && quem.id) || '', qnome = (quem && quem.nome) || '';
    const stmts = [];
    for (const e of entradas) {
      if (e.operacao === 'alterou' && entradas.length <= 30) {
        const ult = await DB.prepare("SELECT id, mudancas FROM historico WHERE tabela=? AND registro_id=? AND quem=? AND operacao='alterou' AND ate>? ORDER BY ate DESC LIMIT 1")
          .bind(e.tabela, e.registro_id, qid, agora - JANELA_MS).first();
        if (ult) {
          const m = mesclar(parse(ult.mudancas, []), e.mudancas);
          stmts.push(m.length ? DB.prepare('UPDATE historico SET ate=?, mudancas=?, rotulo=? WHERE id=?').bind(agora, JSON.stringify(m), String(e.rotulo || '').slice(0, 300), ult.id)
            : DB.prepare('DELETE FROM historico WHERE id=?').bind(ult.id)); // voltou ao que era: some
          continue;
        }
      }
      stmts.push(DB.prepare('INSERT INTO historico (id,quando,ate,quem,quem_nome,tabela,registro_id,rotulo,operacao,mudancas) VALUES (?,?,?,?,?,?,?,?,?,?)')
        .bind(crypto.randomUUID(), agora, agora, qid, qnome, e.tabela, String(e.registro_id || ''), String(e.rotulo || '').slice(0, 300), e.operacao, JSON.stringify(e.mudancas || [])));
    }
    if (stmts.length) await DB.batch(stmts);
  } catch (err) { /* o histórico não pode impedir o trabalho */ }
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
  const cols = soColunas ? s.cols.filter(c => soColunas.includes(c) || c === 'versao') : s.cols;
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

/**
 * Exclui guardando antes uma cópia de cada linha na lixeira (no mesmo lote: ou faz tudo ou nada).
 * Cliente leva junto carros e OS; carro leva junto as OS. Devolve quantas linhas foram para a lixeira.
 */
async function deleteRows(DB, table, ids, quem) {
  if (!SCHEMA[table]) throw new Error('tabela inválida: ' + table);
  ids = [...new Set(ids)].filter(Boolean);
  if (!ids.length) return [];
  const lista = (sql, vals) => vals.length ? DB.prepare(sql.replace('(?)', '(' + vals.map(() => '?').join(',') + ')')).bind(...vals).all().then(r => r.results || []) : Promise.resolve([]);
  let clientes = [], veiculos = [], ordens = [], outros = [];
  if (table === 'clientes') {
    clientes = await lista('SELECT * FROM clientes WHERE id IN (?)', ids);
    veiculos = await lista('SELECT * FROM veiculos WHERE cliente_id IN (?)', ids);
    ordens = await lista('SELECT * FROM ordens WHERE veiculo_id IN (?)', veiculos.map(v => v.id));
  } else if (table === 'veiculos') {
    veiculos = await lista('SELECT * FROM veiculos WHERE id IN (?)', ids);
    ordens = await lista('SELECT * FROM ordens WHERE veiculo_id IN (?)', ids);
  } else {
    outros = await lista(`SELECT * FROM ${table} WHERE id IN (?)`, ids);
  }
  const apagados = [...clientes.map(l => ({ tabela: 'clientes', linha: l })), ...veiculos.map(l => ({ tabela: 'veiculos', linha: l })),
    ...ordens.map(l => ({ tabela: 'ordens', linha: l })), ...outros.map(l => ({ tabela: table, linha: l }))];
  if (!apagados.length) return [];
  const grupo = crypto.randomUUID();
  const stmts = linhasLixeira(apagados, quem, grupo).map(x => DB.prepare(
    'INSERT INTO lixeira (id,tabela,registro_id,dados,grupo,rotulo,quem,quem_nome,quando) VALUES (?,?,?,?,?,?,?,?,?)')
    .bind(x.id, x.tabela, x.registro_id, x.dados, x.grupo, x.rotulo, x.quem, x.quem_nome, x.quando));
  for (const { tabela, linha } of apagados) stmts.push(DB.prepare(`DELETE FROM ${tabela} WHERE id=?`).bind(linha.id));
  await DB.batch(stmts);
  return apagados;
}

/** Devolve um grupo da lixeira para o lugar. O que já existe de novo com o mesmo id não é sobrescrito. */
async function restaurar(DB, grupo, quem) {
  if (!grupo) return { error: 'Informe o que restaurar.' };
  const r = await DB.prepare('SELECT * FROM lixeira WHERE grupo=? AND restaurado_em IS NULL').bind(grupo).all();
  const linhas = ordemRestauracao(r.results || []).filter(l => SCHEMA[l.tabela]);
  if (!linhas.length) return { ok: true, restaurados: 0, ja_existiam: 0 };
  const colunasDe = {};
  for (const t of new Set(linhas.map(l => l.tabela))) {
    const info = await DB.prepare(`PRAGMA table_info(${t})`).all();
    colunasDe[t] = new Set((info.results || []).map(c => c.name));
  }
  const stmts = linhas.map(l => {
    const dados = JSON.parse(l.dados || '{}');
    const cols = Object.keys(dados).filter(c => colunasDe[l.tabela].has(c));
    return DB.prepare(`INSERT OR IGNORE INTO ${l.tabela} (${cols.join(',')}) VALUES (${cols.map(() => '?').join(',')})`).bind(...cols.map(c => dados[c]));
  });
  const res = await DB.batch(stmts);
  const restaurados = res.filter(x => x.meta && x.meta.changes > 0).length;
  const agora = Date.now();
  await DB.batch([
    DB.prepare('UPDATE lixeira SET restaurado_em=?, restaurado_por=? WHERE grupo=? AND restaurado_em IS NULL').bind(agora, (quem && quem.nome) || '', grupo),
    DB.prepare('INSERT INTO logs (id,quando,quem,quem_nome,acao,alvo,detalhe) VALUES (?,?,?,?,?,?,?)').bind(crypto.randomUUID(), agora, (quem && quem.id) || '',
      (quem && quem.nome) || '', 'Restaurou da lixeira', linhas[0].rotulo || '', restaurados + ' registro(s) restaurado(s)' + (linhas.length - restaurados ? ', ' + (linhas.length - restaurados) + ' já existiam' : '')),
  ]);
  await anotar(DB, quem, linhas.map(l => ({ tabela: l.tabela, registro_id: l.registro_id, rotulo: l.rotulo, operacao: 'restaurou', mudancas: [] })));
  return { ok: true, restaurados, ja_existiam: linhas.length - restaurados };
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
