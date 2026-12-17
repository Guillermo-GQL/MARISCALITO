/**
 * Datos compartidos del Portal de Dirección (Módulo 3). Una sola fuente por entidad.
 * Se importan así: `import { casos, seccionesVacantes } from '../base/datos'`.
 * Cada almacén tiene leer(), guardar(valor) y el hook usar(). Los cambios viven en memoria.
 */
export * from './tipos'
export { crearAlmacen } from './almacen'
export { prevision, planificacion, totalesPrevision } from './planificacion'
export { cronograma, seccionesVacantes, propuestasApertura, casos, casoPorCodigo, resumenPorGrado, pendientesDireccion, INDICADORES_PANEL } from './casos'

/** Periodo lectivo de la demostración. */
export const PERIODO_M3 = 2027
