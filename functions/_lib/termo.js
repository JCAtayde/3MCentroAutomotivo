/**
 * Termo de serviço: a oficina manda um link, o cliente lê o termo inteiro, digita nome e CPF e tira 3 fotos
 * (segurando o documento, frente e verso). Fica guardado o texto exato que ele leu, com a impressão (SHA-256).
 *  - O link vale 7 dias e um aceite só. No banco fica só o resumo do link, nunca o link.
 *  - Deixa de valer se o serviço mudar (impressão do orçamento diferente) ou se a OS encerrar.
 *  - As fotos ficam no R2 em termo/<aleatório>/..., fora da rota pública de mídia: só o administrador abre.
 *  - Dois tipos (coluna tipo): 'servico' (vazio nos antigos) e 'retirada' (termo de retirada do veículo, que não depende
 *    do orçamento: vale também com a OS rejeitada ou executada).
 * Este arquivo não exporta onRequest, então não vira rota.
 */
import { totaisOS } from './contas-os.js';
import { umaVez, coluna } from './esquema.js';

export const SQL_TERMOS = [
  `CREATE TABLE IF NOT EXISTS termos_servico (
    id TEXT PRIMARY KEY, token_hash TEXT UNIQUE, ordem_id TEXT, codigo TEXT, criado INTEGER, criado_por TEXT, criado_por_nome TEXT,
    expira INTEGER, impressao TEXT, total REAL, texto TEXT, texto_hash TEXT, cpf_cadastro TEXT, cancelado INTEGER,
    aceito_em INTEGER, nome TEXT, cpf TEXT, cpf_confere INTEGER, ip TEXT, aparelho TEXT, fotos TEXT, visto INTEGER,
    fotos_apagadas_em INTEGER, fotos_apagadas_por TEXT)`,
  'CREATE INDEX IF NOT EXISTS termos_ordem ON termos_servico (ordem_id)',
  'CREATE TABLE IF NOT EXISTS termo_config (chave TEXT PRIMARY KEY, valor TEXT)',
];
export const DIAS_TERMO = 7;
export const ANOS_FOTOS = 5;
export const FOTOS = ['selfie', 'frente', 'verso'];
export const STATUS_TERMO = ['aguardando', 'andamento', 'liberado'];
export const STATUS_RETIRADA = ['aguardando', 'andamento', 'liberado', 'rejeitado', 'executado'];
export const ehRetirada = (t) => !!t && t.tipo === 'retirada';
const MAX_FOTO = 3 * 1024 * 1024, MIN_FOTO = 2000;

export async function sha256(x) {
  const buf = await crypto.subtle.digest('SHA-256', typeof x === 'string' ? new TextEncoder().encode(x) : x);
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
}

export const soNum = (v) => String(v == null ? '' : v).replace(/\D/g, '');
export function cpfValido(v) {
  const c = soNum(v);
  if (c.length !== 11 || /^(\d)\1{10}$/.test(c)) return false;
  const dv = (n) => { let s = 0; for (let i = 0; i < n; i++) s += Number(c[i]) * (n + 1 - i); const r = (s * 10) % 11; return r === 10 ? 0 : r; };
  return dv(9) === Number(c[9]) && dv(10) === Number(c[10]);
}
/** 1 = igual ao cadastro, 0 = diferente, null = o cadastro não tem CPF (vazio ou CNPJ). */
export function confereCpf(digitado, cadastro) {
  const b = soNum(cadastro);
  return b.length === 11 ? (soNum(digitado) === b ? 1 : 0) : null;
}
/** JPEG de verdade e de tamanho razoável. Devolve '' ou o problema. */
export function problemaFoto(bytes) {
  if (!bytes || bytes.length < MIN_FOTO) return 'A foto veio vazia. Tire de novo.';
  if (bytes.length > MAX_FOTO) return 'A foto ficou grande demais. Tire de novo.';
  if (!(bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff)) return 'O arquivo não é uma foto. Tire de novo.';
  return '';
}

/** '' se pode aceitar, ou o motivo de não poder. */
export function situacaoTermo(termo, os, impressaoAtual, agora = Date.now()) {
  if (!termo) return 'Link não encontrado. Peça um novo à oficina.';
  if (termo.aceito_em) return 'Este termo já foi aceito. Obrigado!';
  if (termo.cancelado) return 'Este link foi substituído ou cancelado. Peça o link novo à oficina.';
  if (Number(termo.expira) < agora) return 'Este link venceu. Peça um novo à oficina.';
  if (ehRetirada(termo)) return os && STATUS_RETIRADA.includes(os.status || 'aguardando') ? '' : 'Esta ordem de serviço não está mais disponível. Fale com a oficina.';
  if (!os || !STATUS_TERMO.includes(os.status || 'aguardando')) return 'Este serviço não está mais aberto. Fale com a oficina.';
  if (termo.impressao !== impressaoAtual) return 'O serviço foi atualizado depois que este link foi enviado. Peça o link novo à oficina.';
  return '';
}

