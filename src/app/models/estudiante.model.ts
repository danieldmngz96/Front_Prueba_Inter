export interface Materia {
  id: number;
  nombre: string;
  creditos: number;
  profesorId: number;
  profesorNombre?: string;
}

export interface EstudianteConsultaDto {
  id: number;
  nombre: string;
  documento: string;
  email: string;
  materiasInscritas: string[];
}

export interface InscripcionRequestDto {
  estudianteId: number;
  materiasIds: number[];
}
