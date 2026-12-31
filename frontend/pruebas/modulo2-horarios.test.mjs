import { test } from 'node:test'
import assert from 'node:assert/strict'
import { horarios, bloques, programaciones, planCursos, cambiosHorario } from '../src/modulos/modulo-02/base/datos'
import { comprobar, guardarSolicitud, revisarHorario, publicarHorario, cambiarEstadoHorario, franjas, recreo } from '../src/modulos/modulo-02/horarios/estructura/modelo'
const h=()=>horarios.leer().find(x=>x.id==='H-2A')
const solicitud={periodoId:'P2026',seccionId:'2A',dia:'Viernes',inicio:'08:00',fin:'08:45',asignacionId:'A02',aulaId:'A-201'}
test('RF-18: franjas pedagógicas y recreo, rechazo de fecha inversa y duración inválida',()=>{
 assert.deepEqual(franjas[2],['09:30','10:15'])
 assert.deepEqual(recreo,{inicio:'10:15',fin:'10:35'})
 assert.ok(comprobar({...solicitud,inicio:'10:00',fin:'10:45'}).errores.some(e=>e.includes('recreo')))
 assert.ok(comprobar({...solicitud,fin:'07:50'}).errores.length)
 assert.ok(comprobar({...solicitud,fin:'08:30'}).errores.some(e=>e.includes('45 minutos')))
})
test('RF-18: detecta superposición parcial de docente, aula y sección',()=>{
 const v=comprobar({...solicitud,dia:'Lunes'})
 for(const tipo of ['Docente','Salón','Sección'])assert.ok(v.cruces.some(c=>c.tipo===tipo))
 assert.equal(v.valido,false)
})
test('RF-18: resumen del plan y activación bloqueada cuando faltan horas o existen cruces',()=>{
 const v=revisarHorario(h())
 assert.equal(v.aprobadas,30)
 assert.equal(v.programadas,2)
 assert.ok(v.cruces.Docente)
 assert.equal(v.valido,false)
 assert.equal(publicarHorario(h()),false)
})
test('RF-18: guarda bloque válido, activa solo con carga completa y exige historial para desactivar',()=>{
 const hs=horarios.leer(),bs=bloques.leer(),ps=programaciones.leer(),cs=planCursos.leer(),hist=cambiosHorario.leer()
 try{
  bloques.guardar(xs=>xs.filter(b=>b.horarioId!=='H-2A'))
  programaciones.guardar(xs=>xs.filter(p=>!bs.some(b=>b.id===p.bloqueId&&b.horarioId==='H-2A')))
  planCursos.guardar(xs=>[...xs.filter(x=>!(x.periodoId==='P2026'&&x.gradoId==='SEC-2')),{id:'QA-PC',periodoId:'P2026',gradoId:'SEC-2',cursoId:'C-MAT',horasSemanales:1}])
  assert.equal(guardarSolicitud(solicitud).valido,true)
  assert.equal(revisarHorario(h()).valido,true)
  assert.equal(publicarHorario(h()),true)
  assert.equal(h().estado,'Publicado')
  assert.equal(guardarSolicitud({...solicitud,dia:'Jueves'}).valido,false)
  assert.ok(cambiarEstadoHorario(h().id,'Inactivo','','Coordinación','RES-DEMO'))
  assert.equal(h().estado,'Publicado')
  assert.equal(cambiarEstadoHorario(h().id,'Inactivo','Ajuste curricular autorizado','Coordinación','RES-DEMO'),null)
  assert.equal(h().estado,'Inactivo')
  assert.equal(cambiosHorario.leer().at(-1).tipo,'Estado')
  assert.equal(cambiosHorario.leer().at(-1).seccionId,'2A')
  assert.equal(publicarHorario(h()),false)
  assert.equal(cambiarEstadoHorario(h().id,'Borrador','Corrección curricular autorizada','Coordinación','RES-DEMO'),null)
  assert.equal(h().estado,'Borrador')
 }finally{horarios.guardar(hs);bloques.guardar(bs);programaciones.guardar(ps);planCursos.guardar(cs);cambiosHorario.guardar(hist)}
})
