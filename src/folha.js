import { PARAMETROS } from './parametros.js';
import { arred2 } from './formato.js';
import { CARGOS, opcoesDoCargo, cargasAtuaisPermitidas, vencimentoComPiso, difAmpliacao } from './carreira.js';
import { previdencia, irrf } from './descontos.js';

// Faixa plausível do vencimento-base (linha 0001), para pegar erros de digitação.
const VENCIMENTO_MIN = 500;
const VENCIMENTO_MAX = 50000;

// Aposentado: sem ampliação de jornada e sem auxílios.
function normalizar(e) {
  if (e.situacao !== 'aposentado') return e;
  return { ...e, cargaAtual: e.cargaOrigem, auxilios: 0 };
}

export function validarEntrada(entrada) {
  const e = normalizar(entrada);
  const erros = {};
  if (!CARGOS[e.cargo]) erros.cargo = 'Escolha o cargo';
  const { referencias, cargasOrigem } = opcoesDoCargo(e.cargo);
  if (!referencias.includes(e.referencia)) erros.referencia = 'Referência inválida para este cargo';
  if (!cargasOrigem.includes(e.cargaOrigem)) erros.cargaOrigem = 'Carga de origem não permitida';
  else if (!cargasAtuaisPermitidas(e.cargo, e.cargaOrigem).includes(e.cargaAtual))
    erros.cargaAtual = 'Carga atual não permitida';
  // Atenção: em JS, null >= 0 é true; por isso o teste explícito de null.
  if (e.vencimentoAtual === null || !(e.vencimentoAtual > 0))
    erros.vencimentoAtual = 'Informe o vencimento do contracheque';
  else if (e.vencimentoAtual < VENCIMENTO_MIN || e.vencimentoAtual > VENCIMENTO_MAX)
    erros.vencimentoAtual = 'Confira o valor: use a linha 0001 – VENCIMENTO (ex.: 3.122,73)';
  if (e.percentualTrienio === null || !(e.percentualTrienio >= 0))
    erros.percentualTrienio = 'Informe o percentual de triênio (0 se não tiver)';
  else if (e.percentualTrienio > 1)
    erros.percentualTrienio = 'Use um percentual entre 0 e 100';
  else if (e.percentualTrienio > 0 && e.percentualTrienio < 0.01)
    erros.percentualTrienio = 'Digite o percentual inteiro (ex.: 40 para 40%)';
  if (e.aq === null || !(e.aq >= 0)) erros.aq = 'Valor inválido';
  if (e.auxilios === null || !(e.auxilios >= 0)) erros.auxilios = 'Valor inválido';
  return erros;
}

export function montarFolha(entrada, vencimento, params = PARAMETROS) {
  const e = normalizar(entrada);
  const v = arred2(vencimento);
  const dif = difAmpliacao(v, e.cargaOrigem, e.cargaAtual);
  const trienio = arred2(e.percentualTrienio * (v + dif));
  const aq = arred2(e.aq);
  const auxilios = arred2(e.auxilios);
  const basePrevidencia = arred2(v + dif + trienio + aq);
  const prev = previdencia(basePrevidencia, e.situacao, params);
  const ir = irrf({ rendimentoTributavel: basePrevidencia, deducoes: prev }, params);
  const bruto = arred2(basePrevidencia + auxilios);
  const liquido = arred2(bruto - prev - ir);
  return { vencimento: v, dif, trienio, aq, auxilios, basePrevidencia, previdencia: prev, ir, bruto, liquido };
}

export function compararCenarios(entrada, params = PARAMETROS) {
  const atual = montarFolha(entrada, entrada.vencimentoAtual, params);
  const cenario = (hipotese) => montarFolha(
    entrada,
    vencimentoComPiso({ referencia: entrada.referencia, cargaOrigem: entrada.cargaOrigem, hipotese }, params),
    params,
  );
  const ref1 = cenario('ref1');
  const ref3 = cenario('ref3');
  const dif = (f) => ({ bruto: arred2(f.bruto - atual.bruto), liquido: arred2(f.liquido - atual.liquido) });
  return { atual, ref1, ref3, diferenca: { ref1: dif(ref1), ref3: dif(ref3) } };
}
