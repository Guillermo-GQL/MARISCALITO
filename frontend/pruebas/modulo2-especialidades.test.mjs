import {test} from 'node:test'
import assert from 'node:assert/strict'
import {asignaciones,cursos,docentes,especialidades} from '../src/modulos/modulo-02/base/datos'
import {asignacionesDeEspecialidad,codigoEspecialidad,coincideEspecialidad,guardarCursosEspecialidad,guardarDocentesEspecialidad,guardarEspecialidad,historialEspecialidades} from '../src/modulos/modulo-02/especialidades/modelo'
const conDatos=fn=>{const stores=[asignaciones,cursos,docentes,especialidades,historialEspecialidades],antes=stores.map(s=>s.leer());try{fn()}finally{stores.forEach((s,i)=>s.guardar(antes[i]))}}
test('Catálogo: búsqueda por código o nombre y alta con código único',()=>conDatos(()=>{
 const original=especialidades.leer()[0]
 assert.ok(coincideEspecialidad(original,codigoEspecialidad(original).toLowerCase()))
 assert.ok(coincideEspecialidad(original,'matematica'))
 assert.ok(guardarEspecialidad({codigo:'',nombre:'Inglés'}).error)
 assert.ok(guardarEspecialidad({codigo:codigoEspecialidad(original).toLowerCase(),nombre:'Inglés'}).error)
 assert.ok(guardarEspecialidad({codigo:'ESP-QA',nombre:'matematica'}).error)
 const r=guardarEspecialidad({codigo:'esp-05',nombre:'Inglés'})
 assert.ok(r.especialidad);assert.equal(codigoEspecialidad(r.especialidad),'ESP-05')
 assert.equal(r.especialidad.estado,'Activo');assert.equal(r.especialidad.areaCurricular,'Inglés')
 assert.deepEqual(r.especialidad.cursoIds,[])
 assert.equal(historialEspecialidades.leer().length,1)
}))
test('Edición de código y nombre conserva el ID, cursos y docentes; bloquea inactivación incompatible',()=>conDatos(()=>{
 const e=especialidades.leer().find(e=>e.id==='ESP-MAT')
 const antes=docentes.leer()
 assert.ok(guardarEspecialidad({codigo:'ESP-QA',nombre:'Matemática aplicada',estado:'Inactivo'},e.id).error)
 const r=guardarEspecialidad({codigo:'ESP-QA',nombre:'Matemática aplicada'},e.id)
 assert.ok(r.especialidad);assert.equal(r.especialidad.id,e.id)
 assert.deepEqual(r.especialidad.cursoIds,e.cursoIds);assert.deepEqual(docentes.leer(),antes)
}))
test('Relacionar: agrega cursos activos, rechaza duplicados y no modifica el catálogo',()=>conDatos(()=>{
 const e=especialidades.leer().find(e=>e.id==='ESP-MAT'),cat=cursos.leer()
 assert.ok(guardarCursosEspecialidad(e.id,['C-MAT','C-MAT']))
 assert.ok(guardarCursosEspecialidad(e.id,['C-MAT','no-existe']))
 cursos.guardar(xs=>xs.map(c=>c.id==='C-ART'?{...c,estado:'Inactivo'}:c))
 assert.ok(guardarCursosEspecialidad(e.id,['C-MAT','C-ART']))
 cursos.guardar(cat)
 assert.equal(guardarCursosEspecialidad(e.id,['C-MAT','C-ART'],e.cursoIds),'')
 assert.deepEqual(cursos.leer(),cat);assert.deepEqual(especialidades.leer().find(x=>x.id===e.id).cursoIds,['C-MAT','C-ART'])
 assert.ok(guardarCursosEspecialidad(e.id,['C-MAT'],e.cursoIds))
}))
test('Retiro: bloquea pérdida de compatibilidad, permite curso sin dependencias y conserva el historial',()=>conDatos(()=>{
 const e=especialidades.leer().find(e=>e.id==='ESP-MAT')
 assert.ok(asignacionesDeEspecialidad(e).length>0)
 assert.match(guardarCursosEspecialidad(e.id,[]),/asignación vigente/)
 assert.equal(guardarCursosEspecialidad(e.id,['C-MAT','C-ART']),'')
 assert.equal(guardarCursosEspecialidad(e.id,['C-MAT']),'')
 assert.ok(cursos.leer().some(c=>c.id==='C-ART'))
 assert.deepEqual(historialEspecialidades.leer().at(-1).especialidades.find(x=>x.id===e.id).cursoIds,['C-MAT','C-ART'])
}))
test('Docentes vinculados: sin duplicados, sin pérdida de compatibilidad y sin quitar la última especialidad activa',()=>conDatos(()=>{
 const e=especialidades.leer().find(e=>e.id==='ESP-MAT'),originales=docentes.leer().filter(d=>d.especialidadIds.includes(e.id)).map(d=>d.id)
 assert.ok(guardarDocentesEspecialidad(e.id,[...originales,originales[0]]))
 assert.ok(guardarDocentesEspecialidad(e.id,originales.filter(id=>id!=='D01')))
 assert.equal(guardarDocentesEspecialidad(e.id,[...originales,'D02'],originales),'')
 assert.ok(docentes.leer().find(d=>d.id==='D02').especialidadIds.includes(e.id))
 assert.equal(guardarDocentesEspecialidad(e.id,originales,[...originales,'D02']),'')
}))
test('Retiro permitido si otra especialidad mantiene la compatibilidad docente',()=>conDatos(()=>{
 const e=especialidades.leer().find(e=>e.id==='ESP-MAT')
 const alternativa=guardarEspecialidad({codigo:'ESP-QA',nombre:'Matemática avanzada'}).especialidad
 assert.equal(guardarCursosEspecialidad(alternativa.id,['C-MAT']),'')
 const ids=docentes.leer().filter(d=>d.especialidadIds.includes(e.id)).map(d=>d.id)
 assert.equal(guardarDocentesEspecialidad(alternativa.id,ids),'')
 assert.equal(guardarCursosEspecialidad(e.id,[]),'')
 assert.ok(cursos.leer().some(c=>c.id==='C-MAT'))
 assert.ok(asignaciones.leer().some(a=>a.cursoId==='C-MAT'))
}))
