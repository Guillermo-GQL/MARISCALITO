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
 assert.equal(ajustarCapacidad('2A','P2026',31,'Ajuste demo','RES-DEMO','Dirección',{fechaAutorizacion:'2026-03-20',seguridad:true,accesibilidad:true,mobiliario:true}),null)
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

import { validarSalon, opcionesDistribucion, distribuirEstudiante } from '../src/modulos/modulo-02/infraestructura/datos'
import { validarSeccion, solicitudesUnicas } from '../src/modulos/modulo-02/estructura-academica/datos'
import { demandaM3, solicitudesPara } from '../src/modulos/modulo-02/estructura-academica/demandaM3'
import { documentoValido, guardarDocente } from '../src/modulos/modulo-02/docentes/modelo'
import { validarNombreEspecialidad } from '../src/modulos/modulo-02/especialidades/modelo'
import { validarCatalogoCurso } from '../src/modulos/modulo-02/cursos/modelo'
import { cursos, docentes, especialidades, grados, periodos } from '../src/modulos/modulo-02/base/datos'

test('RF-11: reservas, documento, entidad y turno mañana obligatorios',()=>{
 const f={codigo:'QA-01',nombre:'Aula QA',pisoId:'A-P1',capacidad:'15',turno:'Mañana',reservas:'2',estado:'Activo',documento:'RES-DEMO',entidad:'Defensa Civil'}
 assert.deepEqual(validarSalon(f),{})
 for(const reservas of ['0','1','16','2.5'])assert.ok(validarSalon({...f,reservas}).reservas)
 assert.ok(validarSalon({...f,documento:''}).documento)
 assert.ok(validarSalon({...f,entidad:''}).entidad)
 assert.ok(validarSalon({...f,turno:'Tarde'}).turno)
 assert.equal(opcionesDistribucion(15)[0].valor,'2')
 const antes=sec().matriculados
 assert.match(distribuirEstudiante('A-201','EST-QA'),/Módulo 3/)
 assert.equal(sec().matriculados,antes)
})
test('RF-10: una sola demanda por estudiante y sección; turno mañana',()=>{
 const s=secciones.leer().find(x=>x.id==='2B')
 assert.equal(solicitudesUnicas(s),8)
 assert.equal(solicitudesPara(s,[...demandaM3.leer(),{...demandaM3.leer()[0],id:'DUP'}]).length,8)
 assert.ok(validarSeccion({periodoId:'P2026',gradoId:'SEC-2',letra:'B',turno:'Tarde',aulaId:'A-202',maximo:'15'},s.id).turno)
 const original=demandaM3.leer()
 try{
  demandaM3.guardar([...original,...Array.from({length:5},(_,i)=>({id:'QA-'+i,estudianteId:'QA-'+i,periodoId:s.periodoId,gradoId:s.gradoId,seccionId:s.id,estado:'En espera'}))])
  assert.equal(solicitudesUnicas(s),13)
  const aprobacion={aprobada:true,fecha:'2026-03-12',documento:'RES-DEMO',responsable:'Dirección',minimoConfirmado:true,mobiliario:true,docentes:true}
  assert.equal(registrarAprobacion(s,aprobacion),null)
  assert.equal(abrirSeccion(s),null)
  assert.equal(secciones.leer().find(x=>x.id===s.id).estado,'Abierta')
  assert.equal(solicitudesPara({...s,id:'2C'},demandaM3.leer().map(x=>({...x,seccionId:'2C'}))).length,0)
 }finally{demandaM3.guardar(original);secciones.guardar(xs=>xs.map(x=>x.id===s.id?s:x))}
})
test('RF-12: código, nombre único y grados activos',()=>{
 const c=cursos.leer()[0],g=grados.leer().find(x=>x.estado==='Activo')
 assert.ok(validarCatalogoCurso('QAB',c.nombre,[g.id],g.nivelId))
 assert.ok(validarCatalogoCurso('?', 'Curso QA',[g.id],g.nivelId))
 assert.ok(validarCatalogoCurso('QAB','Curso QA',[],g.nivelId))
 assert.equal(validarCatalogoCurso('QAB','Curso QA',[g.id],g.nivelId),'')
})
test('RF-14: documentos y datos de contacto requeridos',()=>{
 assert.ok(documentoValido('DNI','12345678'))
 assert.ok(!documentoValido('DNI','1234567'))
 assert.ok(documentoValido('Pasaporte','QATEST123'))
 assert.ok(documentoValido('Carné de extranjería','QA123'))
 assert.ok(!documentoValido('Pasaporte','1234567890123'))
 const id=especialidades.leer().find(e=>e.estado==='Activo').id
 const b={tipoDocumento:'Pasaporte',dni:'QATEST123',nombres:'Docente',apellidos:'Prueba',correo:'qa@example.test',celular:'987654321',condicion:'Contratado',especialidadIds:[id],estado:'Activo'}
 assert.ok(guardarDocente({...b,celular:''},'P2026').errores.length)
 const antes=docentes.leer()
 try{
  assert.ok(guardarDocente(b,'P2026').docente)
  assert.ok(guardarDocente(b,'P2026').errores.length)
 }finally{docentes.guardar(antes)}
})
test('RF-15: especialidades únicas y nombre válido',()=>{
 assert.ok(validarNombreEspecialidad(especialidades.leer()[0].nombre))
 assert.ok(validarNombreEspecialidad('A1'))
 assert.equal(validarNombreEspecialidad('Especialidad de Prueba QA'),'')
})

import { habilitarCurso, guardarHorasPlan, retirarCurso } from '../src/modulos/modulo-02/plan-curricular/modelo'
import { planCursos, cursosPeriodo } from '../src/modulos/modulo-02/base/datos'
test('RF-13: habilitar periodo, asignar grado, retirar grado sin quitar curso del periodo',()=>{
 const p='P2028',c=cursos.leer()[0].id,g=grados.leer()[0].id
 const antes=planCursos.leer(),hab=cursosPeriodo.leer()
 try{
  assert.ok(guardarHorasPlan(p,g,c,5))
  assert.equal(habilitarCurso(p,c),'')
  assert.ok(habilitarCurso(p,c))
  assert.ok(guardarHorasPlan(p,g,c,0))
  assert.equal(guardarHorasPlan(p,g,c,5),'')
  assert.equal(guardarHorasPlan(p,g,c,6),'')
  assert.equal(planCursos.leer().filter(x=>x.periodoId===p&&x.gradoId===g&&x.cursoId===c).length,1)
  assert.equal(retirarCurso(p,c,g),'')
  assert.ok(cursosPeriodo.leer().some(x=>x.periodoId===p&&x.cursoId===c))
  assert.equal(retirarCurso(p,c),'')
 }finally{planCursos.guardar(antes);cursosPeriodo.guardar(hab)}
})
