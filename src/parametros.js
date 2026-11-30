// Todos os números legais usados no cálculo. Atualize aqui a cada ano.
// Notas de referência (usadas só nos textos de ajuda):
// - RJPREV: servidores com posse depois de 04/09/2013 contribuem até o teto do RGPS
//   (Lei RJ 6.243/2012; relatórios de segregação da Rioprevidência).
// - Aposentados: 14% sobre a parcela que excede o teto do RGPS (Cartilha do Segurado, Rioprevidência).
export const PARAMETROS = Object.freeze({
  anoReferencia: 2026,
  piso40h: 5130.63,          // Portaria MEC nº 82, de 29/01/2026 (DOU 30/01/2026), vigência 01/01/2026
  intersticio: 1.12,         // Leis RJ 5.539/2009 e 6.834/2014 (Anexo I): 12% entre referências
  aliquotaPrevidencia: 0.14, // Rioprevidência (conferido em contracheque 11/2026)
  tetoRGPS: 8475.55,         // Portaria Interministerial MPS/MF nº 13/2026
  irrf: Object.freeze({      // Tabela progressiva mensal (inalterada em 2026) + redutor da Lei 15.270/2025
    faixas: Object.freeze([
      { ate: 2428.80, aliquota: 0, deduzir: 0 },
      { ate: 2826.65, aliquota: 0.075, deduzir: 182.16 },
      { ate: 3751.05, aliquota: 0.15, deduzir: 394.16 },
      { ate: 4664.68, aliquota: 0.225, deduzir: 675.49 },
      { ate: Infinity, aliquota: 0.275, deduzir: 908.73 },
    ]),
    descontoSimplificado: 607.20,
    redutorAte5000: 312.89,
    redutorTransicao: Object.freeze({ ate: 7350.00, constante: 978.62, fator: 0.133145 }),
  }),
  fontes: Object.freeze([
    { nome: 'STF – Temas 1218 e 1324 da repercussão geral (julgamento de 26/11/2026)', url: 'https://portal.stf.jus.br/jurisprudenciaRepercussao/' },
    { nome: 'Lei RJ 5.539/2009', url: 'https://www.faetec.rj.gov.br/divrh/images/stories/lei_5539_09.pdf' },
    { nome: 'Lei RJ 6.834/2014 (tabelas do magistério)', url: 'https://alerjln1.alerj.rj.gov.br/contlei.nsf/f25571cac4a61011032564fe0052c89c/83fbd209c990f8aa83257d09006717cc?OpenDocument' },
    { nome: 'Lei 11.738/2008 (Lei do Piso)', url: 'https://www.planalto.gov.br/ccivil_03/_ato2007-2010/2008/lei/l11738.htm' },
    { nome: 'Portaria MEC nº 82/2026 (piso de 2026)', url: 'https://abmes.org.br/legislacoes/detalhe/5385/portaria-mec-n-82' },
    { nome: 'Portaria Interministerial MPS/MF nº 13/2026 (teto do INSS)', url: 'https://www.contabeis.com.br/noticias/74605/inss-reajusta-teto-de-beneficios-para-r-8-475-55-em-2026/' },
    { nome: 'Lei 15.270/2025 e orientação da Receita (redutor do IR)', url: 'https://documentacao.senior.com.br/exigenciaslegais/noticias/federal/2025/2025-12-16-rf-orienta-fontes-pagadoras-e-contribuintes-a-calcular-reducao-do-imposto-de-renda-a-partir-de-1-de-janeiro-de-2026' },
    { nome: 'Lei RJ 6.243/2012 (RJPREV)', url: 'https://portal.fazenda.rj.gov.br/transparencia-fiscal/wp-content/uploads/sites/15/2023/11/Lei-Ordinaria-6243-21-mar-2012.pdf' },
  ]),
});
