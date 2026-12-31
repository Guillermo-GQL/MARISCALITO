import { test } from 'node:test'
import assert from 'node:assert/strict'
import { secciones, aulas } from '../src/modulos/modulo-02/base/datos'
import { codigoSeccion, guardarSeccion, validarSeccion, solicitudesUnicas, registrarAprobacion, aprobaciones, historialEvaluaciones, abrirSeccion } from '../src/modulos/modulo-02/estructura-academica/datos'
import { demandaM3, demandaConsumida } from '../src/modulos/modulo-02/estructura-academica/demandaM3'
const actual=()=>secciones.leer().find(s=>s.id==='2B')
const datos={periodoId:'P2027',gradoId:'SEC-2',letra:'A',turno:'Mañana',aulaId:'A-201',maximo:'30'}
test('RF-10: código visible incluye grado, letra y año sin cambiar el ID',()=>{
 assert.equal(codigoSeccion(actual()),'SEC-02-B')
 assert.equal(codigoSeccion(actual(),2026),'SEC-02-B-26')
})
test('RF-10: propuesta por periodo; bloquea duplicados incluso inactivos y doble aula',()=>{
 const antes=secciones.leer()
 try{
  const nueva=guardarSeccion(datos)
  assert.equal(nueva.estado,'Propuesta')
  assert.equal(nueva.solicitudes,0)
  assert.ok(validarSeccion({...datos,letra:'C'}).aulaId)
  secciones.guardar(xs=>xs.map(s=>s.id===nueva.id?{...s,estado:'Inactiva'}:s))
  assert.ok(validarSeccion(datos).letra)
  assert.ok(validarSeccion({...datos,letra:'C',turno:'Tarde'}).turno)
  assert.ok(validarSeccion({...datos,letra:'C',maximo:'35'}).maximo)
 }finally{secciones.guardar(antes)}
})
test('RF-10: bajo demanda mínima guarda evaluación pendiente, pero no abre',()=>{
 const ant=aprobaciones.leer(),hist=historialEvaluaciones.leer()
 try{
  assert.equal(solicitudesUnicas(actual()),8)
  assert.equal(registrarAprobacion(actual(),{aprobada:false,decision:'Pendiente',fechaEvaluacion:'2026-03-26'}),null)
  assert.equal(actual().estado,'Propuesta')
  assert.ok(abrirSeccion(actual()))
  assert.ok(registrarAprobacion(actual(),{aprobada:true,decision:'Aprobada',fecha:'2026-03-26',documento:'RES-DEMO',responsable:'Dirección',minimoConfirmado:true,mobiliario:true,docentes:true}))
 }finally{aprobaciones.guardar(ant);historialEvaluaciones.guardar(hist)}
})
test('RF-10: exige recursos y apertura válida; las solicitudes no son matrícula',()=>{
 const ant=secciones.leer(),dem=demandaM3.leer(),con=demandaConsumida.leer(),ap=aprobaciones.leer(),hist=historialEvaluaciones.leer(),salones=aulas.leer()
 try{
  const s=actual()
  demandaM3.guardar([...dem,...Array.from({length:5},(_,i)=>({id:'QA-'+i,estudianteId:'QA-'+i,periodoId:s.periodoId,gradoId:s.gradoId,seccionId:s.id,estado:'En espera'}))])
  assert.equal(solicitudesUnicas(s),13)
  const b={aprobada:true,decision:'Aprobada',fecha:'2026-03-26',documento:'RES-DEMO',responsable:'Dirección',minimoConfirmado:true,mobiliario:true,docentes:true}
  assert.ok(registrarAprobacion(s,{...b,docentes:false}))
  assert.ok(registrarAprobacion(s,{...b,decision:'Pendiente'}))
  aulas.guardar(xs=>xs.map(a=>a.id===s.aulaId?{...a,aforoAprobado:false}:a))
  assert.ok(registrarAprobacion(s,b))
  aulas.guardar(salones)
  assert.equal(registrarAprobacion(s,b),null)
  assert.equal(abrirSeccion(s),null)
  assert.equal(actual().estado,'Abierta')
  assert.equal(actual().matriculados,s.matriculados)
  assert.equal(actual().solicitudes,13)
 }finally{secciones.guardar(ant);demandaM3.guardar(dem);demandaConsumida.guardar(con);aprobaciones.guardar(ap);historialEvaluaciones.guardar(hist);aulas.guardar(salones)}
})
