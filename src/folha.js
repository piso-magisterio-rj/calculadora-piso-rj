import { PARAMETROS } from './parametros.js';
import { arred2 } from './formato.js';
import { CARGOS, opcoesDoCargo, cargasAtuaisPermitidas, vencimentoComPiso, difAmpliacao } from './carreira.js';
import { previdencia, irrf } from './descontos.js';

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
  if (e.vencimentoAtual === null || !(e.vencimentoAtual > 0))
    erros.vencimentoAtual = 'Informe o vencimento do contracheque';
  if (e.percentualTrienio === null || !(e.percentualTrienio >= 0))
    erros.percentualTrienio = 'Informe o percentual de triênio (0 se não tiver)';
  if (!(e.aq >= 0)) erros.aq = 'Valor inválido';
  if (!(e.auxilios >= 0)) erros.auxilios = 'Valor inválido';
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
