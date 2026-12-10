import { asignaciones, docentes, cursos, especialidades, secciones, grados, periodos, planCursos, programaciones, bloques, type Asignacion } from '../base/datos'

export type BorradorAsignacion = Omit<Asignacion, 'id' | 'estado'> & { observacion: string }
export type AsignacionConObservacion = Asignacion & { observacion?: string }
export type Control = { titulo: string; estado: 'ok' | 'error' | 'pendiente'; texto: string }
export const nuevoBorrador = (periodoId: string): BorradorAsignacion => ({ periodoId, docenteId: '', cursoId: '', seccionId: '', horasSemanales: 0, observacion: '' })
export const desdeAsignacion = (a: AsignacionConObservacion): BorradorAsignacion => ({ periodoId: a.periodoId, docenteId: a.docenteId, cursoId: a.cursoId, seccionId: a.seccionId, horasSemanales: a.horasSemanales, observacion: a.observacion ?? '' })
export const cursosCompatibles = (id: string) => {
  const d = docentes.leer().find(d => d.id === id && d.estado === 'Activo')
  return cursos.leer().filter(c => c.estado === 'Activo' && especialidades.leer().some(e => e.estado === 'Activo' && d?.especialidadIds.includes(e.id) && e.cursoIds.includes(c.id)))
}
export function revisarAsignacion(b: BorradorAsignacion, id?: string) {
  const p = periodos.leer().find(p => p.id === b.periodoId)
  const d = docentes.leer().find(d => d.id === b.docenteId && d.estado === 'Activo')
  const c = cursos.leer().find(c => c.id === b.cursoId && c.estado === 'Activo')
  const s = secciones.leer().find(s => s.id === b.seccionId && s.periodoId === b.periodoId && s.estado === 'Abierta')
  const g = grados.leer().find(g => g.id === s?.gradoId && g.estado === 'Activo')
  const plan = planCursos.leer().find(x => x.periodoId === b.periodoId && x.gradoId === s?.gradoId && x.cursoId === b.cursoId)
  const anteriores = asignaciones.leer().filter(a => a.id !== id && a.estado !== 'Retirada' && a.periodoId === b.periodoId)
  const horasPlan = plan?.horasSemanales ?? 0
  const horasAsignadas = anteriores.filter(a => a.seccionId === b.seccionId && a.cursoId === b.cursoId).reduce((n,a)=>n+a.horasSemanales,0)
  const horasPendientes = Math.max(0, horasPlan - horasAsignadas)
  const horasValidas = Number.isInteger(b.horasSemanales) && b.horasSemanales > 0
  const completo = !!b.docenteId && !!b.cursoId && !!b.seccionId && horasValidas
  const anterior = asignaciones.leer().find(a => a.id === id)
  const programadas = programaciones.leer().filter(x => x.asignacionId === id)
  const min = (h:string) => Number(h.slice(0,2))*60+Number(h.slice(3,5))
  const horasProgramadas = programadas.reduce((sum,x)=>{const bl=bloques.leer().find(y=>y.id===x.bloqueId);return sum+(bl?(min(bl.fin)-min(bl.inicio))/45:0)},0)
  const cambioIdentidad = !!anterior && (anterior.docenteId !== b.docenteId || anterior.cursoId !== b.cursoId || anterior.seccionId !== b.seccionId || anterior.periodoId !== b.periodoId)
  const checks: Control[] = [
    {titulo:'Especialidad compatible',estado:!b.docenteId||!b.cursoId?'pendiente':d&&c&&cursosCompatibles(d.id).some(x=>x.id===c.id)?'ok':'error',texto:!b.docenteId?'Seleccione un docente para filtrar cursos.':!b.cursoId?'Seleccione un curso compatible.':d&&c&&cursosCompatibles(d.id).some(x=>x.id===c.id)?'La especialidad permite dictar el curso seleccionado.':'El docente no tiene una especialidad activa compatible.'},
    {titulo:'Horas del plan',estado:!completo?'pendiente':plan&&g&&c?.gradoIds.includes(g.id)&&b.horasSemanales<=horasPendientes?'ok':'error',texto:!completo?'Seleccione docente, curso, sección y horas.':plan&&g&&c?.gradoIds.includes(g.id)&&b.horasSemanales<=horasPendientes?'Carga compatible con las horas disponibles del plan.':'El curso no está habilitado en este grado o supera las horas pendientes.'},
    {titulo:'Unicidad de la asignación',estado:!completo?'pendiente':anteriores.some(a=>a.docenteId===b.docenteId&&a.cursoId===b.cursoId&&a.seccionId===b.seccionId)?'error':'ok',texto:!completo?'Seleccione todos los datos.':anteriores.some(a=>a.docenteId===b.docenteId&&a.cursoId===b.cursoId&&a.seccionId===b.seccionId)?'Ya existe una asignación para este periodo, docente, curso y sección.':'No se detectaron asignaciones duplicadas.'},
    {titulo:'Periodo, sección y disponibilidad',estado:!completo?'pendiente':p?.estado==='Vigente'&&!!s&&!!g&&(!id||!!anterior&&anterior.estado!=='Retirada')&&!(programadas.length&&cambioIdentidad)&&horasProgramadas<=b.horasSemanales?'ok':'error',texto:!completo?'Seleccione todos los datos.':p?.estado!=='Vigente'?'Solo se modifica el periodo vigente.':!s||!g?'La sección y el grado deben estar activos.':id&&(!anterior||anterior.estado==='Retirada')?'La asignación ya no está disponible.':programadas.length&&cambioIdentidad?'Existen bloques programados: cambia primero los horarios autorizados.':horasProgramadas>b.horasSemanales?'Las horas no pueden ser inferiores a las ya programadas.':'Periodo y sección válidos; sin afectación de bloques existentes.'},
  ]
  return { controles:checks, valido:checks.every(x=>x.estado==='ok'), horasPlan, horasAsignadas, horasPendientes, horasProgramadas }
}
export function guardarAsignacion(b:BorradorAsignacion,id?:string){
  const v=revisarAsignacion(b,id)
  if(!v.valido)return { ...v, asignacion:undefined }
  const a:AsignacionConObservacion={id:id??'A-'+crypto.randomUUID(),...b,observacion:b.observacion.trim(),estado:'Vigente'}
  asignaciones.guardar(xs=>id?xs.map(x=>x.id===id?a:x):[...xs,a])
  return {...v,asignacion:a}
}
export function finalizarAsignacion(id:string){
  const a=asignaciones.leer().find(x=>x.id===id)
  if(!a||a.estado==='Retirada'||periodos.leer().find(p=>p.id===a.periodoId)?.estado!=='Vigente')return 'La asignación no está disponible para finalizar.'
  if(programaciones.leer().some(p=>p.asignacionId===id))return 'No se puede finalizar: la asignación tiene bloques programados. Revisa primero los horarios.'
  asignaciones.guardar(xs=>xs.map(x=>x.id===id?{...x,estado:'Retirada'}:x))
  return ''
}
let borradorActual:{b:BorradorAsignacion;id?:string}|undefined
export const prepararValidacion=(b:BorradorAsignacion,id?:string)=>{borradorActual={b:{...b},id}}
export const leerBorrador=()=>borradorActual
export const descartarBorrador=()=>{borradorActual=undefined}
