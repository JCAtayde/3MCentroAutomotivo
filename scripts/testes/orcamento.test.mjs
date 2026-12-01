// Orçamento por link e o total que o cliente vê (functions/_lib/contas-os.js e orcamento-link.js).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { carregar } from './carregar-gestao.mjs';
import { totaisOS, impressaoOrcamento } from '../../functions/_lib/contas-os.js';
import { situacaoLink, faltasAprovacao, tokenValido, novoToken } from '../../functions/_lib/orcamento-link.js';

const g = carregar(['r2', 'pecasTotal', 'osMdoTotal', 'descontoTotal', 'osTotalBruto', 'osTotal']);
const OS = [
  { itens: [{ valor: 189.9, qtde: 2 }, { valor: 42.5, qtde: 4 }], maodeobra: [{ valor: 250 }, { valor: 80, terc: true }], descontos: [{ valor: 20 }] },
  { itens: [{ valor: 0.1, qtde: 3 }], maodeobra: [{ valor: 0.2 }], descontos: [] },
  { itens: [{ valor: 100 }], maodeobra: [], descontos: [{ valor: 150 }] },
  { itens: [{ valor: '35,00x' }, { valor: 10, qtde: '' }], maodeobra: [], descontos: null },
];

test('Total que o cliente vê = total da OS no sistema (com desconto)', () => {
  for (const o of OS) {
    const t = totaisOS({ ...o, itens: JSON.stringify(o.itens), maodeobra: JSON.stringify(o.maodeobra), descontos: JSON.stringify(o.descontos) });
    assert.equal(t.total, g.osTotal(o)); assert.equal(t.pecas, g.pecasTotal(o)); assert.equal(t.desconto, g.descontoTotal(o));
  }
  assert.equal(totaisOS(OS[0]).total, 859.8); // 879,80 − 20 (antes a Área do Cliente mostrava 879,80)
});

test('Impressão do orçamento: muda se mudar valor, quantidade, peça ou desconto; não muda à toa', async () => {
  const base = { itens: [{ id: 'i1', nome: 'Pastilha', qtde: 2, valor: 189.9 }], maodeobra: [{ desc: 'Troca', valor: 250 }], descontos: [], obs_mecanico: 'x', km: 1 };
  const a = await impressaoOrcamento(base);
  assert.equal(await impressaoOrcamento({ ...base, obs_mecanico: 'outro laudo', km: 99 }), a); // laudo e km não mudam o orçamento
  assert.equal(await impressaoOrcamento({ ...base, itens: JSON.stringify(base.itens) }), a);  // JSON do banco ou lista: igual
  assert.notEqual(await impressaoOrcamento({ ...base, itens: [{ ...base.itens[0], valor: 199.9 }] }), a);
  assert.notEqual(await impressaoOrcamento({ ...base, itens: [{ ...base.itens[0], qtde: 1 }] }), a);
  assert.notEqual(await impressaoOrcamento({ ...base, descontos: [{ valor: 10 }] }), a);
  assert.notEqual(await impressaoOrcamento({ ...base, maodeobra: [] }), a);
});

test('Link do orçamento: só responde uma vez, dentro do prazo, com a OS aguardando e o orçamento igual', () => {
  const agora = 1_000_000;
  const link = { decisao: null, expira: agora + 1000, impressao: 'abc' };
  const os = { status: 'aguardando' };
  assert.equal(situacaoLink(link, os, 'abc', agora), '');
  assert.match(situacaoLink({ ...link, decisao: 'aprovado' }, os, 'abc', agora), /já foi aprovado/);
  assert.match(situacaoLink({ ...link, decisao: 'recusado' }, os, 'abc', agora), /já foi respondido/);
  assert.match(situacaoLink({ ...link, expira: agora - 1 }, os, 'abc', agora), /venceu/);
  assert.match(situacaoLink(link, { status: 'andamento' }, 'abc', agora), /não está mais aguardando/);
  assert.match(situacaoLink(link, os, 'xyz', agora), /foi atualizado/);
  assert.match(situacaoLink(null, os, 'abc', agora), /não encontrado/);
});

test('Link do orçamento: token imprevisível e cadastro completo antes de mandar', () => {
  const t = novoToken(); assert.ok(tokenValido(t)); assert.notEqual(novoToken(), t);
  assert.equal(tokenValido('47U3C2'), false); assert.equal(tokenValido('../../x'), false);
  assert.deepEqual(faltasAprovacao({ nome: 'Ana', telefone1: '62' }, { placa: 'AAA', modelo: 'Gol' }), []);
  assert.deepEqual(faltasAprovacao({ nome: 'Ana', telefone1: '' }, { placa: '', modelo: 'Gol' }), ['telefone do responsável', 'placa do carro']);
});
