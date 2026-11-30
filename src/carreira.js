import { PARAMETROS } from './parametros.js';
import { arred2 } from './formato.js';

// Lei RJ 6.834/2014, Anexo I: escala única de 12%; cargos diferem pela carga e pela referência inicial.
export const CARGOS = Object.freeze({
  docente1: Object.freeze({ nome: 'Professor Docente I', refMin: 3, refMax: 9, cargas: [16, 18, 30, 40] }),
  docente2: Object.freeze({ nome: 'Professor Docente II', refMin: 1, refMax: 9, cargas: [22, 40] }),
  especialista: Object.freeze({
    nome: 'Supervisor Escolar / Orientador Educacional / Inspetor Escolar', refMin: 3, refMax: 9, cargas: [25],
  }),
});

// Única ampliação confirmada como paga pela rubrica 0217 (Dif. Magistério).
const AMPLIACOES = Object.freeze({ docente1: { 18: [30] } });

export function opcoesDoCargo(cargo) {
  const c = CARGOS[cargo];
  if (!c) return { referencias: [], cargasOrigem: [] };
  const referencias = [];
  for (let r = c.refMin; r <= c.refMax; r++) referencias.push(r);
  return { referencias, cargasOrigem: [...c.cargas] };
}

export function cargasAtuaisPermitidas(cargo, cargaOrigem) {
  const extras = AMPLIACOES[cargo]?.[cargaOrigem] ?? [];
  return [cargaOrigem, ...extras];
}

export function fatorCarga(horas) {
  return horas / 40;
}

export function vencimentoComPiso({ referencia, cargaOrigem, hipotese }, params = PARAMETROS) {
  const expoente = hipotese === 'ref3' ? Math.max(referencia - 3, 0) : referencia - 1;
  return arred2(params.piso40h * fatorCarga(cargaOrigem) * params.intersticio ** expoente);
}

export function difAmpliacao(vencimento, cargaOrigem, cargaAtual) {
  if (cargaAtual === cargaOrigem) return 0;
  return arred2(vencimento * (cargaAtual / cargaOrigem - 1));
}
