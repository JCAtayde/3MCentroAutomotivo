/* Pix "copia e cola" e QR Code, gerados aqui mesmo (a chave e o valor não vão para nenhum site de terceiros).
   - pixCodigo({chave, nome, cidade, valor, txid}) → texto no padrão do Banco Central (BR Code / EMV, com CRC16).
   - pixChave(texto) → {chave, tipo} normalizada (CPF, CNPJ, e-mail, telefone ou chave aleatória), ou {erro}.
   - qrSvg(texto) → desenho do QR Code (SVG), correção de erro M, versões 1 a 10.
   Testado em scripts/testes/pix.test.mjs. Faz parte do /gestao (carregado antes de app.js). */

function pixSemAcento(t, max) {
  return String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9 .\-]/g, '').replace(/\s+/g, ' ').trim().toUpperCase().slice(0, max);
}
function pixChave(texto) {
  const t = String(texto || '').trim(); if (!t) return { erro: 'Informe a chave Pix.' };
  if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(t)) return { chave: t.toLowerCase(), tipo: 'Chave aleatória' };
  if (t.includes('@')) return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(t) ? { chave: t.toLowerCase(), tipo: 'E-mail' } : { erro: 'E-mail da chave Pix inválido.' };
  const d = t.replace(/\D/g, '');
  const pareceFone = t.startsWith('+') || /[()\s]/.test(t);
  if (pareceFone || d.length === 10 || (d.length === 13 && d.startsWith('55'))) {
    const n = d.startsWith('55') && d.length >= 12 ? d : '55' + d;
    return n.length === 12 || n.length === 13 ? { chave: '+' + n, tipo: 'Telefone' } : { erro: 'Telefone da chave Pix inválido (use DDD + número).' };
  }
  if (d.length === 11) return { chave: d, tipo: 'CPF' };
  if (d.length === 14) return { chave: d, tipo: 'CNPJ' };
  return { erro: 'Chave Pix não reconhecida: use CPF, CNPJ, e-mail, telefone com DDD ou a chave aleatória.' };
}
function pixCrc16(s) { // CRC-16/CCITT-FALSE (polinômio 0x1021, início 0xFFFF), como pede o Banco Central
  let crc = 0xFFFF;
  for (const ch of new TextEncoder().encode(s)) { crc ^= ch << 8; for (let i = 0; i < 8; i++) crc = (crc & 0x8000) ? ((crc << 1) ^ 0x1021) & 0xFFFF : (crc << 1) & 0xFFFF; }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}
function pixCodigo({ chave, nome, cidade, valor, txid }) {
  const campo = (id, v) => id + String(new TextEncoder().encode(v).length).padStart(2, '0') + v;
  const k = pixChave(chave); if (k.erro) throw new Error(k.erro);
  const conta = campo('00', 'br.gov.bcb.pix') + campo('01', k.chave);
  const id = String(txid || '').replace(/[^A-Za-z0-9]/g, '').slice(0, 25) || '***';
  const v = Number(valor) > 0 ? (Math.round(Number(valor) * 100) / 100).toFixed(2) : '';
  const corpo = campo('00', '01') + campo('26', conta) + campo('52', '0000') + campo('53', '986') + (v ? campo('54', v) : '') +
    campo('58', 'BR') + campo('59', pixSemAcento(nome, 25) || 'RECEBEDOR') + campo('60', pixSemAcento(cidade, 15) || 'BRASIL') + campo('62', campo('05', id)) + '6304';
  return corpo + pixCrc16(corpo);
}

/* ---- QR Code (padrão ISO/IEC 18004), modo byte, correção de erro M ---- */
const QR_ECC_M = [-1, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26];   // códigos de correção por bloco, versões 1–10
const QR_BLOCOS_M = [-1, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5];          // número de blocos, versões 1–10
function qrModulosDados(ver) { let r = (16 * ver + 128) * ver + 64; if (ver >= 2) { const n = Math.floor(ver / 7) + 2; r -= (25 * n - 10) * n - 55; if (ver >= 7) r -= 36; } return r; }
function qrCodigosDados(ver) { return Math.floor(qrModulosDados(ver) / 8) - QR_ECC_M[ver] * QR_BLOCOS_M[ver]; }
function qrMul(x, y) { let z = 0; for (let i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11D); z ^= ((y >>> i) & 1) * x; } return z; }
function qrDivisor(grau) { const r = new Array(grau).fill(0); r[grau - 1] = 1; let raiz = 1;
  for (let i = 0; i < grau; i++) { for (let j = 0; j < r.length; j++) { r[j] = qrMul(r[j], raiz); if (j + 1 < r.length) r[j] ^= r[j + 1]; } raiz = qrMul(raiz, 0x02); } return r; }
