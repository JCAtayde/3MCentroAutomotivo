// OS em 3 abas: entrada e diagnóstico · peças necessárias (só a oficina) · orçamento.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { carregar } from './carregar-gestao.mjs';

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

test('Abas: só a escolhida aparece; a padrão segue a fase da OS', () => {
  const g = carregar(['osAbaDe', 'abasOSHtml'], { osStatus: (o) => o.status });
  g.osAbaSel = {};
  const abas = [['entrada', '1 · Entrada|e diagnóstico', 0, 'A1'], ['pecas', '2 · Peças', 2, 'A2'], ['orcamento', '3 · Orçamento', 1, 'A3']];
  const h = g.abasOSHtml({ id: 'o1', status: 'aguardando' }, abas);
  assert.match(h, /data-os-aba="entrada" role="tabpanel">A1/);
  assert.match(h, /data-os-aba="pecas" role="tabpanel" hidden>A2/);
  assert.match(h, /<span class="aba-x"> e diagnóstico<\/span>/);
  assert.equal(g.osAbaDe({ id: 'x', status: 'executado' }), 'orcamento');
  g.osAbaSel = { o1: 'pecas' };
  assert.equal(g.osAbaDe({ id: 'o1', status: 'aguardando' }), 'pecas');
});

test('Peças necessárias nunca saem para o cliente (impressão, página pública, área do cliente)', () => {
  const app = fs.readFileSync(new URL('../../gestao/app.js', import.meta.url), 'utf8');
  for (const f of ['fichaHTML', 'secaoFichaHTML', 'textoFicha']) {
    const ini = app.indexOf('function ' + f + '('); assert.ok(ini > 0, f);
    const fim = app.indexOf('\nfunction ', ini + 10);
    assert.ok(!app.slice(ini, fim).includes('pecas_prev'), f + ' não pode usar pecas_prev');
  }
  for (const d of ['cliente', 'functions/os', 'functions/cliente', 'functions/orcamento', 'functions/termo']) {
    const url = new URL('../../' + d, import.meta.url);
    if (!fs.existsSync(url)) continue;
    const arqs = fs.readdirSync(url, { recursive: true }).filter((n) => /\.(js|html)$/.test(n));
    for (const n of arqs) assert.ok(!fs.readFileSync(new URL('../../' + d + '/' + n, import.meta.url), 'utf8').includes('pecas_prev'), d + '/' + n);
  }
});

test('Linha de inclusão: Enter chama a inclusão', () => {
  const g = carregar(['ENTER_INCLUI']);
  assert.match(g.ENTER_INCLUI('adicionarItemOS("o1")'), /event\.key==="Enter".*adicionarItemOS\("o1"\)/);
});

test('Peças: margem sobre a venda e % acima do custo (exemplo da OS: venda 780, custo 503,53)', () => {
  const g = carregar(['r2', 'pecasTotal', 'pecasCusto', 'markupPecasOS', 'margemPecasOS']);
  const o = { itens: [{ qtde: 1, valor: 780, custo: 503.53 }] };
  assert.equal(g.margemPecasOS(o), 35);   // 276,47 ÷ 780
  assert.equal(g.markupPecasOS(o), 55);   // 276,47 ÷ 503,53
  assert.equal(g.margemPecasOS({ itens: [{ qtde: 1, valor: 100, custo: 0 }] }), 0);
});
