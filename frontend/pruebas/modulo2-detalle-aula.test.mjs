import {test} from 'node:test'
import assert from 'node:assert/strict'
import {aulas,secciones,periodos} from '../src/modulos/modulo-02/base/datos'
import {ajustarCapacidad,cambiosCapacidad,maximoDe} from '../src/modulos/modulo-02/infraestructura/catalogos'
import {capacidadDeDetalle,guardarAjusteAula,seccionesParaAjuste,validarAjusteAula} from '../src/modulos/modulo-02/infraestructura/modeloDetalleAula'
import {guardarVinculoAula} from '../src/modulos/modulo-02/infraestructura/modeloAulas'
const aula=id=>aulas.leer().find(a=>a.id===id)
const sec=id=>secciones.leer().find(s=>s.id===id)
const autorizacion={fechaAutorizacion:'2026-03-20',seguridad:true,accesibilidad:true,mobiliario:true}
const f=(maximo='31',extra={})=>({periodoId:'P2026',seccionId:'2A',maximo,motivo:'Ajuste demo',referencia:'DIR-QA',responsable:'Dirección',evidencia:autorizacion,...extra})
const conDatos=fn=>{const stores=[aulas,secciones,periodos,cambiosCapacidad],antes=stores.map(x=>x.leer());try{fn()}finally{stores.forEach((x,i)=>x.guardar(antes[i]))}}
test('Detalle A-201: aforo 32, máximo 30, matrícula 26, vacantes 4; sin datos no inventa cero',()=>{
 assert.deepEqual(capacidadDeDetalle(aula('A-201'),sec('2A')),{aforo:32,maximo:30,matriculados:26,vacantes:4,minimo:26})
 assert.equal(capacidadDeDetalle(aula('A-201'),sec('2A'),31).vacantes,5)
 assert.equal(capacidadDeDetalle(aula('A-202'),sec('2B')).matriculados,undefined)
 assert.equal(capacidadDeDetalle(aula('A-202'),sec('2B')).vacantes,undefined)
 assert.equal(capacidadDeDetalle(aula('A-201')).vacantes,undefined)
})
test('Ajuste: exige vínculo, periodo abierto, matrícula conocida y límites; no reasigna sección',()=>{
 assert.deepEqual(seccionesParaAjuste(aula('A-201'),'P2026').map(s=>s.id),['2A'])
 assert.ok(validarAjusteAula('A-201',f('25')))
 assert.ok(validarAjusteAula('A-201',f('33')))
 assert.ok(validarAjusteAula('A-201',f('30.5')))
 assert.ok(validarAjusteAula('A-201',f('30')))
 assert.ok(validarAjusteAula('A-201',f('31',{seccionId:'2B'})))
 assert.ok(validarAjusteAula('A-201',f('31',{periodoId:'P2025'})))
 assert.ok(validarAjusteAula('A-202',f('14',{seccionId:'2B'})))
 assert.ok(validarAjusteAula('A-402',f('15',{seccionId:'4B'})))
})
test('Ajuste: autorización y tres verificaciones realmente obligatorias, incluso desde Vincular',()=>{
 for(const extra of [{motivo:''},{referencia:''},{responsable:''},{evidencia:undefined},{evidencia:{...autorizacion,fechaAutorizacion:'2026-02-30'}},
   ...['seguridad','accesibilidad','mobiliario'].map(k=>({evidencia:{...autorizacion,[k]:false}}))]){
   assert.ok(validarAjusteAula('A-201',f('31',extra)))
   assert.ok(guardarAjusteAula('A-201',f('31',extra)))
   assert.ok(guardarVinculoAula('A-201',f('31',extra)))
 }
 assert.ok(ajustarCapacidad('2A','P2026',31,'Ajuste','DIR','Dirección'))
 assert.equal(maximoDe(sec('2A')),30)
})
test('Ajuste válido guarda la evidencia en el historial sin modificar datos M3 ni aforo',()=>conDatos(()=>{
 assert.equal(guardarAjusteAula('A-201',f()),null)
 assert.equal(aula('A-201').aforo,32)
 assert.equal(sec('2A').matriculados,26)
 assert.equal(sec('2A').reserva,2)
 assert.equal(sec('2A').aulaId,'A-201')
 assert.equal(maximoDe(sec('2A')),31)
 assert.equal(capacidadDeDetalle(aula('A-201'),sec('2A')).vacantes,5)
 const h=cambiosCapacidad.leer().at(-1)
 assert.deepEqual(h.evidencia,autorizacion)
 assert.equal(h.antes,30)
 assert.equal(h.despues,31)
 assert.equal(guardarAjusteAula('A-201',f('29',{motivo:'',referencia:'',responsable:'',evidencia:undefined})),null)
 assert.equal(sec('2A').matriculados,26)
 assert.equal(maximoDe(sec('2A')),29)
}))
