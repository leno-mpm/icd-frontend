export interface Materia {
  id: number;
  codigo: string;
  nombre: string | null;
}

export interface Periodo {
  id: number;
  anio: number;
  termino: string;
}

export interface Docente {
  id: number;
  cedula: string;
  nombres: string;
  apellidos: string;
}

export interface ResultadoRanking {
  ranking: number;
  docenteId: number;
  docenteNombres: string;
  docenteApellidos: string;
  materiaId: number;
  materiaCodigo: string;
  materiaNombre: string | null;
  periodoId: number;
  periodoAnio: number;
  periodoTermino: string;
  planificacionCurso: number;
  procesoEnsenanzaAprendizaje: number;
  evaluacionRetroalimentacion: number;
  gestionAulaComportamiento: number;
  satisfaccionEstudiante: number;
  indiceCualitativoIcu: number;
  icd: number;
  versionModelo: string;
  generadoEn: string;
}

export interface CriterioValor {
  criterio: string;
  valor: number;
}

export interface Retroalimentacion {
  materiaId: number;
  materiaCodigo: string;
  materiaNombre: string | null;
  periodoId: number;
  periodoAnio: number;
  periodoTermino: string;
  ranking: number;
  icd: number;
  criterios: CriterioValor[];
  fortalezas: CriterioValor[];
  debilidades: CriterioValor[];
}

export interface Comentario {
  origen: 'mantener' | 'mejorar';
  texto: string;
  sentimientoValor: number | null;
}

export interface Insignia {
  icono: string;
  titulo: string;
  descripcion: string;
}

export interface DocenteResumen {
  id: number;
  nombres: string;
  apellidos: string;
  materias: string;
  mejorIcd: number;
  periodos: number;
  ultimoPeriodo: string | null;
}

export const NOMBRE_CRITERIO: Record<string, string> = {
  Planificacion_Curso: 'Planificación del curso',
  Proceso_Ensenanza_Aprendizaje: 'Proceso de enseñanza-aprendizaje',
  Evaluacion_Retroalimentacion: 'Evaluación y retroalimentación',
  Gestion_Aula_Comportamiento: 'Gestión del aula y comportamiento',
  Satisfaccion_Estudiante: 'Satisfacción del estudiante',
};
