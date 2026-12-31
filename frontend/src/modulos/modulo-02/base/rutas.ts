import { useSyncExternalStore, type ComponentType } from 'react'
import type { BarraM2 } from './layout/LayoutM2'
import type { PerfilM2 } from './sesion'

/**
 * Rutas del Módulo 2 (Gestión académica). Todas empiezan con "#academico":
 *   #academico                       → panel académico
 *   #academico/periodos              → M2-02
 *   #academico/horarios/programacion → M2-11 (las subrutas usan "/")
 *
 * La base solo declara las rutas que el menú de Figma necesita (CATALOGO_M2).
 * Cada entregable registra sus vistas y subrutas en su propio `registro.tsx` (ver README),
 * así nadie tiene que editar este archivo para sumar una pantalla.
 */
export const PREFIJO_M2 = 'academico'

/** Identificador de ruta sin el prefijo, ej. "periodos" o "horarios/programacion". */
export type RutaM2 = string

/** Datos de una ruta. Los entregables pueden sumar rutas nuevas con esta misma forma. */
export interface DefinicionRuta {
  /** Título visible (pantalla "en construcción", pestaña del navegador). */
  titulo: string
  /** Ruta del menú que se marca activa (para subpantallas). Ej.: "periodos/reutilizar" → "periodos". */
  padre?: RutaM2
  /** Perfiles que pueden abrirla. Por defecto, solo el coordinador. */
  perfiles?: PerfilM2[]
  /** Se muestra sin menú lateral ni barra (solo Iniciar sesión). */
  sinMenu?: boolean
  /** Barra superior de la pantalla, tal como está en su frame de Figma. Por defecto: "Panel de inicio". */
  barra?: BarraM2
}

/** Ruta registrada por un entregable: su definición más la vista que la dibuja. */
export interface RutaRegistrada extends Partial<DefinicionRuta> { vista: ComponentType }

/** Forma del `registro.tsx` de cada entregable. */
export interface RegistroEntregable {
  /** Código del entregable, ej. "M2-02". */
  entregable: string
  rutas: Record<RutaM2, RutaRegistrada>
}

type RutaCatalogo = DefinicionRuta & { entregable: string }
const de = (entregable: string, titulo: string, extra: Partial<DefinicionRuta> = {}): RutaCatalogo => ({ entregable, titulo, ...extra })

/** Rutas que el menú de Figma ya muestra, con el entregable responsable (plan de 13 entregables). */
export const CATALOGO_M2: Record<RutaM2, RutaCatalogo> = {
  acceso: de('M2-01', 'Iniciar sesión', { sinMenu: true, perfiles: ['coordinador', 'docente'] }),
  panel: de('M2-01', 'Panel académico'),
  periodos: de('M2-02', 'Periodos lectivos'),
  'periodos/calendario': de('M2-02', 'Calendario escolar'),
  'niveles-grados': de('M2-03', 'Niveles y grados'),
  secciones: de('M2-03', 'Secciones y apertura'),
  infraestructura: de('M2-04', 'Aulas'),
  'infraestructura/pabellones': de('M2-04', 'Pabellones'),
  'infraestructura/pisos': de('M2-04', 'Pisos'),
  cursos: de('M2-05', 'Catálogo de cursos'),
  'plan-curricular': de('M2-05', 'Cursos por periodo y grado'),
  especialidades: de('M2-06', 'Especialidades'),
  docentes: de('M2-07', 'Registro de docentes'),
  asignaciones: de('M2-08', 'Asignación de cursos'),
  tutorias: de('M2-09', 'Tutorías asignadas'),
  horarios: de('M2-10', 'Horarios por sección'),
  'horarios/programacion': de('M2-11', 'Programación de horarios', { padre: 'horarios' }),
  'reportes/secciones': de('M2-12', 'Consulta de secciones'),
  'reportes/resumen': de('M2-12', 'Resumen académico'),
  'consulta-docente': de('M2-13', 'Consulta por docente'),
  'horario-docente': de('M2-13', 'Horario por docente'),
  'mi-carga': de('M2-13', 'Mi carga y horario', { perfiles: ['docente'] }),
}

