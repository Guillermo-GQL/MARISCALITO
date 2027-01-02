import { asignaciones, cursos, grados, niveles, periodos, planCursos, cursosPeriodo, secciones, programaciones, crearAlmacen, type PlanCurso } from '../base/datos'

export const historialPlan = crearAlmacen<{fecha:string;antes:PlanCurso;despues:PlanCurso|null}[]>([])
const cerrado = (periodoId:string) => !periodos.leer().some(p => p.id === periodoId && p.estado !== 'Cerrado')
const vinculadas = (periodoId:string, cursoId:string, gradoId?:string) => asignaciones.leer().filter(a =>
  a.periodoId === periodoId && a.cursoId === cursoId && (!gradoId ||
    secciones.leer().some(s => s.periodoId === periodoId && s.id === a.seccionId && s.gradoId === gradoId)))
const carga = (periodoId:string, cursoId:string, gradoId?:string) => vinculadas(periodoId,cursoId,gradoId).filter(a => a.estado !== 'Retirada')
export type SustentoPlan = {versionCuadroHoras:string;fechaAprobacion:string;documentoSustento?:string}

export function habilitarCurso(periodoId:string,cursoId:string) {
  if(cerrado(periodoId)||!cursos.leer().some(c=>c.id===cursoId&&c.estado==='Activo'&&niveles.leer().some(n=>n.id===c.nivelId&&n.estado==='Activo'))) return 'Periodo o curso no disponible.'
  if(cursosPeriodo.leer().some(c=>c.periodoId===periodoId&&c.cursoId===cursoId)) return 'El curso ya está habilitado.'
  cursosPeriodo.guardar(xs=>[...xs,{periodoId,cursoId}])
  return ''
}

export function motivoRetiroPlan(periodoId:string,cursoId:string,gradoId?:string) {
  if(cerrado(periodoId)) return 'El periodo está cerrado o no existe.'
  const relaciones = vinculadas(periodoId,cursoId,gradoId)
  if(programaciones.leer().some(p=>relaciones.some(a=>a.id===p.asignacionId))) return 'Existen bloques de horario vinculados. Retíralos mediante el flujo correspondiente antes de retirar esta asignación.'
  if(relaciones.some(a=>a.estado!=='Retirada')) return 'Existen asignaciones docentes vinculadas. No se puede retirar el curso.'
  return ''
}

export function retirarCurso(periodoId:string,cursoId:string,gradoId?:string) {
  const problema=motivoRetiroPlan(periodoId,cursoId,gradoId)
  if(problema) return problema
  const coincide=(p:PlanCurso)=>p.periodoId===periodoId&&p.cursoId===cursoId&&(!gradoId||p.gradoId===gradoId)
  if(gradoId&&!planCursos.leer().some(coincide)) return 'La asignación ya no existe.'
  historialPlan.guardar(xs=>[...xs,...planCursos.leer().filter(coincide).map(antes=>({fecha:new Date().toISOString(),antes,despues:null}))])
  planCursos.guardar(xs=>xs.filter(p=>!coincide(p)))
  if(!gradoId) cursosPeriodo.guardar(xs=>xs.filter(p=>p.periodoId!==periodoId||p.cursoId!==cursoId))
  return ''
}

/** API existente para carga horaria. Los nuevos formularios pasan el sustento mediante guardarAsignacionPlan. */
export function guardarHorasPlan(periodoId:string,gradoId:string,cursoId:string,horas:number,sustento?:SustentoPlan) {
  const grado=grados.leer().find(g=>g.id===gradoId&&g.estado==='Activo')
  if(cerrado(periodoId)||!cursosPeriodo.leer().some(c=>c.periodoId===periodoId&&c.cursoId===cursoId)||!grado||
    !niveles.leer().some(n=>n.id===grado.nivelId&&n.estado==='Activo')||
    !cursos.leer().some(c=>c.id===cursoId&&c.estado==='Activo'&&c.nivelId===grado.nivelId&&c.gradoIds.includes(gradoId))) return 'Periodo, curso o grado no disponible.'
  if(!Number.isSafeInteger(horas)||horas<=0) return 'Ingresa un número entero positivo de horas pedagógicas semanales.'
  const cargas=new Map<string,number>()
  for(const a of carga(periodoId,cursoId,gradoId)) cargas.set(a.seccionId,(cargas.get(a.seccionId)??0)+a.horasSemanales)
  if([...cargas.values()].some(n=>n>horas)) return 'Las horas no pueden quedar por debajo de la carga asignada.'
  const anterior=planCursos.leer().find(p=>p.periodoId===periodoId&&p.gradoId===gradoId&&p.cursoId===cursoId)
  const nuevo:PlanCurso={...anterior,id:anterior?.id??crypto.randomUUID(),periodoId,gradoId,cursoId,horasSemanales:horas,...sustento}
  if(anterior&&JSON.stringify(anterior)!==JSON.stringify(nuevo)) historialPlan.guardar(xs=>[...xs,{fecha:new Date().toISOString(),antes:anterior,despues:nuevo}])
  planCursos.guardar(xs=>anterior?xs.map(p=>p.id===anterior.id?nuevo:p):[...xs,nuevo])
  return ''
}

/** Distingue alta y edición: no permite duplicar ni cambiar la clave original. */
export function guardarAsignacionPlan(datos:Omit<PlanCurso,'id'>,id?:string) {
  const {periodoId,gradoId,cursoId,horasSemanales}=datos
  const anterior=planCursos.leer().find(p=>p.periodoId===periodoId&&p.gradoId===gradoId&&p.cursoId===cursoId)
  if(id&&anterior?.id!==id) return 'La asignación original no existe o su clave ha cambiado.'
  if(!id&&anterior) return 'Este curso ya está asignado al grado en el periodo.'
  const versionCuadroHoras=datos.versionCuadroHoras?.trim()??''
  const fechaAprobacion=datos.fechaAprobacion??''
  if(!versionCuadroHoras) return 'Ingresa la versión del Cuadro de Horas aprobado.'
  const fecha=new Date(fechaAprobacion+'T00:00:00Z')
  if(!/^\d{4}-\d{2}-\d{2}$/.test(fechaAprobacion)||!Number.isFinite(fecha.getTime())||fecha.toISOString().slice(0,10)!==fechaAprobacion) return 'Ingresa una fecha de aprobación válida.'
  return guardarHorasPlan(periodoId,gradoId,cursoId,horasSemanales,{versionCuadroHoras,fechaAprobacion,documentoSustento:datos.documentoSustento?.trim()||undefined})
}
