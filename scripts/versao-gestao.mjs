// Põe no endereço de app.css, contas.js e app.js (em gestao/index.html) uma impressão do conteúdo: ?v=<8 letras>.
// A Cloudflare guarda esses arquivos por horas; com a impressão, arquivo mudado = endereço novo = ninguém recebe cópia velha.
// Rodar depois de mexer em qualquer um dos três:   node scripts/versao-gestao.mjs
// O teste scripts/testes/sintaxe.test.mjs falha (e o pre-push não publica) se a página estiver com impressão desatualizada.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const ARQUIVOS = ['app.css', 'contas.js', 'pix.js', 'app.js'];

/** Impressão de 8 letras do conteúdo (ignora a diferença de fim de linha Windows/Linux). */
export function impressao(nome) {
  const t = fs.readFileSync(path.join(RAIZ, 'gestao', nome), 'utf8').replace(/\r\n/g, '\n');
  return crypto.createHash('sha256').update(t).digest('hex').slice(0, 8);
}

/** index.html com os endereços atualizados. */
export function paginaAtualizada(html) {
  for (const f of ARQUIVOS) {
    const re = new RegExp(`(["'])/gestao/${f.replace('.', '\\.')}(\\?v=[0-9a-f]*)?\\1`, 'g');
    if (!re.test(html)) throw new Error(`gestao/index.html não carrega /gestao/${f}`);
    html = html.replace(re, `$1/gestao/${f}?v=${impressao(f)}$1`);
  }
  return html;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const arq = path.join(RAIZ, 'gestao', 'index.html');
  const antes = fs.readFileSync(arq, 'utf8'); const depois = paginaAtualizada(antes);
  if (antes === depois) console.log('gestao/index.html já está com as impressões em dia.');
  else { fs.writeFileSync(arq, depois); console.log('gestao/index.html atualizado: ' + ARQUIVOS.map(f => f + '?v=' + impressao(f)).join(', ')); }
}
