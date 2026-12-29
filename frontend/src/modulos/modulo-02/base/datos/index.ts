/**
 * Datos compartidos del Módulo 2. Una sola fuente por entidad, relacionadas por id estable.
 * Las pantallas importan desde aquí: `import { secciones, docentes } from '../base/datos'`.
 */
export * from './tipos'
export { crearAlmacen } from './almacen'
export { periodos, periodoVigente, usePeriodoVigente } from './periodo'
export { niveles } from './niveles'
export { grados, gradoPorId } from './grados'
export { TURNOS } from './turnos'
export { aulas, aulaPorId } from './aulas'
export { secciones, nombreSeccion } from './secciones'
export { cursos, planCursos, cursosPeriodo } from './cursos'
export { especialidades, docentes, nombreDocente } from './docentes'
export { asignaciones, tutorias } from './asignaciones'
export { DIAS, horarios, bloques, programaciones, cambiosHorario, seSuperponen } from './horarios'
