/**
 * Contas da OS no servidor, para o que o cliente vê (Área do Cliente e orçamento por link).
 * São as mesmas de gestao/contas.js (pecasTotal, osMdoTotal, descontoTotal, osTotal):
 * scripts/testes/contas-os.test.mjs confere que os dois lados dão o mesmo número.
 * Recebe a linha da OS como está no banco (listas em JSON) ou já lida.
 * Este arquivo não exporta onRequest, então não vira rota.
 */
export function r2(n) { n = Number(n) || 0; const sinal = n < 0 ? -1 : 1; return sinal * Math.round(Math.abs(n) * 100 + 1e-7) / 100; }
const lista = (v) => { if (Array.isArray(v)) return v; try { const x = JSON.parse(v || '[]'); return Array.isArray(x) ? x : []; } catch (e) { return []; } };

export function totaisOS(o) {
  const itens = lista(o.itens), mdo = lista(o.maodeobra), descontos = lista(o.descontos);
  const pecas = r2(itens.reduce((s, i) => s + (Number(i.valor) || 0) * (Number(i.qtde) || 1), 0));
  const maodeobra = r2(mdo.reduce((s, m) => s + (Number(m.valor) || 0), 0));
  const desconto = r2(descontos.reduce((s, d) => s + (Number(d.valor) || 0), 0));
  const bruto = r2(pecas + maodeobra);
  return { itens, mdo, descontos, pecas, maodeobra, desconto, bruto, total: Math.max(0, r2(bruto - desconto)) };
}

/** Impressão do orçamento: muda se mudar peça, quantidade, valor, mão de obra ou desconto. */
export async function impressaoOrcamento(o) {
  const t = totaisOS(o);
  const base = JSON.stringify({
    i: t.itens.map(i => [String(i.nome || ''), Number(i.qtde) || 1, r2(i.valor)]),
    m: t.mdo.map(m => [String(m.desc || ''), r2(m.valor)]),
    d: t.descontos.map(d => r2(d.valor)), t: t.total,
  });
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(base));
  return [...new Uint8Array(buf)].slice(0, 8).map(b => b.toString(16).padStart(2, '0')).join('');
}
