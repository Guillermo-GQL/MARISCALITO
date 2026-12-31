import { useSyncExternalStore } from 'react'

/** Estados de cuenta del Módulo 1 (RF-07). */
export type EstadoCuenta = 'ACTIVA' | 'PENDIENTE' | 'BLOQUEADA' | 'INACTIVA' | 'SUSPENDIDA'

export interface CuentaDemo {
  usuario: string
  nombre: string
  cargo: string
  rol: string
  estado: EstadoCuenta
  correo: string
  correoRecuperacion: string
  telefono: string
  documento: string
}

/** Cuentas de demostración del prototipo (sin backend). Los datos son ficticios. */
export const CUENTAS_DEMO: CuentaDemo[] = [
  { usuario: 'demo.admin', nombre: 'Usuario Demo Admin', cargo: 'Administrador TI', rol: 'ROL-01 · Administrador', estado: 'ACTIVA', correo: 'demo.admin@institucion.edu.pe', correoRecuperacion: 'cquispe.demo@ejemplo.pe', telefono: '+51 984 111 222', documento: 'DNI · 44819203' },
  { usuario: 'demo.direccion', nombre: 'Usuario Demo Dirección', cargo: 'Dirección', rol: 'ROL-02 · Dirección', estado: 'ACTIVA', correo: 'demo.direccion@institucion.edu.pe', correoRecuperacion: 'direccion.demo@ejemplo.pe', telefono: '+51 984 222 333', documento: 'DNI · 40125587' },
  { usuario: 'demo.docente', nombre: 'Usuario Demo Docente', cargo: 'Docente', rol: 'Docente', estado: 'PENDIENTE', correo: 'demo.docente@institucion.edu.pe', correoRecuperacion: 'docente.demo@ejemplo.pe', telefono: '+51 984 333 444', documento: 'DNI · 42670318' },
  { usuario: 'demo.auxiliar', nombre: 'Usuario Demo Auxiliar', cargo: 'Auxiliar', rol: 'Secretaría', estado: 'BLOQUEADA', correo: 'demo.auxiliar@institucion.edu.pe', correoRecuperacion: 'auxiliar.demo@ejemplo.pe', telefono: '+51 984 444 555', documento: 'DNI · 45213876' },
  { usuario: 'demo.operador', nombre: 'Usuario Demo Operador', cargo: 'Operador', rol: 'Operador', estado: 'INACTIVA', correo: 'demo.operador@institucion.edu.pe', correoRecuperacion: 'operador.demo@ejemplo.pe', telefono: '+51 984 555 666', documento: 'DNI · 46902144' },
  { usuario: 'demo.auditoria', nombre: 'Usuario Demo Auditoría', cargo: 'Auditoría', rol: 'ROL-04 · Auditoría interna', estado: 'SUSPENDIDA', correo: 'demo.auditoria@institucion.edu.pe', correoRecuperacion: 'auditoria.demo@ejemplo.pe', telefono: '+51 984 666 777', documento: 'DNI · 41337590' },
]

/** Clave temporal de la cuenta en primer ingreso (valor ficticio del prototipo). */
export const CLAVE_TEMPORAL_DEMO = 'ClaveTemporalDemo2026'

export interface Sesion { usuario: string; nombre: string; cargo: string; rol: string; correo: string }
export type ResultadoLogin =
  | { ok: true; sesion: Sesion }
  | { ok: false; motivo: 'vacio' | 'bloqueada' | 'inactiva' | 'suspendida' }
  | { ok: false; motivo: 'primer-ingreso'; usuario: string }

const CLAVE = 'm1-sesion-v3'
const CLAVE_PRIMER = 'm1-primer-ingreso'
const oyentes = new Set<() => void>()
const avisar = () => oyentes.forEach(o => o())

const leer = (): Sesion | null => {
  try { return JSON.parse(sessionStorage.getItem(CLAVE) ?? 'null') } catch { return null }
}
let actual: Sesion | null = leer()

export const sesionActual = () => actual
export const useSesion = () => useSyncExternalStore(cb => { oyentes.add(cb); return () => { oyentes.delete(cb) } }, sesionActual)

export const buscarCuenta = (usuario: string) => CUENTAS_DEMO.find(c => c.usuario === usuario.trim().toLowerCase())
/** Cuenta de la sesión activa. Si se entra directo a una pantalla sin iniciar sesión, se usa la cuenta administradora de demostración. */
export const cuentaActual = () => buscarCuenta(actual?.usuario ?? '') ?? CUENTAS_DEMO[0]

const abrir = (c: CuentaDemo): Sesion => {
  const s: Sesion = { usuario: c.usuario, nombre: c.nombre, cargo: c.cargo, rol: c.rol, correo: c.correo }
  sessionStorage.setItem(CLAVE, JSON.stringify(s))
  actual = s
  avisar()
  return s
}

/**
 * Prototipo: cualquier contraseña no vacía es válida. El estado de la cuenta decide qué ocurre;
 * un usuario que no es de demostración entra como la cuenta administradora de demostración.
 */
export function iniciarSesion(usuario: string, clave: string): ResultadoLogin {
  if (!usuario.trim() || !clave.trim()) return { ok: false, motivo: 'vacio' }
  const cuenta = buscarCuenta(usuario) ?? CUENTAS_DEMO[0]
  if (cuenta.estado === 'BLOQUEADA') return { ok: false, motivo: 'bloqueada' }
  if (cuenta.estado === 'INACTIVA') return { ok: false, motivo: 'inactiva' }
  if (cuenta.estado === 'SUSPENDIDA') return { ok: false, motivo: 'suspendida' }
  if (cuenta.estado === 'PENDIENTE') {
    sessionStorage.setItem(CLAVE_PRIMER, cuenta.usuario)
    return { ok: false, motivo: 'primer-ingreso', usuario: cuenta.usuario }
  }
  return { ok: true, sesion: abrir(cuenta) }
}

/** Cuenta que debe cambiar su clave temporal (por defecto, la de primer ingreso de demostración). */
export const cuentaPrimerIngreso = () => buscarCuenta(sessionStorage.getItem(CLAVE_PRIMER) ?? 'demo.docente') ?? CUENTAS_DEMO[2]

/** Termina el primer ingreso: la cuenta pasa a ACTIVA en esta sesión y se abre la sesión. */
export function completarPrimerIngreso() {
  const c = cuentaPrimerIngreso()
  sessionStorage.removeItem(CLAVE_PRIMER)
  return abrir({ ...c, estado: 'ACTIVA' })
}

export function cerrarSesion() {
  sessionStorage.removeItem(CLAVE)
  sessionStorage.removeItem(CLAVE_PRIMER)
  if (!actual) return
  actual = null
  avisar()
}

/** Política institucional de contraseña (15 caracteres, mayúscula, minúscula, número, símbolo y no común). */
const COMUNES = ['contraseña', 'password', '123456', 'qwerty', 'admin', 'mariscal', 'colegio', 'demo']
export function revisarClave(nueva: string, temporal = '') {
  const baja = nueva.toLowerCase()
  return [
    { ok: nueva.length >= 15 && !COMUNES.some(c => baja.includes(c)), texto: 'Mínimo 15 caracteres (rechazo de contraseñas comunes)' },
    { ok: /[A-Z]/.test(nueva) && /[a-z]/.test(nueva), texto: 'Al menos una letra mayúscula y una minúscula' },
    { ok: /\d/.test(nueva) && /[^A-Za-z0-9]/.test(nueva), texto: 'Al menos un número y un símbolo' },
    { ok: !!nueva && nueva !== temporal, texto: 'No puede ser igual a la contraseña temporal' },
  ]
}
