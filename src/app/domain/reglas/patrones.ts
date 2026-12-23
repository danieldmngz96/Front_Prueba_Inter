import { TipoDocumento } from '../modelos/envio.model';

export const PATRONES = {
  soloLetras: /^[\p{L}]{2,60}$/u,
  documentoNumerico: /^\d{5,15}$/,
  documentoAlfanumerico: /^[A-Za-z0-9]{5,15}$/,
  telefono: /^\d{7,10}$/,
  direccion: /^(?=.*[\p{L}0-9])[\p{L}0-9#.\-\s]{5,120}$/u,
} as const;

export function esDocumentoNumerico(tipo: TipoDocumento): boolean {
  return tipo === 'CC' || tipo === 'NIT';
}

export function esNumeroDocumentoValido(tipo: TipoDocumento, valor: string): boolean {
  const patron = esDocumentoNumerico(tipo)
    ? PATRONES.documentoNumerico
    : PATRONES.documentoAlfanumerico;

  return patron.test(valor);
}

export function esCorreoBasico(valor: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor);
}
