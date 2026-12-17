export const UNIVERSIDADES = ['UDI', 'UPDS', 'UPSA'] as const;

export type Universidad = (typeof UNIVERSIDADES)[number];

export type EstadoAcademico = 'ACTIVO' | 'INACTIVO' | 'GRADUADO';

export interface AcademicRecord {
  codRegistro: string;
  universidad: Universidad;
  nombreCompleto: string;
  carrera: string;
  semestre: number;
  anioAcademico: number | null;
  promedio: number;
  documento: string;
  email: string;
  estado: EstadoAcademico;
  fechaIngreso: string | null;
}

export interface ValidacionUnificada {
  codRegistro: string;
  universidad: Universidad;
  estado: EstadoAcademico;
  valido: boolean;
}

export interface FuenteUniConnect {
  universidad: Universidad;
  disponible: boolean;
  error?: string;
}

export interface BusquedaDocumento {
  documento: string;
  total: number;
  fuentes: FuenteUniConnect[];
  datos: AcademicRecord[];
}

export interface EstadoUniversidad {
  universidad: Universidad;
  disponible: boolean;
  tiempoRespuestaMs?: number;
  error?: string;
}
