/**
 * Orçamento por link: a oficina gera um link exclusivo (não dá para adivinhar) e manda ao cliente;
 * o cliente vê o orçamento e aprova ou recusa. Fica registrado quem (nome digitado), quando, IP e aparelho.
 *  - Aprovou: a OS vai para "Em andamento" (igual ao botão Aprovado da tela).
 *  - Recusou: fica o motivo e a oficina é avisada; quem encerra a OS é a oficina (o carro está lá).
 *  - O link vale 15 dias, uma resposta só, e deixa de valer se o orçamento mudar (impressão diferente)
 *    ou se a OS sair de "Aguardando orçamento".
 * Este arquivo não exporta onRequest, então não vira rota.
 */
export const SQL_TABELA = `CREATE TABLE IF NOT EXISTS orcamento_links (
  token TEXT PRIMARY KEY, ordem_id TEXT, criado INTEGER, criado_por TEXT, criado_por_nome TEXT, expira INTEGER,
  impressao TEXT, total REAL, decisao TEXT, nome TEXT, motivo TEXT, quando INTEGER, ip TEXT, aparelho TEXT, visto INTEGER)`;
export const DIAS_VALIDADE = 15;

export function novoToken() { const a = new Uint8Array(18); crypto.getRandomValues(a); return [...a].map(b => b.toString(16).padStart(2, '0')).join(''); }
export const tokenValido = (t) => /^[0-9a-f]{36}$/.test(String(t || ''));

/** O que falta no cadastro para a OS poder ser aprovada (mesma regra de faltasAprovacao na tela). */
export function faltasAprovacao(cliente, veiculo) {
  const f = [];
  if (!cliente) f.push('responsável (cliente) vinculado');
  else { if (!String(cliente.nome || '').trim()) f.push('nome do responsável'); if (!String(cliente.telefone1 || '').trim()) f.push('telefone do responsável'); }
  if (!veiculo) f.push('veículo');
  else { if (!String(veiculo.placa || '').trim()) f.push('placa do carro'); if (!String(veiculo.modelo || '').trim()) f.push('modelo do carro'); }
  return f;
}

/**
 * Situação do link para responder. Devolve '' se pode responder, ou o motivo de não poder.
 * link: linha de orcamento_links; os: linha da OS; impressaoAtual: impressão do orçamento agora.
 */
export function situacaoLink(link, os, impressaoAtual, agora = Date.now()) {
  if (!link || !os) return 'Link não encontrado. Peça um novo à oficina.';
  if (link.decisao) return link.decisao === 'aprovado' ? 'Este orçamento já foi aprovado. Obrigado!' : 'Este orçamento já foi respondido.';
  if (Number(link.expira) < agora) return 'Este link venceu. Peça um novo à oficina.';
  if ((os.status || 'aguardando') !== 'aguardando') return 'Este orçamento não está mais aguardando resposta. Fale com a oficina.';
  if (link.impressao !== impressaoAtual) return 'O orçamento foi atualizado depois que este link foi enviado. Peça o link novo à oficina.';
  return '';
}
