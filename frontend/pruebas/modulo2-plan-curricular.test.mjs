import {test} from 'node:test'
import assert from 'node:assert/strict'
import {cursos, cursosPeriodo, planCursos, asignaciones, programaciones} from '../src/modulos/modulo-02/base/datos'
import {habilitarCurso, guardarAsignacionPlan, motivoRetiroPlan, retirarCurso, historialPlan} from '../src/modulos/modulo-02/plan-curricular/modelo'

const conDatos=fn=>{const stores=[cursos,cursosPeriodo,planCursos,asignaciones,programaciones,historialPlan];const antes=stores.map(s=>s.leer());try{fn()}finally{stores.forEach((s,i)=>s.guardar(antes[i]))}}
const datos=(extra={})=>({periodoId:'P2028',gradoId:'SEC-2',cursoId:'C-MAT',horasSemanales:5,versionCuadroHoras:'v1.2',fechaAprobacion:'2028-02-02',documentoSustento:'Plan curricular',...extra})

test('Habilitar no asigna horas ni grados; no duplica ni cambia periodos cerrados',()=>conDatos(()=>{
 assert.ok(habilitarCurso('P2025','C-MAT'))
 assert.equal(habilitarCurso('P2028','C-MAT'),'')
 assert.ok(habilitarCurso('P2028','C-MAT'))
 assert.equal(planCursos.leer().filter(p=>p.periodoId==='P2028').length,0)
}))
test('Alta: exige curso habilitado, grado compatible, horas enteras y aprobación válida',()=>conDatos(()=>{
 assert.ok(guardarAsignacionPlan(datos()))
 assert.equal(habilitarCurso('P2028','C-MAT'),'')
 for(const error of [{horasSemanales:0},{horasSemanales:1.5},{versionCuadroHoras:' '},{fechaAprobacion:'2028-02-30'},{fechaAprobacion:''},{gradoId:'NO-EXISTE'},{periodoId:'P2025'}])assert.ok(guardarAsignacionPlan(datos(error)))
 cursos.guardar(xs=>xs.map(c=>c.id==='C-MAT'?{...c,gradoIds:['SEC-1']}:c))
 assert.ok(guardarAsignacionPlan(datos()))
 cursos.guardar(xs=>xs.map(c=>c.id==='C-MAT'?{...c,gradoIds:['SEC-1','SEC-2']}:c))
 assert.equal(guardarAsignacionPlan(datos()),'')
 assert.ok(guardarAsignacionPlan(datos()))
}))
test('Edición: preserva clave, guarda sustento y registra cambios en historial',()=>conDatos(()=>{
 habilitarCurso('P2028','C-MAT');assert.equal(guardarAsignacionPlan(datos()),'')
 const original=planCursos.leer().find(p=>p.periodoId==='P2028')
 assert.ok(guardarAsignacionPlan(datos({gradoId:'SEC-1'}),original.id))
 assert.equal(guardarAsignacionPlan(datos({horasSemanales:6,versionCuadroHoras:'v1.3'}),original.id),'')
 const actual=planCursos.leer().find(p=>p.id===original.id)
 assert.equal(actual.horasSemanales,6)
 assert.equal(actual.versionCuadroHoras,'v1.3')
 assert.equal(actual.fechaAprobacion,'2028-02-02')
 assert.equal(historialPlan.leer().at(-1).antes.versionCuadroHoras,'v1.2')
}))
test('Edición y retiro bloquean cargas docentes y horarios incluso de asignación retirada',()=>conDatos(()=>{
 const original=planCursos.leer().find(p=>p.periodoId==='P2026'&&p.gradoId==='SEC-2'&&p.cursoId==='C-MAT')
 assert.ok(guardarAsignacionPlan({...datos(),...original,horasSemanales:4},original.id))
 assert.match(motivoRetiroPlan('P2026','C-MAT','SEC-2'),/horario/)
 asignaciones.guardar(xs=>xs.map(a=>a.id==='A02'?{...a,estado:'Retirada'}:a))
 assert.match(retirarCurso('P2026','C-MAT','SEC-2'),/horario/)
 programaciones.guardar(xs=>xs.filter(p=>p.asignacionId!=='A02'))
 asignaciones.guardar(xs=>xs.map(a=>a.id==='A02'?{...a,estado:'Vigente'}:a))
 assert.match(retirarCurso('P2026','C-MAT','SEC-2'),/docentes/)
}))
test('Retiro solo afecta el grado elegido y conserva catálogo, habilitación, otros grados e historial',()=>conDatos(()=>{
 const original=planCursos.leer().find(p=>p.periodoId==='P2026'&&p.gradoId==='SEC-2'&&p.cursoId==='C-ART')
 assert.equal(motivoRetiroPlan('P2026','C-ART','SEC-2'),'')
 assert.equal(retirarCurso('P2026','C-ART','SEC-2'),'')
 assert.ok(!planCursos.leer().some(p=>p.id===original.id))
 assert.ok(planCursos.leer().some(p=>p.periodoId==='P2026'&&p.gradoId==='SEC-1'&&p.cursoId==='C-ART'))
 assert.ok(cursosPeriodo.leer().some(p=>p.periodoId==='P2026'&&p.cursoId==='C-ART'))
 assert.ok(cursos.leer().some(c=>c.id==='C-ART'))
 assert.equal(historialPlan.leer().at(-1).antes.id,original.id)
 assert.equal(historialPlan.leer().at(-1).despues,null)
 assert.ok(retirarCurso('P2025','C-ART','SEC-2'))
}))
