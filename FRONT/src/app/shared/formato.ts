import { PersonaDetalle } from '../domain/modelos/envio.model';

const formateadorEntero = new Intl.NumberFormat('es-CO', {
  maximumFractionDigits: 0,
});

const formateadorMoneda = new Intl.NumberFormat('es-CO', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const formateadorFechaHora = new Intl.DateTimeFormat('es-CO', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
});

const formateadorFecha = new Intl.DateTimeFormat('es-CO', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
});

export function formatearCop(valor: number | null | undefined): string {
  if (valor === null || valor === undefined || !Number.isFinite(valor)) {
    return '—';
  }

  return `$ ${formateadorMoneda.format(valor)}`;
}

export function formatearNumero(
  valor: number | null | undefined,
  decimales = 2,
  minimos = 0,
): string {
  if (valor === null || valor === undefined || !Number.isFinite(valor)) {
    return '—';
  }

  return new Intl.NumberFormat('es-CO', {
    minimumFractionDigits: minimos,
    maximumFractionDigits: decimales,
  }).format(valor);
}

export function formatearEntero(valor: number | null | undefined): string {
  if (valor === null || valor === undefined || !Number.isFinite(valor)) {
    return '—';
  }

  return formateadorEntero.format(valor);
}

export function formatearPorcentaje(valor: number | null | undefined): string {
  if (valor === null || valor === undefined || !Number.isFinite(valor)) {
    return '—';
  }

  const redondeado = Math.round(valor * 100) / 100;
  return `${formateadorEntero.format(redondeado)}%`;
}

export function formatearFechaHora(iso: string | null | undefined): string {
  if (!iso) {
    return '—';
  }

  const fecha = new Date(iso);
  if (Number.isNaN(fecha.getTime())) {
    return '—';
  }

  return formateadorFechaHora.format(fecha).replace(',', ' ·');
}

export function formatearFecha(iso: string | null | undefined): string {
  if (!iso) {
    return '—';
  }

  const fecha = new Date(iso);
  if (Number.isNaN(fecha.getTime())) {
    return '—';
  }

  return formateadorFecha.format(fecha);
}

export function nombreCompleto(
  persona: Pick<
    PersonaDetalle,
    'primerNombre' | 'segundoNombre' | 'primerApellido' | 'segundoApellido'
  >,
): string {
  return [
    persona.primerNombre,
    persona.segundoNombre,
    persona.primerApellido,
    persona.segundoApellido,
  ]
    .filter((parte): parte is string => Boolean(parte && parte.trim()))
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function iniciales(nombre: string): string {
  const partes = nombre.trim().split(/\s+/).filter(Boolean);
  if (partes.length === 0) {
    return 'PL';
  }

  return partes
    .slice(0, 2)
    .map((parte) => parte.charAt(0).toLocaleUpperCase('es-CO'))
    .join('');
}
