// Busca única (buscarTudo em gestao/index.html): placa, nome, telefone, CPF e número da OS.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { carregar } from './carregar-gestao.mjs';

function montar(restrito = false) {
  const g = carregar(['semAcento', 'normPlaca', 'normDoc', 'veiculosDe', 'buscarTudo'], {
    soDoMec: (l) => restrito ? l.filter(o => o.mecanico_id === 'm1') : l,
  });
  g.state.clientes = [
    { id: 'c1', nome: 'José Antônio da Silva', telefone1: '(62) 99876-5432', cpf: '123.456.789-09' },
    { id: 'c2', nome: 'Maria José Pereira', telefone1: '62 98111-2233', cpf: '' },
    { id: 'c3', nome: 'Transportes Goiás Ltda', razao: 'Transportadora Goiás Logística', telefone1: '6232221100', cpf: '12.345.678/0001-90' },
  ];
  g.state.veiculos = [
    { id: 'v1', cliente_id: 'c1', placa: 'ABC-1D23', modelo: 'Gol 1.0', ano: '2015' },
    { id: 'v2', cliente_id: 'c2', placa: 'QWE4R56', modelo: 'Onix 1.4', ano: '2019' },
    { id: 'v3', cliente_id: 'c3', placa: 'ABC9Z99', modelo: 'Strada', ano: '2020' },
  ];
  g.state.ordens = [
    { id: 'o1', veiculo_id: 'v1', codigo: '47U3C2', data: '2026-11-10', mecanico_id: 'm1' },
    { id: 'o2', veiculo_id: 'v1', codigo: 'K9P2X1', data: '2026-11-28', mecanico_id: 'm2' },
    { id: 'o3', veiculo_id: 'v2', codigo: 'Z7Q1W4', data: '2026-11-20', mecanico_id: 'm1' },
  ];
  return g;
}
const ids = (l) => [...l].map(x => x.id);

test('Busca: placa com ou sem traço, minúscula, e as OS do carro aparecem', () => {
  const g = montar();
  for (const q of ['ABC1D23', 'abc-1d23', 'abc 1d23']) {
    const r = g.buscarTudo(q);
    assert.deepEqual(ids(r.veiculos), ['v1'], q);
    assert.deepEqual(ids(r.ordens), ['o2', 'o1'], q); // mais recente primeiro
  }
  assert.deepEqual(ids(montar().buscarTudo('abc').veiculos), ['v1', 'v3']); // parte da placa
});

test('Busca: nome sem acento e fora de ordem; razão social', () => {
  const g = montar();
  assert.deepEqual(ids(g.buscarTudo('jose silva').clientes), ['c1']);
  assert.deepEqual(ids(g.buscarTudo('JOSÉ').clientes), ['c1', 'c2']);   // começa com José vem primeiro
  assert.deepEqual(ids(g.buscarTudo('logistica').clientes), ['c3']);
});

test('Busca: telefone (fim do número) e CPF/CNPJ com ou sem pontos', () => {
  const g = montar();
  assert.deepEqual(ids(g.buscarTudo('5432').clientes), ['c1']);
  assert.deepEqual(ids(g.buscarTudo('(62) 98111').clientes), ['c2']);
  assert.deepEqual(ids(g.buscarTudo('12345678909').clientes), ['c1']);
  assert.deepEqual(ids(g.buscarTudo('12.345.678/0001-90').clientes), ['c3']);
  // achou o cliente pelo telefone: as OS dos carros dele vêm junto
  assert.deepEqual(ids(g.buscarTudo('99876-5432').ordens), ['o2', 'o1']);
});

test('Busca: número da OS, exato primeiro', () => {
  const g = montar();
  const r = g.buscarTudo('47u3c2');
  assert.equal(r.ordens[0].id, 'o1');
  assert.deepEqual(ids(g.buscarTudo('K9P').ordens), ['o2']);
});

test('Busca: menos de 2 caracteres não busca; mecânico só acha as OS dele', () => {
  assert.equal(montar().buscarTudo('a').total, 0);
  assert.equal(montar().buscarTudo('').total, 0);
  const r = montar(true).buscarTudo('ABC1D23');
  assert.deepEqual(ids(r.ordens), ['o1']); // a o2 é de outro mecânico
});