/** Lee "#academico/periodos?anio=2026" y devuelve "periodos". "#academico" solo es el panel. */
export function rutaDesdeHash(hash: string): RutaM2 {
  const limpio = hash.replace(/^#/, '').split('?')[0]
  return limpio.slice(PREFIJO_M2.length).replace(/^\/+|\/+$/g, '') || 'panel'
}

/** Parámetros de la ruta actual, ej. "#academico/docentes?id=D01" → { id: 'D01' }. */
export const parametrosRuta = (): Record<string, string> =>
  Object.fromEntries(new URLSearchParams(location.hash.split('?')[1] ?? ''))

/** Hash actual, reactivo (también cambia cuando solo cambian los parámetros "?..."). */
export const useHashM2 = () => useSyncExternalStore(cb => { addEventListener('hashchange', cb); return () => removeEventListener('hashchange', cb) }, () => location.hash)

/** Enlace para un href: hrefM2('periodos') → "#academico/periodos". */
export const hrefM2 = (ruta: RutaM2, parametros?: Record<string, string>) => {
  const consulta = parametros && Object.keys(parametros).length ? '?' + new URLSearchParams(parametros).toString() : ''
  return '#' + PREFIJO_M2 + (ruta === 'panel' ? '' : '/' + ruta) + consulta
}

/** Navega dentro del módulo: irM2('periodos'), irM2('docentes', { id: 'D01' }). */
export const irM2 = (ruta: RutaM2, parametros?: Record<string, string>) => { location.hash = hrefM2(ruta, parametros) }

/** Regreso al Módulo 1: elegir perfil / cambiar rol (botón "Cambiar rol" de Figma). */
export const HREF_MODULO_1 = '#acceso/cambiar-rol'

/* ── Menú lateral ─────────────────────────────────────────────────────────── */

export type IconoMenu = 'panel' | 'periodo' | 'niveles' | 'infraestructura' | 'cursos' | 'docentes' | 'reportes'

export interface EntradaMenu {
  id: string
  titulo: string
  /** Segunda línea del título (solo "Niveles, Grados / y Secciones"). */
  tituloLinea2?: string
  icono: IconoMenu
  /** Ruta a la que lleva la opción (o el ícono del menú compacto). */
  ruta: RutaM2
  /** Si el encabezado del acordeón navega en vez de plegarse (Figma: Consultas y Reportes). */
  encabezadoNavega?: boolean
  hijos?: { ruta: RutaM2; titulo: string }[]
}

/** Menú del coordinador tal como está en Figma (C2N · Navegación local). */
const MENU_COORDINADOR: EntradaMenu[] = [
  { id: 'panel', titulo: 'Panel de inicio', icono: 'panel', ruta: 'panel' },
  { id: 'periodo', titulo: 'Periodo lectivo', icono: 'periodo', ruta: 'periodos', hijos: [{ ruta: 'periodos', titulo: 'Periodos lectivos' }, { ruta: 'periodos/calendario', titulo: 'Calendario escolar' }] },
  {
    id: 'niveles', titulo: 'Niveles, Grados', tituloLinea2: 'y Secciones', icono: 'niveles', ruta: 'niveles-grados',
    hijos: [
      { ruta: 'niveles-grados', titulo: 'Niveles y grados' },
      { ruta: 'secciones', titulo: 'Secciones y apertura' },
      { ruta: 'horarios', titulo: 'Horarios por sección' },
    ],
  },
  { id: 'infraestructura', titulo: 'Infraestructura', icono: 'infraestructura', ruta: 'infraestructura', hijos: [{ruta:'infraestructura/pabellones',titulo:'Pabellones'},{ruta:'infraestructura/pisos',titulo:'Pisos'},{ruta:'infraestructura',titulo:'Aulas'}] },
  {
    id: 'cursos', titulo: 'Cursos', icono: 'cursos', ruta: 'cursos',
    hijos: [
      { ruta: 'cursos', titulo: 'Catálogo de cursos' },
      { ruta: 'plan-curricular', titulo: 'Cursos por periodo y grado' },
    ],
  },
  {
    id: 'docentes', titulo: 'Docentes', icono: 'docentes', ruta: 'docentes',
    hijos: [
      { ruta: 'docentes', titulo: 'Registro de docentes' },
      { ruta: 'especialidades', titulo: 'Especialidades' },
      { ruta: 'asignaciones', titulo: 'Asignación de cursos' },
      { ruta: 'tutorias', titulo: 'Tutorías asignadas' },
    ],
  },
  {
    id: 'reportes', titulo: 'Consultas y Reportes', icono: 'reportes', ruta: 'reportes/secciones', encabezadoNavega: true,
    hijos: [
      { ruta: 'reportes/secciones', titulo: 'Consulta de secciones' },
      { ruta: 'consulta-docente', titulo: 'Consulta por docente' },
      { ruta: 'horario-docente', titulo: 'Horario por docente' },
      { ruta: 'reportes/resumen', titulo: 'Resumen académico' },
    ],
  },
]

/**
 * Menú del docente. Figma no tiene un frame de menú para el docente: se muestra solo su consulta personal (M2-13).
 * Pendiente de confirmar con diseño.
 */
const MENU_DOCENTE: EntradaMenu[] = [
  { id: 'mi-carga', titulo: 'Mi carga y horario', icono: 'docentes', ruta: 'mi-carga' },
]

export const menuDePerfil = (perfil: PerfilM2) => perfil === 'docente' ? MENU_DOCENTE : MENU_COORDINADOR

/** Pantalla de inicio de cada perfil. */
export const inicioDePerfil = (perfil: PerfilM2): RutaM2 => perfil === 'docente' ? 'mi-carga' : 'panel'
