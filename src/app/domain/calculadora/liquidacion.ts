import { ConfiguracionTarifaria, RangoTarifario } from '../modelos/catalogo.model';

export interface EntradaCalculo {
  largo: number | null;
  ancho: number | null;
  alto: number | null;
  peso: number | null;
  valorDeclarado: number | null;
}

export interface LiquidacionCalculada {
  valorBruto: number;
  kilogramosAdicionales: number;
  porcentajeRecargo: number;
  cargoValorDeclarado: number;
  subtotal: number;
  tasaIvaPorcentaje: number;
  iva: number;
  totalPagar: number;
}

export interface ResultadoCalculo {
  completo: boolean;
  volumenM3: number | null;
  kilogramosAdicionales: number | null;
  rango: RangoTarifario | null;
  porcentajeVolumen: number;
  porcentajeTope: number;
  bloqueoVolumen: boolean;
  bloqueoValor: boolean;
  sinRango: boolean;
  bloqueado: boolean;
  liquidacion: LiquidacionCalculada | null;
}

export function redondearAlejadoDeCero(valor: number, decimales: number): number {
  if (!Number.isFinite(valor)) {
    return Number.NaN;
  }

  const factor = 10 ** decimales;
  return (Math.sign(valor) * Math.round((Math.abs(valor) + Number.EPSILON) * factor)) / factor;
}

function esPositivo(valor: number | null): valor is number {
  return valor !== null && Number.isFinite(valor) && valor > 0;
}

export function calcularLiquidacion(
  entrada: EntradaCalculo,
  configuracion: ConfiguracionTarifaria,
): ResultadoCalculo {
  const { largo, ancho, alto, peso, valorDeclarado } = entrada;

  const dimensionesValidas = esPositivo(largo) && esPositivo(ancho) && esPositivo(alto);
  const completo = dimensionesValidas && esPositivo(peso) && esPositivo(valorDeclarado);

  const volumenM3 = dimensionesValidas
    ? redondearAlejadoDeCero(largo * ancho * alto, 6)
    : null;

  const kilogramosAdicionales = esPositivo(peso)
    ? redondearAlejadoDeCero(Math.max(0, peso - configuracion.pesoBaseKg), 3)
    : null;

  const bloqueoVolumen = volumenM3 !== null && volumenM3 > configuracion.limiteVolumetricoM3;
  const bloqueoValor = esPositivo(valorDeclarado) && valorDeclarado > configuracion.topeValorDeclarado;

  const rango = esPositivo(valorDeclarado)
    ? (configuracion.rangos.find(
        (candidato) =>
          valorDeclarado > candidato.limiteInferior && valorDeclarado <= candidato.limiteSuperior,
      ) ?? null)
    : null;

  const sinRango = esPositivo(valorDeclarado) && !bloqueoValor && rango === null;

  let liquidacion: LiquidacionCalculada | null = null;

  if (completo && rango !== null && !bloqueoVolumen && !bloqueoValor && esPositivo(peso)) {
    const kgAdicionales = Math.max(0, peso - configuracion.pesoBaseKg);
    const valorBruto = redondearAlejadoDeCero(
      configuracion.tarifaBase + kgAdicionales * configuracion.valorKgAdicional,
      2,
    );
    const cargoValorDeclarado = redondearAlejadoDeCero(
      (valorBruto * rango.porcentaje) / 100,
      2,
    );
    const subtotal = redondearAlejadoDeCero(valorBruto + cargoValorDeclarado, 2);
    const iva = redondearAlejadoDeCero(
      (subtotal * configuracion.tasaIvaPorcentaje) / 100,
      2,
    );
    const totalPagar = redondearAlejadoDeCero(subtotal + iva, 2);

    liquidacion = {
      valorBruto,
      kilogramosAdicionales: kilogramosAdicionales ?? kgAdicionales,
      porcentajeRecargo: rango.porcentaje,
      cargoValorDeclarado,
      subtotal,
      tasaIvaPorcentaje: configuracion.tasaIvaPorcentaje,
      iva,
      totalPagar,
    };
  }

  const porcentajeVolumen =
    volumenM3 !== null && configuracion.limiteVolumetricoM3 > 0
      ? (volumenM3 / configuracion.limiteVolumetricoM3) * 100
      : 0;

  const porcentajeTope =
    esPositivo(valorDeclarado) && configuracion.topeValorDeclarado > 0
      ? (valorDeclarado / configuracion.topeValorDeclarado) * 100
      : 0;

  return {
    completo,
    volumenM3,
    kilogramosAdicionales,
    rango,
    porcentajeVolumen,
    porcentajeTope,
    bloqueoVolumen,
    bloqueoValor,
    sinRango,
    bloqueado: bloqueoVolumen || bloqueoValor || sinRango,
    liquidacion,
  };
}
