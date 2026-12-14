// node --test
const test = require('node:test');
const assert = require('node:assert');
const M = require('../model.js');

const H = 3600e3;
const base = { style: 'classic', machine: 'planetary', count: 9, ball: 260, hydration: 64, salt: 3, oil: 0, start: 0, fridge: true, fridgeTemp: 4, waterTemp: 18 };

test('col frigo e la stanza a 18 °C o meno il programma resta finito', () => {
  for (const style of Object.keys(M.STYLES)) for (const room of [10, 15, 17, 18, 18.5, 19]) for (const hours of [5, 8, 24, 48]) {
    const r = M.calculate({ ...base, style, room, hours });
    assert.ok(Number.isFinite(r.end), `${style}, ${room} °C, ${hours} h: fine ${r.end}`);
    for (const ph of r.phases) assert.ok(Number.isFinite(ph.hours) && ph.hours >= 0, `${style}, ${room} °C, ${hours} h: ${ph.id} = ${ph.hours}`);
  }
});

test('stanza fredda con tempo sufficiente: pronta all’orario scelto', () => {
  for (const room of [15, 17, 18]) {
    const r = M.calculate({ ...base, room, hours: 24 });
    assert.strictEqual(r.end, 24 * H, `${room} °C`);
    const out = r.phases.find(p => p.id === 'out');
    assert.ok(out.hours >= 2 && out.hours <= 6, `fuori frigo ${out.hours} h a ${room} °C`);
  }
});

test('stanza fredda: il testo fuori frigo indica una temperatura raggiungibile', () => {
  const r = M.calculate({ ...base, room: 16, hours: 24 });
  const text = r.phases.find(p => p.id === 'out').steps.join(' ');
  assert.match(text, /intorno a 14 °C/);
});

test('con la temperatura misurata in stanza fredda il programma resta finito', () => {
  const r = M.calculate({ ...base, room: 16, hours: 24, measuredDoughTemp: 24 });
  assert.ok(Number.isFinite(r.end));
});

test('stanza a 22 °C: invariato (4 h fuori frigo)', () => {
  const r = M.calculate({ ...base, room: 22, hours: 24 });
  assert.strictEqual(r.end, 24 * H);
  assert.strictEqual(r.phases.find(p => p.id === 'out').hours, 4);
});
