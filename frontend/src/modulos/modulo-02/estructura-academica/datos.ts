import { detalleDe } from '../infraestructura/datos'
import { solicitudesPara, reservarDemanda } from './demandaM3'
import { maximoDe, ubicaciones, ubicacionOperativa } from '../infraestructura/catalogos'
import { aulaPorId, aulas, crearAlmacen, grados, periodos, secciones } from '../base/datos'
import type { Aula, Seccion, Turno } from '../base/datos'

/**
 * Datos de M2-03 · Secciones y apertura. La sección vive en el almacén compartido `secciones` (base/datos);
 * aquí están la regla de apertura, la aprobación simulada de Dirección y las validaciones.
 * La capacidad de una sección es siempre el aforo aprobado de su aula (no se escribe a mano).
 */

/** Mínimo de estudiantes únicos por sección que muestra Figma ("13 estudiantes únicos · cada sección"). */
export const MINIMO_APERTURA = 13

export const LETRAS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')

/** Código visible; el ID interno de sección no cambia. */
export function codigoSeccion(s: Pick<Seccion, 'gradoId' | 'letra'>, anio?: number) {
  if (!s.gradoId || !s.letra) return ''
  const codigo = grados.leer().find(g => g.id === s.gradoId)?.codigo ?? s.gradoId
  return codigo + '-' + s.letra + (anio === undefined ? '' : '-' + String(anio).slice(-2))
}

