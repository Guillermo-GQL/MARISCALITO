import { test } from 'node:test'
import assert from 'node:assert/strict'
import { pabellones,pisos,ubicaciones } from '../src/modulos/modulo-02/infraestructura/catalogos'
import { validarPabellon,guardarPabellon } from '../src/modulos/modulo-02/infraestructura/modeloPabellones'
const original=()=>pabellones.leer().find(p=>p.id==='PAB-A')
const datos={codigo:'PAB-QA',nombre:'Pabellón QA',estado:'Operativo',descripcion:''}
test('Pabellones: campos obligatorios y código único sin distinguir mayúsculas',()=>{
 assert.ok(validarPabellon({...datos,codigo:' '}).codigo)
 assert.ok(validarPabellon({...datos,nombre:' '}).nombre)
 assert.ok(validarPabellon({...datos,codigo:' pab-a '}).codigo)
})
test('Pabellones: edición conserva identificador y las dependencias físicas',()=>{
 const antes=pabellones.leer(),fs=pisos.leer(),us=ubicaciones.leer()
 try{
  const p=original()
  assert.ok(guardarPabellon({...p,codigo:'PAB-QA',descripcion:'Editado'},p.id).registro)
  assert.equal(original().codigo,'PAB-QA')
  assert.deepEqual(pisos.leer(),fs)
  assert.deepEqual(ubicaciones.leer(),us)
  assert.ok(validarPabellon({...p,estado:'Inactivo'},p.id).estado)
  assert.ok(validarPabellon({...p,estado:'En mantenimiento'},p.id).estado)
 }finally{pabellones.guardar(antes)}
})
test('Pabellones: alta, estado y código duplicado incluso si el registro está inactivo',()=>{
 const antes=pabellones.leer()
 try{
  const r=guardarPabellon({...datos,codigo:' pab-qa ',estado:'Inactivo'})
  assert.equal(r.registro.codigo,'PAB-QA')
  assert.equal(r.registro.estado,'Inactivo')
  assert.ok(validarPabellon(datos).codigo)
  assert.deepEqual(validarPabellon({...datos,estado:'Operativo'},r.registro.id),{})
  assert.ok(guardarPabellon({...datos,estado:'Operativo'},r.registro.id).registro)
 }finally{pabellones.guardar(antes)}
})
