import { TipoDocumento } from '../modelos/envio.model';

function quitarAcentosNoLetras(valor: string): string {
  return valor.replace(/[^\p{L}]/gu, '');
}

export function sanitizarLetras(valor: string, maxLongitud = 60): string {
  return quitarAcentosNoLetras(valor)
    .toLocaleUpperCase('es-CO')
    .slice(0, maxLongitud);
}

export function sanitizarNumeros(valor: string, maxLongitud = 15): string {
  return valor.replace(/\D+/g, '').slice(0, maxLongitud);
}

export function sanitizarAlfanumerico(valor: string, maxLongitud = 15): string {
  return valor
    .replace(/[^A-Za-z0-9]/g, '')
    .toLocaleUpperCase('es-CO')
    .slice(0, maxLongitud);
}

export function sanitizarDireccion(valor: string, maxLongitud = 120): string {
  return valor
    .toLocaleUpperCase('es-CO')
    .replace(/[^\p{L}0-9#.\-\s]/gu, '')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/^\s+/, '')
    .slice(0, maxLongitud);
}

export function sanitizarDecimal(valor: string, maxDecimales = 6): string {
  let limpio = valor.replace(/,/g, '.').replace(/[^\d.]/g, '');

  const primerPunto = limpio.indexOf('.');
  if (primerPunto !== -1) {
    limpio =
      limpio.slice(0, primerPunto + 1) + limpio.slice(primerPunto + 1).replace(/\./g, '');
  }

  limpio = limpio.replace(/^\./, '0.');

  let [entero, decimales = ''] = limpio.split('.');
  entero = entero.replace(/^0+(?=\d)/, '');
  decimales = decimales.slice(0, maxDecimales);

  if (limpio.includes('.')) {
    return `${entero}.${decimales}`;
  }

  return entero;
}

export function sanitizarEntero(valor: string, maxLongitud = 12): string {
  return valor
    .replace(/\D+/g, '')
    .replace(/^0+(?=\d)/, '')
    .slice(0, maxLongitud);
}

export function sanitizarDocumento(valor: string, tipo: TipoDocumento): string {
  return tipo === 'CC' || tipo === 'NIT'
    ? sanitizarNumeros(valor, 15)
    : sanitizarAlfanumerico(valor, 15);
}

export function aNumero(valor: string | number | null | undefined): number | null {
  if (valor === null || valor === undefined) {
    return null;
  }

  if (typeof valor === 'number') {
    return Number.isFinite(valor) ? valor : null;
  }

  const limpio = valor.trim().replace(',', '.');
  if (!limpio) {
    return null;
  }

  const numero = Number(limpio);
  return Number.isFinite(numero) ? numero : null;
}
