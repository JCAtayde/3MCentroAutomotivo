// Lê as funções de conta direto dos arquivos do /gestao (os mesmos que vão para o ar) e as roda
// isoladas, sem navegador e sem banco. Assim o teste confere exatamente o código publicado.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
// O sistema fica em index.html (estrutura) + contas.js + app.js: lê os três, na ordem em que a página carrega.
const HTML = ['index.html', 'contas.js', 'app.js'].map(f => fs.readFileSync(path.join(RAIZ, 'gestao', f), 'utf8')).join('\n');

// Acha "function nome(" (ou "const nome=") no começo de uma declaração e devolve o texto até a chave/; que fecha.
function trecho(nome) {
  const re = new RegExp(`(^|[\\s;}])(function ${nome}\\s*\\(|const ${nome}\\s*=)`, 'm');
  const m = re.exec(HTML);
  if (!m) throw new Error(`Função ${nome} não encontrada no gestao/index.html`);
  let ini = m.index + m[1].length;
  if (HTML.slice(ini - 6, ini) === 'async ') ini -= 6; // async function: mantém o async
  // "function nome(" já consumiu o "(" dos parâmetros: a contagem começa em 1.
  let i = HTML.indexOf(m[2], ini) + m[2].length, prof = m[2].startsWith('const') ? 0 : 1, abriu = false;
  const pilha = []; // modos de texto: ' " ` e ${ dentro de template
  for (; i < HTML.length; i++) {
    const c = HTML[i], topo = pilha[pilha.length - 1];
    if (topo === "'" || topo === '"') { if (c === '\\') i++; else if (c === topo) pilha.pop(); continue; }
    if (topo === '`') { if (c === '\\') i++; else if (c === '`') pilha.pop(); else if (c === '$' && HTML[i + 1] === '{') { pilha.push('${'); i++; } continue; }
    if (c === '/' && HTML[i + 1] === '/') { i = HTML.indexOf('\n', i); continue; }
    if (c === "'" || c === '"' || c === '`') { pilha.push(c); continue; }
    const ehConst = m[2].startsWith('const');
    if (c === '{') { if (topo === '${') pilha.push('{'); else { prof++; if (!ehConst) abriu = true; } continue; }
    if (c === '}') {
      if (topo === '${') { pilha.pop(); continue; }
      if (topo === '{') { pilha.pop(); continue; }
      prof--; if (abriu && prof === 0) return HTML.slice(ini, i + 1);
      continue;
    }
    if (c === '(' || c === '[') { prof++; continue; }
    if (c === ')' || c === ']') { prof--; continue; }
    if (ehConst && prof === 0 && (c === ';' || c === '\n')) return HTML.slice(ini, c === ';' ? i + 1 : i); // const x=... ;
  }
  throw new Error(`Não consegui ler o fim de ${nome}`);
}

/**
 * Monta um ambiente com as funções pedidas. `globais` entra como variáveis soltas (state, notasCompra…).
 * Devolve o contexto: ctx.osTotal(...), ctx.state = ...
 */
export function carregar(nomes, globais = {}) {
  const ctx = vm.createContext({ console, Math, Number, String, Date, JSON, Object, Array, Set, Map, Intl, isFinite, parseFloat, parseInt });
  const codigo = nomes.map(trecho).join('\n')
    .replace(/^const /gm, 'var '); // const vira var para ficar visível no contexto
  vm.runInContext('var state={clientes:[],veiculos:[],ordens:[],caixa:[],mecanicos:[]};\n' + codigo, ctx, { filename: 'gestao/index.html' });
  Object.assign(ctx, globais);
  return ctx;
}

export const existe = (nome) => { try { trecho(nome); return true; } catch { return false; } };
