import { aulaPorId, aulas, crearAlmacen, secciones } from '../base/datos'
import { maximoDe, ubicaciones, ubicacionOperativa } from './catalogos'
import type { Aula, EstadoAula, Seccion, Turno } from '../base/datos'

/**
 * Datos de M2-04 · Infraestructura. La entidad `Aula` vive en el almacén compartido `aulas` (base/datos);
 * la base no guarda turno, distribución del aforo ni sustento, así que esos datos del salón se guardan aquí,
 * por id de aula. La ocupación sale de las secciones (matriculados), no se duplica.
 * Lo que consume M3 está al final: ocupacionDeAula, vacantesDeAula, resumenInfraestructura y distribuirEstudiante.
 */

export interface DetalleSalon {
  turno: Turno
  /** Vacantes generales y reservas (PCD) dentro del aforo aprobado: generales + reservas = aforo. */
  generales: number
  reservas: number
  documento: string
  entidad: string
  /** Estudiantes distribuidos a mano que aún no figuran en la matrícula de la sección (datos de demostración). */
  ajuste: number
}

const DETALLE_BASE: Record<string, Partial<DetalleSalon>> = {
  'LAB-01': { ajuste: 1 }, // Figma: 16 ocupados sobre un aforo de 15 (sobreaforo)
}

const detalleInicial = (aula: Aula): DetalleSalon => ({
  turno: 'Mañana',
  generales: aula.aforoAprobado ? aula.aforo - 2 : 0,
  reservas: aula.aforoAprobado ? 2 : 0,
  documento: aula.aforoAprobado ? 'Informe DEMO-' + aula.codigo : '',
  entidad: aula.aforoAprobado ? 'Defensa Civil' : '',
  ajuste: 0,
  ...DETALLE_BASE[aula.id],
})

/** Detalle de cada salón, por id de aula. */
export const detalles = crearAlmacen<Record<string, DetalleSalon>>(
  Object.fromEntries(aulas.leer().map(a => [a.id, detalleInicial(a)])))

export const detalleDe = (aula: Aula): DetalleSalon => detalles.leer()[aula.id] ?? detalleInicial(aula)

export const seccionDeAula = (aulaId: string): Seccion | undefined =>
  secciones.leer().find(s => s.aulaId === aulaId && s.estado !== 'Inactiva') ?? secciones.leer().find(s => s.aulaId === aulaId)

export const ocupacionDeAula = (aulaId: string): number => {
  const aula = aulaPorId(aulaId)
  const detalle = aula && detalles.leer()[aulaId]
  return (seccionDeAula(aulaId)?.matriculados ?? 0) + (detalle?.ajuste ?? 0)
}

/** Vacantes disponibles dentro del aforo aprobado (0 si no hay aforo aprobado o hay sobreaforo). */
export const vacantesDeAula = (aulaId: string): number => {
  const aula = aulaPorId(aulaId)
  if (!aula || !aula.aforoAprobado || aula.estado === 'Inactivo') return 0
  const s=seccionDeAula(aulaId)
  return Math.max((s ? maximoDe(s) : aula.aforo) - ocupacionDeAula(aulaId), 0)
}

/** Estado mostrado: un salón activo con más ocupados que aforo está en sobreaforo. */
export const estadoVisible = (aula: Aula): EstadoAula => {
  if (aula.estado === 'Inactivo') return 'Inactivo'
  return aula.aforoAprobado && ocupacionDeAula(aula.id) > aula.aforo ? 'Sobreaforo' : 'Activo'
}

export interface ResumenInfraestructura {
  salones: number; activos: number; conAforo: number; aforoTotal: number; ocupados: number; vacantes: number
  conSustento: number; pendientes: Aula[]; sobreaforo: Aula[]
}

