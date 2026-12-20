/**
 * Permissões do /gestao conferidas no servidor.
 *
 * Antes o servidor mandava o banco inteiro para qualquer login e aceitava qualquer gravação:
 * as permissões existiam só na tela. Agora as mesmas regras da tela valem aqui:
 *  - o mecânico (modo mecânico ou ligado a um cadastro de mecânico, sem ser gestor) recebe só as OS dele,
 *    os carros e o nome dos clientes dessas OS — sem caixa, salários, fornecedores, histórico de outros;
 *  - excluir exige a permissão "Excluir registros"; usuários e perfis, só o administrador;
 *  - cada tabela só aceita gravação de quem tem a permissão daquela parte do sistema.
 *
 * As regras repetem as funções da tela (permAtual, ehMecRestrito, osDoMecanico em gestao/index.html);
 * scripts/testes/permissoes.test.mjs confere que os perfis padrão daqui e de lá são os mesmos.
 * Este arquivo não exporta onRequest, então não vira rota.
 */

// Mesmas listas e perfis padrão de gestao/index.html (FLAGS_TELAS, FLAGS_ACOES, FLAGS_MIDIA, PERFIS_PADRAO).
// scripts/testes/permissoes.test.mjs falha se os dois lados ficarem diferentes.
export const TODAS_FLAGS = ['painel', 'ordens', 'clientes', 'veiculos', 'financeiro', 'saldos', 'fornecedores', 'fiscal', 'boletos', 'regras', 'config', 'acessos', 'folha', 'auditoria',
  'editar', 'excluir', 'valores', 'liberar', 'receber', 'relatorios', 'ver_comissao', 'reabrir', 'importar', 'melhorar_ia', 'emitir_nota',
  'midia_entrada', 'midia_problemas', 'modo_mec'];
const flagsAll = (v) => Object.fromEntries(TODAS_FLAGS.map(k => [k, v]));
export const PERFIS_PADRAO = [
  { id: 'mecanico', flags: Object.assign(flagsAll(false), { ordens: true, editar: true, liberar: true, midia_entrada: true, midia_problemas: true, modo_mec: true }) },
  { id: 'atendente', flags: Object.assign(flagsAll(false), { ver_comissao: true, painel: true, ordens: true, clientes: true, veiculos: true, financeiro: true, fornecedores: true, boletos: true, regras: true, editar: true, valores: true, liberar: true, receber: true, midia_entrada: true, midia_problemas: true, folha: true, relatorios: true, melhorar_ia: true , emitir_nota: true}) },
  { id: 'gestor', flags: Object.assign(flagsAll(false), { ver_comissao: true, painel: true, ordens: true, clientes: true, veiculos: true, financeiro: true, saldos: true, fornecedores: true, fiscal: true, boletos: true, regras: true, editar: true, excluir: false, valores: true, liberar: true, receber: true, midia_entrada: true, midia_problemas: true, folha: true, relatorios: true, reabrir: true, auditoria: true, importar: true, melhorar_ia: true , emitir_nota: true}) },
  { id: 'admin', flags: flagsAll(true) },
];

export function modoMecRestrito(v) {
  if (v === false || v === 0) return false;
  if (v == null) return true;
  const s = String(v).trim().toLowerCase();
  if (s === '' || s === '1' || s === '1.0' || s === 'true' || s === 'sim') return true;
  if (s === '0' || s === '0.0' || s === 'false' || s === 'nao' || s === 'não' || s === 'off' || Number(s) === 0) return false;
  return true;
}

/** Perfis em vigor: os gravados pelo administrador (config.perfis_json) ou os padrão recebidos. */
export function perfisDe(perfisJson, padrao = PERFIS_PADRAO) {
  try { const a = JSON.parse(perfisJson || ''); if (Array.isArray(a) && a.length) return a; } catch (e) { /* usa o padrão */ }
  return padrao;
}

/**
 * Permissões do usuário da sessão.
 * usuario: linha de usuarios (papel, perfil, mecanico_id, modo_mec); perfis: lista de perfis; mecanicos: linhas de mecanicos.
 */
