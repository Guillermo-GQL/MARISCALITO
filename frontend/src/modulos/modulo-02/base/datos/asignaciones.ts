import { crearAlmacen } from './almacen'
import type { Asignacion, Tutoria } from './tipos'

/** Fuente única de asignaciones docentes del periodo 2026 (datos de demostración). */
export const asignaciones = crearAlmacen<Asignacion[]>([
  { id: 'A01', periodoId: 'P2026', docenteId: 'D01', cursoId: 'C-MAT', seccionId: '1A', horasSemanales: 5, estado: 'Vigente' },
  { id: 'A02', periodoId: 'P2026', docenteId: 'D01', cursoId: 'C-MAT', seccionId: '2A', horasSemanales: 5, estado: 'Vigente' },
  { id: 'A03', periodoId: 'P2026', docenteId: 'D02', cursoId: 'C-COM', seccionId: '1A', horasSemanales: 5, estado: 'Vigente' },
  { id: 'A04', periodoId: 'P2026', docenteId: 'D03', cursoId: 'C-CYT', seccionId: '1B', horasSemanales: 4, estado: 'Vigente' },
  { id: 'A05', periodoId: 'P2026', docenteId: 'D04', cursoId: 'C-CSO', seccionId: '2A', horasSemanales: 3, estado: 'Por validar' },
  { id: 'A06', periodoId: 'P2026', docenteId: 'D05', cursoId: 'C-MAT', seccionId: '1B', horasSemanales: 5, estado: 'Por validar' },
])

/** Fuente única de tutorías por sección y periodo. 2B no tiene tutor (caso "sección sin tutor"). */
export const tutorias = crearAlmacen<Tutoria[]>([
  { id: 'T01', periodoId: 'P2026', seccionId: '1A', docenteId: 'D03', estado: 'Activo' },
  { id: 'T02', periodoId: 'P2026', seccionId: '1B', docenteId: 'D02', estado: 'Activo' },
  { id: 'T03', periodoId: 'P2026', seccionId: '2A', docenteId: 'D01', estado: 'Activo' },
  { id: 'T04', periodoId: 'P2026', seccionId: '3A', docenteId: 'D04', estado: 'Activo' },
  { id: 'T05', periodoId: 'P2026', seccionId: '4A', docenteId: 'D05', estado: 'Activo' },
])
