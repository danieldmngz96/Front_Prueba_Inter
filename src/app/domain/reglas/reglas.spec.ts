import { describe, expect, it } from 'vitest';
import {
  PATRONES,
  esDocumentoNumerico,
  esNumeroDocumentoValido,
} from './patrones';
import {
  aNumero,
  sanitizarAlfanumerico,
  sanitizarDecimal,
  sanitizarDireccion,
  sanitizarDocumento,
  sanitizarEntero,
  sanitizarLetras,
  sanitizarNumeros,
} from './sanitizacion';

describe('PATRONES', () => {
  it('valida nombres con letras Unicode incluyendo tildes', () => {
    expect(PATRONES.soloLetras.test('María')).toBe(true);
    expect(PATRONES.soloLetras.test('José')).toBe(true);
    expect(PATRONES.soloLetras.test('Mar1a')).toBe(false);
    expect(PATRONES.soloLetras.test('A')).toBe(false);
    expect(PATRONES.soloLetras.test('A'.repeat(61))).toBe(false);
  });

  it('valida documentos numéricos y alfanuméricos según el tipo', () => {
    expect(esDocumentoNumerico('CC')).toBe(true);
    expect(esDocumentoNumerico('NIT')).toBe(true);
    expect(esDocumentoNumerico('CE')).toBe(false);
    expect(esDocumentoNumerico('Pasaporte')).toBe(false);

    expect(esNumeroDocumentoValido('CC', '12345678')).toBe(true);
    expect(esNumeroDocumentoValido('NIT', '900123456')).toBe(true);
    expect(esNumeroDocumentoValido('CC', '1234')).toBe(false);
    expect(esNumeroDocumentoValido('CC', '1234567890123456')).toBe(false);
    expect(esNumeroDocumentoValido('CC', '1234ABC')).toBe(false);
    expect(esNumeroDocumentoValido('CE', 'A1234567')).toBe(true);
    expect(esNumeroDocumentoValido('Pasaporte', 'AB12345')).toBe(true);
    expect(esNumeroDocumentoValido('CE', 'A123')).toBe(false);
  });

  it('valida teléfonos y direcciones', () => {
    expect(PATRONES.telefono.test('3001234567')).toBe(true);
    expect(PATRONES.telefono.test('123456')).toBe(false);
    expect(PATRONES.telefono.test('300ABC4567')).toBe(false);

    expect(PATRONES.direccion.test('Carrera 15 # 93 - 40')).toBe(true);
    expect(PATRONES.direccion.test('Calle 10 # 43A - 20')).toBe(true);
    expect(PATRONES.direccion.test('---')).toBe(false);
    expect(PATRONES.direccion.test('A1')).toBe(false);
    expect(PATRONES.direccion.test('Calle 1 # 2 - 3')).toBe(true);
  });
});

describe('sanitizacion de entradas', () => {
  it('sanitizarLetras conserva tildes, convierte a mayúsculas y quita todo lo demás', () => {
    expect(sanitizarLetras('  maría  fernanda  ')).toBe('MARÍAFERNANDA');
    expect(sanitizarLetras('Mar1a-')).toBe('MARA');
    expect(sanitizarLetras('Rodríguez', 4)).toBe('RODR');
  });

  it('sanitizarNumeros conserva solo dígitos hasta la longitud máxima', () => {
    expect(sanitizarNumeros('12a-34 56')).toBe('123456');
    expect(sanitizarNumeros('1234567890123456')).toBe('123456789012345');
    expect(sanitizarNumeros('12.345', 4)).toBe('1234');
  });

  it('sanitizarAlfanumerico conserva solo ASCII alfanumérico en mayúsculas', () => {
    expect(sanitizarAlfanumerico('ab-12 é')).toBe('AB12');
    expect(sanitizarAlfanumerico('a12345678901234567')).toBe('A12345678901234');
  });

  it('sanitizarDireccion permite letras, dígitos, #, puntos, guiones y espacios', () => {
    expect(sanitizarDireccion('carrera  15 # 93 - 40')).toBe('CARRERA 15 # 93 - 40');
    expect(sanitizarDireccion('  Calle 10 @ 43A — 20 ')).toBe('CALLE 10 43A 20 ');
    expect(sanitizarDireccion('Calle 10 # 43A - 20', 10)).toBe('CALLE 10 #');
  });

  it('sanitizarDecimal normaliza comas, puntos repetidos y límite de decimales', () => {
    expect(sanitizarDecimal('12,345,6', 4)).toBe('12.3456');
    expect(sanitizarDecimal('0012.3', 2)).toBe('12.3');
    expect(sanitizarDecimal('.5')).toBe('0.5');
    expect(sanitizarDecimal('abc')).toBe('');
    expect(sanitizarDecimal('12.3456789', 6)).toBe('12.345678');
    expect(sanitizarDecimal('12.')).toBe('12.');
  });

  it('sanitizarEntero quita no dígitos, ceros a la izquierda y recorta longitud', () => {
    expect(sanitizarEntero('000123abc45')).toBe('12345');
    expect(sanitizarEntero('000')).toBe('0');
    expect(sanitizarEntero('0')).toBe('0');
    expect(sanitizarEntero('000123', 3)).toBe('123');
    expect(sanitizarEntero('123456', 3)).toBe('123');
  });

  it('sanitizarDocumento aplica la regla del tipo de documento', () => {
    expect(sanitizarDocumento(' 12.345.678 ', 'CC')).toBe('12345678');
    expect(sanitizarDocumento('900.123-456', 'NIT')).toBe('900123456');
    expect(sanitizarDocumento(' ab-123 ', 'CE')).toBe('AB123');
    expect(sanitizarDocumento('ab1234567890123456', 'Pasaporte')).toBe('AB1234567890123');
  });

  it('aNumero convierte texto numérico y devuelve null cuando no es válido', () => {
    expect(aNumero('12,5')).toBe(12.5);
    expect(aNumero(' 3.5 ')).toBe(3.5);
    expect(aNumero('0')).toBe(0);
    expect(aNumero(8)).toBe(8);
    expect(aNumero('')).toBeNull();
    expect(aNumero('abc')).toBeNull();
    expect(aNumero(null)).toBeNull();
    expect(aNumero(undefined)).toBeNull();
    expect(aNumero(Number.NaN)).toBeNull();
    expect(aNumero(Number.POSITIVE_INFINITY)).toBeNull();
  });
});
