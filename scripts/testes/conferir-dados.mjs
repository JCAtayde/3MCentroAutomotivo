// Conferência dos dados de verdade, feita sobre a cópia do backup (nunca no banco da Cloudflare).
// Procura números que não fecham: taxa de cartão absurda, OS paga a mais, desconto maior que a OS, valor negativo.
// Roda sozinho depois de cada backup (scripts/backup/backup.mjs) e grava CONFERENCIA.txt na pasta do backup.
// À mão:  node scripts/testes/conferir-dados.mjs            (usa o backup mais recente)
//         node scripts/testes/conferir-dados.mjs arquivo.sql
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';

const N = (v) => Number(v) || 0;
const r2 = (n) => Math.round(N(n) * 100 + (n < 0 ? -1e-7 : 1e-7)) / 100;
const J = (s) => { try { const v = JSON.parse(s || '[]'); return Array.isArray(v) ? v : []; } catch { return []; } };
const brl = (v) => N(v).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const dt = (iso) => (iso ? iso.split('-').reverse().join('/') : 'sem data');

/** Devolve a lista de avisos (texto) a partir do conteúdo de um arquivo .sql do backup. */
export function conferir(sqlTexto) {
  const db = new DatabaseSync(':memory:');
  db.exec(sqlTexto);
  const ordens = db.prepare('SELECT * FROM ordens').all();
  const caixa = db.prepare('SELECT * FROM caixa').all();
  const veic = Object.fromEntries(db.prepare('SELECT id, modelo, placa FROM veiculos').all().map((v) => [v.id, v]));
  const nomeOS = (o) => { const v = veic[o.veiculo_id] || {}; return `OS ${o.codigo || '(sem código)'} de ${dt(o.data)} · ${[v.modelo, v.placa].filter(Boolean).join(' ') || 'veículo?'}`; };
  const avisos = [];

  // 1) Cartão: o que cai na conta (líquido) fora do normal
  for (const m of caixa) {
    if (m.tipo !== 'entrada' || m.forma !== 'cartao' || !(N(m.valor) > 0)) continue;
    const liq = m.liquido == null || m.liquido === '' ? N(m.valor) : N(m.liquido);
    const pct = (N(m.valor) - liq) / N(m.valor) * 100;
    if (pct > 25) avisos.push(`Cartão de ${dt(m.data)} (${m.descricao || 'sem descrição'}): cobrado ${brl(m.valor)}, gravado que cai na conta ${brl(liq)} (taxa de ${pct.toFixed(1).replace('.', ',')}%). Confira o "líquido": se estiver errado, o saldo do banco no sistema está abaixo do real.`);
    if (liq > N(m.valor) + 0.005) avisos.push(`Cartão de ${dt(m.data)} (${m.descricao || ''}): o líquido ${brl(liq)} é maior que o valor ${brl(m.valor)}.`);
  }

  // 2) Valores negativos
  for (const m of caixa) if (N(m.valor) < 0) avisos.push(`Lançamento de caixa de ${dt(m.data)} com valor negativo: ${brl(m.valor)} (${m.descricao || ''}).`);
  for (const o of ordens) {
    for (const i of J(o.itens)) { if (N(i.valor) < 0 || N(i.custo) < 0 || N(i.qtde) < 0) avisos.push(`${nomeOS(o)}: peça "${i.nome}" com valor, custo ou quantidade negativa.`); }
    for (const m of J(o.maodeobra)) { if (N(m.valor) < 0 || N(m.custo) < 0) avisos.push(`${nomeOS(o)}: serviço "${m.desc || ''}" com valor negativo.`); }
  }

  // 3) OS: desconto maior que o valor e pagamento acima do total
  for (const o of ordens) {
    const bruto = r2(J(o.itens).reduce((s, i) => s + N(i.valor) * (N(i.qtde) || 1), 0) + J(o.maodeobra).reduce((s, m) => s + N(m.valor), 0));
    const desc = r2(J(o.descontos).reduce((s, d) => s + N(d.valor), 0));
    if (desc > bruto + 0.005) avisos.push(`${nomeOS(o)}: desconto de ${brl(desc)} maior que o valor da OS (${brl(bruto)}).`);
    const total = Math.max(0, r2(bruto - desc));
    const pago = r2(caixa.filter((m) => m.ordem_id === o.id && m.tipo === 'entrada').reduce((s, m) => s + N(m.valor), 0));
    if (pago > total + 0.005) avisos.push(`${nomeOS(o)}: recebido ${brl(pago)}, mas o total da OS é ${brl(total)} (${brl(pago - total)} a mais).`);
  }

  // 4) Pagamento de OS que não existe mais
  const ids = new Set(ordens.map((o) => o.id));
  for (const m of caixa) if (m.ordem_id && !ids.has(m.ordem_id)) avisos.push(`Recebimento de ${dt(m.data)} (${brl(m.valor)}, ${m.descricao || ''}) ligado a uma OS que não existe mais.`);

  return avisos;
}

// Uso direto pela linha de comando
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const pasta = path.join(process.env.BACKUP_DIR || 'C:\\SITES\\Dados oficina\\Backup do sistema', 'banco');
  const arq = process.argv[2] || path.join(pasta, fs.readdirSync(pasta).filter((a) => a.endsWith('.sql')).sort().pop());
  const avisos = conferir(fs.readFileSync(arq, 'utf8'));
  console.log(`Conferência de ${path.basename(arq)}: ${avisos.length ? avisos.length + ' aviso(s)' : 'tudo certo'}`);
  avisos.forEach((a, i) => console.log(`${i + 1}. ${a}`));
}
