import {test} from 'node:test'
import assert from 'node:assert/strict'
import {cursos,grados,planCursos,cursosPeriodo,asignaciones,especialidades} from '../src/modulos/modulo-02/base/datos'
import {historialPlan} from '../src/modulos/modulo-02/plan-curricular/modelo'
import {filtrarCursos,textoGradosCurso,guardarCursoCatalogo,eliminarCursoCatalogo,validarCatalogoCurso} from '../src/modulos/modulo-02/cursos/modelo'

const conDatos=fn=>{const stores=[cursos,planCursos,cursosPeriodo,asignaciones,especialidades,historialPlan];const antes=stores.map(s=>s.leer());try{fn()}finally{stores.forEach((s,i)=>s.guardar(antes[i]))}}
const nuevo=(extra={})=>({codigo:'QA-01',nombre:'Curso de prueba',tipo:'Taller',nivelId:'SEC',gradoIds:['SEC-1','SEC-2'],estado:'Activo',...extra})

test('Catálogo: muestra todos los registros y combina búsqueda por código o nombre con filtros',()=>{
 const base=cursos.leer(),f={busqueda:'',grado:'',tipo:''}
 assert.equal(filtrarCursos(base,f).length,10)
 assert.deepEqual(filtrarCursos(base,{...f,busqueda:'matematica'}).map(c=>c.id),['C-MAT'])
 assert.deepEqual(filtrarCursos(base,{...f,busqueda:'  mat  ',grado:'SEC-1',tipo:'Área curricular'}).map(c=>c.id),['C-MAT'])
 assert.equal(filtrarCursos(base,{...f,busqueda:'mat',tipo:'Taller'}).length,0)
 assert.match(textoGradosCurso(base[0],grados.leer()),/^Todos/)
 assert.equal(textoGradosCurso({...base[0],gradoIds:['SEC-2','SEC-4']},grados.leer()),'2.º, 4.º')
})
test('RF-12: registro, duplicados, campos y grados; nombres con puntuación válidos',()=>conDatos(()=>{
 const r=guardarCursoCatalogo(nuevo())
 assert.ok(r.curso)
 assert.equal(r.curso.tipo,'Taller')
 assert.ok(guardarCursoCatalogo(nuevo({codigo:'qa-01',nombre:'Otro curso'})).error)
 assert.ok(guardarCursoCatalogo(nuevo({codigo:'QA-02',nombre:'CURSO DE PRUEBA'})).error)
 assert.ok(guardarCursoCatalogo(nuevo({codigo:'',nombre:''})).error)
 assert.ok(guardarCursoCatalogo(nuevo({codigo:'QA-02',nombre:'Otro curso',gradoIds:[]})).error)
 assert.ok(guardarCursoCatalogo(nuevo({codigo:'QA-02',nombre:'Otro curso',nivelId:'NO-EXISTE'})).error)
 const dpc=cursos.leer().find(c=>c.id==='C-DPC')
 assert.equal(validarCatalogoCurso(dpc.codigo,dpc.nombre,dpc.gradoIds,dpc.nivelId,dpc.id),'')
 assert.equal(guardarCursoCatalogo(dpc,dpc.id).error,'')
}))
test('Editar: preserva el identificador y los vínculos en planes, asignaciones y especialidades',()=>conDatos(()=>{
 const c=cursos.leer().find(c=>c.id==='C-MAT')
 const planes=planCursos.leer(),asig=asignaciones.leer(),esp=especialidades.leer()
 assert.ok(guardarCursoCatalogo({...c,gradoIds:['SEC-1']},c.id).error)
 assert.ok(guardarCursoCatalogo({...c,estado:'Inactivo'},c.id).error)
 const r=guardarCursoCatalogo({...c,codigo:'CUR-QA',nombre:'Matemática de prueba'},c.id)
 assert.equal(r.error,'')
 assert.equal(r.curso.id,'C-MAT')
 assert.deepEqual(planCursos.leer(),planes)
 assert.deepEqual(asignaciones.leer(),asig)
 assert.deepEqual(especialidades.leer(),esp)
}))
test('Eliminar: bloquea los cursos vinculados y conserva historial; permite los independientes',()=>conDatos(()=>{
 assert.ok(eliminarCursoCatalogo('C-MAT'))
 assert.ok(cursos.leer().some(c=>c.id==='C-MAT'))
 const r=guardarCursoCatalogo(nuevo())
 assert.ok(r.curso)
 const id=r.curso.id
 assert.equal(guardarCursoCatalogo({...r.curso,estado:'Inactivo'},id).error,'')
 assert.equal(cursos.leer().find(c=>c.id===id).estado,'Inactivo')
 assert.equal(eliminarCursoCatalogo(id),'')
 assert.ok(!cursos.leer().some(c=>c.id===id))
}))
test('Eliminación: bloquea referencias de especialidad, habilitación e historial aunque no exista plan actual',()=>conDatos(()=>{
 const c=guardarCursoCatalogo(nuevo()).curso
 especialidades.guardar(xs=>[...xs,{id:'QA-ESP',nombre:'QA',areaCurricular:'QA',cursoIds:[c.id],estado:'Inactivo'}])
 assert.match(eliminarCursoCatalogo(c.id),/especialidades/)
 especialidades.guardar(xs=>xs.filter(e=>e.id!=='QA-ESP'))
 cursosPeriodo.guardar(xs=>[...xs,{periodoId:'P2025',cursoId:c.id}])
 assert.match(eliminarCursoCatalogo(c.id),/periodos habilitados/)
 cursosPeriodo.guardar(xs=>xs.filter(p=>p.cursoId!==c.id))
 historialPlan.guardar(xs=>[...xs,{fecha:'2026-01-01',antes:{id:'QA',periodoId:'P2025',gradoId:'SEC-1',cursoId:c.id,horasSemanales:1},despues:null}])
 assert.match(eliminarCursoCatalogo(c.id),/historial curricular/)
}))
