import { DIAS, periodos, secciones, horarios, bloques, programaciones, asignaciones, aulas, docentes, cursos, planCursos, seSuperponen, type Bloque, type Horario, type Programacion, type DiaSemana } from '../../base/datos'
export interface Solicitud { periodoId:string; seccionId:string; dia:DiaSemana; inicio:string; fin:string; asignacionId:string; aulaId:string; editarId?:string }
export type Cruce = { tipo:'Docente'|'Salón'|'Sección'; bloque:Bloque; programacion?:Programacion; seccionId:string }
export const franjas = [['08:00','08:45'],['08:45','09:30'],['09:45','10:30'],['10:30','11:15'],['11:30','12:15']] as const
export const minutos = (h:string) => Number(h.slice(0,2))*60+Number(h.slice(3,5))
export const idNuevo = (p:string) => `${p}-${crypto.randomUUID()}`
export function rangoValido(s:Pick<Solicitud,'dia'|'inicio'|'fin'>) { return DIAS.includes(s.dia) && /^([01]\d|2[0-3]):[0-5]\d$/.test(s.inicio) && /^([01]\d|2[0-3]):[0-5]\d$/.test(s.fin) && minutos(s.inicio)<minutos(s.fin) }
export function comprobar(s:Solicitud) {
 const errores:string[]=[]; const cruces:Cruce[]=[]
 const periodo=periodos.leer().find(p=>p.id===s.periodoId); const sec=secciones.leer().find(x=>x.id===s.seccionId&&x.periodoId===s.periodoId)
 const asign=asignaciones.leer().find(x=>x.id===s.asignacionId); const aula=aulas.leer().find(x=>x.id===s.aulaId)
 const h=horarios.leer().find(x=>x.periodoId===s.periodoId&&x.seccionId===s.seccionId)
 const previa=programaciones.leer().find(p=>p.id===s.editarId); const bloquePrevio=bloques.leer().find(b=>b.id===previa?.bloqueId)
 if(!periodo||periodo.estado==='Cerrado') errores.push('Periodo cerrado o inexistente: solo consulta.')
 if(!sec||sec.estado!=='Abierta') errores.push('Selecciona una sección abierta.')
 if(h?.estado==='Inactivo') errores.push('El horario está inactivo.')
 if(!rangoValido(s)) errores.push('Selecciona un día y una franja válidos.')
 if(s.editarId&&(!previa||!bloquePrevio)) errores.push('La programación original ya no existe.')
 if(bloquePrevio){const origen=horarios.leer().find(x=>x.id===bloquePrevio.horarioId);if(!origen||origen.periodoId!==s.periodoId||origen.estado==='Inactivo'||periodos.leer().find(p=>p.id===origen.periodoId)?.estado==='Cerrado') errores.push('No se permite modificar un bloque inactivo o de otro periodo.');if(rangoValido(s)&&minutos(s.fin)-minutos(s.inicio)!==minutos(bloquePrevio.fin)-minutos(bloquePrevio.inicio)) errores.push('El cambio autorizado debe conservar la duración del bloque.')}
 if(!asign||asign.estado!=='Vigente'||asign.periodoId!==s.periodoId||asign.seccionId!==s.seccionId) errores.push('Selecciona una asignación docente vigente de la sección.')
 if(asign&&(!docentes.leer().some(d=>d.id===asign.docenteId&&d.estado==='Activo')||!cursos.leer().some(c=>c.id===asign.cursoId&&c.estado==='Activo'))) errores.push('El docente o curso no está activo.')
 if(!aula||aula.estado!=='Activo'||!aula.aforoAprobado||(sec?.matriculados??0)>aula.aforo) errores.push('Selecciona un salón activo con aforo aprobado y suficiente.')
 if(asign&&sec&&rangoValido(s)) {
  const plan=planCursos.leer().find(p=>p.periodoId===s.periodoId&&p.gradoId===sec.gradoId&&p.cursoId===asign.cursoId)
  if(!plan) errores.push('El curso no está en el plan curricular.')
  else { const otros=programaciones.leer().filter(p=>p.id!==s.editarId).filter(p=>{const a=asignaciones.leer().find(a=>a.id===p.asignacionId);return a?.periodoId===s.periodoId&&a.seccionId===s.seccionId&&a.cursoId===asign.cursoId}); const carga=otros.reduce((n,p)=>{const b=bloques.leer().find(b=>b.id===p.bloqueId);return n+(b?(minutos(b.fin)-minutos(b.inicio))/45:0)},0)+(minutos(s.fin)-minutos(s.inicio))/45; if(carga>plan.horasSemanales||carga>asign.horasSemanales) errores.push('La programación supera las horas pedagógicas asignadas o del plan.') }
 }
 for(const b of bloques.leer()) { const hh=horarios.leer().find(x=>x.id===b.horarioId); if(!hh||hh.periodoId!==s.periodoId||hh.estado==='Inactivo'||b.id===bloquePrevio?.id||!seSuperponen(s,b))continue
  const p=programaciones.leer().find(x=>x.bloqueId===b.id); const a=asignaciones.leer().find(x=>x.id===p?.asignacionId); const c={bloque:b,programacion:p,seccionId:hh.seccionId}
  if(hh.seccionId===s.seccionId && (p||b.inicio!==s.inicio||b.fin!==s.fin)) cruces.push({tipo:'Sección',...c})
  if(p&&a&&asign&&a.docenteId===asign.docenteId) cruces.push({tipo:'Docente',...c})
  if(p&&p.aulaId===s.aulaId) cruces.push({tipo:'Salón',...c})
 }
 return {errores,cruces,valido:!errores.length&&!cruces.length}
}
export function guardarSolicitud(s:Solicitud, autorizado=false) {
 const v=comprobar(s); if(s.editarId&&!autorizado){v.errores.push('El cambio requiere autorización documentada.');v.valido=false;} if(!v.valido) return {...v,id:undefined}
 let h=horarios.leer().find(h=>h.periodoId===s.periodoId&&h.seccionId===s.seccionId)
 if(!h){h={id:idNuevo('H'),periodoId:s.periodoId,seccionId:s.seccionId,estado:'Borrador'};horarios.guardar(xs=>[...xs,h!])}
 const previo=programaciones.leer().find(p=>p.id===s.editarId); const antiguo=bloques.leer().find(b=>b.id===previo?.bloqueId)
 const libre=bloques.leer().find(b=>b.horarioId===h!.id&&b.dia===s.dia&&b.inicio===s.inicio&&b.fin===s.fin&&!programaciones.leer().some(p=>p.bloqueId===b.id))
 const b:Bloque={id:libre?.id??antiguo?.id??idNuevo('B'),horarioId:h.id,dia:s.dia,inicio:s.inicio,fin:s.fin}
 bloques.guardar(xs=>[...xs.filter(x=>x.id!==b.id&&x.id!==antiguo?.id),b])
 const p:Programacion={id:previo?.id??idNuevo('P'),bloqueId:b.id,asignacionId:s.asignacionId,aulaId:s.aulaId}
 programaciones.guardar(xs=>[...xs.filter(x=>x.id!==p.id),p]);return {...v,id:p.id}
}
export function solicitudDe(p:Programacion):Solicitud|undefined { const b=bloques.leer().find(b=>b.id===p.bloqueId);const h=horarios.leer().find(h=>h.id===b?.horarioId);if(!b||!h)return;return {periodoId:h.periodoId,seccionId:h.seccionId,dia:b.dia,inicio:b.inicio,fin:b.fin,asignacionId:p.asignacionId,aulaId:p.aulaId,editarId:p.id} }
export function conflictosHorario(h:Horario) {return programaciones.leer().flatMap(p=>{const s=solicitudDe(p);return s&&s.periodoId===h.periodoId&&s.seccionId===h.seccionId?comprobar(s).cruces:[]})}
export function alternativas(s:Solicitud) {return DIAS.map(dia=>franjas.map<Solicitud>(([inicio,fin])=>({...s,dia,inicio,fin})).find(a=>comprobar(a).valido)).filter((x):x is Solicitud=>!!x)}
export function horasPorCurso(h:Horario) {
 const sec=secciones.leer().find(s=>s.id===h.seccionId&&s.periodoId===h.periodoId)
 const plan=planCursos.leer().filter(p=>p.periodoId===h.periodoId&&p.gradoId===sec?.gradoId&&p.horasSemanales>0)
 return plan.map(p=>({cursoId:p.cursoId,aprobadas:p.horasSemanales,programadas:programaciones.leer().reduce((n,x)=>{const b=bloques.leer().find(b=>b.id===x.bloqueId&&b.horarioId===h.id);const a=asignaciones.leer().find(a=>a.id===x.asignacionId&&a.cursoId===p.cursoId);return n+(b&&a?(minutos(b.fin)-minutos(b.inicio))/45:0)},0)}))
}
export function publicarHorario(h:Horario) { const carga=horasPorCurso(h);if(!carga.length||carga.some(c=>c.aprobadas!==c.programadas))return false; const ps=programaciones.leer().filter(p=>bloques.leer().some(b=>b.id===p.bloqueId&&b.horarioId===h.id));if(!ps.length||ps.some(p=>{const s=solicitudDe(p);return !s||!comprobar(s).valido}))return false;horarios.guardar(xs=>xs.map(x=>x.id===h.id?{...x,estado:'Publicado'}:x));return true }
export const parametros = (s:Solicitud):Record<string,string>=>Object.fromEntries(Object.entries(s).filter(([,v])=>v!==undefined))
