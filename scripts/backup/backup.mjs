// Backup do sistema da oficina: cópia do banco (D1 oficina-3m) e das fotos/vídeos das OS (R2 oficina-3m-midia).
//
// Uso:  node scripts/backup/backup.mjs            (ou o backup.cmd ao lado, que o Agendador do Windows chama)
//       node scripts/backup/backup.mjs --motivo "antes de publicar"
//
// Só LÊ da Cloudflare: nada é gravado no banco nem no R2.
// As cópias têm dados de clientes, então ficam FORA da pasta do projeto (que vai para o GitHub):
//   pasta padrão  C:\SITES\Dados oficina\Backup do sistema   (troque com a variável BACKUP_DIR)
//   banco\AAAA-MM-DD_HHMM.sql   cópia completa do banco (dá para recriar o banco inteiro com ela)
//   fotos\os\...                fotos e vídeos das OS; só baixa o que ainda não tem (incremental)
//   fotos\termo\...             fotos dos termos de serviço (documento do cliente: cuidado com quem abre esta pasta)
//   backup.log                  uma linha por backup, com o resultado
// Guarda todas as cópias do banco dos últimos 60 dias e, das mais antigas, a primeira de cada mês.
// Sai com código 1 se algo falhar (o aviso de pré-publicação usa isso para não publicar sem backup).

import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const PROJETO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const DESTINO = process.env.BACKUP_DIR || 'C:\\SITES\\Dados oficina\\Backup do sistema';
const BANCO = 'oficina-3m';
const BUCKET = 'oficina-3m-midia';
const DIAS_GUARDAR = 60;
// Tabelas que não podem faltar numa cópia boa.
const TABELAS_ESSENCIAIS = ['clientes', 'veiculos', 'ordens', 'caixa', 'usuarios', 'nfe_entrada', 'nfse_saida'];

const i = process.argv.indexOf('--motivo');
const motivo = i > 0 ? String(process.argv[i + 1] || '') : 'diário';
const pastaBanco = path.join(DESTINO, 'banco');
const pastaFotos = path.join(DESTINO, 'fotos');
const arqLog = path.join(DESTINO, 'backup.log');

const doisDig = (n) => String(n).padStart(2, '0');
const agora = new Date();
const carimbo = `${agora.getFullYear()}-${doisDig(agora.getMonth() + 1)}-${doisDig(agora.getDate())}_${doisDig(agora.getHours())}${doisDig(agora.getMinutes())}`;
const quando = agora.toLocaleString('pt-BR');

function registrar(linha) {
  fs.mkdirSync(DESTINO, { recursive: true });
  fs.appendFileSync(arqLog, `${quando} [${motivo}] ${linha}\n`, 'utf8');
  console.log(linha);
}

// Cada chamada tem tempo máximo: se a internet travar, encerra o wrangler (e os processos filhos dele)
// em vez de ficar pendurado. Atenção: enquanto a Cloudflare gera a cópia do banco ("d1 export"), o banco
// não atende o sistema — com 3 MB isso dura segundos; o tempo máximo evita ficar preso por mais.
function wrangler(args, limiteSeg = 120) {
  return new Promise((resolve, reject) => {
    const filho = spawn(`npx --yes wrangler ${args.join(' ')}`, { cwd: PROJETO, shell: true });
    let saida = '', erro = '', estourou = false;
    filho.stdout.on('data', (d) => { saida += d; });
    filho.stderr.on('data', (d) => { erro += d; });
    const relogio = setTimeout(() => {
      estourou = true;
      if (process.platform === 'win32') spawnSync('taskkill', ['/PID', String(filho.pid), '/T', '/F']); else filho.kill('SIGKILL');
    }, limiteSeg * 1000);
    filho.on('close', (codigo) => {
      clearTimeout(relogio);
      if (estourou) return reject(new Error(`wrangler ${args.slice(0, 3).join(' ')} passou de ${limiteSeg} s e foi encerrado (internet lenta?)`));
      if (codigo !== 0) return reject(new Error(`wrangler ${args.slice(0, 3).join(' ')} falhou: ${String(erro || saida).trim().split('\n').slice(-3).join(' ')}`));
      resolve(saida);
    });
  });
}

