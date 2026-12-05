// Liga o formulário às funções de cálculo. Nenhuma regra de cálculo mora aqui.
import { PARAMETROS } from './parametros.js';
import { formatarReais, lerReais, lerPercentual } from './formato.js';
import { CARGOS, opcoesDoCargo, cargasAtuaisPermitidas, fatorCarga } from './carreira.js';
import { SITUACOES } from './descontos.js';
import { validarEntrada, compararCenarios } from './folha.js';

const $ = (id) => document.getElementById(id);
const form = $('formulario');
const CAMPOS = ['situacao', 'cargo', 'cargaOrigem', 'cargaAtual', 'referencia',
  'vencimentoAtual', 'percentualTrienio', 'aq', 'auxilios'];
const tocados = new Set();

function preencherSelect(select, opcoes, rotulo = String) {
  const anterior = select.value;
  select.replaceChildren(...opcoes.map((valor) => new Option(rotulo(valor), String(valor))));
  if (opcoes.map(String).includes(anterior)) select.value = anterior;
  select.disabled = opcoes.length <= 1;
}

function atualizarOpcoes() {
  const { referencias, cargasOrigem } = opcoesDoCargo($('cargo').value);
  preencherSelect($('referencia'), referencias);
  preencherSelect($('cargaOrigem'), cargasOrigem, (h) => `${h}h`);
  $('cargaOrigem').disabled = cargasOrigem.length <= 1;
  preencherSelect($('cargaAtual'), cargasAtuaisPermitidas($('cargo').value, Number($('cargaOrigem').value)), (h) => `${h}h`);
  const aposentado = $('situacao').value === 'aposentado';
  $('bloco-auxilios').hidden = aposentado;
  $('bloco-cargaAtual').hidden = aposentado;
}

function lerEntrada() {
  const opcional = (texto) => (texto.trim() === '' ? 0 : lerReais(texto));
  return {
    situacao: $('situacao').value,
    cargo: $('cargo').value,
    cargaOrigem: Number($('cargaOrigem').value),
    cargaAtual: Number($('cargaAtual').value),
    referencia: Number($('referencia').value),
    vencimentoAtual: lerReais($('vencimentoAtual').value),
    percentualTrienio: lerPercentual($('percentualTrienio').value),
    aq: opcional($('aq').value),
    auxilios: opcional($('auxilios').value),
  };
}

function mostrarErros(erros) {
  for (const campo of CAMPOS) {
    const visivel = tocados.has(campo) ? (erros[campo] ?? '') : '';
    $(`erro-${campo}`).textContent = visivel;
    $(campo).setAttribute('aria-invalid', visivel ? 'true' : 'false');
  }
}

function celula(texto, classe) {
  const td = document.createElement('td');
  td.textContent = texto;
  if (classe) td.className = classe;
  return td;
}

function linhaTabela(rotulo, hoje, piso, { total = false, desconto = false } = {}) {
  const tr = document.createElement('tr');
  if (total) tr.className = 'total';
  const th = document.createElement('td');
  th.textContent = rotulo;
  const diferenca = piso - hoje;
  const bom = desconto ? diferenca <= 0 : diferenca >= 0;
  tr.append(
    th,
    celula(formatarReais(hoje)),
    celula(formatarReais(piso)),
    celula(diferenca === 0 ? '–' : formatarReais(diferenca), `col-dif ${diferenca === 0 ? '' : bom ? 'positivo' : 'negativo'}`),
  );
  return tr;
}

function expoenteSobrescrito(n) {
  const sup = '⁰¹²³⁴⁵⁶⁷⁸⁹';
  return String(n).split('').map((d) => sup[Number(d)]).join('');
}

function numeroBR(x, casas) {
  return x.toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas });
}

function explicar(entrada, folha, hipotese) {
  const expoente = hipotese === 'ref3' ? Math.max(entrada.referencia - 3, 0) : entrada.referencia - 1;
  const fator = fatorCarga(entrada.cargaOrigem);
  const linhas = [
    `Piso nacional de ${PARAMETROS.anoReferencia} (40h): ${formatarReais(PARAMETROS.piso40h)}.`,
    `Vencimento com o piso: ${formatarReais(PARAMETROS.piso40h)} × ${numeroBR(fator, Math.round(fator * 1000) % 10 ? 3 : 2)} (${entrada.cargaOrigem}h/40h) × 1,12${expoenteSobrescrito(expoente)} = ${formatarReais(folha.vencimento)}.`,
    hipotese === 'ref3'
      ? 'Hipótese "referência 3": o piso proporcional é o valor da referência 3, e cada referência acima soma 12%.'
      : 'Hipótese "referência 1": o piso proporcional é o valor da referência 1, e cada referência acima soma 12%.',
  ];
  if (folha.dif > 0) {
    const extra = entrada.cargaAtual / entrada.cargaOrigem - 1;
    linhas.push(`Ampliação ${entrada.cargaOrigem}h → ${entrada.cargaAtual}h: as ${entrada.cargaAtual - entrada.cargaOrigem} horas a mais são pagas em proporção ao vencimento. ${formatarReais(folha.vencimento)} × (${entrada.cargaAtual}/${entrada.cargaOrigem} − 1) = ${formatarReais(folha.vencimento)} × ${numeroBR(extra, 4)} = ${formatarReais(folha.dif)}.`);
  }
  const base = folha.dif > 0 ? `(${formatarReais(folha.vencimento)} + ${formatarReais(folha.dif)})` : formatarReais(folha.vencimento);
  linhas.push(`Triênio: ${numeroBR(entrada.percentualTrienio * 100, 0)}% × ${base} = ${formatarReais(folha.trienio)}.`);
  linhas.push(`Previdência e IR recalculados sobre a nova base de ${formatarReais(folha.basePrevidencia)}.`);
  $('explicacao').replaceChildren(...linhas.map((t) => {
    const p = document.createElement('p');
    p.className = 'formula';
    p.textContent = t;
    return p;
  }));
}

