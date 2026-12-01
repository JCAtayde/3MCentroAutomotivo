// Regra de senha (functions/_lib/senha.js) e a cópia da tela (gestao/index.html).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { problemaSenha } from '../../functions/_lib/senha.js';
import { carregar } from './carregar-gestao.mjs';

const kariston = { login: 'kariston', nome: 'Kariston Rodrigues da Silva' };
const CASOS = [
  ['1234', false], ['abc1234', false],                 // curtas
  ['12345678', false], ['98765432', false], ['34567890', false], // sequência
  ['aaaaaaaa', false], ['senha123', false], ['Password', false], // óbvias
  ['kariston', false], ['kariston2026', false], ['Kariston!', false], // login/nome
  ['kariston-oficina', true],                           // contém o nome, mas não é só o nome
  ['Correia#Dentada9', true], ['oficina3m-goiania', true], ['48271936', true], ['vela de ignicao', true],
];

test('Senha: mínimo 8 e nada óbvio', () => {
  for (const [s, ok] of CASOS) assert.equal(problemaSenha(s, kariston) === '', ok, `"${s}" deveria ${ok ? 'passar' : 'ser recusada'}`);
  assert.match(problemaSenha('1234', kariston), /8 caracteres/);
});

test('Senha: a tela usa exatamente a mesma regra do servidor', () => {
  const g = carregar(['OBVIAS', 'problemaSenha']);
  for (const [s] of CASOS) assert.equal(g.problemaSenha(s, kariston), problemaSenha(s, kariston), s);
});
