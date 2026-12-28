import { crearAlmacen, docentes, gradoPorId, grados, nombreDocente, nombreSeccion, periodos, secciones, tutorias } from '../base/datos'
import type { Docente, Seccion, Tutoria } from '../base/datos'

/**
 * Lógica de datos de M2-09 · Tutorías. La tutoría vive en el almacén compartido `tutorias` (base/datos);
 * aquí solo se guardan las observaciones (la base no tiene ese campo) y las reglas de validación.
 */

/** Observación opcional de cada tutoría, por id de tutoría. */
export const observaciones = crearAlmacen<Record<string, string>>({})

export interface FormularioTutoria {
  periodoId: string
  gradoId: string
  seccionId: string
  docenteId: string
  observacion: string
  desde?: string
  hasta?: string
}

export const FORMULARIO_VACIO: FormularioTutoria = { periodoId: '', gradoId: '', seccionId: '', docenteId: '', observacion: '' }

/** "Ana Torres Quispe" → "Ana Torres" (forma corta que usan las consultas de secciones). */
export const nombreCortoDocente = (d: Pick<Docente, 'nombres' | 'apellidos'>) => d.nombres.split(' ')[0] + ' ' + d.apellidos.split(' ')[0]

export const inicialDocente = (d: Pick<Docente, 'nombres'>) => d.nombres.charAt(0).toUpperCase()

/** Texto sin tildes y en minúsculas, para buscar. */
export const normalizar = (texto: string) => texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim()

export const etiquetaEstado = (estado: Tutoria['estado']) => estado === 'Activo' ? 'Activa' : 'Inactiva'

/** Secciones de un periodo y grado que se pueden elegir para una tutoría (las inactivas no). */
export const seccionesDisponibles = (periodoId: string, gradoId: string): Seccion[] =>
  secciones.leer().filter(s => s.periodoId === periodoId && s.gradoId === gradoId && s.estado === 'Abierta')
    .sort((a, b) => a.letra.localeCompare(b.letra))

export const tutorActivoDeSeccion = (periodoId: string, seccionId: string, excluirId?: string) =>
  tutorias.leer().find(t => t.periodoId === periodoId && t.seccionId === seccionId && t.estado === 'Activo' && t.id !== excluirId)

/**
 * Valida una tutoría. Devuelve el mensaje de error, o null si es coherente:
 * periodo no cerrado, sección del periodo y grado elegidos y no inactiva, docente activo y un solo tutor activo por sección.
 */
export function validarTutoria(f: FormularioTutoria, estado: Tutoria['estado'] = 'Activo', excluirId?: string): string | null {
  if (!f.periodoId || !f.gradoId || !f.seccionId || !f.docenteId) return 'Completa periodo, grado, sección y docente tutor.'
  const periodo = periodos.leer().find(p => p.id === f.periodoId)
  if (!periodo) return 'El periodo lectivo elegido no existe.'
  if (periodo.estado === 'Cerrado') return 'No se pueden asignar ni modificar tutores en un periodo cerrado.'
  const seccion = secciones.leer().find(s => s.id === f.seccionId)
  if (!seccion || seccion.periodoId !== f.periodoId || seccion.gradoId !== f.gradoId) return 'La sección no corresponde al periodo y grado elegidos.'
  if (seccion.estado !== 'Abierta') return 'No se puede asignar tutor operativo a una sección no abierta.'
  if(f.desde||f.hasta){if(!f.desde||!f.hasta||f.desde>f.hasta||f.desde<periodo.fechaInicio||f.hasta>periodo.fechaFin)return 'Las fechas deben estar dentro del periodo y en orden.'}
  const docente = docentes.leer().find(d => d.id === f.docenteId)
  if (!docente) return 'El docente elegido no existe.'
  if (docente.estado !== 'Activo') return 'El docente elegido está inactivo.'
  if (estado === 'Activo') {
    const otro = tutorActivoDeSeccion(f.periodoId, f.seccionId, excluirId)
    if (otro) {
      const d = docentes.leer().find(x => x.id === otro.docenteId)
      return `${nombreSeccion(seccion)} ya tiene un tutor activo${d ? ' (' + nombreDocente(d) + ')' : ''} en este periodo.`
    }
  }
  return null
}

/** Refleja el tutor en la sección para que lo muestren las consultas y reportes de secciones. */
function reflejarTutorEnSeccion(periodoId: string, seccionId: string) {
  const activa = tutorActivoDeSeccion(periodoId, seccionId)
  const docente = activa && docentes.leer().find(d => d.id === activa.docenteId)
  secciones.guardar(lista => lista.map(s => s.id === seccionId && s.periodoId === periodoId
    ? { ...s, tutor: docente ? nombreCortoDocente(docente) : undefined }
    : s))
}

export function crearTutoria(f: FormularioTutoria): Tutoria {
  const numero = tutorias.leer().reduce((mayor, t) => Math.max(mayor, Number(t.id.replace(/\D/g, '')) || 0), 0) + 1
  const nueva: Tutoria = { id: 'T' + String(numero).padStart(2, '0'), periodoId: f.periodoId, seccionId: f.seccionId, docenteId: f.docenteId, desde:f.desde??periodos.leer().find(p=>p.id===f.periodoId)?.fechaInicio, hasta:f.hasta??periodos.leer().find(p=>p.id===f.periodoId)?.fechaFin, estado: 'Activo' }
  tutorias.guardar(lista => [...lista, nueva])
  const nota = f.observacion.trim()
  if (nota) observaciones.guardar(actual => ({ ...actual, [nueva.id]: nota }))
  reflejarTutorEnSeccion(nueva.periodoId, nueva.seccionId)
  return nueva
}

export function actualizarTutoria(id: string, cambios: Pick<Tutoria, 'docenteId' | 'estado'>, fechaCambio?:string) {
  const actual = tutorias.leer().find(t => t.id === id)
  if (!actual) return
  const periodo=periodos.leer().find(p=>p.id===actual.periodoId)
  if(!periodo||periodo.estado==='Cerrado')return 'Periodo cerrado.'
  if(cambios.docenteId!==actual.docenteId){
    const inicio=actual.desde??periodo.fechaInicio, fin=actual.hasta??periodo.fechaFin
    if(!fechaCambio||fechaCambio<=inicio||fechaCambio>fin)return 'La fecha de reemplazo debe ser posterior al inicio y estar dentro de la vigencia.'
    const previo=new Date(fechaCambio+'T12:00:00Z');previo.setUTCDate(previo.getUTCDate()-1)
    tutorias.guardar(xs=>[...xs.map(t=>t.id===id?{...t,estado:'Inactivo' as const,hasta:previo.toISOString().slice(0,10)}:t),{...actual,...cambios,id:'T-'+crypto.randomUUID(),desde:fechaCambio,hasta:fin}])
  }else tutorias.guardar(lista => lista.map(t => t.id === id ? { ...t, ...cambios } : t))
  reflejarTutorEnSeccion(actual.periodoId, actual.seccionId)
}

/** Grados activos para el selector. */
export const gradosActivos = () => grados.leer().filter(g => g.estado === 'Activo')
export { gradoPorId }
