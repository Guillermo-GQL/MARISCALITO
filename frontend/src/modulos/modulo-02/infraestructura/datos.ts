import { aulaPorId, aulas, crearAlmacen, secciones, periodos } from '../base/datos'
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
  fechaVerificacion?: string
  accesibilidad?: string
  recorridoAccesible?: string
  apoyos?: string
}

const DETALLE_BASE: Record<string, Partial<DetalleSalon>> = {}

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
  secciones.leer().find(s => s.aulaId === aulaId && s.periodoId===periodos.leer().find(p=>p.estado==='Vigente')?.id && s.estado==='Abierta')

export const ocupacionDeAula = (aulaId: string): number => {
  return seccionDeAula(aulaId)?.matriculados ?? 0
}

/** Vacantes disponibles dentro del aforo aprobado (0 si no hay aforo aprobado o hay sobreaforo). */
export const vacantesDeAula = (aulaId: string): number => {
  const aula = aulaPorId(aulaId)
  if (!aula || !aula.aforoAprobado || aula.estado === 'Inactivo') return 0
  const s=seccionDeAula(aulaId)
  return Math.max(Math.min(s ? maximoDe(s) : aula.aforo,aula.aforo) - ocupacionDeAula(aulaId), 0)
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
export const opcionesDistribucion = (capacidad: number) => Array.from({length: Number.isSafeInteger(capacidad) && capacidad >= 2 && capacidad <= 10000 ? capacidad - 1 : 0}, (_, i) => i + 2).map(r => ({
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
  if (f.nombre.trim().length < 2 || f.nombre.trim().length > 50) errores.nombre = 'El nombre debe tener entre 2 y 50 caracteres.'
  else if(aulas.leer().some(a=>a.id!==editandoId && a.nombre.trim().toLowerCase()===f.nombre.trim().toLowerCase())) errores.nombre='El nombre del salón debe ser único.'
  if(codigo.length<2||codigo.length>50) errores.codigo='El código debe tener entre 2 y 50 caracteres.'
  const capacidad = Number(f.capacidad)
  if (!f.capacidad.trim()) errores.capacidad = 'Ingresa la capacidad autorizada.'
  else if (!Number.isInteger(capacidad) || capacidad < 2) errores.capacidad = 'El aforo debe permitir al menos dos reservas.'
  if (!ubicacionOperativa(f.pisoId)) errores.pisoId = 'Selecciona un piso de un pabellón operativo.'
  if (editandoId && secciones.leer().some(s=>s.aulaId===editandoId&&s.estado!=='Inactiva'&&(capacidad<Math.max(s.matriculados??0,maximoDe(s))||f.estado==='Inactivo'))) errores.capacidad='El cambio afectaría una sección vinculada: revisa su máximo y matrícula antes de modificar el aula.'
  if (f.turno !== 'Mañana') errores.turno = 'El turno autorizado es Mañana.'
  if (!['Activo','Inactivo'].includes(f.estado)) errores.estado = 'Elige un estado válido.'
  if (!f.documento.trim() || f.documento.trim().length > 150) errores.documento = 'Sustento obligatorio, máximo 150 caracteres.'
  if (!f.entidad.trim() || f.entidad.trim().length > 100) errores.entidad = 'Entidad verificadora obligatoria, máximo 100 caracteres.'
  const reservas = Number(f.reservas)
  if (!Number.isInteger(reservas) || reservas < 2 || reservas > capacidad) errores.reservas = 'Reserva al menos 2 plazas dentro del aforo.'
  if(editandoId && secciones.leer().some(s=>s.aulaId===editandoId&&s.estado!=='Inactiva'&&reservas>maximoDe(s))) errores.reservas='Las reservas no pueden superar el máximo de una sección vinculada.'
  return errores
}

/** Guarda un salón nuevo o editado. Devuelve el aula guardada. */
export function guardarSalon(f: FormularioSalon, editandoId?: string): Aula {
  const errores=validarSalon(f,editandoId)
  if(Object.keys(errores).length) throw new Error(Object.values(errores).join(' '))
  const codigo = normalizarCodigo(f.codigo)
  const capacidad = Number(f.capacidad)
  const aprobado = !!(f.documento.trim() && f.entidad.trim())
  const reservas = aprobado ? Number(f.reservas) : 0
  const anterior = editandoId ? aulaPorId(editandoId) : undefined
  const maximos = new Map(secciones.leer().filter(s => s.aulaId === editandoId && s.estado !== 'Inactiva').map(s => [s.id, maximoDe(s)]))
  const aula: Aula = {
    id: editandoId ?? (aulaPorId(codigo) ? crypto.randomUUID() : codigo), codigo, nombre: f.nombre.trim(), aforo: capacidad, aforoAprobado: aprobado,
    tipo: anterior?.tipo ?? (codigo.startsWith('LAB') ? 'Laboratorio' : 'Aula'), estado: f.estado === 'Inactivo' ? 'Inactivo' : 'Activo',
  }
  aulas.guardar(lista => editandoId ? lista.map(a => a.id === editandoId ? aula : a) : [...lista, aula])
  detalles.guardar(actual => ({ ...actual, [aula.id]: {
    ...(actual[aula.id] ?? detalleInicial(aula)), turno: f.turno as Turno, generales: aprobado ? capacidad - reservas : 0, reservas,
    documento: f.documento.trim(), entidad: f.entidad.trim(),
  } }))
  ubicaciones.guardar(xs=>({...xs,[aula.id]:f.pisoId}))
  if (!editandoId) altasDeLaSesion++
  secciones.guardar(xs=>xs.map(s=>s.aulaId===aula.id&&s.estado!=='Inactiva'?{...s,reserva:reservas,...(editandoId ? {maximoAutorizado:maximos.get(s.id)} : {})}:s))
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
export function distribuirEstudiante(_aulaId: string, _estudiante: string): string {
  return 'La matrícula se registra exclusivamente en el Módulo 3. M2 solo consulta los datos de demostración.'
}

