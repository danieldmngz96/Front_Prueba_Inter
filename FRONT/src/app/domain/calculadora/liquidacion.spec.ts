import { describe, expect, it } from 'vitest';
import { ConfiguracionTarifaria } from '../modelos/catalogo.model';
import {
  EntradaCalculo,
  calcularLiquidacion,
  redondearAlejadoDeCero,
} from './liquidacion';

const CONFIGURACION: ConfiguracionTarifaria = {
  tarifaBase: 45000,
  pesoBaseKg: 5,
  valorKgAdicional: 2000,
  topeValorDeclarado: 1_500_000,
  limiteVolumetricoM3: 1.2,
  tasaIvaPorcentaje: 19,
  rangos: [
    { codigo: 'RANGO_1', orden: 1, limiteInferior: 0, limiteSuperior: 100_000, porcentaje: 1 },
    { codigo: 'RANGO_2', orden: 2, limiteInferior: 100_000, limiteSuperior: 500_000, porcentaje: 1.5 },
    { codigo: 'RANGO_3', orden: 3, limiteInferior: 500_000, limiteSuperior: 750_000, porcentaje: 2.5 },
    { codigo: 'RANGO_4', orden: 4, limiteInferior: 750_000, limiteSuperior: 1_000_000, porcentaje: 3 },
    { codigo: 'RANGO_5', orden: 5, limiteInferior: 1_000_000, limiteSuperior: 1_500_000, porcentaje: 4 },
  ],
};

interface CasoEjemplo {
  nombre: string;
  entrada: EntradaCalculo;
  esperado: {
    rango: string;
    valorBruto: number;
    porcentajeRecargo: number;
    cargoValorDeclarado: number;
    subtotal: number;
    iva: number;
    totalPagar: number;
    volumenM3: number;
  };
}

const EJEMPLOS: readonly CasoEjemplo[] = [
  {
    nombre: '4 kg por $80.000',
    entrada: { largo: 0.4, ancho: 0.3, alto: 0.2, peso: 4, valorDeclarado: 80_000 },
    esperado: {
      rango: 'RANGO_1',
      valorBruto: 45_000,
      porcentajeRecargo: 1,
      cargoValorDeclarado: 450,
      subtotal: 45_450,
      iva: 8_635.5,
      totalPagar: 54_085.5,
      volumenM3: 0.024,
    },
  },
  {
    nombre: '8 kg por $600.000',
    entrada: { largo: 0.5, ancho: 0.5, alto: 0.4, peso: 8, valorDeclarado: 600_000 },
    esperado: {
      rango: 'RANGO_3',
      valorBruto: 51_000,
      porcentajeRecargo: 2.5,
      cargoValorDeclarado: 1_275,
      subtotal: 52_275,
      iva: 9_932.25,
      totalPagar: 62_207.25,
      volumenM3: 0.1,
    },
  },
  {
    nombre: '15 kg por $1.200.000',
    entrada: { largo: 1, ancho: 1, alto: 1, peso: 15, valorDeclarado: 1_200_000 },
    esperado: {
      rango: 'RANGO_5',
      valorBruto: 65_000,
      porcentajeRecargo: 4,
      cargoValorDeclarado: 2_600,
      subtotal: 67_600,
      iva: 12_844,
      totalPagar: 80_444,
      volumenM3: 1,
    },
  },
];

describe('redondearAlejadoDeCero', () => {
  it('redondea las mitades hacia arriba en magnitud', () => {
    expect(redondearAlejadoDeCero(1.005, 2)).toBe(1.01);
    expect(redondearAlejadoDeCero(-1.005, 2)).toBe(-1.01);
    expect(redondearAlejadoDeCero(2.5, 0)).toBe(3);
    expect(redondearAlejadoDeCero(-2.5, 0)).toBe(-3);
  });

  it('devuelve NaN para entradas no finitas', () => {
    expect(Number.isNaN(redondearAlejadoDeCero(Number.NaN, 2))).toBe(true);
    expect(Number.isNaN(redondearAlejadoDeCero(Number.POSITIVE_INFINITY, 2))).toBe(true);
  });
});

