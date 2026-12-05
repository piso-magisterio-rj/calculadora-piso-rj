import { test } from 'node:test';
import assert from 'node:assert/strict';
import { compararCenarios, validarEntrada } from '../src/folha.js';

const perto = (a, b, tol) => Math.abs(a - b) <= tol;

const ENTRADA_REF = Object.freeze({
  situacao: 'ativo_antes', cargo: 'docente1', cargaOrigem: 18, cargaAtual: 30, referencia: 8,
  vencimentoAtual: 3122.73, percentualTrienio: 0.40, aq: 649.99, auxilios: 774.00,
});

test('folha atual reproduz o contracheque (tolerância de R$ 0,10)', () => {
  const { atual } = compararCenarios(ENTRADA_REF);
  assert.ok(perto(atual.dif, 2081.86, 0.10), String(atual.dif));
  assert.ok(perto(atual.trienio, 2081.84, 0.10), String(atual.trienio));
  assert.ok(perto(atual.basePrevidencia, 7936.42, 0.10), String(atual.basePrevidencia));
  assert.ok(perto(atual.previdencia, 1111.10, 0.10), String(atual.previdencia));
  assert.equal(atual.bruto, Math.round((atual.basePrevidencia + 774) * 100) / 100);
});

test('cenário piso ref1', () => {
  const { ref1 } = compararCenarios(ENTRADA_REF);
  assert.ok(perto(ref1.vencimento + ref1.dif, 8506.63, 0.03), String(ref1.vencimento + ref1.dif));
  assert.ok(perto(ref1.trienio, 3402.65, 0.03), String(ref1.trienio));
});

test('cenário piso ref3', () => {
  const { ref3 } = compararCenarios(ENTRADA_REF);
  assert.ok(perto(ref3.vencimento + ref3.dif, 6781.43, 0.03), String(ref3.vencimento + ref3.dif));
});

test('diferença positiva no caso de referência e negativa quando já ganha mais', () => {
  assert.ok(compararCenarios(ENTRADA_REF).diferenca.ref1.liquido > 0);
  const r = compararCenarios({ ...ENTRADA_REF, vencimentoAtual: 9000 });
  assert.ok(r.diferenca.ref3.bruto < 0);
});

test('aposentado ignora auxílios e ampliação', () => {
  const { atual, ref1 } = compararCenarios({ ...ENTRADA_REF, situacao: 'aposentado' });
  assert.equal(atual.dif, 0);
  assert.equal(atual.auxilios, 0);
  assert.equal(ref1.dif, 0);
});

test('validarEntrada', () => {
  assert.deepEqual(validarEntrada(ENTRADA_REF), {});
  assert.ok(validarEntrada({ ...ENTRADA_REF, vencimentoAtual: null }).vencimentoAtual);
  assert.ok(validarEntrada({ ...ENTRADA_REF, vencimentoAtual: 0 }).vencimentoAtual);
  assert.ok(validarEntrada({ ...ENTRADA_REF, percentualTrienio: null }).percentualTrienio);
  assert.ok(validarEntrada({ ...ENTRADA_REF, referencia: 1 }).referencia);
  assert.ok(validarEntrada({ ...ENTRADA_REF, cargaOrigem: 40, cargaAtual: 30 }).cargaAtual);
  assert.ok(validarEntrada({ ...ENTRADA_REF, cargaOrigem: 16, cargaAtual: 16 }).cargaOrigem);
  assert.deepEqual(validarEntrada({ ...ENTRADA_REF, situacao: 'aposentado', cargaAtual: 30 }), {});
});

test('validarEntrada acusa AQ e auxílios inválidos (não vira 0 em silêncio)', () => {
  assert.ok(validarEntrada({ ...ENTRADA_REF, aq: null }).aq);
  assert.ok(validarEntrada({ ...ENTRADA_REF, auxilios: null }).auxilios);
  assert.deepEqual(validarEntrada({ ...ENTRADA_REF, situacao: 'aposentado', auxilios: null }), {});
});

test('validarEntrada acusa vencimento fora da faixa plausível', () => {
  assert.ok(validarEntrada({ ...ENTRADA_REF, vencimentoAtual: 312273 }).vencimentoAtual);
  assert.ok(validarEntrada({ ...ENTRADA_REF, vencimentoAtual: 3.12 }).vencimentoAtual);
});

test('validarEntrada acusa triênio fora de 0–100% ou digitado como fração', () => {
  assert.ok(validarEntrada({ ...ENTRADA_REF, percentualTrienio: 0.004 }).percentualTrienio);
  assert.ok(validarEntrada({ ...ENTRADA_REF, percentualTrienio: 4 }).percentualTrienio);
  assert.deepEqual(validarEntrada({ ...ENTRADA_REF, percentualTrienio: 0 }), {});
  assert.deepEqual(validarEntrada({ ...ENTRADA_REF, percentualTrienio: 0.05 }), {});
});
