import { test } from 'node:test'
import assert from 'node:assert/strict'
import { validarGrado } from '../src/modulos/modulo-02/estructura-academica/modeloGrados.ts'
const niveles = [{ id: 'SEC', nombre: 'Secundaria', estado: 'Activo' }]
const grado = { id: 'SEC-1', codigo: 'SEC-01', numero: 1, corto: '1.º', denominacion: 'Primero de secundaria', nivelId: 'SEC', estado: 'Inactivo', actualizado: '' }
const valido = { nivelId: 'SEC', orden: '2', codigo: 'SEC-02', denominacion: 'Segundo de secundaria' }
test('RF-09 permite registrar un grado oficial que no exista', () => {
  assert.deepEqual(validarGrado(valido, [grado], niveles), {})
})
test('RF-09 bloquea duplicados incluso si están inactivos', () => {
  const e = validarGrado({nivelId:'SEC',orden:'1',codigo:'sec-01',denominacion:' primero  de secundaria '},[grado],niveles)
  assert.ok(e.codigo); assert.ok(e.orden); assert.ok(e.denominacion)
})
test('RF-09 restringe nivel, orden y denominación', () => {
  assert.ok(validarGrado({...valido,nivelId:'PRI'},[],niveles).nivelId)
  for (const orden of ['','0','6','1.5']) assert.ok(validarGrado({...valido,orden},[],niveles).orden)
  assert.ok(validarGrado({...valido,denominacion:'Segundo de primaria'},[],niveles).denominacion)
  assert.ok(validarGrado({...valido,codigo:'?'},[],niveles).codigo)
  assert.ok(validarGrado(valido,[],[{...niveles[0],estado:'Inactivo'}]).nivelId)
})
test('RF-09 permite editar el propio registro sin detectar un duplicado', () => {
  assert.deepEqual(validarGrado({nivelId:'SEC',orden:'1',codigo:'SEC-01',denominacion:'Primero de secundaria'},[grado],niveles,'SEC-1'),{})
})
