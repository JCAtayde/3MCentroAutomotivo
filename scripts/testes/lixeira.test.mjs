// Lixeira (functions/_lib/lixeira.js): o que é guardado ao excluir e a ordem de devolver.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rotulo, ordemRestauracao, linhasLixeira } from '../../functions/_lib/lixeira.js';

test('Lixeira: cada exclusão guarda a linha inteira, quem excluiu e um nome legível', () => {
  const quem = { id: 'u1', nome: 'Dono' };
  const ap = [
    { tabela: 'clientes', linha: { id: 'c1', nome: 'Ana', cpf: '111', contatos: '[]' } },
    { tabela: 'veiculos', linha: { id: 'v1', cliente_id: 'c1', modelo: 'Gol', ano: '2015', placa: 'AAA1A11' } },
    { tabela: 'ordens', linha: { id: 'o1', veiculo_id: 'v1', codigo: 'X1', data: '2026-11-30', itens: '[{"valor":10}]' } },
  ];
  const l = linhasLixeira(ap, quem, 'g1', 1000);
  assert.equal(l.length, 3);
  assert.ok(l.every(x => x.grupo === 'g1' && x.quem === 'u1' && x.quem_nome === 'Dono' && x.quando === 1000));
  assert.deepEqual(JSON.parse(l[0].dados), ap[0].linha); // a linha inteira, inclusive CPF
  assert.equal(l[2].dados, JSON.stringify(ap[2].linha));  // JSON das peças guardado como estava
  assert.deepEqual(l.map(x => x.rotulo), ['Ana', 'Gol 2015 AAA1A11', 'OS X1 30/11/2026']);
  assert.equal(new Set(l.map(x => x.id)).size, 3);
});

test('Lixeira: nome legível de um lançamento de caixa', () => {
  assert.match(rotulo('caixa', { tipo: 'saida', data: '2026-11-05', valor: 9, descricao: 'Parafuso' }), /^Saída · 05\/11\/2026 · R\$\s?9,00 · Parafuso$/);
});

test('Lixeira: devolve o dono antes do carro e o carro antes da OS', () => {
  const r = ordemRestauracao([{ tabela: 'ordens' }, { tabela: 'caixa' }, { tabela: 'veiculos' }, { tabela: 'clientes' }]);
  assert.deepEqual(r.map(x => x.tabela), ['clientes', 'veiculos', 'ordens', 'caixa']);
});
