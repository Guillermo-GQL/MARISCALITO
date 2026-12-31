import { test } from 'node:test'
import assert from 'node:assert/strict'
import { aulas, secciones } from '../src/modulos/modulo-02/base/datos'
import { detalles, detalleDe, guardarSalon, formularioDeSalon } from '../src/modulos/modulo-02/infraestructura/datos'
import { cambiosCapacidad, maximoDe, ubicaciones } from '../src/modulos/modulo-02/infraestructura/catalogos'
import { edicionDeAula, guardarEdicionAula, guardarVinculoAula } from '../src/modulos/modulo-02/infraestructura/modeloAulas'
const a=id=>aulas.leer().find(x=>x.id===id)
const s=id=>secciones.leer().find(x=>x.id===id)
const f=(id='A-201')=>edicionDeAula(a(id))
const vinculo=(seccionId='2A',maximo='30',extra={})=>({periodoId:'P2026',seccionId,maximo,motivo:'',referencia:'',responsable:'',...extra})
const conDatos=fn=>{
 const stores=[aulas,secciones,detalles,ubicaciones,cambiosCapacidad],original=stores.map(x=>x.leer())
 try{fn()}finally{stores.forEach((x,i)=>x.guardar(original[i]))}
}
test('Aulas: edición conserva ID, matrícula y máximo; registra accesibilidad y sustento',()=>conDatos(()=>{
 const antes=s('2A').matriculados
 const r=guardarEdicionAula('A-201',{...f(),codigo:'QA-201',capacidad:'34',fechaVerificacion:'2026-01-15',accesibilidad:'Puerta amplia',recorridoAccesible:'Rampa',apoyos:'Primera fila'})
 assert.ok(r.aula)
 assert.equal(a('A-201').codigo,'QA-201')
 assert.equal(a('A-201').aforo,34)
 assert.equal(s('2A').matriculados,antes)
 assert.equal(maximoDe(s('2A')),30)
 assert.equal(detalleDe(a('A-201')).fechaVerificacion,'2026-01-15')
 assert.equal(detalleDe(a('A-201')).accesibilidad,'Puerta amplia')
 assert.equal(detalleDe(a('A-201')).recorridoAccesible,'Rampa')
 assert.equal(detalleDe(a('A-201')).apoyos,'Primera fila')
 assert.equal(detalleDe(a('A-201')).generales+detalleDe(a('A-201')).reservas,34)
 const nuevo=guardarSalon({...formularioDeSalon(a('A-201')),codigo:'A-201',nombre:'Registro QA'})
 assert.notEqual(nuevo.id,'A-201')
 assert.equal(s('2A').aulaId,'A-201')
}))
test('Aulas: código duplicado, fecha inválida, aforo insuficiente, reserva, turno y estado bloqueados',()=>{
 assert.ok(guardarEdicionAula('A-201',{...f(),codigo:'a-101'}).errores.codigo)
 assert.ok(guardarEdicionAula('A-201',{...f(),fechaVerificacion:'2026-02-30'}).errores.fechaVerificacion)
 assert.ok(guardarEdicionAula('A-201',{...f(),capacidad:'29'}).errores.capacidad)
 assert.ok(guardarEdicionAula('A-201',{...f(),reservas:'1'}).errores.reservas)
 assert.ok(guardarEdicionAula('A-201',{...f(),turno:'Tarde'}).errores.turno)
 assert.ok(guardarEdicionAula('A-201',{...f(),estado:'Inactivo'}).errores.estado)
})
test('Aulas: aumento del aforo físico no eleva el máximo implícito',()=>conDatos(()=>{
 assert.equal(maximoDe(s('1A')),15)
 assert.ok(guardarEdicionAula('A-101',{...f('A-101'),capacidad:'18'}).aula)
 assert.equal(maximoDe(s('1A')),15)
 assert.ok(guardarEdicionAula('A-101',{...f('A-101'),capacidad:'14'}).errores.capacidad)
}))
test('Vincular: matrícula M3 intacta, límites, autorización y no duplicidad',()=>conDatos(()=>{
 assert.ok(guardarVinculoAula('A-201',vinculo('2A','25')))
 assert.ok(guardarVinculoAula('A-201',vinculo('2A','33')))
 assert.ok(guardarVinculoAula('A-201',vinculo('2A','31')))
 assert.equal(guardarVinculoAula('A-201',vinculo('2A','31',{motivo:'Ajuste',referencia:'DIR-QA',responsable:'Dirección',evidencia:{fechaAutorizacion:'2026-03-20',seguridad:true,accesibilidad:true,mobiliario:true}})),null)
 assert.equal(s('2A').matriculados,26)
 assert.equal(maximoDe(s('2A')),31)
 assert.ok(guardarVinculoAula('A-201',vinculo('2B','15')))
 assert.ok(guardarVinculoAula('A-402',vinculo('2B','15')))
 assert.ok(guardarVinculoAula('A-201',vinculo('2A','30',{periodoId:'P2025'})))
}))
test('Vincular: reasigna sección disponible sin cambiar matrícula ni estado; no altera horarios',()=>conDatos(()=>{
 aulas.guardar(xs=>[...xs,{...a('A-201'),id:'QA-LIBRE',codigo:'QA-LIBRE',nombre:'Aula libre QA'}])
 ubicaciones.guardar(xs=>({...xs,'QA-LIBRE':'A-P2'}))
 assert.match(guardarVinculoAula('QA-LIBRE',vinculo('2A','30')),/bloques programados/)
 const anterior=s('2B')
 assert.equal(guardarVinculoAula('QA-LIBRE',vinculo('2B','15')),null)
 assert.equal(s('2B').aulaId,'QA-LIBRE')
 assert.equal(s('2B').matriculados,anterior.matriculados)
 assert.equal(s('2B').estado,anterior.estado)
 assert.equal(maximoDe(s('2B')),15)
 assert.equal(guardarVinculoAula('QA-LIBRE',vinculo('2B','15')),null)
}))
