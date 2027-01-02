import {test} from 'node:test'
import assert from 'node:assert/strict'
import {docentes,asignaciones,especialidades} from '../src/modulos/modulo-02/base/datos'
import {consultarPersonasM1,registrarDocenteM1,guardarDocente,codigoDocente,docenteDePersona,documentoOculto,celularOculto,historialDocente,coincideBusqueda} from '../src/modulos/modulo-02/docentes/modelo'
const clave='mariscalito.m1.usuarios.v1'
const persona=(id,dni,extra={})=>({id,dni,nombres:'María',apellidos:'Prueba',correo:'qa@example.invalid',telefono:'987654321',codigo:'INST-'+id,rol:'Docente',usuario:'qa'+id,eventos:[],...extra})
const conDatos=fn=>{const stores=[docentes,asignaciones,especialidades,historialDocente],antes=stores.map(s=>s.leer()),old=globalThis.localStorage
 const mapa=new Map();globalThis.localStorage={getItem:k=>mapa.get(k)??null,setItem:(k,v)=>mapa.set(k,String(v))}
 try{fn(mapa)}finally{stores.forEach((s,i)=>s.guardar(antes[i]));if(old===undefined)delete globalThis.localStorage;else globalThis.localStorage=old}}
test('Consulta M1: excluye eliminados y estudiantes; busca por código y nombre',()=>conDatos(m=>{
 m.set(clave,JSON.stringify([persona('1','12345678'),persona('2','87654321',{rol:'Estudiante'}),persona('3','11111111',{eliminado:true})]))
 const r=consultarPersonasM1();assert.equal(r.error,'');assert.deepEqual(r.personas.map(p=>p.id),['1'])
 assert.ok(coincideBusqueda([r.personas[0].nombres,r.personas[0].codigo],'maria'))
 assert.ok(coincideBusqueda([r.personas[0].codigo],'inst-1'))
}))
test('Alta: condición obligatoria, requiere M1, no crea cuenta, asigna código y bloquea duplicados',()=>conDatos(m=>{
 const p=persona('1','12345678');const raw=JSON.stringify([p]);m.set(clave,raw)
 assert.ok(registrarDocenteM1('inexistente','Nombrado','P2026').errores.length)
 assert.ok(registrarDocenteM1('1','','P2026').errores.length)
 assert.ok(registrarDocenteM1('1','Nombrado','P2025').errores.length)
 const r=registrarDocenteM1('1','Nombrado','P2026')
 assert.ok(r.docente);assert.equal(r.docente.personaId,p.id);assert.equal(r.docente.dni,p.dni)
 assert.equal(codigoDocente(r.docente),'DOC-006');assert.deepEqual(r.docente.especialidadIds,[])
 assert.equal(m.get(clave),raw);assert.ok(docenteDePersona(p));assert.ok(registrarDocenteM1('1','Contratado','P2026').errores.length)
 assert.equal(historialDocente.leer().at(-1).antes,null)
}))
test('Bloquea alta manual, manipulación de identidad y registro de DNI ya existente',()=>conDatos(m=>{
 const p=persona('1','12345678'),duplicada=persona('2',docentes.leer()[0].dni)
 m.set(clave,JSON.stringify([p,duplicada]))
 const b={tipoDocumento:'DNI',dni:p.dni,nombres:p.nombres,apellidos:p.apellidos,correo:p.correo,celular:p.telefono,condicion:'Nombrado',especialidadIds:[],estado:'Activo'}
 assert.ok(guardarDocente(b,'P2026').errores.length)
 assert.ok(guardarDocente({...b,personaId:'1',nombres:'Otra persona'},'P2026').errores.length)
 assert.ok(guardarDocente({...b,personaId:'1',correo:'otro@example.invalid'},'P2026').errores.length)
 assert.ok(registrarDocenteM1('2','Nombrado','P2026').errores.length)
}))
test('Edición: conserva identidad, bloquea cambios incompatibles y permite condición laboral',()=>conDatos(()=>{
 const d=docentes.leer()[0]
 assert.ok(guardarDocente({...d,nombres:'Nombre alterado'},'P2026',d.id).errores.length)
 assert.ok(guardarDocente({...d,celular:'912345678'},'P2026',d.id).errores.length)
 assert.ok(guardarDocente({...d,estado:'Inactivo'},'P2026',d.id).errores.length)
 assert.ok(guardarDocente({...d,especialidadIds:[]},'P2026',d.id).errores.length)
 const r=guardarDocente({...d,condicion:'Contratado'},'P2026',d.id)
 assert.ok(r.docente);assert.equal(r.docente.id,d.id);assert.equal(historialDocente.leer().at(-1).antes.condicion,d.condicion)
}))
test('Protección de documento y celular; contacto ausente solo se hereda de M1',()=>conDatos(m=>{
 assert.equal(documentoOculto('12345678'),'DNI ****5678')
 assert.equal(celularOculto('+51 999 000 001'),'9****01')
 assert.equal(celularOculto(''),'Sin dato')
 m.set(clave,JSON.stringify([persona('1','12345678',{telefono:''})]))
 const r=registrarDocenteM1('1','Contratado','P2026');assert.ok(r.docente);assert.equal(r.docente.celular,'')
}))
test('Si M1 no está disponible, informa error y no crea registros',()=>conDatos(m=>{
 m.set(clave,'{malformado')
 assert.ok(consultarPersonasM1().error)
 assert.ok(registrarDocenteM1('1','Nombrado','P2026').errores.length)
}))
