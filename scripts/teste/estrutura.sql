PRAGMA defer_foreign_keys=TRUE;
CREATE TABLE clientes (
  id TEXT PRIMARY KEY,
  nome TEXT NOT NULL,
  tipo TEXT DEFAULT 'Preventiva',
  telefone1 TEXT DEFAULT '',
  telefone2 TEXT DEFAULT '',
  endereco TEXT DEFAULT '',
  obs TEXT DEFAULT '',
  contatos TEXT DEFAULT '[]',
  criado INTEGER,
  atualizado INTEGER
, nascimento TEXT DEFAULT '', zap_num TEXT DEFAULT '1', lead TEXT DEFAULT '', cpf TEXT, rua TEXT, setor TEXT, cidade TEXT, estado TEXT, cep TEXT, quadra TEXT, lote TEXT, numero TEXT, complemento TEXT, categoria TEXT, razao TEXT, reativado_em INTEGER);
CREATE TABLE veiculos (
  id TEXT PRIMARY KEY,
  cliente_id TEXT,
  placa TEXT DEFAULT '',
  modelo TEXT DEFAULT '',
  ano TEXT DEFAULT '',
  cor TEXT DEFAULT '',
  km_atual INTEGER,
  media_km_mes INTEGER,
  entrevista TEXT,
  inspecao TEXT DEFAULT '{}',
  criado INTEGER,
  atualizado INTEGER
, cambio TEXT DEFAULT '');
CREATE TABLE ordens (
  id TEXT PRIMARY KEY,
  veiculo_id TEXT,
  data TEXT,
  km INTEGER,
  reclamacao TEXT DEFAULT '',
  obs_mecanico TEXT DEFAULT '',
  obs_admin TEXT DEFAULT '',
  itens TEXT DEFAULT '[]',
  criado INTEGER,
  atualizado INTEGER
, maodeobra TEXT DEFAULT '[]', status TEXT DEFAULT 'aguardando', agenda_data TEXT, agenda_hora TEXT, mecanico_id TEXT, midias TEXT, codigo TEXT, pecas_prev TEXT, descontos TEXT, retorno_de TEXT, faltou TEXT, motivo_rejeicao TEXT, fechado_em TEXT, revisao_de TEXT, revisada_para TEXT);
CREATE TABLE regras (
  id TEXT PRIMARY KEY,
  nome TEXT NOT NULL,
  km INTEGER DEFAULT 0,
  meses INTEGER DEFAULT 0,
  ordem INTEGER DEFAULT 0
, preco REAL DEFAULT 0);
CREATE TABLE config (
  chave TEXT PRIMARY KEY,
  valor TEXT
);
CREATE TABLE usuarios (
  id TEXT PRIMARY KEY,
  nome TEXT NOT NULL,
  login TEXT,
  senha_hash TEXT,
  salt TEXT,
  status TEXT DEFAULT 'pendente',
  papel TEXT DEFAULT 'operador',
  criado INTEGER,
  atualizado INTEGER
, email TEXT DEFAULT '', perms TEXT DEFAULT '', reset TEXT DEFAULT '', mecanico_id TEXT, modo_mec TEXT, perfil TEXT);
CREATE TABLE mecanicos (
  id TEXT PRIMARY KEY,
  nome TEXT NOT NULL,
  percentual INTEGER DEFAULT 50,
  ativo INTEGER DEFAULT 1,
  criado INTEGER,
  atualizado INTEGER
, telefone TEXT, salario REAL DEFAULT 0, funcao TEXT, socio TEXT, assiduidade REAL, folha_mensal TEXT);
CREATE TABLE caixa (
  id TEXT PRIMARY KEY,
  tipo TEXT NOT NULL,
  data TEXT,
  valor REAL DEFAULT 0,
  forma TEXT,
  taxa REAL DEFAULT 0,
  liquido REAL DEFAULT 0,
  descricao TEXT,
  ordem_id TEXT,
  criado INTEGER,
  atualizado INTEGER
, parcelas INTEGER DEFAULT 1, categoria TEXT, funcionario_id TEXT, cartao_tipo TEXT, socio TEXT, conta TEXT, vencimento TEXT, pagamento TEXT, fornecedor_id TEXT, parcela_grupo TEXT, nota TEXT, competencia TEXT);
CREATE TABLE pecas (
  id TEXT PRIMARY KEY,
  nome TEXT NOT NULL,
  preco REAL DEFAULT 0,
  criado INTEGER,
  atualizado INTEGER
, ncm TEXT, cest TEXT, ean TEXT, unidade TEXT, custo REAL, origem TEXT, codigo_forn TEXT, fornecedor_id TEXT, codigo TEXT, regra_fiscal TEXT);
CREATE TABLE portal_contas (
  id TEXT PRIMARY KEY,
  cliente_id TEXT,
  cpf TEXT,
  zap TEXT,
  senha_hash TEXT,
  salt TEXT,
  ativo INTEGER DEFAULT 0,
  criado INTEGER,
  atualizado INTEGER
);
CREATE TABLE portal_convites (
  token TEXT PRIMARY KEY,
  cliente_id TEXT,
  exp INTEGER,
  usado INTEGER DEFAULT 0,
  criado INTEGER
);
CREATE TABLE portal_logins (
  id TEXT PRIMARY KEY,
  cliente_id TEXT,
  quando TEXT,
  ts INTEGER,
  criado INTEGER
);
CREATE TABLE portal_config ( chave TEXT PRIMARY KEY, valor TEXT );
CREATE TABLE fornecedores (id TEXT PRIMARY KEY, nome TEXT, cnpj TEXT, telefone TEXT, obs TEXT, criado INTEGER, atualizado INTEGER);
CREATE TABLE logs (id TEXT PRIMARY KEY, quando INTEGER, quem TEXT, quem_nome TEXT, acao TEXT, alvo TEXT, detalhe TEXT);
CREATE TABLE nfe_entrada (chave TEXT PRIMARY KEY, nsu TEXT, status TEXT, numero TEXT, serie TEXT,
      cnpj_emit TEXT, nome_emit TEXT, fornecedor_id TEXT, dh_emi TEXT, valor REAL, situacao_sefaz TEXT, tp_nf TEXT,
      manifestado INTEGER, manifesto_msg TEXT, tentou_completar INTEGER, xml TEXT, criado INTEGER, atualizado INTEGER, historico INTEGER, comprovante TEXT, obs TEXT, rateio_un INTEGER, conferida INTEGER, conferida_por TEXT, devolucao_forn INTEGER, ref_chave TEXT);
