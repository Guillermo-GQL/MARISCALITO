import { asignaciones, docentes, cursos, especialidades, secciones, grados, niveles, periodos, planCursos, cursosPeriodo, programaciones, bloques, type Asignacion } from '../base/datos'

export type BorradorAsignacion=Omit<Asignacion,'id'|'estado'>&{observacion:string}
export type AsignacionConObservacion=Asignacion&{observacion?:string}
export type Control={titulo:string;estado:'ok'|'error'|'pendiente';texto:string}
export const nuevoBorrador=(periodoId:string):BorradorAsignacion=>({periodoId,docenteId:'',cursoId:'',seccionId:'',horasSemanales:0,observacion:''})
export const desdeAsignacion=(a:AsignacionConObservacion):BorradorAsignacion=>({periodoId:a.periodoId,docenteId:a.docenteId,cursoId:a.cursoId,seccionId:a.seccionId,horasSemanales:a.horasSemanales,observacion:a.observacion??''})
export const cursosCompatibles=(id:string)=>{
 const d=docentes.leer().find(d=>d.id===id&&d.estado==='Activo')
 return cursos.leer().filter(c=>c.estado==='Activo'&&especialidades.leer().some(e=>e.estado==='Activo'&&d?.especialidadIds.includes(e.id)&&e.cursoIds.includes(c.id)))
}
export const cursoHabilitado=(periodoId:string,cursoId:string)=>cursosPeriodo.leer().some(c=>c.periodoId===periodoId&&c.cursoId===cursoId)
export const planAprobado=(periodoId:string,gradoId:string,cursoId:string)=>planCursos.leer().find(x=>x.periodoId===periodoId&&x.gradoId===gradoId&&x.cursoId===cursoId)
export function revisarAsignacion(b:BorradorAsignacion,id?:string){
 const p=periodos.leer().find(p=>p.id===b.periodoId)
 const d=docentes.leer().find(d=>d.id===b.docenteId&&d.estado==='Activo')
 const c=cursos.leer().find(c=>c.id===b.cursoId&&c.estado==='Activo')
 const s=secciones.leer().find(s=>s.id===b.seccionId&&s.periodoId===b.periodoId&&s.estado==='Abierta')
 const g=grados.leer().find(g=>g.id===s?.gradoId&&g.estado==='Activo'&&niveles.leer().some(n=>n.id===g.nivelId&&n.estado==='Activo'))
 const plan=g?planAprobado(b.periodoId,g.id,b.cursoId):undefined
 const habilitado=cursoHabilitado(b.periodoId,b.cursoId)
 const anteriores=asignaciones.leer().filter(a=>a.id!==id&&a.estado!=='Retirada'&&a.periodoId===b.periodoId)
 const horasPlan=plan?.horasSemanales??0
 const horasAsignadas=anteriores.filter(a=>a.seccionId===b.seccionId&&a.cursoId===b.cursoId).reduce((n,a)=>n+a.horasSemanales,0)
 const horasPendientes=Math.max(0,horasPlan-horasAsignadas)
 const horasValidas=Number.isSafeInteger(b.horasSemanales)&&b.horasSemanales>0
 const completo=!!b.docenteId&&!!b.cursoId&&!!b.seccionId
 const anterior=asignaciones.leer().find(a=>a.id===id)
 const programadas=programaciones.leer().filter(x=>x.asignacionId===id)
 const min=(h:string)=>Number(h.slice(0,2))*60+Number(h.slice(3,5))
 const horasProgramadas=programadas.reduce((sum,x)=>{const bl=bloques.leer().find(y=>y.id===x.bloqueId);return sum+(bl?(min(bl.fin)-min(bl.inicio))/45:0)},0)
 const cambioIdentidad=!!anterior&&(anterior.docenteId!==b.docenteId||anterior.cursoId!==b.cursoId||anterior.seccionId!==b.seccionId||anterior.periodoId!==b.periodoId)
 const compatible=!!d&&!!c&&cursosCompatibles(d.id).some(x=>x.id===c.id)
 const compatiblePlan=!!plan&&!!g&&!!c&&c.nivelId===g.nivelId&&c.gradoIds.includes(g.id)&&habilitado
 const duplicado=anteriores.some(a=>a.docenteId===b.docenteId&&a.cursoId===b.cursoId&&a.seccionId===b.seccionId)
 const errorPeriodo=p?.estado!=='Vigente'?'Solo se modifica el periodo vigente.':id&&(!anterior||anterior.estado==='Retirada'||!periodos.leer().some(x=>x.id===anterior.periodoId&&x.estado==='Vigente'))?'La asignación original no está disponible para editar.':b.seccionId&&(!s||!g)?'La sección debe estar abierta y el grado y nivel activos.':programadas.length&&cambioIdentidad?'Existen bloques programados: modifica primero los horarios autorizados.':horasValidas&&horasProgramadas>b.horasSemanales?'Las horas no pueden ser inferiores a las ya programadas.':''
 const checks:Control[]=[
  {titulo:'Especialidad compatible',estado:!b.docenteId||!b.cursoId?'pendiente':compatible?'ok':'error',texto:!b.docenteId?'Selecciona un docente.':!b.cursoId?'Selecciona un curso compatible.':compatible?'La especialidad permite dictar el curso.':'El docente no tiene una especialidad activa compatible.'},
  {titulo:'Horas del plan',estado:!b.cursoId||!b.seccionId?'pendiente':!compatiblePlan||!horasValidas||b.horasSemanales>horasPendientes?'error':'ok',texto:!b.cursoId||!b.seccionId?'Selecciona curso y sección.':!compatiblePlan?'El curso no está habilitado en el periodo y grado.':!horasValidas?'Ingresa un entero positivo de horas semanales.':b.horasSemanales>horasPendientes?'La carga supera las '+horasPendientes+' h disponibles del plan.':'Carga compatible con las horas disponibles del plan.'},
  {titulo:'Unicidad de la asignación',estado:!completo?'pendiente':duplicado?'error':'ok',texto:!completo?'Selecciona todos los datos.':duplicado?'Ya existe una asignación para este periodo, docente, curso y sección.':'No se detectaron asignaciones duplicadas.'},
  {titulo:'Periodo, sección y disponibilidad',estado:errorPeriodo?'error':!completo||!horasValidas?'pendiente':'ok',texto:errorPeriodo||(!completo||!horasValidas?'Selecciona todos los datos y horas.':'Periodo y sección válidos; sin afectación de bloques existentes.')},
 ]
 return {controles:checks,valido:checks.every(x=>x.estado==='ok'),horasPlan,horasAsignadas,horasPendientes,horasProgramadas,plan:compatiblePlan?plan:undefined}
}
export function guardarAsignacion(b:BorradorAsignacion,id?:string){
 const v=revisarAsignacion(b,id)
 if(!v.valido)return {...v,asignacion:undefined}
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
