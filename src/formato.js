export function arred2(x) {
  return Math.round((x + Number.EPSILON) * 100) / 100;
}

const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

export function formatarReais(x) {
  const texto = moeda.format(Math.abs(x)).replace(/\s/g, ' ');
  return arred2(x) < 0 ? '-' + texto : texto;
}

function lerNumero(texto) {
  if (typeof texto !== 'string') return null;
  let t = texto.replace(/R\$|%|\s/g, '');
  if (t === '') return null;
  if (t.includes(',') && t.includes('.') && t.lastIndexOf('.') > t.lastIndexOf(',')) {
    t = t.replace(/,/g, ''); // formato americano: 3,122.73
  } else if (t.includes(',')) {
    t = t.replace(/\./g, '').replace(',', '.');
  } else if (/^\d{1,3}(\.\d{3})+$/.test(t)) {
    t = t.replace(/\./g, '');
  }
  if (!/^-?\d+(\.\d+)?$/.test(t)) return null;
  return Number(t);
}

export function lerReais(texto) {
  return lerNumero(texto);
}

export function lerPercentual(texto) {
  const n = lerNumero(texto);
  return n === null ? null : n / 100;
}
