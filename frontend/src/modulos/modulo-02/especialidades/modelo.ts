import { asignaciones, cursos, docentes, especialidades, periodos, crearAlmacen, type Docente, type Especialidad } from '../base/datos'

export const historialEspecialidades=crearAlmacen<{fecha:string;especialidades:Especialidad[];docentes:Docente[]}[]>([])
const normalizar=(s:string)=>s.trim().normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
export const codigoEspecialidad=(e:Especialidad)=>e.codigo??e.id
export const coincideEspecialidad=(e:Especialidad,q:string)=>normalizar(codigoEspecialidad(e)+' '+e.nombre).includes(normalizar(q))
export type EspecialidadEditable=Especialidad & {observacion?:string}

export function validarNombreEspecialidad(nombre:string,id?:string){
  if(!/^[\p{L} ]{3,100}$/u.test(nombre.trim()))return 'Nombre de especialidad: 3 a 100 letras o espacios.'
  return especialidades.leer().some(e=>e.id!==id&&normalizar(e.nombre)===normalizar(nombre))?'Ya existe una especialidad con ese nombre.':''
}
export function validarCodigoEspecialidad(codigo:string,id?:string){
  const valor=codigo.trim().toUpperCase()
  if(!/^[A-Z0-9]+(?:-[A-Z0-9]+)*$/.test(valor)||valor.length<2||valor.length>30)return 'Código obligatorio: 2 a 30 letras, números o guiones.'
  return especialidades.leer().some(e=>e.id!==id&&normalizar(codigoEspecialidad(e))===normalizar(valor))?'Ya existe una especialidad con ese código.':''
}
export function validarCompatibilidad(profesores:Docente[],catalogo:Especialidad[]){
  const abiertas=new Set(periodos.leer().filter(p=>p.estado!=='Cerrado').map(p=>p.id))
  for(const a of asignaciones.leer().filter(a=>a.estado!=='Retirada'&&abiertas.has(a.periodoId))){
    const d=profesores.find(p=>p.id===a.docenteId)
    const tenia=docentes.leer().find(p=>p.id===a.docenteId)
    const compatible=(p:Docente|undefined,es:Especialidad[])=>!!p&&es.some(e=>e.estado==='Activo'&&p.especialidadIds.includes(e.id)&&e.cursoIds.includes(a.cursoId))
    if(compatible(tenia,especialidades.leer())&&!compatible(d,catalogo))return 'El cambio dejaría una asignación vigente sin especialidad compatible.'
  }
  return ''
}
export function registrarHistorial(){
  historialEspecialidades.guardar(xs=>[...xs,{fecha:new Date().toISOString(),especialidades:structuredClone(especialidades.leer()),docentes:structuredClone(docentes.leer())}])
}
export function guardarEspecialidad(datos:{codigo:string;nombre:string;estado?:Especialidad['estado'];areaCurricular?:string;observacion?:string},id?:string){
  const anterior=especialidades.leer().find(e=>e.id===id) as EspecialidadEditable|undefined
  if(id&&!anterior)return {error:'La especialidad ya no existe.'}
  const error=validarCodigoEspecialidad(datos.codigo,id)||validarNombreEspecialidad(datos.nombre,id)
  if(error)return {error}
  const estado=datos.estado??anterior?.estado??'Activo'
  if(estado!=='Activo'&&estado!=='Inactivo')return {error:'Estado inválido.'}
  const areaCurricular=datos.areaCurricular?.trim()??anterior?.areaCurricular??datos.nombre.trim()
  if(!areaCurricular)return {error:'El área curricular no puede quedar vacía.'}
  const registro:EspecialidadEditable={...anterior,id:anterior?.id??'ESP-'+crypto.randomUUID(),codigo:datos.codigo.trim().toUpperCase(),nombre:datos.nombre.trim(),areaCurricular,estado,cursoIds:anterior?.cursoIds??[],observacion:datos.observacion?.trim()??anterior?.observacion}
  const siguientes=anterior?especialidades.leer().map(e=>e.id===id?registro:e):[...especialidades.leer(),registro]
  const problema=validarCompatibilidad(docentes.leer(),siguientes)
  if(problema)return {error:problema}
  registrarHistorial()
  especialidades.guardar(siguientes)
  return {error:'',especialidad:registro}
}
const mismosIds=(a:string[],b:string[])=>a.length===b.length&&a.every(id=>b.includes(id))
export function asignacionesDeEspecialidad(e:Especialidad,cursoIds=e.cursoIds){
  const ids=new Set(docentes.leer().filter(d=>d.especialidadIds.includes(e.id)).map(d=>d.id))
  const abiertas=new Set(periodos.leer().filter(p=>p.estado!=='Cerrado').map(p=>p.id))
  return asignaciones.leer().filter(a=>ids.has(a.docenteId)&&cursoIds.includes(a.cursoId)&&a.estado!=='Retirada'&&abiertas.has(a.periodoId))
}
/** Guarda únicamente las relaciones, sin modificar el catálogo de cursos ni su carga horaria. */
export function guardarCursosEspecialidad(id:string,cursoIds:string[],esperados?:string[]){
  const e=especialidades.leer().find(e=>e.id===id)
  if(!e)return 'La especialidad ya no existe.'
  if(esperados&&!mismosIds(e.cursoIds,esperados))return 'Las relaciones cambiaron. Cierra y vuelve a abrir la especialidad.'
  if(new Set(cursoIds).size!==cursoIds.length)return 'No se permiten relaciones duplicadas.'
  if(cursoIds.some(cid=>!cursos.leer().some(c=>c.id===cid&&(c.estado==='Activo'||e.cursoIds.includes(cid)))))return 'Selecciona cursos activos del catálogo institucional.'
  if(e.estado!=='Activo'&&cursoIds.some(cid=>!e.cursoIds.includes(cid)))return 'No se pueden añadir cursos a una especialidad inactiva.'
  const siguientes=especialidades.leer().map(x=>x.id===id?{...x,cursoIds:[...cursoIds]}:x)
  const problema=validarCompatibilidad(docentes.leer(),siguientes)
  if(problema)return problema
  if(mismosIds(e.cursoIds,cursoIds))return ''
  registrarHistorial()
  especialidades.guardar(siguientes)
  return ''
}
/** Conserva la gestión de docentes vinculados y las restricciones existentes de integridad. */
export function guardarDocentesEspecialidad(id:string,docenteIds:string[],esperados?:string[]){
  const e=especialidades.leer().find(e=>e.id===id)
  if(!e)return 'La especialidad ya no existe.'
  const actuales=docentes.leer().filter(d=>d.especialidadIds.includes(id)).map(d=>d.id)
  if(esperados&&!mismosIds(actuales,esperados))return 'Los docentes vinculados cambiaron. Cierra y vuelve a abrir la especialidad.'
  if(new Set(docenteIds).size!==docenteIds.length)return 'No se permiten docentes duplicados.'
  if(docenteIds.some(did=>!docentes.leer().some(d=>d.id===did&&(actuales.includes(did)||d.estado==='Activo'))))return 'Selecciona docentes activos registrados.'
  if(e.estado!=='Activo'&&docenteIds.some(did=>!actuales.includes(did)))return 'No se pueden añadir docentes a una especialidad inactiva.'
  const siguientes=docentes.leer().map(d=>docenteIds.includes(d.id)?d.especialidadIds.includes(id)?d:{...d,especialidadIds:[...d.especialidadIds,id]}:d.especialidadIds.includes(id)?{...d,especialidadIds:d.especialidadIds.filter(x=>x!==id)}:d)
  const problema=validarCompatibilidad(siguientes,especialidades.leer())
  if(problema)return problema
  if(siguientes.some(d=>d.estado==='Activo'&&!d.especialidadIds.length&&actuales.includes(d.id)))return 'Un docente activo debe conservar al menos una especialidad.'
  if(mismosIds(actuales,docenteIds))return ''
  registrarHistorial()
  docentes.guardar(siguientes)
  return ''
}
