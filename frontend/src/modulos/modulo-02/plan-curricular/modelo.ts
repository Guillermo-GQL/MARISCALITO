import { asignaciones, cursos, grados, periodos, planCursos, cursosPeriodo, secciones, crearAlmacen, type PlanCurso } from '../base/datos'
export const historialPlan=crearAlmacen<{fecha:string;antes:PlanCurso;despues:PlanCurso|null}[]>([])
const cerrado=(periodoId:string)=>!periodos.leer().some(p=>p.id===periodoId&&p.estado!=='Cerrado')
const carga=(periodoId:string,cursoId:string,gradoId?:string)=>asignaciones.leer().filter(a=>a.periodoId===periodoId&&a.cursoId===cursoId&&a.estado!=='Retirada'&&(!gradoId||secciones.leer().some(s=>s.periodoId===periodoId&&s.id===a.seccionId&&s.gradoId===gradoId)))
export function habilitarCurso(periodoId:string,cursoId:string){
 if(cerrado(periodoId)||!cursos.leer().some(c=>c.id===cursoId&&c.estado==='Activo'))return 'Periodo o curso no disponible.'
 if(cursosPeriodo.leer().some(c=>c.periodoId===periodoId&&c.cursoId===cursoId))return 'El curso ya está habilitado.'
 cursosPeriodo.guardar(xs=>[...xs,{periodoId,cursoId}]);return ''
}
export function retirarCurso(periodoId:string,cursoId:string,gradoId?:string){
 if(cerrado(periodoId)||carga(periodoId,cursoId,gradoId).length)return 'No se puede retirar: periodo cerrado o existen asignaciones docentes.'
 const coincide=(p:PlanCurso)=>p.periodoId===periodoId&&p.cursoId===cursoId&&(!gradoId||p.gradoId===gradoId)
 historialPlan.guardar(xs=>[...xs,...planCursos.leer().filter(coincide).map(antes=>({fecha:new Date().toISOString(),antes,despues:null}))])
 planCursos.guardar(xs=>xs.filter(p=>!coincide(p)))
 if(!gradoId)cursosPeriodo.guardar(xs=>xs.filter(p=>p.periodoId!==periodoId||p.cursoId!==cursoId))
 return ''
}
export function guardarHorasPlan(periodoId:string,gradoId:string,cursoId:string,horas:number){
 if(cerrado(periodoId)||!cursosPeriodo.leer().some(c=>c.periodoId===periodoId&&c.cursoId===cursoId)||!grados.leer().some(g=>g.id===gradoId&&g.estado==='Activo')||!cursos.leer().some(c=>c.id===cursoId&&c.estado==='Activo'&&c.gradoIds.includes(gradoId)))return 'Periodo, curso o grado no disponible.'
 if(!Number.isSafeInteger(horas)||horas<=0)return 'Ingresa un número entero positivo de horas pedagógicas semanales.'
 const cargas=new Map<string,number>()
 for(const a of carga(periodoId,cursoId,gradoId))cargas.set(a.seccionId,(cargas.get(a.seccionId)??0)+a.horasSemanales)
 if([...cargas.values()].some(n=>n>horas))return 'Las horas no pueden quedar por debajo de la carga asignada.'
 const anterior=planCursos.leer().find(p=>p.periodoId===periodoId&&p.gradoId===gradoId&&p.cursoId===cursoId)
 const nuevo={id:anterior?.id??crypto.randomUUID(),periodoId,gradoId,cursoId,horasSemanales:horas}
 if(anterior&&anterior.horasSemanales!==horas)historialPlan.guardar(xs=>[...xs,{fecha:new Date().toISOString(),antes:anterior,despues:nuevo}])
 planCursos.guardar(xs=>anterior?xs.map(p=>p.id===anterior.id?nuevo:p):[...xs,nuevo])
 return ''
}
