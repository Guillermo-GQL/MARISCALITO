/**
 * Datos compartidos del Portal de padres y apoderados (Módulo 3). Una sola fuente por entidad.
 * Se importan así: `import { hijos, hijoPorId } from '../base/datos'`.
 * Cada almacén tiene leer(), guardar(valor) y el hook usar(). Los cambios viven en memoria.
 */
export * from './tipos'
export { crearAlmacen } from './almacen'
export { apoderado, procesoMatricula, hijos, hijoPorId, vinculaciones, vinculacionPorId, avisosInicio } from './familia'