export function permissoes(usuario, perfis, mecanicos = []) {
  if (!usuario) return { admin: false, flags: {}, restrito: true, semDados: true, mecanicoId: '' };
  const mecanicoId = usuario.mecanico_id || '';
  if (usuario.papel === 'admin') return { admin: true, flags: new Proxy({}, { get: () => true }), restrito: false, mecanicoId };
  if (usuario.papel === 'sistema') return { admin: false, flags: {}, restrito: true, semDados: false, mecanicoId: '', sistema: true }; // busca automática de notas
  const achar = (id) => (perfis || []).find(p => p.id === id);
  let perf = usuario.perfil ? achar(usuario.perfil) : null;
  if (!perf) { // mesmo critério de perfilPadraoLegado() da tela
    const mec = !!mecanicoId && modoMecRestrito(usuario.modo_mec);
    const socio = !!mecanicoId && (mecanicos || []).some(m => m.id === mecanicoId && (m.socio === '1' || m.socio === 1 || m.socio === true));
    perf = achar(mec ? 'mecanico' : socio ? 'gestor' : 'atendente');
  }
  const flags = { ...((perf && perf.flags) || {}) };
  // Permissão nova: perfil gravado antes dela existir segue o padrão (atendente e gestor usam), até o administrador marcar ou desmarcar.
  if (perf) ['melhorar_ia', 'fiscal', 'emitir_nota'].forEach(k => { if (flags[k] === undefined) flags[k] = PERFIS_PADRAO.some(p => p.id === perf.id && p.flags[k]); });
  // ehMecRestrito(): modo mecânico ou ligado a um mecânico, sem ser gestor (gestor = vê saldos). Na dúvida, fecha.
  const restrito = !flags.saldos && (!!flags.modo_mec || !!mecanicoId);
  // semDados: o mecânico de verdade, que não vê valores nem recebe. Esse não recebe caixa, salários, custos
  // nem dados pessoais dos clientes. Quem é restrito mas recebe pagamento (perfil de atendente ligado a um
  // mecânico) continua recebendo o necessário para isso; a tela já limita as OS dele.
  const semDados = restrito && !flags.valores && !flags.receber && !flags.financeiro && !flags.saldos && !flags.folha;
  return { admin: false, flags, restrito, semDados, mecanicoId };
}

export const osDoMecanico = (o, mid) => !!mid && (o.mecanico_id === mid || (Array.isArray(o.maodeobra) && o.maodeobra.some(m => m && m.mecanico_id === mid)));

// O que o mecânico recebe de cada cadastro (o resto fica no servidor).
export const COLUNAS_MECANICO = {
  clientes: ['id', 'nome', 'tipo', 'categoria', 'razao'],
  mecanicos: ['id', 'nome', 'ativo', 'funcao', 'percentual', 'socio'],
  usuarios: ['id', 'nome', 'login', 'status', 'papel', 'perfil', 'mecanico_id', 'modo_mec', 'perms'],
  pecas: ['id', 'nome', 'preco'],
};
const so = (obj, cols) => Object.fromEntries(cols.filter(c => c in obj).map(c => [c, obj[c]]));
const CONFIG_OCULTA_MECANICO = ['metas_json'];

/** Filtra o estado completo (formato da resposta de GET /state) para o usuário. */
export function filtrarEstado(dados, perm, usuarioId) {
  if (perm.admin || !perm.semDados) {
    // Usuários: só o administrador vê e-mail e pedidos de senha dos outros.
    if (!perm.admin) dados.usuarios = (dados.usuarios || []).map(u => (u.id === usuarioId ? u : { ...u, email: '', reset: '', senha_fraca: null }));
    // Movimentação financeira: sem permissão de financeiro, saldos, boletos ou folha, recebe só os pagamentos das OS
    // (para lançar e ver o adiantamento/recebimento na própria OS). Antes a tela escondia, mas o caixa inteiro vinha.
    if (!perm.admin && !veCaixaInteiro(perm)) dados.caixa = (dados.caixa || []).filter(m => m && m.ordem_id);
    return dados;
  }
  const mid = perm.mecanicoId;
  const ordens = (dados.ordens || []).filter(o => osDoMecanico(o, mid));
  // Carros e nomes dos clientes vão todos: o "Nova OS" do mecânico precisa achar o carro pela placa.
  const config = { ...(dados.config || {}) };
  CONFIG_OCULTA_MECANICO.forEach(k => delete config[k]);
  return {
    ...dados,
    ordens,
    clientes: (dados.clientes || []).map(c => so(c, COLUNAS_MECANICO.clientes)),
    mecanicos: (dados.mecanicos || []).map(m => so(m, COLUNAS_MECANICO.mecanicos)),
    usuarios: (dados.usuarios || []).filter(u => u.id === usuarioId).map(u => so(u, COLUNAS_MECANICO.usuarios)),
    pecas: (dados.pecas || []).map(p => so(p, COLUNAS_MECANICO.pecas)),
    caixa: [], fornecedores: [], termos: [],
    logs: (dados.logs || []).filter(l => l.quem === usuarioId),
    orcamentos: (dados.orcamentos || []).filter(x => ordens.some(o => o.id === x.ordem_id)),
    config,
  };
}

