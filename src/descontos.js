import { PARAMETROS } from './parametros.js';
import { arred2 } from './formato.js';

export const SITUACOES = Object.freeze({
  ativo_antes: 'Ativo – posse até 04/09/2013',
  ativo_depois: 'Ativo – posse depois de 04/09/2013 (ou aderiu à RJPREV)',
  aposentado: 'Aposentado com paridade',
});

export function previdencia(base, situacao, params = PARAMETROS) {
  const { aliquotaPrevidencia: aliq, tetoRGPS: teto } = params;
  if (situacao === 'ativo_depois') return arred2(aliq * Math.min(base, teto));
  if (situacao === 'aposentado') return arred2(aliq * Math.max(base - teto, 0));
  return arred2(aliq * base);
}

function impostoTabela(base, faixas) {
  if (base <= 0) return 0;
  const faixa = faixas.find((f) => base <= f.ate);
  return Math.max(base * faixa.aliquota - faixa.deduzir, 0);
}

export function irrf({ rendimentoTributavel, deducoes }, params = PARAMETROS) {
  const t = params.irrf;
  const base = rendimentoTributavel - Math.max(deducoes, t.descontoSimplificado);
  const imposto = arred2(impostoTabela(base, t.faixas));
  let redutor = 0;
  if (rendimentoTributavel <= 5000) redutor = t.redutorAte5000;
  else if (rendimentoTributavel <= t.redutorTransicao.ate)
    redutor = arred2(t.redutorTransicao.constante - t.redutorTransicao.fator * rendimentoTributavel);
  return arred2(imposto - Math.min(Math.max(redutor, 0), imposto));
}
