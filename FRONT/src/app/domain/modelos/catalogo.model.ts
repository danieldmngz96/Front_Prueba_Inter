export interface RangoTarifario {
  codigo: string;
  orden: number;
  limiteInferior: number;
  limiteSuperior: number;
  porcentaje: number;
}

export interface ConfiguracionTarifaria {
  tarifaBase: number;
  pesoBaseKg: number;
  valorKgAdicional: number;
  topeValorDeclarado: number;
  limiteVolumetricoM3: number;
  tasaIvaPorcentaje: number;
  rangos: RangoTarifario[];
}

export interface Ciudad {
  id: number;
  nombre: string;
  departamento: string;
}
