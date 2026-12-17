import { useSyncExternalStore, type ComponentType } from 'react'

/**
 * Rutas del Portal de padres y apoderados (Módulo 3). Todas empiezan con "#familia":
 *   #familia                          → Inicio (M3-06)
 *   #familia/hijos/ficha?id=lucia     → subrutas con "/" y parámetros con "?"
 *
 * La base declara las rutas del menú de Figma con su entregable (CATALOGO_FAMILIA).
 * Cada entregable registra sus vistas en su propio `registro.tsx` (ver README del módulo 3).
 */
export const PREFIJO_FAMILIA = 'familia'

export type RutaFamilia = string

export interface DefinicionRutaFamilia {
  titulo: string
  /** Ruta del menú que se marca activa en una subpantalla. */
  padre?: RutaFamilia
  /** Pantalla completa sin menú ni barra (ej. "Sesión cerrada"). */
  sinMenu?: boolean
}

export interface RutaRegistradaFamilia extends Partial<DefinicionRutaFamilia> { vista: ComponentType }

/** Ventanas globales del layout: "cerrar-sesion" (menú, la agrega M3-09) y "avisos" (campana de la barra, la agrega M3-10). */
export type VentanaFamilia = 'cerrar-sesion' | 'avisos'

/** Forma del `registro.tsx` de cada entregable del portal familiar. */
export interface RegistroFamilia {
  entregable: string
  rutas: Record<RutaFamilia, RutaRegistradaFamilia>
  /** Ventanas que el menú lateral puede abrir. Reciben onCerrar. */
  ventanas?: Partial<Record<VentanaFamilia, ComponentType<{ onCerrar: () => void }>>>
}

type RutaCatalogo = DefinicionRutaFamilia & { entregable: string }
const de = (entregable: string, titulo: string, extra: Partial<DefinicionRutaFamilia> = {}): RutaCatalogo => ({ entregable, titulo, ...extra })

/** Rutas del menú de Figma y sus entregables (plan de división del módulo 3). */
export const CATALOGO_FAMILIA: Record<RutaFamilia, RutaCatalogo> = {
  inicio: de('M3-06', 'Inicio'),
  hijos: de('M3-06', 'Hijos vinculados'),
  'hijos/ficha': de('M3-06', 'Ficha del estudiante', { padre: 'hijos' }),
  vincular: de('M3-06', 'Vincular estudiante'),
  'vincular/pendiente': de('M3-06', 'Vinculación pendiente', { padre: 'hijos' }),
  'vincular/corregir': de('M3-06', 'Corregir vinculación', { padre: 'hijos' }),
  datos: de('M3-09', 'Datos y actualización'),
  'nuevo-ingreso': de('M3-07', 'Nuevo ingreso a 1.º'),
  ratificacion: de('M3-07', 'Ratificación de 2.º a 5.º'),
  tramites: de('M3-08', 'Mis trámites'),
  'tramites/detalle': de('M3-08', 'Detalle del trámite', { padre: 'tramites' }),
  'corregir-documento': de('M3-09', 'Corregir documento', { padre: 'tramites' }),
  calendario: de('M3-10', 'Calendario y requisitos'),
  vacantes: de('M3-10', 'Vacantes por sección'),
  avisos: de('M3-10', 'Avisos'),
  consultas: de('M3-10', 'Consultas y soporte'),
  contactos: de('M3-10', 'Contactos'),
  perfil: de('M3-09', 'Mi perfil'),
  'sesion-cerrada': de('M3-09', 'Sesión cerrada', { sinMenu: true }),
}

/** "#familia/hijos/ficha?id=lucia" → "hijos/ficha". "#familia" solo es Inicio. */
export function rutaDesdeHashFamilia(hash: string): RutaFamilia {
  const limpio = hash.replace(/^#/, '').split('?')[0]
  return limpio.slice(PREFIJO_FAMILIA.length).replace(/^\/+|\/+$/g, '') || 'inicio'
}

export const parametrosFamilia = (): Record<string, string> =>
  Object.fromEntries(new URLSearchParams(location.hash.split('?')[1] ?? ''))

export const useHashFamilia = () => useSyncExternalStore(cb => { addEventListener('hashchange', cb); return () => removeEventListener('hashchange', cb) }, () => location.hash)

/** Parámetros de la ruta actual, reactivos: const { id } = useParametrosFamilia(). */
export function useParametrosFamilia(): Record<string, string> {
  const hash = useHashFamilia()
  return Object.fromEntries(new URLSearchParams(hash.split('?')[1] ?? ''))
}

/** hrefFamilia('hijos/ficha', { id: 'lucia' }) → "#familia/hijos/ficha?id=lucia". */
export const hrefFamilia = (ruta: RutaFamilia, parametros?: Record<string, string>) => {
  const consulta = parametros && Object.keys(parametros).length ? '?' + new URLSearchParams(parametros).toString() : ''
  return '#' + PREFIJO_FAMILIA + (ruta === 'inicio' ? '' : '/' + ruta) + consulta
}

export const irFamilia = (ruta: RutaFamilia, parametros?: Record<string, string>) => { location.hash = hrefFamilia(ruta, parametros) }

/* ── Menú lateral (Figma: "Menú lateral" del portal y "Menú" de celular) ──── */

export type IconoFamilia = 'panel' | 'hijos' | 'matricula' | 'perfil' | 'salir' | 'inicio' | 'campana' | 'menu' | 'documento' | 'check' | 'calendario' | 'cerrar' | 'contraer'

export interface GrupoMenuFamilia {
  id: string
  titulo: string
  /** "Avisos y consultas" no lleva ícono en Figma. */
  icono?: IconoFamilia
  ruta?: RutaFamilia
  hijos?: { ruta: RutaFamilia; titulo: string }[]
}

export const MENU_FAMILIA: GrupoMenuFamilia[] = [
  { id: 'panel', titulo: 'Panel principal', icono: 'panel', ruta: 'inicio' },
  {
    id: 'hijos', titulo: 'Mis hijos', icono: 'hijos', hijos: [
      { ruta: 'hijos', titulo: 'Hijos vinculados' },
      { ruta: 'vincular', titulo: 'Vincular estudiante' },
      { ruta: 'datos', titulo: 'Datos y actualización' },
    ],
  },
  {
    id: 'matricula', titulo: 'Matrícula', icono: 'matricula', hijos: [
      { ruta: 'nuevo-ingreso', titulo: 'Nuevo ingreso a 1.º' },
      { ruta: 'ratificacion', titulo: 'Ratificación de 2.º a 5.º' },
      { ruta: 'tramites', titulo: 'Mis trámites' },
      { ruta: 'calendario', titulo: 'Calendario y requisitos' },
      { ruta: 'vacantes', titulo: 'Vacantes por sección' },
    ],
  },
  {
    id: 'avisos', titulo: 'Avisos y consultas', hijos: [
      { ruta: 'avisos', titulo: 'Avisos' },
      { ruta: 'consultas', titulo: 'Consultas y soporte' },
      { ruta: 'contactos', titulo: 'Contactos' },
    ],
  },
]
