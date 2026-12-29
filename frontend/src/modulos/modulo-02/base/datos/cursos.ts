import { crearAlmacen } from './almacen'
import type { Curso, PlanCurso } from './tipos'

const TODOS = ['SEC-1', 'SEC-2', 'SEC-3', 'SEC-4', 'SEC-5']
const curso = (codigo: string, nombre: string, tipo: Curso['tipo'] = 'Área curricular'): Curso =>
  ({ id: 'C-' + codigo, codigo, nombre, tipo, nivelId: 'SEC', gradoIds: TODOS, estado: 'Activo' })

/** Fuente única del catálogo de cursos (Panel: 10 cursos habilitados). Datos de demostración. */
export const cursos = crearAlmacen<Curso[]>([
  curso('MAT', 'Matemática'),
  curso('COM', 'Comunicación'),
  curso('ING', 'Inglés'),
  curso('ART', 'Arte y Cultura'),
  curso('CSO', 'Ciencias Sociales'),
  curso('DPC', 'Desarrollo Personal, Ciudadanía y Cívica'),
  curso('EFI', 'Educación Física'),
  curso('REL', 'Educación Religiosa'),
  curso('CYT', 'Ciencia y Tecnología'),
  curso('EPT', 'Educación para el Trabajo'),
])

const HORAS: Record<string, number> = { MAT: 5, COM: 5, ING: 2, ART: 2, CSO: 3, DPC: 3, EFI: 2, REL: 1, CYT: 4, EPT: 3 }

/** Plan de cursos por periodo y grado. 2026 tiene el plan completo; 2027 solo 1.º (para probar planes distintos). */
export const planCursos = crearAlmacen<PlanCurso[]>([
  ...TODOS.flatMap(gradoId => Object.entries(HORAS).map(([codigo, horas]) =>
    ({ id: `PC-2026-${gradoId}-${codigo}`, periodoId: 'P2026', gradoId, cursoId: 'C-' + codigo, horasSemanales: horas }))),
  ...Object.entries(HORAS).map(([codigo, horas]) =>
    ({ id: `PC-2027-SEC-1-${codigo}`, periodoId: 'P2027', gradoId: 'SEC-1', cursoId: 'C-' + codigo, horasSemanales: horas })),
])

/** Cursos habilitados en el periodo, independientemente de sus asignaciones a grados. */
export const cursosPeriodo=crearAlmacen<{periodoId:string;cursoId:string}[]>(
 [...new Map(planCursos.leer().map(p=>[p.periodoId+'|'+p.cursoId,{periodoId:p.periodoId,cursoId:p.cursoId}])).values()]
)
