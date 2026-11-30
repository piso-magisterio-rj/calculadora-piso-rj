import { test } from 'node:test';
import assert from 'node:assert/strict';
import { previdencia, irrf, SITUACOES } from '../src/descontos.js';

test('previdência por situação', () => {
  assert.equal(previdencia(7936.42, 'ativo_antes'), 1111.10); // contracheque real
  assert.equal(previdencia(11000, 'ativo_depois'), 1186.58);
  assert.equal(previdencia(11000, 'aposentado'), 353.42);
  assert.equal(previdencia(8000, 'aposentado'), 0);
});

test('SITUACOES tem as três opções', () => {
  assert.deepEqual(Object.keys(SITUACOES), ['ativo_antes', 'ativo_depois', 'aposentado']);
});

test('IRRF acima de 7.350 sem redutor', () => {
  // contracheque 11/2026: rendimento 8.674,74 (com GAJ), previdência 1.111,10 → base 7.563,64
  assert.equal(irrf({ rendimentoTributavel: 8674.74, deducoes: 1111.10 }), 1171.27);
});

test('IRRF com redutor de transição (exemplo da Receita)', () => {
  assert.equal(irrf({ rendimentoTributavel: 6000, deducoes: 0 }), 394.54);
});

test('IRRF zerado até 5.000', () => {
  assert.equal(irrf({ rendimentoTributavel: 5000, deducoes: 0 }), 0);
});
