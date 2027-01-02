import { asignaciones, cursos, cursosPeriodo, especialidades, grados, niveles, periodos, planCursos, type Curso, type Grado } from '../base/datos'
import { historialPlan } from '../plan-curricular/modelo'

export type DatosCursoCatalogo = Pick<Curso,'codigo'|'nombre'|'tipo'|'nivelId'|'gradoIds'|'estado'>
const normalizar=(texto:string)=>texto.normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase()

export function filtrarCursos<T extends Curso>(lista:T[], filtro:{busqueda:string;grado:string;tipo:string}):T[]{
 const q=normalizar(filtro.busqueda)
 return lista.filter(c=>(!q||normalizar(c.codigo).includes(q)||normalizar(c.nombre).includes(q))&&
  (!filtro.grado||c.gradoIds.includes(filtro.grado))&&(!filtro.tipo||c.tipo===filtro.tipo))
}

export function textoGradosCurso(curso:Curso, lista:Grado[]){
 const delNivel=lista.filter(g=>g.nivelId===curso.nivelId).sort((a,b)=>a.numero-b.numero)
 const seleccionados=delNivel.filter(g=>curso.gradoIds.includes(g.id))
 if(seleccionados.length&&seleccionados.length===delNivel.length&&seleccionados.length>1)
  return 'Todos ('+seleccionados[0].corto+' a '+seleccionados.at(-1)!.corto+')'
 return seleccionados.map(g=>g.corto).join(', ')||'—'
}

export function validarCatalogoCurso(codigo:string,nombre:string,gradoIds:string[],nivelId:string,id?:string){
 codigo=codigo.trim().toUpperCase();nombre=nombre.trim()
 if(!/^[A-Z0-9-]{2,10}$/.test(codigo))return 'Código: 2 a 10 caracteres (letras, números y guion).'
 if(!/^[\p{L}\d ,.'’()\-]{3,100}$/u.test(nombre)||!/[\p{L}]/u.test(nombre))return 'Nombre: 3 a 100 caracteres válidos.'
 if(cursos.leer().some(c=>c.id!==id&&(c.codigo.trim().toUpperCase()===codigo||normalizar(c.nombre)===normalizar(nombre))))return 'Ya existe un curso con ese código o nombre.'
 if(!niveles.leer().some(n=>n.id===nivelId&&n.estado==='Activo'))return 'Selecciona un nivel activo.'
 if(!gradoIds.length||!gradoIds.every(id=>grados.leer().some(g=>g.id===id&&g.estado==='Activo'&&g.nivelId===nivelId)))return 'Selecciona únicamente grados activos del nivel.'
 return ''
}

function referenciasCurso(id:string,soloVigentes=false){
 const vigente=(periodoId:string)=>!soloVigentes||periodos.leer().some(p=>p.id===periodoId&&p.estado!=='Cerrado')
 const referencias:string[]=[]
 if(planCursos.leer().some(p=>p.cursoId===id&&vigente(p.periodoId))||cursosPeriodo.leer().some(p=>p.cursoId===id&&vigente(p.periodoId)))referencias.push('planes curriculares o periodos habilitados')
 if(asignaciones.leer().some(a=>a.cursoId===id&&vigente(a.periodoId)&&(!soloVigentes||a.estado!=='Retirada')))referencias.push('asignaciones docentes')
 if(especialidades.leer().some(e=>e.cursoIds.includes(id)&&(!soloVigentes||e.estado==='Activo')))referencias.push('especialidades')
 if(!soloVigentes&&historialPlan.leer().some(h=>h.antes.cursoId===id||h.despues?.cursoId===id))referencias.push('historial curricular')
 return referencias
}

export function motivoEliminacionCurso(id:string){
 if(!cursos.leer().some(c=>c.id===id))return 'El curso ya no existe.'
 const refs=referenciasCurso(id)
 return refs.length?'No se puede eliminar el curso: tiene vínculos con '+refs.join(', ')+'.':''
}

export function eliminarCursoCatalogo(id:string){
 const error=motivoEliminacionCurso(id)
 if(error)return error
 cursos.guardar(xs=>xs.filter(c=>c.id!==id))
 return ''
}

export function guardarCursoCatalogo(f:DatosCursoCatalogo,id?:string):{error:string;curso?:Curso}{
 const existente=id?cursos.leer().find(c=>c.id===id):undefined
 if(id&&!existente)return {error:'El curso ya no existe.'}
 const codigo=f.codigo.trim().toUpperCase(),nombre=f.nombre.trim(),gradoIds=[...new Set(f.gradoIds)]
 const error=validarCatalogoCurso(codigo,nombre,gradoIds,f.nivelId,id)
 if(error)return {error}
 if(!['Área curricular','Taller'].includes(f.tipo)||!['Activo','Inactivo'].includes(f.estado))return {error:'Selecciona un tipo y un estado válidos.'}
 if(existente&&planCursos.leer().some(p=>p.cursoId===id&&!gradoIds.includes(p.gradoId)))return {error:'Retira primero el curso de los planes que utilizan los grados que quieres quitar.'}
 if(existente&&f.estado==='Inactivo'&&existente.estado==='Activo'){
  const refs=referenciasCurso(existente.id,true)
  if(refs.length)return {error:'No se puede inactivar el curso mientras esté vinculado a '+refs.join(', ')+'.'}
 }
 const curso:Curso={...existente,...f,codigo,nombre,gradoIds,id:existente?.id??'C-'+crypto.randomUUID()}
 cursos.guardar(xs=>existente?xs.map(c=>c.id===curso.id?curso:c):[...xs,curso])
 return {error:'',curso}
}
