import { aulaPorId, aulas, crearAlmacen, grados, secciones } from '../base/datos'
import type { Aula, Seccion, Turno } from '../base/datos'

/**
 * Datos de M2-03 · Secciones y apertura. La sección vive en el almacén compartido `secciones` (base/datos);
 * aquí están la regla de apertura, la aprobación simulada de Dirección y las validaciones.
 * La capacidad de una sección es siempre el aforo aprobado de su aula (no se escribe a mano).
 */

/** Mínimo de estudiantes únicos por sección que muestra Figma ("13 estudiantes únicos · cada sección"). */
export const MINIMO_APERTURA = 13

export const LETRAS = 'ABCDEFGH'.split('')

export interface AprobacionDireccion {
  aprobada: boolean
  /** Fecha y documento solo existen cuando la aprobación se registró (simulada). */
  fecha?: string
  documento?: string
}

/** Aprobación simulada de Dirección por sección. Sin registro = pendiente. */
export const aprobaciones = crearAlmacen<Record<string, AprobacionDireccion>>({})
export const aprobacionDe = (seccionId: string): AprobacionDireccion => aprobaciones.leer()[seccionId] ?? { aprobada: false }

/** Solicitudes de apertura que Figma muestra como muestra de registros de 2.º B. */
export interface Solicitud { id: string; nombre: string; dni: string; resultado: 'Única · Incluida' | 'Duplicada · Excluida' }
export const MUESTRA_SOLICITUDES: Record<string, { total: number; duplicados: number; filas: Solicitud[] }> = {
  '2B': {
    total: 9, duplicados: 1,
    filas: [
      { id: 'SOL-0261', nombre: 'Lucía Quispe Soto', dni: '81240361', resultado: 'Única · Incluida' },
      { id: 'SOL-0262', nombre: 'Diego Huamán Ríos', dni: '81375204', resultado: 'Única · Incluida' },
      { id: 'SOL-0263', nombre: 'Lucía Quispe Soto', dni: '81240361', resultado: 'Duplicada · Excluida' },
      { id: 'SOL-0264', nombre: 'Valeria Ramos Díaz', dni: '81563028', resultado: 'Única · Incluida' },
    ],
  },
}

export const solicitudesUnicas = (s: Seccion) => s.solicitudes ?? 0
export const faltanParaMinimo = (s: Seccion) => Math.max(MINIMO_APERTURA - solicitudesUnicas(s), 0)

/** Motivos por los que una propuesta aún no puede abrirse (vacío = lista para abrir). */
export function bloqueosDeApertura(s: Seccion): string[] {
  const motivos: string[] = []
  if (faltanParaMinimo(s) > 0) motivos.push('faltan estudiantes únicos')
  if (!aprobacionDe(s.id).aprobada) motivos.push('aprobación de Dirección')
  const aula = aulaPorId(s.aulaId)
  if (!aula || !aula.aforoAprobado || aula.estado === 'Inactivo') motivos.push('aula con aforo aprobado')
  return motivos
}

export const identificador = (gradoId: string, letra: string) => gradoId.replace('SEC-', '') + letra

export interface FormularioSeccion {
  periodoId: string
  gradoId: string
  letra: string
  turno: Turno | ''
  aulaId: string
}

export const SECCION_VACIA = (periodoId: string): FormularioSeccion => ({ periodoId, gradoId: '', letra: '', turno: '', aulaId: '' })

export const formularioDeSeccion = (s: Seccion): FormularioSeccion => ({ periodoId: s.periodoId, gradoId: s.gradoId, letra: s.letra, turno: s.turno, aulaId: s.aulaId })

/** Aulas que se pueden proponer: activas, con aforo aprobado y sin otra sección activa en el mismo periodo y turno. */
export function aulasDisponibles(f: Pick<FormularioSeccion, 'periodoId' | 'turno'>, editandoId?: string): Aula[] {
  return aulas.leer().filter(a => a.estado !== 'Inactivo' && a.aforoAprobado &&
    !secciones.leer().some(s => s.id !== editandoId && s.aulaId === a.id && s.periodoId === f.periodoId && s.estado !== 'Inactiva' && (!f.turno || s.turno === f.turno)))
}

