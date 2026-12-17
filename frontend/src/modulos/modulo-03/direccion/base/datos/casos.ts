import { crearAlmacen } from './almacen'
import type { CasoDireccion, PendienteDireccion, PlazoMatricula, PropuestaApertura, ResumenGrado, SeccionVacantes } from './tipos'

/** Figma: "03 · Calendario de matrícula" (Cronograma de matrícula). */
export const cronograma = crearAlmacen<PlazoMatricula[]>([
  { id: 'CAL-027', tipo: 'Matrícula ordinaria', inicio: '11/01/2027', cierre: '26/02/2027', proceso: 'Programado', aprobacion: 'Por aprobar' },
  { id: 'AMP-027', tipo: 'Ampliaciones', inicio: 'Según autorización', cierre: 'Según autorización', proceso: 'Por definir', aprobacion: 'Trámite excepcional' },
])

/** Figma: "04 · Vacantes y secciones" (Oferta de vacantes por sección, corte 04/02/2027). */
export const seccionesVacantes = crearAlmacen<SeccionVacantes[]>([
  { id: '1A', seccion: '1.º A', aforo: '25', maximo: '24', formalizadas: 21, asignadas: 2, generalesDisponibles: '0', reservadasDisponibles: '1', situacion: 'Abierta' },
  { id: '1B', seccion: '1.º B', aforo: '25', maximo: '25', formalizadas: 23, asignadas: 0, generalesDisponibles: '0', reservadasDisponibles: '2', situacion: 'Abierta' },
  { id: '2U', seccion: '2.º Única', aforo: '30', maximo: '30', formalizadas: 28, asignadas: 0, generalesDisponibles: '0', reservadasDisponibles: '2', situacion: 'Abierta' },
  { id: '1C', seccion: '1.º C', aforo: 'Pendiente', maximo: '—', formalizadas: 0, asignadas: 0, generalesDisponibles: '—', reservadasDisponibles: '—', situacion: 'Propuesta' },
  { id: '2B', seccion: '2.º B', aforo: '18', maximo: '18', formalizadas: 0, asignadas: 0, generalesDisponibles: '—', reservadasDisponibles: '—', situacion: 'Propuesta' },
])

/** Figma: "04 · Vacantes y secciones" (Espera y propuestas de apertura). */
export const propuestasApertura = crearAlmacen<PropuestaApertura[]>([
  { id: '1C', grado: '1.º C', enEspera: 12, aulaRecursos: 'Aula 07 · aforo sin acreditar', minimo: 'Pendiente de confirmar', accion: 'Revisar sustento' },
  { id: '2B', grado: '2.º B', enEspera: 16, aulaRecursos: 'Aula 05 · aforo 18 · docentes confirmados', minimo: 'Validado por Dirección', accion: 'Evaluar apertura' },
])

/**
 * Casos y trámites con código de las bandejas 05 a 08 (una sola fuente por código).
 * Figma: "05 · Atención excepcional", "06 · Gestión SIAGIE", "07 · Retiros y traslados", "08 · Validación académica".
 */