/** 1. Banco: exporta, confere que está completo e guarda. */
async function copiarBanco() {
  fs.mkdirSync(pastaBanco, { recursive: true });
  const arq = path.join(pastaBanco, `${carimbo}.sql`);
  const tmp = arq + '.parcial';
  try { fs.rmSync(tmp, { force: true }); } catch (e) { /* nada */ }
  await wrangler(['d1', 'export', BANCO, '--remote', `--output="${tmp}"`], 300);
  const sql = fs.readFileSync(tmp, 'utf8');
  const faltando = TABELAS_ESSENCIAIS.filter((t) => !new RegExp(`CREATE TABLE[^(]*\\b${t}\\b`, 'i').test(sql));
  if (faltando.length) { fs.renameSync(tmp, arq + '.INCOMPLETO'); throw new Error('cópia do banco incompleta, faltam as tabelas: ' + faltando.join(', ')); }
  fs.renameSync(tmp, arq);
  const contar = (t) => (sql.match(new RegExp(`INSERT INTO "?${t}"? `, 'g')) || []).length;
  const resumo = `${contar('clientes')} clientes, ${contar('ordens')} OS, ${contar('caixa')} lançamentos de caixa`;
  return { arq, sql, tamanho: fs.statSync(arq).size, resumo };
}

/** 2. Fotos e vídeos das OS: as chaves estão dentro do banco ("os/xxxx.ext"); baixa só as novas. */
async function copiarFotos(sql) {
  const chaves = [...new Set([...(sql.match(/\bos\/[a-z0-9]+\.[a-z0-9]{2,5}\b/gi) || []), ...(sql.match(/\btermo\/[0-9a-f]{36}\/(?:selfie|frente|verso)\.jpg\b/g) || [])])];
  let novas = 0;
  const erros = [];
  for (const chave of chaves) {
    const arq = path.join(pastaFotos, ...chave.split('/'));
    if (fs.existsSync(arq) && fs.statSync(arq).size > 0) continue;
    fs.mkdirSync(path.dirname(arq), { recursive: true });
    try { await wrangler(['r2', 'object', 'get', `${BUCKET}/${chave}`, '--remote', `--file="${arq}"`]); novas++; }
    catch (e) {
      try { fs.rmSync(arq, { force: true }); } catch (e2) { /* nada */ }
      // Foto apagada da OS mas ainda citada no histórico não é falha do backup.
      if (/does not exist|not found|404/i.test(e.message)) continue;
      erros.push(chave);
    }
  }
  return { total: chaves.length, novas, erros };
}

/** 3. Limpeza: últimos 60 dias inteiros + a primeira cópia de cada mês, para sempre. */
function limparAntigos() {
  const limite = Date.now() - DIAS_GUARDAR * 86400000;
  const arqs = fs.readdirSync(pastaBanco).filter((a) => /^\d{4}-\d{2}-\d{2}_\d{4}\.sql$/.test(a)).sort();
  const primeiroDoMes = new Set();
  const vistos = new Set();
  for (const a of arqs) { const mes = a.slice(0, 7); if (!vistos.has(mes)) { vistos.add(mes); primeiroDoMes.add(a); } }
  let apagados = 0;
  for (const a of arqs) {
    const data = new Date(a.slice(0, 10) + 'T12:00:00').getTime();
    if (data < limite && !primeiroDoMes.has(a)) { fs.rmSync(path.join(pastaBanco, a)); apagados++; }
  }
  return apagados;
}

try {
  const b = await copiarBanco();
  const f = await copiarFotos(b.sql);
  const apagados = limparAntigos();
  const mb = (b.tamanho / 1048576).toFixed(1);
  registrar(`OK banco ${path.basename(b.arq)} (${mb} MB: ${b.resumo}) · fotos ${f.total} (${f.novas} novas${f.erros.length ? ', ' + f.erros.length + ' com erro' : ''})${apagados ? ' · ' + apagados + ' cópia(s) antiga(s) removida(s)' : ''}`);
  fs.writeFileSync(path.join(DESTINO, 'ULTIMO-BACKUP.txt'), `Último backup: ${quando} (${motivo})\nBanco: ${path.basename(b.arq)} · ${b.resumo}\nFotos: ${f.total}\n`, 'utf8');
  if (f.erros.length) { registrar('ATENÇÃO fotos que não baixaram: ' + f.erros.slice(0, 10).join(', ')); process.exitCode = 1; }
  // Conferência dos números na cópia que acabou de chegar (só lê a cópia; um aviso não cancela a publicação).
  try {
    const { conferir } = await import('../testes/conferir-dados.mjs');
    const avisos = conferir(b.sql);
    const texto = avisos.length ? avisos.map((x, i) => `${i + 1}. ${x}`).join('\n') : 'Tudo certo: nenhum número fora do lugar.';
    fs.writeFileSync(path.join(DESTINO, 'CONFERENCIA.txt'), `Conferência dos números · ${quando} · ${path.basename(b.arq)}\n\n${texto}\n`, 'utf8');
    registrar(`Conferência: ${avisos.length ? avisos.length + ' aviso(s), veja CONFERENCIA.txt' : 'tudo certo'}`);
  } catch (e) { registrar('Conferência não rodou: ' + e.message); }
} catch (e) {
  registrar('ERRO ' + e.message);
  process.exitCode = 1;
}
