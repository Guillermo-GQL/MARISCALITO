import test from 'node:test'
import assert from 'node:assert/strict'
import { fechaPermitida, limitesEscolares, errorFechasEscolares } from '../src/modulos/modulo-02/periodos/reglasFechas.ts'

test('el fin excluye el inicio y todas las fechas anteriores', () => {
  const { minimo, maximo } = limitesEscolares(2028, 'fin', '16/03/2028', '18/12/2028')
  assert.equal(minimo, '17/03/2028')
  for (const fecha of ['21/10/2027','15/03/2028','16/03/2028','01/01/2029']) assert.equal(fechaPermitida(fecha,minimo,maximo), false)
  assert.equal(fechaPermitida('17/03/2028',minimo,maximo), true)
})
test('el inicio no puede alcanzar ni superar el fin', () => {
  const { minimo,maximo } = limitesEscolares(2028,'inicio','16/03/2028','18/12/2028')
  assert.equal(maximo,'17/12/2028')
  assert.equal(fechaPermitida('18/12/2028',minimo,maximo),false)
  assert.equal(fechaPermitida('17/12/2028',minimo,maximo),true)
})
test('las fechas respetan el año y los días reales', () => {
  assert.equal(fechaPermitida('29/02/2028'),true)
  assert.equal(fechaPermitida('29/02/2027'),false)
  assert.equal(fechaPermitida('31/04/2028'),false)
  assert.ok(errorFechasEscolares(2028,'16/03/2028','21/10/2027'))
  assert.ok(errorFechasEscolares(2028,'16/03/2028','16/03/2028'))
  assert.equal(errorFechasEscolares(2028,'16/03/2028','18/12/2028'),null)
})