/** Errores por campo; vacío si todo es válido. Clave única: periodo + grado + letra. */
export function validarSeccion(f: FormularioSeccion, editandoId?: string): Partial<Record<keyof FormularioSeccion, string>> {
  const errores: Partial<Record<keyof FormularioSeccion, string>> = {}
  if (!f.periodoId) errores.periodoId = 'Elige el periodo lectivo.'
  if (!f.gradoId) errores.gradoId = 'Elige el grado.'
  else if (!grados.leer().some(g => g.id === f.gradoId && g.estado === 'Activo')) errores.gradoId = 'El grado elegido no está activo.'
  if (!f.letra) errores.letra = 'Ingresa la letra de la sección.'
  else if (!/^[A-Z]$/.test(f.letra)) errores.letra = 'Usa una sola letra de la A a la Z.'
  if (!f.turno) errores.turno = 'Elige el turno.'
  if (!f.aulaId) errores.aulaId = 'Elige el aula propuesta.'
  else {
    const aula = aulaPorId(f.aulaId)
    if (!aula || aula.estado === 'Inactivo') errores.aulaId = 'El aula elegida está inactiva.'
    else if (!aula.aforoAprobado) errores.aulaId = 'El aula no tiene aforo aprobado: no permite ofertar vacantes.'
    else if (f.periodoId && f.turno && !aulasDisponibles(f, editandoId).some(a => a.id === f.aulaId)) errores.aulaId = 'El aula ya está asignada a otra sección en ese periodo y turno.'
  }
  const id = identificador(f.gradoId, f.letra)
  if (f.periodoId && f.gradoId && f.letra && secciones.leer().some(s => s.id !== editandoId && s.periodoId === f.periodoId && s.gradoId === f.gradoId && s.letra === f.letra))
    errores.letra = `Ya existe la sección ${id.replace(/^(\d)/, '$1.º ')} en este periodo (clave única: periodo + grado + sección).`
  return errores
}

/** Crea la propuesta o actualiza una sección. */
export function guardarSeccion(f: FormularioSeccion, editandoId?: string, matriculaHabilitada?: boolean): Seccion {
  const id = editandoId ?? identificador(f.gradoId, f.letra)
  if (editandoId) {
    secciones.guardar(lista => lista.map(s => s.id === editandoId ? { ...s, aulaId: f.aulaId, turno: f.turno as Turno, matriculaHabilitada: matriculaHabilitada ?? s.matriculaHabilitada } : s))
    return secciones.leer().find(s => s.id === id)!
  }
  const nueva: Seccion = { id, gradoId: f.gradoId, letra: f.letra, turno: f.turno as Turno, aulaId: f.aulaId, estado: 'Propuesta', periodoId: f.periodoId, solicitudes: 0 }
  secciones.guardar(lista => [...lista, nueva])
  return nueva
}

/** Registra la aprobación de Dirección (simulada: no hay backend). */
export function registrarAprobacion(seccion: Seccion) {
  const hoy = new Date()
  aprobaciones.guardar(actual => ({ ...actual, [seccion.id]: {
    aprobada: true,
    fecha: hoy.toLocaleDateString('es-PE', { day: '2-digit', month: '2-digit', year: 'numeric' }),
    documento: 'Resolución DEMO-' + seccion.periodoId.replace('P', '') + '-' + seccion.id,
  } }))
}

/** Abre una propuesta si cumple los requisitos. Devuelve el mensaje de error, o null. */
export function abrirSeccion(seccion: Seccion): string | null {
  const motivos = bloqueosDeApertura(seccion)
  if (motivos.length) return 'Apertura bloqueada: ' + motivos.join(' y ') + '.'
  secciones.guardar(lista => lista.map(s => s.id === seccion.id ? { ...s, estado: 'Abierta', matriculaHabilitada: s.matriculaHabilitada ?? false } : s))
  return null
}