CREATE TABLE nfe_entrada_itens (id TEXT PRIMARY KEY, chave TEXT, n_item INTEGER, codigo TEXT, ean TEXT,
      descricao TEXT, ncm TEXT, cest TEXT, cfop TEXT, unidade TEXT, qtde REAL, valor_unit REAL, valor_total REAL, origem TEXT, peca_id TEXT, v_frete REAL, v_seg REAL, v_desc REAL, v_outro REAL, v_ipi REAL, v_st REAL, custo_unit REAL, icms_cst TEXT, pis_cst TEXT);
CREATE TABLE dfe_controle (id TEXT PRIMARY KEY, ult_nsu TEXT, max_nsu TEXT, espera_ate INTEGER,
      ultima_execucao INTEGER, ultimo_status TEXT, estoque_desde INTEGER);
CREATE TABLE nfe_destinos (id TEXT PRIMARY KEY, item_id TEXT, chave TEXT, ordem_id TEXT, os_item_id TEXT,
    qtde REAL, quem TEXT, criado INTEGER);
CREATE TABLE nfe_saida (id TEXT PRIMARY KEY, ordem_id TEXT, modelo TEXT, serie TEXT, numero INTEGER, tp_amb INTEGER,
      chave TEXT, status TEXT, cstat TEXT, xmotivo TEXT, nprot TEXT, dh_emi TEXT, valor REAL, dest_doc TEXT, dest_nome TEXT, dados TEXT,
      xml TEXT, qrcode TEXT, url_chave TEXT, cancel_xml TEXT, cancel_prot TEXT, cancel_just TEXT, quem TEXT, criado INTEGER, atualizado INTEGER, tipo TEXT, ref_chave TEXT);
CREATE TABLE nfe_numeracao (id TEXT PRIMARY KEY, proximo INTEGER);
CREATE TABLE fiscal_config (chave TEXT PRIMARY KEY, valor TEXT);
CREATE TABLE auth_gestao (chave TEXT PRIMARY KEY, valor TEXT);
CREATE TABLE auth_tentativas (chave TEXT PRIMARY KEY, falhas INTEGER, desde INTEGER);
CREATE TABLE nfse_saida (id TEXT PRIMARY KEY, ordem_id TEXT, tp_amb INTEGER, serie TEXT, n_dps TEXT,
      chave TEXT, numero TEXT, status TEXT, erros TEXT, valor REAL, desconto REAL, iss_retido INTEGER, tomador_doc TEXT, tomador_nome TEXT,
      descricao TEXT, dados TEXT, xml TEXT, dps TEXT, cancel_xml TEXT, cancel_just TEXT, quem TEXT, criado INTEGER, atualizado INTEGER);
CREATE TABLE nfe_devolucao_itens (id TEXT PRIMARY KEY, saida_id TEXT, item_id TEXT, chave TEXT, qtde REAL, criado INTEGER);
CREATE TABLE nfe_devolucao_forn (id TEXT PRIMARY KEY, ret_chave TEXT, item_id TEXT, chave TEXT, qtde REAL, criado INTEGER);
CREATE INDEX idx_veiculos_cliente ON veiculos(cliente_id);
CREATE INDEX idx_veiculos_placa ON veiculos(placa);
CREATE INDEX idx_ordens_veiculo ON ordens(veiculo_id);
CREATE INDEX idx_usuarios_login ON usuarios(login);
CREATE INDEX idx_nfe_itens_chave ON nfe_entrada_itens (chave);
CREATE INDEX idx_nfe_saida_os ON nfe_saida (ordem_id);
CREATE INDEX idx_nfse_saida_os ON nfse_saida (ordem_id);
CREATE INDEX idx_nfe_dev_item ON nfe_devolucao_itens (item_id);
