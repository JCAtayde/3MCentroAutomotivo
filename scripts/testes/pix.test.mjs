// Pix copia e cola e QR Code (gestao/pix.js), conferidos com exemplos publicados.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const ctx = vm.createContext({ TextEncoder, Math, String, Number, Array, Infinity, parseInt, Error });
vm.runInContext(fs.readFileSync(path.join(RAIZ, 'gestao', 'pix.js'), 'utf8'), ctx, { filename: 'gestao/pix.js' });

test('Pix: CRC16 igual ao do exemplo do manual do BR Code (Banco Central)', () => {
  assert.equal(ctx.pixCrc16('123456789'), '29B1'); // valor de referência do CRC-16/CCITT-FALSE
  const exemplo = '00020126580014br.gov.bcb.pix0136123e4567-e12b-12d1-a456-4266554400005204000053039865802BR5913Fulano de Tal6008BRASILIA62070503***6304';
  assert.equal(ctx.pixCrc16(exemplo), '1D3D');
});

test('Pix: código copia e cola no formato do Banco Central, com valor e identificador', () => {
  const c = ctx.pixCodigo({ chave: '123e4567-e12b-12d1-a456-426655440000', nome: 'Fulano de Tal', cidade: 'Brasília', valor: 0 });
  assert.equal(c.slice(0, -4), '00020126580014br.gov.bcb.pix0136123e4567-e12b-12d1-a456-4266554400005204000053039865802BR5913FULANO DE TAL6008BRASILIA62070503***6304');
  assert.equal(c.slice(-4), ctx.pixCrc16(c.slice(0, -4)));
  const v = ctx.pixCodigo({ chave: '49.958.723/0001-97', nome: '3M Centro Automotivo Ltda Goiânia', cidade: 'Goiânia', valor: 859.8, txid: 'OS-47U3C2' });
  assert.match(v, /^000201/); assert.ok(v.includes('011449958723000197')); // CNPJ só com números
  assert.ok(v.includes('5406859.80'));                     // valor com ponto e 2 casas
  assert.ok(v.includes('5925' + '3M CENTRO AUTOMOTIVO LTDA')); // nome cortado em 25, sem acento
  assert.ok(v.includes('6007GOIANIA'));
  assert.ok(v.includes('62120508OS47U3C2'));               // identificador só com letras e números
  assert.throws(() => ctx.pixCodigo({ chave: '', nome: 'X', cidade: 'Y' }), /Informe a chave/);
});

test('Pix: reconhece o tipo de chave', () => {
  assert.deepEqual({ ...ctx.pixChave('49.958.723/0001-97') }, { chave: '49958723000197', tipo: 'CNPJ' });
  assert.deepEqual({ ...ctx.pixChave('123.456.789-09') }, { chave: '12345678909', tipo: 'CPF' });
  assert.deepEqual({ ...ctx.pixChave('(62) 99876-5432') }, { chave: '+5562998765432', tipo: 'Telefone' });
  assert.deepEqual({ ...ctx.pixChave('+55 62 3100-0115') }, { chave: '+556231000115', tipo: 'Telefone' });
  assert.deepEqual({ ...ctx.pixChave('Financeiro@Oficina.com.br') }, { chave: 'financeiro@oficina.com.br', tipo: 'E-mail' });
  assert.equal(ctx.pixChave('123e4567-E12B-12d1-a456-426655440000').tipo, 'Chave aleatória');
  assert.ok(ctx.pixChave('12345').erro);
});

test('QR Code: correção de erro do exemplo clássico (HELLO WORLD, versão 1-M)', () => {
  const dados = [32, 91, 11, 120, 209, 114, 220, 77, 67, 64, 236, 17, 236, 17, 236, 17];
  assert.deepEqual([...ctx.qrResto(dados, ctx.qrDivisor(10))], [196, 35, 39, 119, 235, 215, 231, 226, 93, 23]);
});

test('QR Code: bits de formato do nível M iguais à tabela do padrão', () => {
  const tabela = ['101010000010010', '101000100100101', '101111001111100', '101101101001011', '100010111111001', '100000011001110', '100111110010111', '100101010100000'];
  tabela.forEach((b, k) => assert.equal(ctx.qrBitsFormato(k).toString(2).padStart(15, '0'), b, 'máscara ' + k));
});

test('QR Code: tamanho certo, cantos de leitura no lugar e cabe um Pix inteiro', () => {
  const pix = ctx.pixCodigo({ chave: '49958723000197', nome: '3M CENTRO AUTOMOTIVO', cidade: 'GOIANIA', valor: 12345.67, txid: 'OS47U3C2' });
  const m = ctx.qrMatriz(pix); const n = m.length;
  assert.ok(n >= 25 && n <= 57 && (n - 17) % 4 === 0, 'tamanho ' + n);
  for (const [x0, y0] of [[0, 0], [n - 7, 0], [0, n - 7]]) { // os 3 quadrados de canto: borda escura 7x7 e miolo 3x3
    for (let i = 0; i < 7; i++) { assert.equal(m[y0][x0 + i], true); assert.equal(m[y0 + 6][x0 + i], true); assert.equal(m[y0 + i][x0], true); assert.equal(m[y0 + i][x0 + 6], true); }
    assert.equal(m[y0 + 3][x0 + 3], true); assert.equal(m[y0 + 1][x0 + 1], false);
  }
  assert.equal(m[n - 8][8], true); // módulo escuro fixo
  assert.match(ctx.qrSvg(pix), /^<svg[\s\S]*<path d="M/);
  assert.throws(() => ctx.qrMatriz('x'.repeat(400)), /grande demais/);
});
