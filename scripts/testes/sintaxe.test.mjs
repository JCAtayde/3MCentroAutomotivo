// Confere se o código JavaScript de cada página e de cada função do servidor está escrito sem erro.
// Um erro de digitação aqui derruba a tela inteira; com este teste a publicação é cancelada antes.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { paginaAtualizada } from '../versao-gestao.mjs';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const IGNORAR = new Set(['node_modules', '.git', '.wrangler', 'ponte-fiscal', 'scripts', 'docs', '.claude']);

function arquivos(dir, ext, lista = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (IGNORAR.has(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) arquivos(p, ext, lista); else if (p.endsWith(ext)) lista.push(p);
  }
  return lista;
}

test('Páginas: o JavaScript dentro de cada .html está sem erro de escrita', () => {
  const paginas = arquivos(RAIZ, '.html');
  assert.ok(paginas.some(p => p.endsWith(path.join('gestao', 'index.html'))));
  for (const p of paginas) {
    const html = fs.readFileSync(p, 'utf8');
    const blocos = [...html.matchAll(/<script(\s[^>]*)?>([\s\S]*?)<\/script>/gi)]
      .filter(m => !/\bsrc=/.test(m[1] || '') && !/type=["'](application\/ld\+json|application\/json|text\/template|module)["']/i.test(m[1] || ''));
    blocos.forEach((m, i) => {
      try { new vm.Script(m[2], { filename: `${path.relative(RAIZ, p)} (script ${i + 1})` }); }
      catch (e) { assert.fail(`${path.relative(RAIZ, p)}, bloco <script> ${i + 1}: ${e.message}`); }
    });
  }
});

test('Servidor: as funções da Cloudflare (functions/) estão sem erro de escrita', async () => {
  for (const p of arquivos(path.join(RAIZ, 'functions'), '.js')) {
    const codigo = fs.readFileSync(p, 'utf8');
    // Só a sintaxe: troca import/export por algo que o vm.Script aceita, sem executar nada.
    const semModulo = codigo.replace(/^\s*import\s[^;]+;/gm, '').replace(/^\s*export\s+(default\s+)?/gm, '');
    try { new vm.Script(`(async()=>{${semModulo}\n})`, { filename: path.relative(RAIZ, p) }); }
    catch (e) { assert.fail(`${path.relative(RAIZ, p)}: ${e.message}`); }
  }
});

test('Gestão: o código separado (contas.js, app.js, sw.js) está sem erro de escrita e a página carrega os dois na ordem', () => {
  for (const f of ['contas.js', 'pix.js', 'app.js', 'sw.js']) {
    const p = path.join(RAIZ, 'gestao', f);
    try { new vm.Script(fs.readFileSync(p, 'utf8'), { filename: 'gestao/' + f }); } catch (e) { assert.fail('gestao/' + f + ': ' + e.message); }
  }
  const html = fs.readFileSync(path.join(RAIZ, 'gestao', 'index.html'), 'utf8');
  const c = html.indexOf('src="/gestao/contas.js'), a = html.indexOf('src="/gestao/app.js');
  assert.ok(c > 0 && a > c, 'index.html precisa carregar contas.js antes de app.js');
  assert.ok(html.includes('href="/gestao/app.css'), 'index.html precisa carregar app.css');
});

test('Gestão: nenhuma caixa cinza do navegador (alert, confirm, prompt); usa avisar/perguntar/pedirTexto', () => {
  const html = ['index.html', 'contas.js', 'pix.js', 'app.js'].map(f => fs.readFileSync(path.join(RAIZ, 'gestao', f), 'utf8')).join('\n');
  const achados = [...html.matchAll(/(^|[^a-zA-Z_.$])(alert|confirm|prompt)\(/g)].map(m => {
    const linha = html.slice(0, m.index).split('\n').length; return `linha ${linha}: ${m[2]}(`;
  });
  assert.deepEqual(achados, []);
});

test('Gestão: a página aponta para a versão atual de app.css, contas.js e app.js (?v=impressão do conteúdo)', () => {
  // A Cloudflare guarda esses arquivos por horas. Se mudou o arquivo e não a impressão, alguém receberia a cópia velha.
  const html = fs.readFileSync(path.join(RAIZ, 'gestao', 'index.html'), 'utf8');
  assert.equal(paginaAtualizada(html), html, 'Rode: node scripts/versao-gestao.mjs  (e grave o gestao/index.html)');
});

test('Gestão: tamanhos de letra seguem a escala (--fs-*); px solto só em números de destaque (25 px ou mais) e nos impressos', () => {
  const soltos = [];
  const conferir = (nome, texto, fora = () => false) => texto.split('\n').forEach((l, i) => {
    if (fora(i)) return;
    for (const m of l.matchAll(/font-size\s*:\s*([0-9.]+)px/g)) if (Number(m[1]) < 25) soltos.push(`${nome}:${i + 1} font-size:${m[1]}px`);
  });
  const css = fs.readFileSync(path.join(RAIZ, 'gestao', 'app.css'), 'utf8');
  const lc = css.split('\n'); const r0 = lc.findIndex(l => l.trim().startsWith(':root{')); let r1 = r0; while (r1 >= 0 && !lc[r1].includes('}')) r1++;
  conferir('app.css', css, (i) => i >= r0 && i <= r1);
  conferir('index.html', fs.readFileSync(path.join(RAIZ, 'gestao', 'index.html'), 'utf8'));
  const js = fs.readFileSync(path.join(RAIZ, 'gestao', 'app.js'), 'utf8'); const lj = js.split('\n');
  const ini = (p) => lj.findIndex(l => l.startsWith(p)); const fim = (i) => { let j = i + 1; while (j < lj.length && !/^(async )?function /.test(lj[j])) j++; return j; };
  const f0 = ini('const FICHA_CSS=`'), f1 = fim(ini('function fichaHTML(')), c0 = ini('function imprimirCaixaHTML('), c1 = fim(c0);
  conferir('app.js', js, (i) => (i >= f0 && i < f1) || (i >= c0 && i < c1)); // ficha e caixa impressos abrem fora do sistema
  assert.deepEqual(soltos, [], 'Use var(--fs-xs|sm|base|md|lg|xl|2xl|3xl) em vez de px');
});
