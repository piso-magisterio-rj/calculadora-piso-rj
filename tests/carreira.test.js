import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  fatorCarga, vencimentoComPiso, difAmpliacao, opcoesDoCargo, cargasAtuaisPermitidas,
} from '../src/carreira.js';

const perto = (a, b, tol = 0.02) => Math.abs(a - b) <= tol;

test('fatorCarga usa a proporção real', () => {
  assert.equal(fatorCarga(16), 0.4);
  assert.equal(fatorCarga(22), 0.55);
  assert.equal(fatorCarga(25), 0.625);
  assert.equal(fatorCarga(30), 0.75);
});

test('caso de referência: Docente I 18h ref. 8', () => {
  const r1 = vencimentoComPiso({ referencia: 8, cargaOrigem: 18, hipotese: 'ref1' });
  const r3 = vencimentoComPiso({ referencia: 8, cargaOrigem: 18, hipotese: 'ref3' });
  assert.ok(perto(r1, 5103.98), String(r1));
  assert.ok(perto(r3, 4068.87), String(r3));
});

test('Docente II ref. 1 e 2 na hipótese ref3 recebem o piso proporcional', () => {
  assert.equal(vencimentoComPiso({ referencia: 1, cargaOrigem: 22, hipotese: 'ref3' }), 2821.85);
  assert.equal(vencimentoComPiso({ referencia: 2, cargaOrigem: 22, hipotese: 'ref3' }), 2821.85);
  assert.equal(vencimentoComPiso({ referencia: 1, cargaOrigem: 22, hipotese: 'ref1' }), 2821.85);
});

test('difAmpliacao 18h → 30h confere com o contracheque', () => {
  assert.equal(difAmpliacao(3122.73, 18, 30), 2081.82);
  assert.equal(difAmpliacao(3122.73, 18, 18), 0);
});

test('opções por cargo', () => {
  assert.deepEqual(opcoesDoCargo('docente1').referencias, [3, 4, 5, 6, 7, 8, 9]);
  assert.deepEqual(opcoesDoCargo('docente2').referencias, [1, 2, 3, 4, 5, 6, 7, 8, 9]);
  assert.deepEqual(opcoesDoCargo('especialista').cargasOrigem, [25]);
  assert.deepEqual(cargasAtuaisPermitidas('docente1', 18), [18, 30]);
  assert.deepEqual(opcoesDoCargo('docente1').cargasOrigem, [18, 30, 40]); // 16h foi migrada para 18h pelo Estado
  assert.deepEqual(cargasAtuaisPermitidas('docente1', 40), [40]);
  assert.deepEqual(cargasAtuaisPermitidas('docente2', 22), [22]);
});
