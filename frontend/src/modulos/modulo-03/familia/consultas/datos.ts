/**
 * Datos de demostración de M3-10 (Calendario, vacantes y consultas del portal familiar).
 * Todos los textos salen de los frames de Figma "Módulo 3 · Padre y apoderado":
 * Calendario y ampliaciones, Calendario y requisitos (2026 y 2028), Traslado de ingreso, Vacantes por sección,
 * Avisos y consultas, Consultas y soporte, Contactos, Consulta registrada, Solicitar atención excepcional,
 * Solicitud excepcional recibida y la ventana "Avisos".
 */
import type { EstadoFamilia } from '../base/datos'

/** Hito del "Calendario del proceso 2027". El primero va en turquesa oscuro y el segundo en azul. */
export interface HitoCalendario { titulo: string; detalle: string; color: 'turquesa' | 'azul' }

export const calendario2027 = {
  subtitulo: 'Matrícula secundaria · Periodo 2027 · Fechas de demostración',
  hitos: [
    { titulo: 'Inicio de matrícula', detalle: '11 ene. 2027 · Nuevo ingreso y ratificación', color: 'turquesa' },
    { titulo: 'Cierre del proceso', detalle: '26 feb. 2027 · Estado de ejemplo: abierto', color: 'azul' },
  ] satisfies HitoCalendario[],
  ampliacion: 'Ampliación publicada de ejemplo (EX-031): del 27 de febrero al 5 de marzo de 2027.',
  fueraDePlazo: 'Si no alcanzaste a presentar tu solicitud, pide atención excepcional. Dirección evalúa el motivo y comunica la decisión.',
  enEspera: 'Con 12 estudiantes en espera, Dirección revisa el mínimo vigente y el aforo antes de decidir la apertura.',
  requisitos: [
    '1.º · Consulta los documentos aplicables y las opciones de regularización.',
    '2.º a 5.º · Confirma la continuidad mediante ratificación.',
  ],
}

/** Figma: "Calendario y requisitos" de un periodo que no es el vigente (2026 archivado y 2028 programado). */
export interface PeriodoCalendario {
  anio: number
  subtitulo: string
  estado: EstadoFamilia
  campos: { etiqueta: string; valor: string }[]
}

export const otrosPeriodos: Record<string, PeriodoCalendario> = {
  '2026': {
    anio: 2026, subtitulo: '2026 · Periodo archivado', estado: { texto: 'Cerrado', tono: 'neutro' },
    campos: [{ etiqueta: 'Presentación de solicitudes', valor: '6 al 10 de marzo de 2026' }],
  },
  '2028': {
    anio: 2028, subtitulo: '2028 · Periodo de demostración', estado: { texto: 'Programado', tono: 'info' },
    campos: [
      { etiqueta: 'Fecha de inicio', valor: 'Por publicar' },
      { etiqueta: 'Envío de solicitudes', valor: 'Disponible cuando el periodo esté abierto' },
    ],
  },
}

/** Figma: "Vacantes por sección". */
export interface SeccionVacantes {
  titulo: string
  lineas: string[]
  /** Botón para elegir la vacante desde el trámite de un hijo (solo 4.º A en Figma). */
  accion?: { texto: string; hijo: string }
}

export const vacantesPorSeccion = {
  subtitulo: 'Secundaria · Periodo 2027 · Capacidad y disponibilidad simuladas',
  secciones: [
    { titulo: '1.º A · Sección abierta', lineas: ['Capacidad aprobada 24 · 0 generales · 1 reservada', 'Ruta accesible · aula en primer piso'] },
    { titulo: '3.º A · Sección abierta', lineas: ['Capacidad 15 · 2 vacantes generales · 1 reserva disponible', 'Consulta los apoyos con Subdirección'] },
    {
      titulo: '4.º A · Sección abierta', lineas: ['Capacidad aprobada 26 · 1 general · 1 reservada', 'Ruta accesible · aula en primer piso'],
      accion: { texto: 'Ver opción del trámite de Santiago', hijo: 'santiago' },
    },
  ] satisfies SeccionVacantes[],
  oferta: {
    titulo: 'Oferta de vacantes',
    texto: 'Escenario EX-027: si Dirección autoriza el cupo, 1.º A pasa a capacidad 25 con 1 vacante general y 1 reservada. Elige desde un trámite con grado validado.',
  },
}

/** Aviso de la cuenta. `texto` se usa en "Avisos y consultas"; el resto, en la ventana "Avisos" de la campana. */
export interface AvisoMatricula {
  hijo: string
  texto: string
  titulo: string
  detalle: string
  estado: EstadoFamilia
  boton: string
  botonPagina: string
  destino: { ruta: string; parametros?: Record<string, string> }
}

export const avisosMatricula: AvisoMatricula[] = [
  {
    hijo: 'valeria', texto: 'Valeria Mendoza Rojas · Se registró una observación en su expediente.',
    titulo: 'Documento observado', detalle: 'Valeria Mendoza Rojas · MAT-2027-003', estado: { texto: 'Pendiente', tono: 'aviso' },
    boton: 'Ver observación', botonPagina: 'Abrir observación', destino: { ruta: 'tramites/detalle', parametros: { id: 'valeria' } },
  },
  {
    hijo: 'santiago', texto: 'Santiago Mendoza Rojas · Se publicó disponibilidad en 4.º A.',
    titulo: 'Apertura de sección', detalle: 'Santiago Mendoza Rojas · MAT-2027-006', estado: { texto: 'Disponible', tono: 'info' },
    boton: 'Ver disponibilidad', botonPagina: 'Ver disponibilidad', destino: { ruta: 'vacantes' },
  },
]

/** Figma: "Consultas y soporte" y "Consulta registrada". */
export const consultaDemostracion = {
  tema: 'Orientación de matrícula y accesibilidad',
  consulta: 'Quisiera confirmar los apoyos disponibles y cómo regularizar la documentación.',
  ayuda: 'Subdirección atiende consultas de matrícula. TI atiende problemas de acceso o uso del portal.',
  codigo: 'CON-2027-001',
}

/** Figma: "Contactos". */
export const contactos = [
  { area: 'Subdirección', detalle: 'Requisitos, ratificación, apoyos y vacantes.' },
  { area: 'Dirección', detalle: 'Atención excepcional y ampliaciones.' },
  { area: 'Soporte TI', detalle: 'Acceso a la cuenta y problemas del portal.' },
]

/** Figma: "Solicitar atención excepcional" y "Solicitud excepcional recibida". */
export const solicitudExcepcional = {
  estudiante: 'Lucía Mendoza Rojas · 1.º de secundaria',
  motivo: 'Solicitud presentada fuera del plazo ordinario',
  ayuda: 'Subdirección registra el caso y Dirección decide si autoriza la atención.',
  recibida: 'La solicitud queda registrada para revisión. Si Dirección autoriza la atención, recibirás las fechas y el alcance por Avisos.',
}

/** Figma: "Traslado de ingreso" (vinculación de Camila pendiente). */
export const trasladoIngreso = {
  subtitulo: 'Periodo 2027 · Grado posterior',
  titulo: 'Vinculación pendiente',
  detalle: 'Camila Mendoza Rojas · 2.º solicitado',
  vinculacion: 'camila',
}
