/**
 * Tipos comunes del Módulo 2 (Gestión académica).
 * Cada entidad tiene una sola fuente de datos en esta carpeta; las pantallas la leen con su hook.
 * No hay backend: todo vive en memoria mientras la pestaña esté abierta.
 */

export type EstadoRegistro = 'Activo' | 'Inactivo'

export type EstadoPeriodo = 'Programado' | 'Vigente' | 'Cerrado'

export interface PeriodoLectivo {
  id: string
  anio: number
  nombre: string
  estado: EstadoPeriodo
  fechaInicio: string // ISO yyyy-mm-dd
  fechaFin: string
  actualizado: string // texto mostrado, ej. "14 oct 2026"
}

export interface Nivel {
  id: string
  nombre: 'Secundaria'
  estado: EstadoRegistro
}

export interface Grado {
  id: string
  codigo: string // SEC-1
  numero: number // 1..5
  corto: string // 1.º
  denominacion: string // Primero de secundaria
  nivelId: string
  estado: EstadoRegistro
  actualizado: string
}

export type Turno = 'Mañana' | 'Tarde'

export type EstadoSeccion = 'Abierta' | 'Propuesta' | 'Inactiva'

export interface Seccion {
  id: string
  gradoId: string
  letra: string // A, B, C
  turno: Turno
  aulaId: string // la capacidad de la sección es el aforo aprobado de su aula
  estado: EstadoSeccion
  periodoId: string
  /** Solicitudes únicas de apertura (null = no aplica). Sin dato: la sección no está en revisión de apertura. */
  solicitudes?: number | null
  maximoAutorizado?: number // tope operativo de la sección, independiente del aforo
  matriculados?: number
  /** Vacantes reservadas (PCD) dentro del aforo aprobado. */
  reserva?: number
  tutor?: string
  matriculaHabilitada?: boolean
}

export type EstadoAula = 'Activo' | 'Inactivo' | 'Sobreaforo'

export interface Aula {
  id: string
  codigo: string // A-101
  nombre: string // Salón 1
  aforo: number // aforo (capacidad física)
  /** El aforo está aprobado por la entidad verificadora. */
  aforoAprobado: boolean
  tipo: 'Aula' | 'Laboratorio'
  estado: EstadoAula
}

/* ── Cursos y plan curricular (M2-05) ── */

export type TipoCurso = 'Área curricular' | 'Taller'

export interface Curso {
  id: string // C-MAT
  codigo: string // MAT
  nombre: string // Matemática
  tipo: TipoCurso
  nivelId: string
  /** Grados en los que se dicta (ids de Grado). */
  gradoIds: string[]
  estado: EstadoRegistro
}

/** Curso habilitado para un grado en un periodo, con sus horas pedagógicas semanales. */
export interface PlanCurso {
  id: string
  periodoId: string
  gradoId: string
  cursoId: string
  horasSemanales: number
  versionCuadroHoras?: string
  fechaAprobacion?: string
  documentoSustento?: string
}

/* ── Especialidades y docentes (M2-06, M2-07) ── */

export interface Especialidad {
  id: string // ESP-MAT
  codigo?: string // código institucional; id permanece estable
  nombre: string
  areaCurricular: string
  /** Cursos del catálogo que puede dictar quien tiene esta especialidad. */
  cursoIds: string[]
  estado: EstadoRegistro
}

export type CondicionDocente = 'Nombrado' | 'Contratado'

export type TipoDocumentoDocente = 'DNI' | 'Carné de extranjería' | 'Pasaporte'

export interface Docente {
  tipoDocumento?: TipoDocumentoDocente
  /** Identidad de Módulo 1, cuando la ficha se ha vinculado a ella. */
  personaId?: string
  id: string // D01
  dni: string
  nombres: string
  apellidos: string
  correo: string
  celular: string
  condicion: CondicionDocente
  especialidadIds: string[]
  estado: EstadoRegistro
}

/* ── Asignaciones y tutorías (M2-08, M2-09) ── */

export type EstadoAsignacion = 'Vigente' | 'Por validar' | 'Retirada'

/** Docente que dicta un curso en una sección durante un periodo. */
export interface Asignacion {
  id: string
  periodoId: string
  docenteId: string
  cursoId: string
  seccionId: string
  horasSemanales: number
  estado: EstadoAsignacion
}

export interface Tutoria {
  id: string
  tipo?: 'Asignación' | 'Reemplazo' | 'Edición'
  motivo?: string
  responsable?: string
  desde?: string
  hasta?: string
  periodoId: string
  seccionId: string
  docenteId: string
  estado: EstadoRegistro
}

/* ── Horarios, bloques y programación (M2-10, M2-11) ── */

export type DiaSemana = 'Lunes' | 'Martes' | 'Miércoles' | 'Jueves' | 'Viernes'
export type EstadoHorario = 'Borrador' | 'Publicado' | 'Inactivo'

/** Horario de una sección en un periodo. */
export interface Horario {
  id: string
  periodoId: string
  seccionId: string
  estado: EstadoHorario
}

/** Franja de un horario: día y horas en formato "HH:MM". */
export interface Bloque {
  id: string
  horarioId: string
  dia: DiaSemana
  inicio: string
  fin: string
}

/** Curso, docente y aula programados en un bloque, a partir de una asignación válida. */
export interface Programacion {
  id: string
  bloqueId: string
  asignacionId: string
  aulaId: string
}

/** Cambio autorizado de una programación (historial). */
export interface CambioHorario {
  id: string
  programacionId?: string
  horarioId?: string
  periodoId?: string
  seccionId?: string
  tipo: 'Día' | 'Bloque' | 'Docente' | 'Sección' | 'Aula' | 'Estado'
  antes: string
  despues: string
  motivo: string
  responsable: string
  fecha: string // ISO yyyy-mm-dd
  autorizacion?: string
}
