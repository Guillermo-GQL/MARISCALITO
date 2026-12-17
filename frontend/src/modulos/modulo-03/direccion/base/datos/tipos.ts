/**
 * Tipos de los datos de demostración del Portal de Dirección (Módulo 3 · Gestión de matrícula).
 * Todos los valores salen de los frames de Figma "Módulo 3 · Director". No hay backend.
 * Si un entregable necesita un campo nuevo, se agrega como opcional para no romper a los demás.
 */

/** Tono de las insignias de estado de Figma (chips de 24 px). */
export type TonoEstado = 'aviso' | 'info' | 'exito' | 'neutro' | 'error'

/** Fila de "Previsión y comparación con matrícula formalizada" (02 · Planificación). */
export interface PrevisionGrado {
  id: string
  /** Grado del 1 al 5. */
  grado: number
  /** Texto de la columna "Grado / secciones", ej. "1.º · A y B". */
  secciones: string
  continuaran: number
  nuevosPrevistos: number
  capacidad: number
  vacantesGenerales: number
  vacantesReservadas: number
  formalizadas: number
}

/** Planificación anual del periodo (02 · Planificación de matrícula). */
export interface Planificacion {
  periodo: number
  padronReferencia: string
  cortePadron: string
  responsable: string
  validacionRecursos: string
  estado: 'por-aprobar' | 'aprobado'
  /** Registro de aprobación (Ventana · Aprobar planificación). */
  registroAprobacion: string
  historial: { fecha: string; actor: string; detalle: string }[]
}

/** Plazo del "Cronograma de matrícula" (03 · Calendario de matrícula). */
export interface PlazoMatricula {
  id: string
  tipo: string
  inicio: string
  cierre: string
  proceso: string
  aprobacion: string
}

/** Fila de "Oferta de vacantes por sección" (04 · Vacantes y secciones). */
export interface SeccionVacantes {
  id: string
  seccion: string
  aforo: string
  maximo: string
  formalizadas: number
  asignadas: number
  generalesDisponibles: string
  reservadasDisponibles: string
  situacion: 'Abierta' | 'Propuesta'
}

/** Fila de "Espera y propuestas de apertura" (04 · Vacantes y secciones). */
export interface PropuestaApertura {
  id: string
  grado: string
  enEspera: number
  aulaRecursos: string
  minimo: string
  accion: string
}

/**
 * Caso o trámite con código (EX-027, TR-018, MAT-105, UB-008, ...).
 * Lo usan el panel principal y las bandejas de 05, 06, 07 y 08.
 */
export interface CasoDireccion {
  codigo: string
  /** Bandeja a la que pertenece. */
  bandeja: 'excepcional' | 'siagie' | 'retiros' | 'validacion' | 'vacantes' | 'calendario'
  caso: string
  grado: string
  estado: string
  accion: string
  /** Solo SIAGIE. */
  estudiante?: string
  estadoLocal?: string
}

/** Fila del "Resumen por grado" (09 · Consultas y reportes). */
export interface ResumenGrado {
  grado: string
  formalizadas: number
  enEspera: number
  pendientesSiagie: number
}

/** Fila de "Pendientes de Dirección" (01 · Panel principal). */
export interface PendienteDireccion {
  codigo: string
  caso: string
  grado: string
  estado: string
  tono: TonoEstado
  accion: string
  /** Ruta del portal que abre la acción. */
  ruta: string
}
