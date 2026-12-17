import { crearAlmacen, type EstadoFamilia, type TonoFamilia } from '../base/datos'

/**
 * Datos de "Mis trámites", "Detalle del trámite" e "Historial del trámite" (Figma "Módulo 3 · Padre y apoderado").
 * Cada hijo tiene un trámite 2027 y el detalle cambia según la etapa (cada etapa es un frame de Figma).
 */

const estado = (texto: string, tono: TonoFamilia): EstadoFamilia => ({ texto, tono })

/** Botón del detalle. `ruta` navega dentro del portal; `ventana` abre una ventana; `etapa` pasa a otra etapa del mismo trámite. */
export interface BotonTramite {
  texto: string
  variante: 'principal' | 'secundario'
  ruta?: string
  parametros?: Record<string, string>
  ventana?: 'cargo' | 'documento'
  etapa?: EtapaTramite
}

/** Etapas del trámite 2027. Cada una es un frame "Detalle del trámite" de Figma. */
export type EtapaTramite =
  | 'lucia-enviada' | 'mateo-enviada'
  | 'valeria-observada' | 'valeria-subsanada'
  | 'santiago-espera' | 'santiago-disponible' | 'santiago-eleccion' | 'santiago-asignada'

export interface DetalleTramite {
  /** Solicitud · Matrícula en Mariscalito · Verificación oficial en SIAGIE. */
  estados: [EstadoFamilia, EstadoFamilia, EstadoFamilia]
  /** Estado que muestra la tarjeta de "Mis trámites". */
  estadoLista: EstadoFamilia
  aviso?: { tono: TonoFamilia; titulo: string; texto: string }
  tarjeta?: { titulo: string; detalle: string; estado: EstadoFamilia; boton?: BotonTramite }
  campos?: { etiqueta: string; valor: string }[]
  /** Botón "Ver historial" en su propia fila (solo Valeria observada). */
  historial?: boolean
  botones: BotonTramite[]
}

const MIS_TRAMITES: BotonTramite = { texto: 'Mis trámites', variante: 'secundario', ruta: 'tramites' }
const PENDIENTE = estado('Pendiente', 'neutro')

export const DETALLES: Record<EtapaTramite, DetalleTramite> = {
  'lucia-enviada': {
    estados: [estado('Enviada', 'info'), PENDIENTE, PENDIENTE], estadoLista: estado('Enviada', 'info'),
    aviso: { tono: 'exito', titulo: 'Solicitud presentada', texto: 'Cargo disponible · 19 de enero de 2027' },
    tarjeta: { titulo: 'Expediente digital', detalle: 'Documentación declarada · Por revisar', estado: estado('Recibido', 'info') },
    botones: [{ texto: 'Ver cargo de presentación', variante: 'principal', ventana: 'cargo' }, MIS_TRAMITES],
  },
  'mateo-enviada': {
    estados: [estado('Enviada', 'info'), estado('Pendiente de formalizar', 'info'), PENDIENTE], estadoLista: estado('Enviada', 'info'),
    aviso: { tono: 'exito', titulo: 'Pendiente de formalizar', texto: 'Cargo disponible · 19 de enero de 2027' },
    botones: [{ texto: 'Ver cargo de presentación', variante: 'principal', ventana: 'cargo' }, MIS_TRAMITES],
  },
  'valeria-observada': {
    estados: [estado('Observada', 'aviso'), PENDIENTE, PENDIENTE], estadoLista: estado('Observada', 'aviso'),
    aviso: { tono: 'aviso', titulo: 'Hay un documento observado', texto: 'Sustento de contacto ilegible · Fecha límite registrada: 22 de enero de 2027.' },
    tarjeta: {
      titulo: 'Expediente', detalle: 'Sustento de contacto', estado: estado('Observado', 'aviso'),
      boton: { texto: 'Ver documento observado', variante: 'secundario', ventana: 'documento' },
    },
    historial: true,
    // "Corregir documento" es pantalla de M3-09.
    botones: [{ texto: 'Corregir documento', variante: 'principal', ruta: 'corregir-documento', parametros: { id: 'valeria' } }, MIS_TRAMITES],
  },
  'valeria-subsanada': {
    estados: [estado('Subsanada', 'info'), PENDIENTE, PENDIENTE], estadoLista: estado('Subsanada', 'info'),
    aviso: { tono: 'exito', titulo: 'Corrección enviada', texto: 'Subdirección revisará el archivo actualizado.' },
    tarjeta: { titulo: 'Sustento de contacto', detalle: 'Sustento_contacto_actualizado.pdf', estado: estado('En revisión', 'exito') },
    botones: [MIS_TRAMITES],
  },
  'santiago-espera': {
    estados: [estado('En espera de vacante', 'aviso'), estado('Sin asignación', 'neutro'), PENDIENTE], estadoLista: estado('En espera de vacante', 'aviso'),
    aviso: { tono: 'aviso', titulo: 'Sin sección con vacante', texto: '4.º de secundaria · Se avisará cuando haya opciones.' },
    botones: [{ texto: 'Ver aviso de disponibilidad', variante: 'secundario', etapa: 'santiago-disponible' }, MIS_TRAMITES],
  },
  'santiago-disponible': {
    estados: [estado('En espera de vacante', 'aviso'), estado('Sección disponible', 'info'), PENDIENTE], estadoLista: estado('En espera de vacante', 'aviso'),
    aviso: { tono: 'info', titulo: 'Ya puedes elegir sección', texto: '4.º de secundaria' },
    // "Elegir sección" es pantalla de M3-09.
    botones: [{ texto: 'Elegir sección', variante: 'principal', ruta: 'elegir-seccion', parametros: { id: 'santiago' } }, MIS_TRAMITES],
  },
  'santiago-eleccion': {
    estados: [estado('En revisión', 'info'), estado('Elección registrada', 'info'), PENDIENTE], estadoLista: estado('En revisión', 'info'),
    campos: [{ etiqueta: 'Elección del apoderado', valor: '4.º A' }, { etiqueta: 'Asignación de vacante', valor: 'Pendiente de confirmación' }],
    botones: [{ texto: 'Ver estado publicado', variante: 'secundario', etapa: 'santiago-asignada' }, MIS_TRAMITES],
  },
  'santiago-asignada': {
    estados: [estado('Aprobada', 'exito'), estado('Vacante asignada', 'exito'), PENDIENTE], estadoLista: estado('Vacante asignada', 'exito'),
    campos: [{ etiqueta: 'Grado', valor: '4.º de secundaria' }, { etiqueta: 'Sección asignada', valor: '4.º A' }],
    // "Matrícula formalizada" es pantalla de M3-09.
    botones: [MIS_TRAMITES, { texto: 'Ver matrícula formalizada', variante: 'secundario', ruta: 'matricula-formalizada', parametros: { id: 'santiago' } }],
  },
}