export function resumenInfraestructura(lista: Aula[] = aulas.leer()): ResumenInfraestructura {
  const aprobadas = lista.filter(a => a.aforoAprobado)
  return {
    salones: lista.length,
    activos: lista.filter(a => estadoVisible(a) === 'Activo').length,
    conAforo: aprobadas.length,
    aforoTotal: aprobadas.reduce((suma, a) => suma + a.aforo, 0),
    ocupados: aprobadas.reduce((suma, a) => suma + ocupacionDeAula(a.id), 0),
    vacantes: aprobadas.reduce((suma, a) => suma + vacantesDeAula(a.id), 0),
    conSustento: aprobadas.filter(a => detalles.leer()[a.id]?.documento).length,
    pendientes: lista.filter(a => !a.aforoAprobado),
    sobreaforo: lista.filter(a => estadoVisible(a) === 'Sobreaforo'),
  }
}

/* ── Registrar y editar ── */

export interface FormularioSalon {
  codigo: string
  nombre: string
  pisoId: string
  capacidad: string
  turno: Turno | ''
  /** Cantidad de reservas (PCD) dentro del aforo; '' = sin elegir. */
  reservas: string
  estado: 'Activo' | 'Inactivo' | ''
  documento: string
  entidad: string
}

export const SALON_VACIO: FormularioSalon = { codigo: '', nombre: '', pisoId:'', capacidad: '', turno: '', reservas: '', estado: '', documento: '', entidad: '' }

/** Opciones finitas de distribución: de 0 a 3 reservas, siempre generales + reservas = aforo. */
export const opcionesDistribucion = (capacidad: number) => [0, 1, 2, 3].filter(r => r <= capacidad).map(r => ({
  valor: String(r),
  texto: `${capacidad - r} generales + ${r} ${r === 1 ? 'reserva' : 'reservas'}`,
}))

export const MAXIMO_ALTAS_POR_SESION = 3
let altasDeLaSesion = 0
export const altasRestantes = () => MAXIMO_ALTAS_POR_SESION - altasDeLaSesion

const normalizarCodigo = (c: string) => c.trim().toUpperCase().replace(/\s+/g, '-')

export const formularioDeSalon = (aula: Aula): FormularioSalon => {
  const d = detalleDe(aula)
  return { codigo: aula.codigo, nombre: aula.nombre, pisoId: ubicaciones.leer()[aula.id] ?? '', capacidad: String(aula.aforo), turno: d.turno,
    reservas: aula.aforoAprobado ? String(d.reservas) : '', estado: aula.estado === 'Inactivo' ? 'Inactivo' : 'Activo', documento: d.documento, entidad: d.entidad }
}

/** Devuelve los errores por campo (vacío si todo es válido). `editandoId` excluye al propio salón de la regla de código único. */
export function validarSalon(f: FormularioSalon, editandoId?: string): Partial<Record<keyof FormularioSalon | 'general', string>> {
  const errores: Partial<Record<keyof FormularioSalon | 'general', string>> = {}
  const codigo = normalizarCodigo(f.codigo)
  if (!codigo) errores.codigo = 'Ingresa el código del salón.'
  else if (!/^[A-Z0-9-]+$/.test(codigo)) errores.codigo = 'Usa solo letras, números y guiones.'
  else if (aulas.leer().some(a => a.id !== editandoId && a.codigo.toUpperCase() === codigo)) errores.codigo = 'El código del salón debe ser único.'
  if (!f.nombre.trim()) errores.nombre = 'Ingresa el nombre del salón.'
  const capacidad = Number(f.capacidad)
  if (!f.capacidad.trim()) errores.capacidad = 'Ingresa la capacidad autorizada.'
  else if (!Number.isInteger(capacidad) || capacidad < 1) errores.capacidad = 'La capacidad debe ser un número entero mayor que 0.'
  if (!ubicacionOperativa(f.pisoId)) errores.pisoId = 'Selecciona un piso de un pabellón operativo.'
  if (editandoId && secciones.leer().some(s=>s.aulaId===editandoId&&s.estado!=='Inactiva'&&(capacidad<Math.max(s.matriculados??0,s.maximoAutorizado??0)||f.estado==='Inactivo'))) errores.capacidad='El cambio afectaría una sección vinculada: revisa su máximo y matrícula antes de modificar el aula.'
  if (!f.turno) errores.turno = 'Elige el turno.'
  if (!f.estado) errores.estado = 'Elige el estado del salón.'
  const tieneDocumento = !!f.documento.trim(), tieneEntidad = !!f.entidad.trim()
  if (tieneDocumento !== tieneEntidad) errores[tieneDocumento ? 'entidad' : 'documento'] = 'El sustento necesita documento y entidad verificadora.'
  if (tieneDocumento && tieneEntidad) {
    if (f.reservas === '') errores.reservas = 'Elige la distribución del aforo.'
    else if (Number.isInteger(capacidad) && capacidad >= 1 && Number(f.reservas) > capacidad) errores.reservas = 'Generales + reservas no pueden superar el aforo.'
  }
  return errores
}

