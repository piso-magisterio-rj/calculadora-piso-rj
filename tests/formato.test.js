import { test } from 'node:test';
import assert from 'node:assert/strict';
import { arred2, formatarReais, lerReais, lerPercentual } from '../src/formato.js';

test('lerReais aceita formatos brasileiros e com ponto', () => {
  for (const t of ['3.122,73', '3122,73', '3122.73', 'R$ 3.122,73', ' 3.122,73 '])
    assert.equal(lerReais(t), 3122.73, t);
  assert.equal(lerReais('1.000'), 1000);
  assert.equal(lerReais(''), null);
  assert.equal(lerReais('abc'), null);
});

test('lerPercentual', () => {
  assert.equal(lerPercentual('40'), 0.4);
  assert.equal(lerPercentual('40%'), 0.4);
  assert.equal(lerPercentual('12,5'), 0.125);
  assert.equal(lerPercentual(''), null);
});

test('formatarReais e arred2', () => {
  assert.equal(formatarReais(3122.73), 'R$ 3.122,73');
  assert.equal(formatarReais(-12.35), '-R$ 12,35');
  assert.equal(formatarReais(0), 'R$ 0,00');
  assert.equal(arred2(1.005), 1.01);
  assert.equal(arred2(2081.8166), 2081.82);
});

test('lerReais: quando há vírgula e ponto, o último é o decimal', () => {
  assert.equal(lerReais('3,122.73'), 3122.73);
  assert.equal(lerReais('1.234.567,89'), 1234567.89);
});
