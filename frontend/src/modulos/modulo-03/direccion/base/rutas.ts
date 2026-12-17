import { useSyncExternalStore, type ComponentType } from 'react'

/**
 * Rutas del Portal de Dirección (Módulo 3 · Gestión de matrícula). Todas empiezan con "#direccion":
 *   #direccion                → 01 · Panel principal (M3-01)
 *   #direccion/planificacion  → 02 · Planificación de matrícula (M3-01)
 *   #direccion/siagie?codigo=MAT-105 → las subrutas y parámetros usan "/" y "?"
 *
 * La base solo declara las rutas del menú de Figma (CATALOGO_DIRECCION) con su entregable.
 * Cada entregable registra sus vistas en su propio `registro.tsx` (ver README del módulo 3).
 */
export const PREFIJO_DIRECCION = 'direccion'

export type RutaDireccion = string

export interface DefinicionRutaDireccion {
  /** Título de la pestaña del navegador y de la pantalla "en construcción". */
  titulo: string
  /** Ruta del menú que se marca activa en una subpantalla. */
  padre?: RutaDireccion
  /** Se muestra sin menú ni barra (solo "Sesión cerrada"). */
  sinMenu?: boolean
}

export interface RutaRegistradaDireccion extends Partial<DefinicionRutaDireccion> { vista: ComponentType }

/** Forma del `registro.tsx` de cada entregable del Director. */
export interface RegistroDireccion {
  /** Código del entregable, ej. "M3-02". */
  entregable: string
  rutas: Record<RutaDireccion, RutaRegistradaDireccion>
}

type RutaCatalogo = DefinicionRutaDireccion & { entregable: string }
const de = (entregable: string, titulo: string, extra: Partial<DefinicionRutaDireccion> = {}): RutaCatalogo => ({ entregable, titulo, ...extra })

/** Rutas que el menú de Figma ya muestra, con el entregable responsable (plan de división del módulo 3). */
export const CATALOGO_DIRECCION: Record<RutaDireccion, RutaCatalogo> = {
  panel: de('M3-01', 'Panel principal'),
  planificacion: de('M3-01', 'Planificación de matrícula'),
  calendario: de('M3-02', 'Calendario de matrícula'),
  vacantes: de('M3-02', 'Vacantes y secciones'),
  'atencion-excepcional': de('M3-03', 'Atención excepcional'),
  siagie: de('M3-04', 'Gestión SIAGIE'),
  'retiros-traslados': de('M3-05', 'Retiros y traslados'),
  'validacion-academica': de('M3-03', 'Validación académica'),
  reportes: de('M3-05', 'Consultas y reportes'),
  perfil: de('M3-01', 'Mi perfil'),
  'sesion-cerrada': de('M3-01', 'Sesión cerrada', { sinMenu: true }),
}

/** "#direccion/siagie?codigo=MAT-105" → "siagie". "#direccion" solo es el panel. */
export function rutaDesdeHashDireccion(hash: string): RutaDireccion {
  const limpio = hash.replace(/^#/, '').split('?')[0]
  return limpio.slice(PREFIJO_DIRECCION.length).replace(/^\/+|\/+$/g, '') || 'panel'
}

/** Parámetros de la ruta actual: "#direccion/siagie?codigo=MAT-105" → { codigo: 'MAT-105' }. */
export const parametrosDireccion = (): Record<string, string> =>
  Object.fromEntries(new URLSearchParams(location.hash.split('?')[1] ?? ''))

export const useHashDireccion = () => useSyncExternalStore(cb => { addEventListener('hashchange', cb); return () => removeEventListener('hashchange', cb) }, () => location.hash)

/** hrefDireccion('planificacion') → "#direccion/planificacion". */
export const hrefDireccion = (ruta: RutaDireccion, parametros?: Record<string, string>) => {
  const consulta = parametros && Object.keys(parametros).length ? '?' + new URLSearchParams(parametros).toString() : ''
  return '#' + PREFIJO_DIRECCION + (ruta === 'panel' ? '' : '/' + ruta) + consulta
}

/** irDireccion('siagie', { codigo: 'MAT-105' }). */
export const irDireccion = (ruta: RutaDireccion, parametros?: Record<string, string>) => { location.hash = hrefDireccion(ruta, parametros) }

/* ── Menú lateral (Figma: menú de "01 · Panel principal") ─────────────────── */

export interface EntradaMenuDireccion { ruta: RutaDireccion; titulo: string; icono: string }
export interface GrupoMenuDireccion { titulo?: string; entradas: EntradaMenuDireccion[] }

/** Los íconos de Figma son caracteres de texto (fuente del sistema), no imágenes. */
export const MENU_DIRECCION: GrupoMenuDireccion[] = [
  { entradas: [{ ruta: 'panel', titulo: 'Panel principal', icono: '▦' }] },
  {
    titulo: 'Matrícula', entradas: [
      { ruta: 'planificacion', titulo: 'Planificación', icono: '▤' },
      { ruta: 'calendario', titulo: 'Calendario de matrícula', icono: '▦' },
      { ruta: 'vacantes', titulo: 'Vacantes y secciones', icono: '▥' },
      { ruta: 'atencion-excepcional', titulo: 'Atención excepcional', icono: '◇' },
    ],
  },
  {
    titulo: 'Seguimiento', entradas: [
      { ruta: 'siagie', titulo: 'Gestión SIAGIE', icono: '▣' },
      { ruta: 'retiros-traslados', titulo: 'Retiros y traslados', icono: '⇄' },
      { ruta: 'validacion-academica', titulo: 'Validación académica', icono: '☷' },
      { ruta: 'reportes', titulo: 'Consultas y reportes', icono: '≡' },
    ],
  },
]