export const MODELO_PADRAO = `TERMO DE COMPROMISSO E ENTENDIMENTO DO SERVIÇO
OS {os} · {data}

1. QUEM CONTRATA
Cliente: {cliente}
CPF/CNPJ no cadastro: {cpf}
Veículo: {carro} · Placa {placa} · KM {km}

2. QUEM FAZ O SERVIÇO
{oficina} · CNPJ {cnpj}
{endereco}

3. O QUE FOI RELATADO
{reclamacao}

4. O QUE SERÁ FEITO
Mão de obra:
{servicos}
Peças:
{pecas}
Valor total: {total}
Prazo combinado: {prazo}
{observacao}

5. AUTORIZAÇÃO
Autorizo a oficina a fazer os serviços e a usar as peças descritos acima, pelo valor informado.

6. SERVIÇO A MAIS
Se aparecer outro problema depois que o carro for aberto ou desmontado, a oficina me avisa e só faz o serviço a mais com a minha nova aprovação.

7. PRAZO
O prazo pode mudar se faltar peça no fornecedor, se aparecer um defeito que só se vê com o carro desmontado ou se eu demorar a responder. A oficina me avisa se isso acontecer.

8. GARANTIA
A garantia legal é de 90 dias, contados da entrega do carro, para os serviços feitos e as peças fornecidas pela oficina. Ela não cobre defeito causado por mau uso, acidente ou mexida de terceiros na mesma parte do carro. Os demais direitos do Código de Defesa do Consumidor continuam valendo.

9. PEÇAS TRAZIDAS PELO CLIENTE
Quando eu trouxer a peça, a qualidade e a garantia da peça ficam com quem a vendeu. A oficina responde pela mão de obra dela.

10. OBJETOS NO CARRO
Fui orientado a retirar dinheiro, documentos e objetos de valor do carro antes de deixá-lo na oficina.

11. RETIRADA DO CARRO
A oficina me avisa quando o carro ficar pronto, e eu combino com ela a data da retirada e o pagamento.

12. TESTE DO CARRO
Autorizo a oficina a ligar e dirigir o carro em trajeto curto, só para testar o serviço.

13. MEUS DADOS E FOTOS
As fotos e os dados enviados com este termo servem só para comprovar quem aceitou o serviço. Ficam guardados em área privada por até 5 anos, e posso pedir à oficina informações sobre eles ou a exclusão, nos limites da lei (LGPD, Lei 13.709/2018).

Declaro que li, entendi e concordo com este termo.`;

const brl = (v) => (Number(v) || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }).replace(/ /g, ' ');
function cpfMascarado(v) {
  const d = soNum(v);
  if (d.length === 11) return `***.${d.slice(3, 6)}.${d.slice(6, 9)}-**`;
  if (d.length === 14) return `${d.slice(0, 2)}.${d.slice(2, 5)}.${d.slice(5, 8)}/${d.slice(8, 12)}-${d.slice(12)}`;
  return 'não informado';
}

