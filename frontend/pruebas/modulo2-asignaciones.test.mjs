import {test} from 'node:test'
import assert from 'node:assert/strict'
import {asignaciones,docentes,especialidades,cursos,cursosPeriodo,planCursos,periodos,secciones,programaciones,bloques} from '../src/modulos/modulo-02/base/datos'
import {cursosCompatibles,desdeAsignacion,finalizarAsignacion,guardarAsignacion,revisarAsignacion} from '../src/modulos/modulo-02/asignaciones/modelo'
const conDatos=fn=>{const stores=[asignaciones,docentes,especialidades,cursos,cursosPeriodo,planCursos,periodos,secciones,programaciones,bloques],antes=stores.map(s=>s.leer());try{fn()}finally{stores.forEach((s,i)=>s.guardar(antes[i]))}}
const datos=(extra={})=>({periodoId:'P2026',docenteId:'D01',cursoId:'C-MAT',seccionId:'3A',horasSemanales:5,observacion:'',...extra})
test('Alta: docente compatible, periodo vigente, curso habilitado, plan y sección abierta',()=>conDatos(()=>{
 assert.ok(cursosCompatibles('D01').some(c=>c.id==='C-MAT'))
 assert.ok(!cursosCompatibles('D01').some(c=>c.id==='C-COM'))
 assert.ok(!guardarAsignacion(datos({cursoId:'C-COM'})).asignacion)
 assert.ok(!guardarAsignacion(datos({seccionId:'2B'})).asignacion)
 assert.ok(!guardarAsignacion(datos({periodoId:'P2027'})).asignacion)
 cursosPeriodo.guardar(xs=>xs.filter(r=>!(r.periodoId==='P2026'&&r.cursoId==='C-MAT')))
 assert.ok(!guardarAsignacion(datos()).asignacion)
 cursosPeriodo.guardar(xs=>[...xs,{periodoId:'P2026',cursoId:'C-MAT'}])
 assert.ok(guardarAsignacion(datos()).asignacion)
}))
test('Horas: entero positivo y suma por sección y curso no supera el plan',()=>conDatos(()=>{
 for(const h of [0,-1,1.5,6,Infinity])assert.ok(!guardarAsignacion(datos({horasSemanales:h})).asignacion)
 assert.ok(guardarAsignacion(datos({horasSemanales:3})).asignacion)
 const b=datos({docenteId:'D05',horasSemanales:3})
 assert.equal(revisarAsignacion(b).horasPendientes,2)
 assert.ok(!guardarAsignacion(b).asignacion)
 assert.ok(guardarAsignacion({...b,horasSemanales:2}).asignacion)
}))
test('Unicidad: no duplica periodo, docente, curso y sección; editar mantiene identificador',()=>conDatos(()=>{
 const r=guardarAsignacion(datos({horasSemanales:2}))
 assert.ok(r.asignacion)
 assert.ok(!guardarAsignacion(datos({horasSemanales:1})).asignacion)
 const e=guardarAsignacion(datos({horasSemanales:4}),r.asignacion.id)
 assert.equal(e.asignacion.id,r.asignacion.id)
 assert.equal(asignaciones.leer().filter(a=>a.id===r.asignacion.id).length,1)
}))
test('Referencia curricular: recupera versión, fecha y horas del plan, sin modificarlo',()=>conDatos(()=>{
 planCursos.guardar(xs=>xs.map(p=>p.periodoId==='P2026'&&p.gradoId==='SEC-3'&&p.cursoId==='C-MAT'?{...p,versionCuadroHoras:'v1.2',fechaAprobacion:'2026-02-02'}:p))
 const antes=planCursos.leer(),horarios=programaciones.leer()
 const v=revisarAsignacion(datos())
 assert.equal(v.plan.versionCuadroHoras,'v1.2');assert.equal(v.plan.fechaAprobacion,'2026-02-02');assert.equal(v.horasPlan,5)
 assert.ok(guardarAsignacion(datos()).asignacion)
 assert.deepEqual(planCursos.leer(),antes);assert.deepEqual(programaciones.leer(),horarios)
}))
test('Edición programada: bloquea cambios de identidad y reducción bajo horas programadas',()=>conDatos(()=>{
 const a=asignaciones.leer().find(a=>a.id==='A02'),b=desdeAsignacion(a)
 assert.ok(!guardarAsignacion({...b,docenteId:'D05'},a.id).asignacion)
 programaciones.guardar(xs=>[...xs,...[1,2].map(n=>({id:'QA-P'+n,bloqueId:'H-2A-B2',asignacionId:a.id,aulaId:'A-201'}))])
 assert.equal(revisarAsignacion(b,a.id).horasProgramadas,3)
 assert.ok(!guardarAsignacion({...b,horasSemanales:2},a.id).asignacion)
 assert.ok(guardarAsignacion({...b,horasSemanales:4},a.id).asignacion)
 assert.match(finalizarAsignacion(a.id),/bloques programados/)
}))
test('Periodo original cerrado y retirada: solo consulta aunque se envíe otra identidad válida',()=>conDatos(()=>{
 const original={id:'QA-CERRADA',...datos({periodoId:'P2025'}),estado:'Vigente'}
 asignaciones.guardar(xs=>[...xs,original])
 assert.ok(!guardarAsignacion(datos(),original.id).asignacion)
 const a=guardarAsignacion(datos()).asignacion
 assert.equal(finalizarAsignacion(a.id),'')
 assert.equal(asignaciones.leer().find(x=>x.id===a.id).estado,'Retirada')
 assert.ok(!guardarAsignacion(datos(),a.id).asignacion)
}))
