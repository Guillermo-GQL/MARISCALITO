import { crearAlmacen } from './almacen'
import type { Bloque, CambioHorario, DiaSemana, Horario, Programacion } from './tipos'

export const DIAS: DiaSemana[] = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes']

/** Fuente única de horarios por sección (periodo 2026). 2B aún no tiene horario (caso "sin horario"). */
export const horarios = crearAlmacen<Horario[]>([
  { id: 'H-1A', periodoId: 'P2026', seccionId: '1A', estado: 'Publicado' },
  { id: 'H-1B', periodoId: 'P2026', seccionId: '1B', estado: 'Borrador' },
  { id: 'H-2A', periodoId: 'P2026', seccionId: '2A', estado: 'Publicado' },
])

const b = (horarioId: string, n: number, dia: DiaSemana, inicio: string, fin: string): Bloque =>
  ({ id: `${horarioId}-B${n}`, horarioId, dia, inicio, fin })

/** Bloques de 45 minutos. H-1A-B3 queda libre (sin programación). */
export const bloques = crearAlmacen<Bloque[]>([
  b('H-1A', 1, 'Lunes', '07:30', '08:15'),
  b('H-1A', 2, 'Lunes', '08:15', '09:00'),
  b('H-1A', 3, 'Lunes', '09:00', '09:45'),
  b('H-1B', 1, 'Lunes', '07:30', '08:15'),
  b('H-1B', 2, 'Martes', '07:30', '08:15'),
  b('H-2A', 1, 'Lunes', '07:30', '08:15'),
  b('H-2A', 2, 'Martes', '08:15', '09:00'),
])

/**
 * Programación de bloques. Casos de prueba:
 * - P05 cruza con P01: D01 dicta en 1A y en 2A el lunes 07:30 (conflicto de docente).
 * - H-1A-B3 no tiene programación (bloque libre).
 */
export const programaciones = crearAlmacen<Programacion[]>([
  { id: 'P01', bloqueId: 'H-1A-B1', asignacionId: 'A01', aulaId: 'A-101' },
  { id: 'P02', bloqueId: 'H-1A-B2', asignacionId: 'A03', aulaId: 'A-101' },
  { id: 'P03', bloqueId: 'H-1B-B1', asignacionId: 'A04', aulaId: 'A-102' },
  { id: 'P04', bloqueId: 'H-1B-B2', asignacionId: 'A06', aulaId: 'A-102' },
  { id: 'P05', bloqueId: 'H-2A-B1', asignacionId: 'A02', aulaId: 'A-201' },
  { id: 'P06', bloqueId: 'H-2A-B2', asignacionId: 'A05', aulaId: 'A-201' },
])

/** Historial de cambios autorizados de horario. */
export const cambiosHorario = crearAlmacen<CambioHorario[]>([
  { id: 'CH01', programacionId: 'P06', tipo: 'Bloque', antes: 'Martes 07:30', despues: 'Martes 08:15',
    motivo: 'Reunión de área', responsable: 'Coordinación académica', fecha: '2026-10-13', autorizacion: 'AUT-EJ-001' },
])

/** True si dos bloques del mismo día se superponen ("07:30" < "08:15" funciona como texto). */
export const seSuperponen = (a: Pick<Bloque, 'dia' | 'inicio' | 'fin'>, c: Pick<Bloque, 'dia' | 'inicio' | 'fin'>) =>
  a.dia === c.dia && a.inicio < c.fin && c.inicio < a.fin
