import { asignaciones, cursos, docentes, especialidades, periodos, crearAlmacen, type Docente, type Especialidad } from '../base/datos'
export const historialEspecialidades=crearAlmacen<{fecha:string;especialidades:Especialidad[];docentes:Docente[]}[]>([])
const normalizar=(s:string)=>s.trim().normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
export function validarNombreEspecialidad(nombre:string,id?:string){
  if(!/^[\p{L} ]{3,100}$/u.test(nombre.trim()))return 'Nombre de especialidad: 3 a 100 letras o espacios.'
  return especialidades.leer().some(e=>e.id!==id&&normalizar(e.nombre)===normalizar(nombre))?'Ya existe una especialidad con ese nombre.':''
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