// Quem grava em cada tabela (fora o administrador, que grava tudo). Basta ter uma das permissões.
const QUEM_GRAVA = {
  clientes: ['editar'], veiculos: ['editar'], ordens: ['editar', 'liberar', 'receber', 'reabrir'],
  regras: ['regras', 'config'], pecas: ['editar'], fornecedores: ['fornecedores', 'editar'],
  caixa: ['receber', 'financeiro', 'saldos', 'boletos', 'folha'],
  mecanicos: ['folha', 'config', 'acessos'],
  usuarios: [], // só o administrador
};

/**
 * Decide o que fazer com uma gravação. Devolve { ok, linhas, colunas?, motivo? }:
 *  - linhas: as que podem ser gravadas (as outras são descartadas sem erro, para a sincronização não travar);
 *  - colunas: se vier, só essas colunas são atualizadas nas linhas que já existem (as escondidas ficam como estão).
 * existentes: Map id → linha atual do banco (só precisa para o mecânico em ordens/veiculos).
 */
export function conferirGravacao(tabela, linhas, perm, existentes = new Map()) {
  if (perm.admin) return { ok: true, linhas };
  const precisa = QUEM_GRAVA[tabela];
  if (!precisa) return { ok: false, linhas: [], motivo: 'tabela inválida' };
  if (!precisa.some(f => perm.flags[f])) return { ok: false, linhas: [], motivo: 'sem permissão para ' + tabela };
  if (!perm.semDados) return { ok: true, linhas };
  // Mecânico: só mexe nas OS dele (ou cria uma nova); do cliente, só nas colunas que recebe.
  if (tabela === 'ordens') {
    const lin = linhas.filter(o => { const atual = existentes.get(o.id); return atual ? osDoMecanico(atual, perm.mecanicoId) : true; });
    return { ok: true, linhas: lin };
  }
  if (tabela === 'veiculos') return { ok: true, linhas };
  if (tabela === 'clientes') return { ok: true, linhas, colunas: COLUNAS_MECANICO.clientes };
  if (tabela === 'pecas') return { ok: true, linhas, colunas: COLUNAS_MECANICO.pecas };
  return { ok: false, linhas: [], motivo: 'mecânico não grava ' + tabela };
}

/** Excluir: precisa de "Excluir registros"; usuários só o administrador; o mecânico nunca exclui. */
export function podeExcluir(tabela, perm) {
  if (perm.admin) return true;
  if (tabela === 'usuarios' || perm.semDados) return false;
  return !!perm.flags.excluir;
}

/** Configurações: o mecânico não grava; perfis só o administrador. Devolve a config que pode ser gravada. */
export function conferirConfig(cfg, perm) {
  if (perm.admin) return { ...cfg };
  if (perm.semDados) return {};
  const c = { ...cfg }; delete c.perfis_json; return c;
}


/** Permissões do login (perfis gravados pelo administrador ou os padrão). */
export async function permissoesDoUsuario(DB, usuario) {
  if (!usuario) return permissoes(null);
  if (usuario.papel === 'admin' || usuario.papel === 'sistema') return permissoes(usuario, []);
  const [pj, mec] = await Promise.all([
    DB.prepare("SELECT valor FROM config WHERE chave='perfis_json'").first(),
    usuario.mecanico_id ? DB.prepare('SELECT id, socio FROM mecanicos WHERE id=?').bind(usuario.mecanico_id).all() : Promise.resolve({ results: [] }),
  ]);
  return permissoes(usuario, perfisDe(pj && pj.valor), mec.results || []);
}


// Rotas do fiscal que mostram ou mexem na configuração fiscal (as que mudam empresa, ambiente e certificado já são só do administrador).
// Emitir, cancelar e devolver nota de verdade: permissão "Emitir e cancelar nota fiscal".
export const ROTAS_EMITIR_NOTA = ['emitir', 'nfse_emitir', 'cancelar_nota', 'nfse_cancelar', 'devolver'];
export const precisaPermFiscal = (metodo, acao) => (acao === 'certificado' && metodo === 'GET') || (acao === 'regra' && metodo === 'POST');

export const veCaixaInteiro = (perm) => !!(perm.admin || perm.flags.financeiro || perm.flags.saldos || perm.flags.boletos || perm.flags.folha);
