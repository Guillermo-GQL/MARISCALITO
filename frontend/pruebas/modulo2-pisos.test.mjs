import { test } from 'node:test'
import assert from 'node:assert/strict'
import { pisos,ubicaciones } from '../src/modulos/modulo-02/infraestructura/catalogos'
import { validarEdicionPiso,guardarEdicionPiso } from '../src/modulos/modulo-02/infraestructura/modeloPisos'
const p=()=>pisos.leer().find(f=>f.id==='A-P2')
test('Pisos: código único por pabellón, incluyendo inactivos',()=>{
 const antes=pisos.leer()
 try{
  pisos.guardar(xs=>xs.map(x=>x.id==='A-P1'?{...x,estado:'Inactivo'}:x))
  assert.ok(validarEdicionPiso('A-P2',{...p(),codigo:' p1 '}).codigo)
  assert.deepEqual(validarEdicionPiso('B-P1',{...pisos.leer().find(f=>f.id==='B-P1'),codigo:'P2'}),{})
 }finally{pisos.guardar(antes)}
})
test('Pisos: campos obligatorios y pabellón bloqueado durante edición',()=>{
 assert.ok(validarEdicionPiso('A-P2',{...p(),codigo:' '}).codigo)
 assert.ok(validarEdicionPiso('A-P2',{...p(),nombre:' '}).nombre)
 assert.ok(validarEdicionPiso('A-P2',{...p(),pabellonId:'PAB-B'}).pabellonId)
})
test('Pisos: edición conserva ID y aulas; impide desactivar con dependencias',()=>{
 const antes=pisos.leer(),us=ubicaciones.leer()
 try{
  assert.ok(guardarEdicionPiso('A-P2',{...p(),codigo:'P-QA',nombre:'Segundo nivel'}).registro)
  assert.equal(p().codigo,'P-QA')
  assert.equal(p().pabellonId,'PAB-A')
  assert.deepEqual(ubicaciones.leer(),us)
  assert.ok(validarEdicionPiso('A-P2',{...p(),estado:'Inactivo'}).estado)
  assert.ok(validarEdicionPiso('A-P2',{...p(),estado:'En mantenimiento'}).estado)
 }finally{pisos.guardar(antes)}
})