export const casos = crearAlmacen<CasoDireccion[]>([
  { codigo: 'EX-027', bandeja: 'excepcional', caso: 'Cupo adicional · sección abierta', grado: '1.º A', estado: 'Por resolver', accion: 'Revisar caso' },
  { codigo: 'EX-031', bandeja: 'excepcional', caso: 'Ampliación de calendario', grado: 'Secundaria', estado: 'Por resolver', accion: 'Evaluar' },
  { codigo: 'EX-032', bandeja: 'excepcional', caso: 'Atención fuera de plazo', grado: '3.º', estado: 'Por resolver', accion: 'Evaluar' },
  { codigo: 'EX-034', bandeja: 'excepcional', caso: 'Solicitud sin subsanar', grado: '2.º', estado: 'Por resolver', accion: 'Evaluar' },
  { codigo: 'EX-035', bandeja: 'excepcional', caso: 'Sección propuesta con 12 estudiantes', grado: '1.º C', estado: 'Por sustentar', accion: 'Ver propuesta' },
  { codigo: 'MAT-2027-006', bandeja: 'siagie', caso: 'Matrícula formalizada · verificación oficial', estudiante: 'Santiago Mendoza Rojas', grado: '4.º · A', estadoLocal: 'Formalizada', estado: 'Pendiente', accion: 'Ver expediente' },
  { codigo: 'MAT-105', bandeja: 'siagie', caso: 'Matrícula formalizada · verificación oficial', estudiante: 'Estudiante de ejemplo B', grado: '1.º · A', estadoLocal: 'Formalizada', estado: 'Pendiente', accion: 'Ver expediente' },
  { codigo: 'MAT-106', bandeja: 'siagie', caso: 'Matrícula formalizada · verificación oficial', estudiante: 'Estudiante de ejemplo C', grado: '3.º · Única', estadoLocal: 'Formalizada', estado: 'Verificado', accion: 'Ver historial' },
  { codigo: 'TR-018', bandeja: 'retiros', caso: 'Traslado de ingreso · resolución y registro', grado: '3.º', estado: 'Gestión oficial', accion: 'Revisar' },
  { codigo: 'TR-021', bandeja: 'retiros', caso: 'Traslado de salida · verificación de destino', grado: '2.º', estado: 'Por autorizar', accion: 'Evaluar' },
  { codigo: 'RE-013', bandeja: 'retiros', caso: 'Retiro solicitado por apoderado', grado: '4.º', estado: 'Por autorizar', accion: 'Evaluar' },
  { codigo: 'AN-006', bandeja: 'retiros', caso: 'Anulación de matrícula', grado: '1.º', estado: 'Por autorizar', accion: 'Evaluar' },
  { codigo: 'UB-008', bandeja: 'validacion', caso: 'Evaluación de ubicación · antecedentes', grado: '3.º', estado: 'Por evaluar', accion: 'Revisar' },
  { codigo: 'RE-042', bandeja: 'validacion', caso: 'Recuperación académica · informe docente', grado: '2.º', estado: 'Por validar', accion: 'Validar' },
  { codigo: 'AP-016', bandeja: 'validacion', caso: 'Vacante reservada y coordinación de apoyos', grado: '1.º', estado: 'Acceso restringido', accion: 'Revisar' },
  { codigo: 'DOC-012', bandeja: 'validacion', caso: 'Verificación de grado y regularización', grado: '1.º', estado: 'Por verificar', accion: 'Revisar' },
])

/** Busca un caso por código: casoPorCodigo('TR-018'). */
export const casoPorCodigo = (codigo: string) => casos.leer().find(caso => caso.codigo === codigo)

/** Figma: "09 · Consultas y reportes" (Resumen por grado, periodo 2027). */
export const resumenPorGrado = crearAlmacen<ResumenGrado[]>([
  { grado: '1.º', formalizadas: 44, enEspera: 12, pendientesSiagie: 2 },
  { grado: '2.º', formalizadas: 28, enEspera: 16, pendientesSiagie: 1 },
  { grado: '3.º', formalizadas: 23, enEspera: 0, pendientesSiagie: 1 },
  { grado: '4.º', formalizadas: 22, enEspera: 0, pendientesSiagie: 1 },
  { grado: '5.º', formalizadas: 26, enEspera: 0, pendientesSiagie: 1 },
])

/** Figma: "01 · Panel principal" (Pendientes de Dirección). Cada acción abre la bandeja del entregable que la resuelve. */
export const pendientesDireccion = crearAlmacen<PendienteDireccion[]>([
  { codigo: 'EX-027', caso: 'Cupo adicional · 1.º A', grado: '1.º', estado: 'Pendiente de decisión', tono: 'aviso', accion: 'Evaluar', ruta: 'atencion-excepcional' },
  { codigo: 'MAT-2027-006', caso: 'Matrícula formalizada · verificación oficial', grado: '4.º', estado: 'Pendiente SIAGIE', tono: 'aviso', accion: 'Revisar', ruta: 'siagie' },
  { codigo: 'SEC-003', caso: 'Propuesta de apertura · 1.º C', grado: '1.º', estado: 'Por sustentar', tono: 'aviso', accion: 'Ver propuesta', ruta: 'vacantes' },
  { codigo: 'CAL-027', caso: 'Calendario ordinario de matrícula 2027', grado: 'Todos', estado: 'Por aprobar', tono: 'info', accion: 'Revisar', ruta: 'calendario' },
])

/** Indicadores del panel principal (Figma: 01 · Panel principal). */
export const INDICADORES_PANEL = [
  { titulo: 'Previsión anual', valor: 148, detalle: 'Estudiantes previstos · Planificación' },
  { titulo: 'Matrículas formalizadas', valor: 143, detalle: 'Registro local · Consultas y reportes' },
  { titulo: 'Gestiones SIAGIE pendientes', valor: 6, detalle: 'Pendientes de registro o verificación' },
  { titulo: 'Casos excepcionales', valor: 4, detalle: 'Pendientes de decisión' },
] as const