function qrResto(dados, divisor) { const r = divisor.map(() => 0);
  for (const b of dados) { const f = b ^ r.shift(); r.push(0); divisor.forEach((c, i) => { r[i] ^= qrMul(c, f); }); } return r; }
function qrBitsFormato(mascara) { const dado = (0 << 3) | mascara; let rem = dado; // nível M = 0
  for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537); return ((dado << 10) | rem) ^ 0x5412; }
function qrMatriz(texto) {
  const bytes = [...new TextEncoder().encode(String(texto))];
  let ver = 1; for (; ver <= 10; ver++) { const bitsCont = ver <= 9 ? 8 : 16; if (4 + bitsCont + bytes.length * 8 <= qrCodigosDados(ver) * 8) break; }
  if (ver > 10) throw new Error('Texto grande demais para o QR Code.');
  // dados: modo byte (0100), quantidade, bytes, terminador, preenchimento
  const bits = []; const por = (v, n) => { for (let i = n - 1; i >= 0; i--) bits.push((v >>> i) & 1); };
  por(4, 4); por(bytes.length, ver <= 9 ? 8 : 16); bytes.forEach(b => por(b, 8));
  const cap = qrCodigosDados(ver) * 8; por(0, Math.min(4, cap - bits.length)); por(0, (8 - bits.length % 8) % 8);
  for (let p = 0xEC; bits.length < cap; p ^= 0xEC ^ 0x11) por(p, 8);
  const dados = []; for (let i = 0; i < bits.length; i += 8) dados.push(parseInt(bits.slice(i, i + 8).join(''), 2));
  // correção de erro por blocos e intercalação
  const nb = QR_BLOCOS_M[ver], ecc = QR_ECC_M[ver], brutos = Math.floor(qrModulosDados(ver) / 8);
  const curtos = nb - brutos % nb, tamCurto = Math.floor(brutos / nb), div = qrDivisor(ecc), blocos = [];
  for (let i = 0, k = 0; i < nb; i++) { const d = dados.slice(k, k + tamCurto - ecc + (i < curtos ? 0 : 1)); k += d.length; const e = qrResto(d, div); if (i < curtos) d.push(0); blocos.push(d.concat(e)); }
  const final = []; for (let i = 0; i < blocos[0].length; i++) blocos.forEach((b, j) => { if (i !== tamCurto - ecc || j >= curtos) final.push(b[i]); });
  // desenho
  const n = ver * 4 + 17; const m = Array.from({ length: n }, () => new Array(n).fill(false)); const fx = Array.from({ length: n }, () => new Array(n).fill(false));
  const fixo = (x, y, v) => { m[y][x] = v; fx[y][x] = true; };
  for (let i = 0; i < n; i++) { fixo(6, i, i % 2 === 0); fixo(i, 6, i % 2 === 0); }
  const localizador = (x, y) => { for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) { const d = Math.max(Math.abs(dx), Math.abs(dy)), xx = x + dx, yy = y + dy; if (xx >= 0 && xx < n && yy >= 0 && yy < n) fixo(xx, yy, d !== 2 && d !== 4); } };
  localizador(3, 3); localizador(n - 4, 3); localizador(3, n - 4);
  const pos = []; if (ver > 1) { const na = Math.floor(ver / 7) + 2, passo = Math.ceil((ver * 4 + 4) / (na * 2 - 2)) * 2; pos.push(6); for (let p = n - 7; pos.length < na; p -= passo) pos.splice(1, 0, p); }
  pos.forEach((a, i) => pos.forEach((b, j) => { if ((i === 0 && j === 0) || (i === 0 && j === pos.length - 1) || (i === pos.length - 1 && j === 0)) return;
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) fixo(a + dx, b + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1); }));
  const formato = (masc) => { const b = qrBitsFormato(masc), bit = (i) => ((b >>> i) & 1) === 1;
    for (let i = 0; i <= 5; i++) fixo(8, i, bit(i)); fixo(8, 7, bit(6)); fixo(8, 8, bit(7)); fixo(7, 8, bit(8)); for (let i = 9; i < 15; i++) fixo(14 - i, 8, bit(i));
    for (let i = 0; i < 8; i++) fixo(n - 1 - i, 8, bit(i)); for (let i = 8; i < 15; i++) fixo(8, n - 15 + i, bit(i)); fixo(8, n - 8, true); };
  formato(0);
  if (ver >= 7) { let rem = ver; for (let i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >>> 11) * 0x1F25); const b = (ver << 12) | rem;
    for (let i = 0; i < 18; i++) { const v = ((b >>> i) & 1) === 1, a = n - 11 + i % 3, c = Math.floor(i / 3); fixo(a, c, v); fixo(c, a, v); } }
  let i = 0;
  for (let dir = n - 1; dir >= 1; dir -= 2) { if (dir === 6) dir = 5;
    for (let v = 0; v < n; v++) for (let j = 0; j < 2; j++) { const x = dir - j, sobe = ((dir + 1) & 2) === 0, y = sobe ? n - 1 - v : v;
      if (!fx[y][x] && i < final.length * 8) { m[y][x] = ((final[i >>> 3] >>> (7 - (i & 7))) & 1) === 1; i++; } } }
  const mascaraEm = (k, x, y) => [(x + y) % 2, y % 2, x % 3, (x + y) % 3, (Math.floor(x / 3) + Math.floor(y / 2)) % 2, x * y % 2 + x * y % 3, (x * y % 2 + x * y % 3) % 2, ((x + y) % 2 + x * y % 3) % 2][k] === 0;
  const aplicar = (k) => { for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (!fx[y][x] && mascaraEm(k, x, y)) m[y][x] = !m[y][x]; };
  const penalidade = () => { let p = 0;
    const linha = (get) => { for (let a = 0; a < n; a++) { let cor = null, run = 0; for (let b = 0; b < n; b++) { const c = get(a, b); if (c === cor) { run++; if (run === 5) p += 3; else if (run > 5) p++; } else { cor = c; run = 1; } } } };
    linha((a, b) => m[a][b]); linha((a, b) => m[b][a]);
    for (let y = 0; y < n - 1; y++) for (let x = 0; x < n - 1; x++) { const c = m[y][x]; if (c === m[y][x + 1] && c === m[y + 1][x] && c === m[y + 1][x + 1]) p += 3; }
    const padrao = [true, false, true, true, true, false, true, false, false, false, false];
    for (let a = 0; a < n; a++) for (let b = 0; b + 11 <= n; b++) { let h1 = true, h2 = true, v1 = true, v2 = true;
      for (let k = 0; k < 11; k++) { if (m[a][b + k] !== padrao[k]) h1 = false; if (m[a][b + k] !== padrao[10 - k]) h2 = false; if (m[b + k][a] !== padrao[k]) v1 = false; if (m[b + k][a] !== padrao[10 - k]) v2 = false; }
      p += 40 * (h1 + h2 + v1 + v2); }
    let esc = 0; m.forEach(l => l.forEach(c => { if (c) esc++; })); p += Math.floor(Math.abs(esc * 20 - n * n * 10) / (n * n)) * 10;
    return p; };
  let melhor = 0, menor = Infinity;
  for (let k = 0; k < 8; k++) { aplicar(k); formato(k); const p = penalidade(); if (p < menor) { menor = p; melhor = k; } aplicar(k); }
  aplicar(melhor); formato(melhor);
  return m;
}
function qrSvg(texto, px) {
  const m = qrMatriz(texto), n = m.length, borda = 4, t = n + borda * 2; let caminho = '';
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (m[y][x]) caminho += `M${x + borda},${y + borda}h1v1h-1z`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${t} ${t}" width="${px || 220}" height="${px || 220}" shape-rendering="crispEdges" role="img" aria-label="QR Code Pix"><rect width="${t}" height="${t}" fill="#fff"/><path d="${caminho}" fill="#000"/></svg>`;
}
