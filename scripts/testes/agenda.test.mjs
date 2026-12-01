// Agenda da semana (inicioSemana e semanaAgenda em gestao/index.html).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { carregar } from './carregar-gestao.mjs';

function montar(restrito = false) {
  const g = carregar(['parseISO', 'toISO', 'addDiasISO', 'osStatus', 'inicioSemana', 'semanaAgenda'], {
    soDoMec: (l) => restrito ? l.filter(o => o.mecanico_id === 'm1') : l,
  });
  const ag = (id, data, hora, extra = {}) => ({ id, status: 'agendamento', agenda_data: data, agenda_hora: hora, ...extra });
  g.state.ordens = [
    ag('seg1', '2026-11-30', '14:00'), ag('seg2', '2026-11-30', '08:30', { mecanico_id: 'm1' }), ag('seg3', '2026-11-30', ''),
    ag('ter', '2026-12-01', '10:00'), ag('dom', '2026-12-06', '09:00'),
    ag('prox', '2026-12-07', '09:00'),                          // segunda seguinte: fora da semana
    ag('atras', '2026-11-25', '15:00'),                         // passou sem baixa
    { id: 'chegou', status: 'aguardando', agenda_data: '2026-12-01', agenda_hora: '11:00' }, // já chegou: não é mais agenda
    { id: 'faltou', status: 'faltou', agenda_data: '2026-11-28' },
  ];
  return g;
}

test('Agenda: a semana começa na segunda-feira', () => {
  const g = montar();
  assert.equal(g.inicioSemana('2026-12-01'), '2026-11-30'); // terça → segunda
  assert.equal(g.inicioSemana('2026-11-30'), '2026-11-30'); // segunda → ela mesma
  assert.equal(g.inicioSemana('2026-12-06'), '2026-11-30'); // domingo → segunda anterior
  assert.equal(g.inicioSemana('2027-01-01'), '2026-12-28'); // virada de ano
});

test('Agenda: 7 dias, horários em ordem (sem hora por último), só o que ainda é agendamento', () => {
  const r = montar().semanaAgenda('2026-11-30', '2026-12-01');
  assert.deepEqual([...r.dias.map(d => d.iso)], ['2026-11-30', '2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04', '2026-12-05', '2026-12-06']);
  assert.deepEqual([...r.dias[0].itens.map(o => o.id)], ['seg2', 'seg1', 'seg3']);
  assert.deepEqual([...r.dias[1].itens.map(o => o.id)], ['ter']);   // a OS que já chegou não aparece
  assert.deepEqual([...r.dias[6].itens.map(o => o.id)], ['dom']);
  assert.equal(r.total, 5);
  assert.equal(r.dias[1].hoje, true); assert.equal(r.dias[0].passado, true); assert.equal(r.dias[2].passado, false);
});

test('Agenda: agendamentos que já passaram sem baixa aparecem para resolver', () => {
  const r = montar().semanaAgenda('2026-11-30', '2026-12-01');
  assert.deepEqual([...r.pendentes.map(o => o.id)], ['atras', 'seg2', 'seg1', 'seg3']); // mais antigo primeiro
});

test('Agenda: o mecânico só vê os agendamentos dele', () => {
  const r = montar(true).semanaAgenda('2026-11-30', '2026-12-01');
  assert.equal(r.total, 1); assert.equal(r.dias[0].itens[0].id, 'seg2');
});