describe('calcularLiquidacion', () => {
  it.each(EJEMPLOS)('replica el ejemplo obligatorio: $nombre', ({ entrada, esperado }) => {
    const resultado = calcularLiquidacion(entrada, CONFIGURACION);

    expect(resultado.completo).toBe(true);
    expect(resultado.bloqueado).toBe(false);
    expect(resultado.rango?.codigo).toBe(esperado.rango);
    expect(resultado.volumenM3).toBeCloseTo(esperado.volumenM3, 6);
    expect(resultado.liquidacion).not.toBeNull();
    expect(resultado.liquidacion).toMatchObject({
      valorBruto: esperado.valorBruto,
      porcentajeRecargo: esperado.porcentajeRecargo,
      cargoValorDeclarado: esperado.cargoValorDeclarado,
      subtotal: esperado.subtotal,
      tasaIvaPorcentaje: 19,
      iva: esperado.iva,
      totalPagar: esperado.totalPagar,
    });
  });

  it('no cobra kilogramos adicionales cuando el peso no supera la base', () => {
    const resultado = calcularLiquidacion(
      { largo: 0.4, ancho: 0.3, alto: 0.2, peso: 4, valorDeclarado: 80_000 },
      CONFIGURACION,
    );

    expect(resultado.kilogramosAdicionales).toBe(0);
    expect(resultado.liquidacion?.kilogramosAdicionales).toBe(0);
    expect(resultado.liquidacion?.valorBruto).toBe(45_000);
  });

  it('prorratea kilogramos adicionales con decimales', () => {
    const resultado = calcularLiquidacion(
      { largo: 0.4, ancho: 0.3, alto: 0.2, peso: 7.25, valorDeclarado: 80_000 },
      CONFIGURACION,
    );

    expect(resultado.liquidacion).toMatchObject({
      kilogramosAdicionales: 2.25,
      valorBruto: 49_500,
      cargoValorDeclarado: 495,
      subtotal: 49_995,
      iva: 9_499.05,
      totalPagar: 59_494.05,
    });
  });

  it('redondea el volumen a seis decimales', () => {
    const resultado = calcularLiquidacion(
      { largo: 0.333333, ancho: 0.333333, alto: 0.333333, peso: 2, valorDeclarado: 80_000 },
      CONFIGURACION,
    );

    expect(resultado.volumenM3).toBe(0.037037);
    expect(resultado.bloqueoVolumen).toBe(false);
  });

  it('permite exactamente el volumen límite y el valor declarado máximo', () => {
    const resultado = calcularLiquidacion(
      { largo: 1.2, ancho: 1, alto: 1, peso: 4, valorDeclarado: 1_500_000 },
      CONFIGURACION,
    );

    expect(resultado.volumenM3).toBe(1.2);
    expect(resultado.porcentajeVolumen).toBe(100);
    expect(resultado.porcentajeTope).toBe(100);
    expect(resultado.bloqueoVolumen).toBe(false);
    expect(resultado.bloqueoValor).toBe(false);
    expect(resultado.bloqueado).toBe(false);
    expect(resultado.rango?.codigo).toBe('RANGO_5');
    expect(resultado.liquidacion?.totalPagar).toBe(55_692);
  });

  it('bloquea y no liquida cuando el volumen supera el límite', () => {
    const resultado = calcularLiquidacion(
      { largo: 1.5, ancho: 1, alto: 0.81, peso: 4, valorDeclarado: 80_000 },
      CONFIGURACION,
    );

    expect(resultado.volumenM3).toBe(1.215);
    expect(resultado.bloqueoVolumen).toBe(true);
    expect(resultado.bloqueoValor).toBe(false);
    expect(resultado.bloqueado).toBe(true);
    expect(resultado.liquidacion).toBeNull();
  });

  it('bloquea y no liquida cuando el valor declarado supera el tope', () => {
    const resultado = calcularLiquidacion(
      { largo: 0.4, ancho: 0.3, alto: 0.2, peso: 4, valorDeclarado: 1_500_001 },
      CONFIGURACION,
    );

    expect(resultado.bloqueoValor).toBe(true);
    expect(resultado.bloqueoVolumen).toBe(false);
    expect(resultado.sinRango).toBe(false);
    expect(resultado.rango).toBeNull();
    expect(resultado.bloqueado).toBe(true);
    expect(resultado.liquidacion).toBeNull();
  });

  it('marca sin rango cuando el valor no cae en ningún tramo', () => {
    const configuracionConHueco: ConfiguracionTarifaria = {
      ...CONFIGURACION,
      rangos: [CONFIGURACION.rangos[0]],
    };

    const resultado = calcularLiquidacion(
      { largo: 0.4, ancho: 0.3, alto: 0.2, peso: 4, valorDeclarado: 500_000 },
      configuracionConHueco,
    );

    expect(resultado.rango).toBeNull();
    expect(resultado.sinRango).toBe(true);
    expect(resultado.bloqueado).toBe(true);
    expect(resultado.liquidacion).toBeNull();
  });

  it('no liquida datos incompletos', () => {
    const resultado = calcularLiquidacion(
      { largo: 0.4, ancho: null, alto: 0.2, peso: null, valorDeclarado: 80_000 },
      CONFIGURACION,
    );

    expect(resultado.completo).toBe(false);
    expect(resultado.volumenM3).toBeNull();
    expect(resultado.kilogramosAdicionales).toBeNull();
    expect(resultado.porcentajeVolumen).toBe(0);
    expect(resultado.porcentajeTope).toBeCloseTo(5.3333, 3);
    expect(resultado.rango?.codigo).toBe('RANGO_1');
    expect(resultado.bloqueado).toBe(false);
    expect(resultado.liquidacion).toBeNull();
  });
});
