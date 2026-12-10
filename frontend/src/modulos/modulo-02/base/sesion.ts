import { useSyncExternalStore } from 'react'

/**
 * Sesión de demostración del Módulo 2 (sin backend ni permisos reales).
 * Se guarda en sessionStorage: se pierde al cerrar la pestaña.
 * Los permisos reales los configura TI en el Módulo 1 y los validará el backend.
 */
export type PerfilM2 = 'coordinador' | 'docente'

export interface SesionM2 {
  perfil: PerfilM2
  nombre: string
  correo: string
  usuario: string
  telefono: string
  /** Solo para el perfil docente: su id en `datos/docentes.ts`. */
  docenteId?: string
}

/** @deprecated Usar SesionM2. Se mantiene para Mi perfil. */
export type PerfilCoordinador = SesionM2

const CLAVE = 'm2-sesion'

/** Cuentas de prueba (Iniciar sesión en #academico/acceso). La del docente se usa con #academico/acceso?rol=docente. */
export const CUENTAS_DEMO: Record<PerfilM2, { usuario: string; correo: string; clave: string; sesion: SesionM2 }> = {
  coordinador: {
    usuario: 'coordinador.ejemplo', correo: 'coordinador@mariscalcastilla.edu.pe', clave: 'coordinador123',
    sesion: { perfil: 'coordinador', nombre: 'Coordinador académico', correo: 'coordinador@mariscalcastilla.edu.pe',
      usuario: 'coordinador.ejemplo', telefono: '+51 999 000 000' },
  },
  docente: {
    usuario: 'docente.ejemplo', correo: 'docente@mariscalcastilla.edu.pe', clave: 'docente123',
    sesion: { perfil: 'docente', nombre: 'Ana Torres Quispe', correo: 'docente@mariscalcastilla.edu.pe',
      usuario: 'docente.ejemplo', telefono: '+51 999 000 111', docenteId: 'D01' },
  },
}

/** @deprecated Usar CUENTAS_DEMO.coordinador. */
export const CUENTA_DEMO = CUENTAS_DEMO.coordinador

export const NOMBRE_PERFIL: Record<PerfilM2, string> = { coordinador: 'Coordinador académico', docente: 'Docente' }

const oyentes = new Set<() => void>()
const leer = (): SesionM2 | null => {
  try {
    const valor = JSON.parse(sessionStorage.getItem(CLAVE) ?? 'null')
    return valor && (valor.perfil === 'coordinador' || valor.perfil === 'docente') ? valor : null
  } catch { return null }
}
let actual = leer()
const guardar = (sesion: SesionM2 | null) => {
  actual = sesion
  if (sesion) sessionStorage.setItem(CLAVE, JSON.stringify(sesion))
  else sessionStorage.removeItem(CLAVE)
  oyentes.forEach(oyente => oyente())
}

export const useSesionM2 = () => useSyncExternalStore(cb => { oyentes.add(cb); return () => { oyentes.delete(cb) } }, () => actual)
export const leerSesionM2 = () => actual

/** Devuelve true si el usuario (o correo) y la contraseña coinciden con la cuenta de prueba del perfil. */
export function iniciarSesionM2(usuario: string, clave: string, perfil: PerfilM2 = 'coordinador') {
  const cuenta = CUENTAS_DEMO[perfil]
  const u = usuario.trim().toLowerCase()
  const valido = (u === cuenta.usuario || u === cuenta.correo) && clave === cuenta.clave
  if (valido) guardar(actual?.perfil === perfil ? actual : cuenta.sesion)
  return valido
}

export const cerrarSesionM2 = () => guardar(null)

export const actualizarPerfilM2 = (sesion: SesionM2) => guardar(sesion)

/* Ruta pedida antes de iniciar sesión: al ingresar se vuelve a ella (rutas directas). */
const CLAVE_VOLVER = 'm2-volver'
export const recordarRutaM2 = (ruta: string) => sessionStorage.setItem(CLAVE_VOLVER, ruta)
export const tomarRutaRecordadaM2 = () => {
  const ruta = sessionStorage.getItem(CLAVE_VOLVER)
  sessionStorage.removeItem(CLAVE_VOLVER)
  return ruta
}