/** Trámite 2027 de cada hijo (código, tipo y etapas posibles). */
export interface Tramite2027 {
  id: string
  nombre: string
  codigo: string
  tipo: 'Nuevo ingreso' | 'Ratificación'
  /** Texto del botón en "Mis trámites". */
  boton: 'Ver trámite' | 'Ver expediente'
  etapas: EtapaTramite[]
}

/** Orden de las tarjetas de "Mis trámites" (Figma: Lucía y Mateo aparecen arriba cuando envían su solicitud). */
export const TRAMITES_2027: Tramite2027[] = [
  { id: 'lucia', nombre: 'Lucía Mendoza Rojas', codigo: 'MAT-2027-010', tipo: 'Nuevo ingreso', boton: 'Ver trámite', etapas: ['lucia-enviada'] },
  { id: 'mateo', nombre: 'Mateo Mendoza Rojas', codigo: 'MAT-2027-011', tipo: 'Ratificación', boton: 'Ver trámite', etapas: ['mateo-enviada'] },
  { id: 'valeria', nombre: 'Valeria Mendoza Rojas', codigo: 'MAT-2027-003', tipo: 'Ratificación', boton: 'Ver expediente', etapas: ['valeria-observada', 'valeria-subsanada'] },
  {
    id: 'santiago', nombre: 'Santiago Mendoza Rojas', codigo: 'MAT-2027-006', tipo: 'Ratificación', boton: 'Ver trámite',
    etapas: ['santiago-espera', 'santiago-disponible', 'santiago-eleccion', 'santiago-asignada'],
  },
]

export const tramitePorId = (id: string | undefined) => TRAMITES_2027.find(tramite => tramite.id === id)

/**
 * Etapa actual de cada trámite. `null` = el trámite aún no existe (Lucía y Mateo hasta que envían su solicitud en M3-07).
 * Cambia con los botones del detalle o con el parámetro `?etapa=` (ver README de la carpeta).
 */
export const ETAPAS_INICIALES: Record<string, EtapaTramite | null> = {
  lucia: null, mateo: null, valeria: 'valeria-observada', santiago: 'santiago-espera',
}
export const etapasTramites = crearAlmacen<Record<string, EtapaTramite | null>>({ ...ETAPAS_INICIALES })

/** Figma: "Mis trámites · Periodo 2026" y su ventana "Constancia local de matrícula". */
export const TRAMITE_2026 = {
  nombre: 'Santiago Mendoza Rojas', codigo: 'MAT-2026-008', detalle: 'MAT-2026-008 · 3.º B · Ratificación', estado: estado('Formalizada', 'exito'),
  constancia: { linea: '2026 · 3.º B · Vista simulada', texto: 'Constancia emitida por Mariscalito. Gestión en SIAGIE: verificada.' },
}

/** Figma: "Historial del trámite" (Valeria). Del más reciente al más antiguo. */
export const HISTORIAL_VALERIA = [
  { titulo: '19 de enero de 2027 · Observación registrada', detalle: 'Subdirección solicitó reemplazar el archivo ilegible.', estado: estado('Observada', 'aviso') },
  { titulo: '18 ene. 2027 · Solicitud presentada', detalle: 'Código MAT-2027-003.', estado: estado('Recibida', 'info') },
]

/** Figma: "Cargo de presentación" (Lucía y Mateo). */
export const CARGO_FECHA = '19 de enero de 2027 · Vista simulada'

/** Figma: "Documento observado" (Valeria). */
export const DOCUMENTO_OBSERVADO = {
  titulo: 'Sustento de contacto · MAT-2027-003',
  texto: 'Sustento de contacto ilegible · Fecha límite registrada: 22 de enero de 2027.',
  vistaPrevia: { titulo: 'Vista previa no disponible', texto: 'El archivo adjunto es ilegible. Puedes adjuntar una copia legible desde Corregir documento.' },
}
