import { test } from 'node:test'
import assert from 'node:assert/strict'
import { aulas, secciones, horarios } from '../src/modulos/modulo-02/base/datos'
import { ajustarCapacidad, maximoDe, ubicacionDe } from '../src/modulos/modulo-02/infraestructura/catalogos'
import { vacantesDeAula } from '../src/modulos/modulo-02/infraestructura/datos'
import { bloqueosDeApertura, registrarAprobacion, abrirSeccion } from '../src/modulos/modulo-02/estructura-academica/datos'
import { publicarHorario } from '../src/modulos/modulo-02/horarios/estructura/modelo'
import { filasDelPeriodo } from '../src/modulos/modulo-02/reportes/datos'
const sec=()=>secciones.leer().find(s=>s.id==='2A')
test('Aforo, máximo y matrícula son independientes; ajuste autorizado',()=>{
 assert.equal(ubicacionDe('A-201').piso?.codigo,'P2')
 assert.equal(aulas.leer().find(a=>a.id==='A-201')?.aforo,32)
 assert.equal(maximoDe(sec()),30)
 assert.equal(vacantesDeAula('A-201'),4)
 assert.ok(ajustarCapacidad('2A','P2026',25,'','',''))
 assert.ok(ajustarCapacidad('2A','P2026',35,'','',''))
 assert.ok(ajustarCapacidad('2A','P2026',31,'','',''))
 assert.equal(ajustarCapacidad('2A','P2026',31,'Ajuste demo','RES-DEMO','Dirección'),null)
 assert.equal(sec().matriculados,26)
 assert.equal(vacantesDeAula('A-201'),5)
 assert.equal(filasDelPeriodo('P2026').find(s=>s.id==='2A')?.vacantes,5)
})
test('apertura bloqueada sin mínimo confirmado, demanda y recursos',()=>{
 const s=secciones.leer().find(s=>s.id==='2B')
 assert.ok(bloqueosDeApertura(s).length)
 assert.ok(registrarAprobacion(s,{aprobada:true}))
 assert.ok(abrirSeccion(s))
 assert.equal(s.estado,'Propuesta')
})
test('horario incompleto no puede publicarse',()=>{
 const h=horarios.leer().find(h=>h.id==='H-2A')
 assert.equal(publicarHorario(h),false)
 assert.equal(horarios.leer().find(x=>x.id===h.id)?.estado,'Borrador')
})