/** Troca os campos do modelo pelos dados da OS. Campo desconhecido fica como está (dá para ver o erro). */
export function montarTexto(modelo, { os, veiculo, cliente, empresa, prazo, obs, agora = Date.now() }) {
  const t = totaisOS(os), e = empresa || {}, v = veiculo || {}, c = cliente || {};
  const linhasMdo = t.mdo.filter(m => m.desc || Number(m.valor) > 0).map(m => `- ${m.desc || 'Serviço'}: ${brl(m.valor)}`);
  const linhasPecas = t.itens.filter(i => i.nome || Number(i.valor) > 0).map(i => { const q = Number(i.qtde) || 1; return `- ${q} x ${i.nome || 'Peça'}: ${brl(q * (Number(i.valor) || 0))}`; });
  const campos = {
    os: os.codigo || '', data: new Date(agora).toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' }),
    cliente: c.nome || '', cpf: cpfMascarado(c.cpf), carro: [v.modelo, v.ano, v.cor].filter(Boolean).join(' '), placa: v.placa || '',
    km: os.km ? Number(os.km).toLocaleString('pt-BR') : 'não informado', oficina: e.fantasia || e.razao || 'Oficina', cnpj: cpfMascarado(e.cnpj),
    endereco: [[e.xLgr, e.nro].filter(Boolean).join(', '), e.xCpl, e.xBairro, [e.xMun, e.uf].filter(Boolean).join('/')].filter(Boolean).join(' · '),
    reclamacao: os.reclamacao || 'Não informado.', servicos: linhasMdo.join('\n') || '- Sem mão de obra', pecas: linhasPecas.join('\n') || '- Sem peças',
    total: brl(t.total) + (t.desconto > 0 ? ` (já com desconto de ${brl(t.desconto)})` : ''),
    prazo: String(prazo || '').trim().slice(0, 200) || 'a combinar com a oficina',
    observacao: String(obs || '').trim().slice(0, 1500) ? 'Observações: ' + String(obs).trim().slice(0, 1500) : '',
  };
  return String(modelo || MODELO_PADRAO).replace(/\{([a-z]+)\}/g, (m, k) => (k in campos ? String(campos[k]) : m)).replace(/\r\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
}
export const CAMPOS_MODELO = ['os', 'data', 'cliente', 'cpf', 'carro', 'placa', 'km', 'oficina', 'cnpj', 'endereco', 'reclamacao', 'servicos', 'pecas', 'total', 'prazo', 'observacao'];
export const camposErrados = (modelo) => [...new Set([...String(modelo || '').matchAll(/\{([^{}\n]{1,30})\}/g)].map(m => m[1]).filter(k => !CAMPOS_MODELO.includes(k)))];

export const MODELO_RETIRADA = `TERMO DE RETIRADA DO VEÍCULO
OS {os} · {data}

1. CLIENTE
Titular do cadastro: {cliente}
CPF/CNPJ no cadastro: {cpf}

2. VEÍCULO
{carro} · Placa {placa} · KM na entrada {km}

3. OFICINA
{oficina} · CNPJ {cnpj}
{endereco}

4. SITUAÇÃO DO SERVIÇO
{situacao}
Problema relatado na entrada: {reclamacao}
Defeitos apontados pela oficina: {defeitos}

5. COMO O VEÍCULO SAI
{como}
Quem vai retirar: {quem}

6. VALORES
{valores}
{observacao}

7. DECLARAÇÕES
Solicito e autorizo a retirada do veículo da oficina, nas condições acima.
Fui informado dos defeitos apontados pela oficina. Sei que, sem o reparo, o veículo pode não ter condições seguras de rodar, e assumo a responsabilidade pelo transporte e pelo uso do veículo a partir da retirada.
A oficina não dá garantia sobre serviços que não foram feitos.
Com a retirada, a oficina deixa de ser responsável pela guarda do veículo e dos objetos deixados nele.
Se eu não for o titular do cadastro, declaro que tenho autorização do titular para assinar este termo e retirar o veículo.

8. MEUS DADOS E FOTOS
As fotos e os dados enviados com este termo servem só para comprovar quem aceitou a retirada. Ficam guardados em área privada por até 5 anos, e posso pedir à oficina informações sobre eles ou a exclusão, nos limites da lei (LGPD, Lei 13.709/2018).

Declaro que li, entendi e concordo com este termo.`;

/** Texto do termo de retirada. r = { situacao, como, quem, valores, obs } escritos pela oficina na hora de mandar. */
export function montarTextoRetirada({ os, veiculo, cliente, empresa, r = {}, agora = Date.now() }) {
  const lim = (v, n) => String(v || '').replace(/\r\n/g, '\n').trim().slice(0, n);
  const base = montarTexto('{os}\u0001{data}\u0001{cliente}\u0001{cpf}\u0001{carro}\u0001{placa}\u0001{km}\u0001{oficina}\u0001{cnpj}\u0001{endereco}\u0001{reclamacao}', { os, veiculo, cliente, empresa, agora }).split('\u0001');
  const campos = { os: base[0], data: base[1], cliente: base[2], cpf: base[3], carro: base[4], placa: base[5], km: base[6], oficina: base[7], cnpj: base[8], endereco: base[9], reclamacao: base[10],
    defeitos: lim(os.obs_mecanico, 3000) || 'Nenhum registrado.', situacao: lim(r.situacao, 1500) || 'Não informado.', como: lim(r.como, 300) || 'A combinar com a oficina.',
    quem: lim(r.quem, 300) || 'o próprio cliente', valores: lim(r.valores, 500) || 'Nenhum valor a pagar.', observacao: lim(r.obs, 1500) ? 'Observações: ' + lim(r.obs, 1500) : '' };
  return MODELO_RETIRADA.replace(/\{([a-z]+)\}/g, (m, k) => (k in campos ? String(campos[k]) : m)).replace(/\n{3,}/g, '\n\n').trim();
}

export async function carregarModelo(DB) {
  const r = await DB.prepare("SELECT valor FROM termo_config WHERE chave='modelo'").first();
  return (r && r.valor) || MODELO_PADRAO;
}
export async function garantirTermos(DB) { await umaVez('termos', async () => { await DB.batch(SQL_TERMOS.map(q => DB.prepare(q))); await coluna(DB, 'termos_servico', 'tipo TEXT'); }); }