/** Guarda un salón nuevo o editado. Devuelve el aula guardada. */
export function guardarSalon(f: FormularioSalon, editandoId?: string): Aula {
  const codigo = normalizarCodigo(f.codigo)
  const capacidad = Number(f.capacidad)
  const aprobado = !!(f.documento.trim() && f.entidad.trim())
  const reservas = aprobado ? Number(f.reservas) : 0
  const aula: Aula = {
    id: editandoId ?? codigo, codigo, nombre: f.nombre.trim(), aforo: capacidad, aforoAprobado: aprobado,
    tipo: codigo.startsWith('LAB') ? 'Laboratorio' : 'Aula', estado: f.estado === 'Inactivo' ? 'Inactivo' : 'Activo',
  }
  aulas.guardar(lista => editandoId ? lista.map(a => a.id === editandoId ? aula : a) : [...lista, aula])
  detalles.guardar(actual => ({ ...actual, [aula.id]: {
    ...(actual[aula.id] ?? detalleInicial(aula)), turno: f.turno as Turno, generales: aprobado ? capacidad - reservas : 0, reservas,
    documento: f.documento.trim(), entidad: f.entidad.trim(),
  } }))
  ubicaciones.guardar(xs=>({...xs,[aula.id]:f.pisoId}))
  if (!editandoId) altasDeLaSesion++
  // Con el nuevo aforo, el estado real puede ser sobreaforo.
  aulas.guardar(lista => lista.map(a => a.id === aula.id ? { ...a, estado: estadoVisible(a) } : a))
  return aula
}

/* ── Distribución manual de estudiantes ficticios (trazable) ── */

export interface RegistroDistribucion { id: string; aulaId: string; estudiante: string; antes: number; despues: number; fecha: string }
export const trazaDistribucion = crearAlmacen<RegistroDistribucion[]>([])

/**
 * Ubica a mano a un estudiante ficticio en un salón respetando el aforo aprobado, y deja el registro.
 * Devuelve el mensaje de error, o null si se distribuyó. M3 puede usarla para su matrícula de demostración.
 */
export function distribuirEstudiante(aulaId: string, estudiante: string): string | null {
  const aula = aulaPorId(aulaId)
  if (!aula) return 'El salón no existe.'
  if (!estudiante.trim()) return 'Indica el estudiante a distribuir.'
  if (aula.estado === 'Inactivo') return `${aula.codigo} está inactivo.`
  if (!aula.aforoAprobado) return `${aula.codigo} no tiene aforo aprobado: no permite ofertar vacantes.`
  const antes = ocupacionDeAula(aulaId)
  if (vacantesDeAula(aulaId) <= 0) return `${aula.codigo} no tiene vacantes: ${antes} ocupados de ${aula.aforo}.`
  const seccion = seccionDeAula(aulaId)
  if (seccion) secciones.guardar(lista => lista.map(s => s.id === seccion.id ? { ...s, matriculados: (s.matriculados ?? 0) + 1 } : s))
  else detalles.guardar(actual => ({ ...actual, [aulaId]: { ...actual[aulaId], ajuste: (actual[aulaId]?.ajuste ?? 0) + 1 } }))
  trazaDistribucion.guardar(lista => [...lista, { id: 'DIS-' + String(lista.length + 1).padStart(3, '0'), aulaId, estudiante: estudiante.trim(), antes, despues: antes + 1, fecha: new Date().toISOString() }])
  return null
}