function calcular() {
  const entrada = lerEntrada();
  const erros = validarEntrada(entrada);
  mostrarErros(erros);
  const valido = Object.keys(erros).length === 0;
  $('vazio').hidden = valido;
  $('conteudo').hidden = !valido;
  if (!valido) {
    $('vazio').textContent = tocados.size
      ? 'Preencha os campos destacados para ver a comparação.'
      : 'Preencha o vencimento e o triênio para ver a comparação.';
    return;
  }

  const hipotese = form.ownerDocument.querySelector('input[name="hipotese"]:checked').value;
  const r = compararCenarios(entrada);
  const hoje = r.atual;
  const piso = r[hipotese];
  const dif = r.diferenca[hipotese];

  $('dif-bruto').textContent = formatarReais(dif.bruto);
  $('dif-liquido').textContent = formatarReais(dif.liquido);
  $('sem-ganho').hidden = dif.bruto > 0;

  const linhas = [linhaTabela('Vencimento', hoje.vencimento, piso.vencimento)];
  if (hoje.dif !== 0 || piso.dif !== 0) linhas.push(linhaTabela('Dif. ampliação de jornada', hoje.dif, piso.dif));
  linhas.push(linhaTabela('Triênio', hoje.trienio, piso.trienio));
  if (hoje.aq) linhas.push(linhaTabela('Adicional de Qualificação', hoje.aq, piso.aq));
  if (hoje.auxilios) linhas.push(linhaTabela('Auxílios', hoje.auxilios, piso.auxilios));
  linhas.push(
    linhaTabela('Bruto', hoje.bruto, piso.bruto, { total: true }),
    linhaTabela('Previdência', hoje.previdencia, piso.previdencia, { desconto: true }),
    linhaTabela('IR (estimado)', hoje.ir, piso.ir, { desconto: true }),
    linhaTabela('Líquido (estimado)', hoje.liquido, piso.liquido, { total: true }),
  );
  $('linhas').replaceChildren(...linhas);
  explicar(entrada, piso, hipotese);
}

function iniciar() {
  preencherSelect($('situacao'), Object.keys(SITUACOES), (k) => SITUACOES[k]);
  $('situacao').disabled = false;
  preencherSelect($('cargo'), Object.keys(CARGOS), (k) => CARGOS[k].nome);
  $('cargo').disabled = false;
  atualizarOpcoes();

  $('ano-referencia').textContent = `Valores de referência: ${PARAMETROS.anoReferencia}.`;
  $('fontes').replaceChildren(...PARAMETROS.fontes.map(({ nome, url }) => {
    const li = document.createElement('li');
    const a = document.createElement('a');
    a.href = url;
    a.textContent = nome;
    a.rel = 'noopener';
    a.target = '_blank';
    li.append(a);
    return li;
  }));

  form.addEventListener('change', (ev) => {
    if (ev.target.id) tocados.add(ev.target.id);
    if (['situacao', 'cargo', 'cargaOrigem'].includes(ev.target.id)) atualizarOpcoes();
    calcular();
  });
  form.addEventListener('input', (ev) => {
    if (ev.target.tagName === 'INPUT') calcular();
  });
  form.addEventListener('focusout', (ev) => {
    if (ev.target.tagName === 'INPUT') { tocados.add(ev.target.id); calcular(); }
  });
  form.addEventListener('submit', (ev) => ev.preventDefault());
  document.querySelectorAll('input[name="hipotese"]').forEach((el) => el.addEventListener('change', calcular));
  calcular();
}

// Aviso obrigatório: aparece ao abrir a página (uma vez por visita) e só fecha no botão.
function iniciarAviso() {
  const aviso = $('aviso');
  if (typeof aviso.showModal !== 'function') { aviso.setAttribute('open', ''); return; }
  const CHAVE = 'avisoLido';
  const jaLeu = () => { try { return sessionStorage.getItem(CHAVE) === '1'; } catch { return false; } };
  aviso.addEventListener('cancel', (ev) => ev.preventDefault()); // Esc não dispensa o aviso
  $('aviso-ok').addEventListener('click', () => {
    try { sessionStorage.setItem(CHAVE, '1'); } catch { /* sem armazenamento: o aviso reaparece na próxima visita */ }
    aviso.close();
  });
  const abrir = () => { aviso.showModal(); aviso.scrollTop = 0; }; // o foco no botão rola até o fim; volta ao topo
  $('aviso-reabrir').addEventListener('click', abrir);
  if (!jaLeu()) abrir();
}

iniciar();
iniciarAviso();