export interface AprobacionDireccion {
  aprobada: boolean
  /** Fecha y documento solo existen cuando la aprobación se registró (simulada). */
  fecha?: string
  documento?: string
  responsable?: string
  mobiliario?: boolean
  docentes?: boolean
  minimoConfirmado?: boolean
  criterio?: string
  fechaEvaluacion?: string
  sustentoMinimo?: string
  decision?: 'Pendiente' | 'Aprobada' | 'No aprobada'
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

export const solicitudesUnicas = (s: Seccion) => s.estado==='Propuesta'?solicitudesPara(s).length:s.solicitudes ?? 0
export const faltanParaMinimo = (s: Seccion) => Math.max(MINIMO_APERTURA - solicitudesUnicas(s), 0)

/** Motivos por los que una propuesta aún no puede abrirse (vacío = lista para abrir). */
export function bloqueosDeApertura(s: Seccion, evaluacion = aprobacionDe(s.id)): string[] {
  const motivos: string[] = []
  if (faltanParaMinimo(s) > 0) motivos.push('faltan estudiantes únicos')
  if (!s.matriculaHabilitada) motivos.push('matrícula no habilitada')
  if (maximoDe(s)<MINIMO_APERTURA) motivos.push('capacidad insuficiente para la apertura')
  if (!evaluacion.aprobada || !evaluacion.responsable?.trim() || !evaluacion.documento?.trim() || !evaluacion.fecha) motivos.push('aprobación documentada de Dirección')
  if (!evaluacion.minimoConfirmado) motivos.push('confirmación del mínimo')
  if (!evaluacion.mobiliario) motivos.push('mobiliario disponible')
  if (!evaluacion.docentes) motivos.push('disponibilidad docente')
  if (!periodos.leer().some(p=>p.id===s.periodoId&&p.estado!=='Cerrado')) motivos.push('periodo cerrado')
  if(s.estado!=='Propuesta') motivos.push('sección no propuesta')
  if(!grados.leer().some(g => g.id === s.gradoId && g.estado === 'Activo')) motivos.push('grado activo')
  if(secciones.leer().some(otra => otra.id !== s.id && otra.periodoId === s.periodoId && otra.turno === s.turno && otra.aulaId === s.aulaId && otra.estado !== 'Inactiva')) motivos.push('aula disponible en el periodo y turno')
  const aula = aulaPorId(s.aulaId)
  if (!aula || !aula.aforoAprobado || aula.estado !== 'Activo' || !ubicacionOperativa(ubicaciones.leer()[s.aulaId]) || maximoDe(s)>aula.aforo) motivos.push('aula con aforo aprobado')
  return motivos
}

export const identificador = (gradoId: string, letra: string) => gradoId.replace('SEC-', '') + letra

export interface FormularioSeccion {
  periodoId: string
  gradoId: string
  letra: string
  turno: Turno | ''
  aulaId: string
  maximo: string
}

export const SECCION_VACIA = (periodoId: string): FormularioSeccion => ({ periodoId, gradoId: '', letra: '', turno: '', aulaId: '', maximo:'' })

export const formularioDeSeccion = (s: Seccion): FormularioSeccion => ({ periodoId: s.periodoId, gradoId: s.gradoId, letra: s.letra, turno: s.turno, aulaId: s.aulaId, maximo:String(maximoDe(s)) })

/** Aulas que se pueden proponer: activas, con aforo aprobado y sin otra sección activa en el mismo periodo y turno. */
export function aulasDisponibles(f: Pick<FormularioSeccion, 'periodoId' | 'turno'>, editandoId?: string): Aula[] {
  return aulas.leer().filter(a => a.estado === 'Activo' && a.aforoAprobado && ubicacionOperativa(ubicaciones.leer()[a.id]) &&
    !secciones.leer().some(s => s.id !== editandoId && s.aulaId === a.id && s.periodoId === f.periodoId && s.estado !== 'Inactiva' && (!f.turno || s.turno === f.turno)))
}

/** Errores por campo; vacío si todo es válido. Clave única: periodo + grado + letra. */
export function validarSeccion(f: FormularioSeccion, editandoId?: string): Partial<Record<keyof FormularioSeccion, string>> {
  const errores: Partial<Record<keyof FormularioSeccion, string>> = {}
  if (!periodos.leer().some(p=>p.id===f.periodoId&&p.estado!=='Cerrado')) errores.periodoId = 'Elige el periodo lectivo.'
  if (!f.gradoId) errores.gradoId = 'Elige el grado.'
  else if (!grados.leer().some(g => g.id === f.gradoId && g.estado === 'Activo')) errores.gradoId = 'El grado elegido no está activo.'
  if (!f.letra) errores.letra = 'Ingresa la letra de la sección.'
  else if (!/^[A-Z]$/.test(f.letra)) errores.letra = 'Usa una sola letra de la A a la Z.'
  if (f.turno !== 'Mañana') errores.turno = 'El turno autorizado es Mañana.'
  if (!f.aulaId) errores.aulaId = 'Elige el aula propuesta.'
  else {
    const aula = aulaPorId(f.aulaId)
    if (!aula || aula.estado === 'Inactivo') errores.aulaId = 'El aula elegida está inactiva.'
    else if (!aula.aforoAprobado) errores.aulaId = 'El aula no tiene aforo aprobado: no permite ofertar vacantes.'
    else if (f.periodoId && f.turno && !aulasDisponibles(f, editandoId).some(a => a.id === f.aulaId)) errores.aulaId = 'El aula ya está asignada a otra sección en ese periodo y turno.'
  }
  const max=Number(f.maximo), aula=aulaPorId(f.aulaId), anterior=secciones.leer().find(s=>s.id===editandoId&&s.periodoId===f.periodoId)
  if(!Number.isInteger(max)||max<1||!aula||max>aula.aforo||max<(anterior?.matriculados??0)||max<Math.max(anterior?.reserva??0,aula?detalleDe(aula).reservas:0)) errores.maximo='El máximo debe estar entre la matrícula/reserva y el aforo acreditado.'
  if(anterior&&max>maximoDe(anterior)) errores.maximo='Para aumentar el máximo usa el ajuste autorizado desde Aulas.'
  const id = identificador(f.gradoId, f.letra)
  if (f.periodoId && f.gradoId && f.letra && secciones.leer().some(s => s.id !== editandoId && s.periodoId === f.periodoId && s.gradoId === f.gradoId && s.letra === f.letra))
    errores.letra = `Ya existe la sección ${id.replace(/^(\d)/, '$1.º ')} en este periodo (clave única: periodo + grado + sección).`
  return errores
}

/** Crea la propuesta o actualiza una sección. */
export function guardarSeccion(f: FormularioSeccion, editandoId?: string, matriculaHabilitada?: boolean): Seccion {
  const errores=validarSeccion(f,editandoId)
  if(Object.keys(errores).length)throw new Error(Object.values(errores).join(' '))
  const reserva=detalleDe(aulaPorId(f.aulaId)!).reservas
  const id = editandoId ?? (f.periodoId==='P2026'?identificador(f.gradoId, f.letra):f.periodoId+'-'+identificador(f.gradoId, f.letra))
  if (editandoId) {
    secciones.guardar(lista => lista.map(s => s.id === editandoId ? { ...s, aulaId: f.aulaId, reserva, maximoAutorizado:Number(f.maximo), turno: f.turno as Turno, matriculaHabilitada: matriculaHabilitada ?? s.matriculaHabilitada } : s))
    return secciones.leer().find(s => s.id === id)!
  }
  const nueva: Seccion = { id, gradoId: f.gradoId, letra: f.letra, turno: f.turno as Turno, aulaId: f.aulaId, estado: 'Propuesta', periodoId: f.periodoId, solicitudes: 0, reserva, maximoAutorizado:Number(f.maximo) }
  secciones.guardar(lista => [...lista, nueva])
  return nueva
}

/** Registra la aprobación de Dirección (simulada: no hay backend). */
export const historialEvaluaciones=crearAlmacen<{seccionId:string;periodoId:string;evaluacion:AprobacionDireccion}[]>([])
export function registrarAprobacion(seccion: Seccion, evaluacion:AprobacionDireccion) {
  const actual = secciones.leer().find(s => s.id === seccion.id && s.periodoId === seccion.periodoId)
  if(!actual||actual.estado!=='Propuesta'||!periodos.leer().some(p=>p.id===actual.periodoId&&p.estado!=='Cerrado'))return 'No se puede evaluar esta sección.'
  seccion=actual
  if (evaluacion.decision && (evaluacion.decision === 'Aprobada') !== evaluacion.aprobada) return 'La decisión de Dirección no coincide con la aprobación.'
  if(evaluacion.aprobada&&bloqueosDeApertura(seccion,evaluacion).length)return 'Completa los recursos, la demanda mínima y la evidencia de Dirección: '+bloqueosDeApertura(seccion,evaluacion).join(', ')+'.'
  aprobaciones.guardar(xs=>({...xs,[seccion.id]:{...evaluacion}}))
  historialEvaluaciones.guardar(xs=>[...xs,{seccionId:seccion.id,periodoId:seccion.periodoId,evaluacion:{...evaluacion}}])
  return null
}

/** Abre una propuesta si cumple los requisitos. Devuelve el mensaje de error, o null. */
export function abrirSeccion(seccion: Seccion): string | null {
  const actual=secciones.leer().find(s=>s.id===seccion.id&&s.periodoId===seccion.periodoId)
  if(!actual)return 'La sección no existe.'
  const motivos = bloqueosDeApertura(actual)
  if (motivos.length) return 'Apertura bloqueada: ' + motivos.join(' y ') + '.'
  const cantidad=reservarDemanda(actual)
  secciones.guardar(lista => lista.map(s => s.id === actual.id ? { ...s, solicitudes:cantidad, estado: 'Abierta', matriculaHabilitada:true } : s))
  return null
}
