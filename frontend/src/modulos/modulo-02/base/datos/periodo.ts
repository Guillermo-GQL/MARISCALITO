import { crearAlmacen } from './almacen'
import type { PeriodoLectivo } from './tipos'

/** Fuente única de periodos lectivos (Figma: Años registrados 2025 a 2028). El vigente lo usan el panel y las demás pantallas. */
export const periodos = crearAlmacen<PeriodoLectivo[]>([
  { id: 'P2025', anio: 2025, nombre: 'Año lectivo 2025', estado: 'Cerrado', fechaInicio: '2025-03-17', fechaFin: '2025-12-19', actualizado: '19 dic 2025' },
  { id: 'P2026', anio: 2026, nombre: 'Año lectivo 2026', estado: 'Vigente', fechaInicio: '2026-03-16', fechaFin: '2026-12-18', actualizado: '14 oct 2026' },
  { id: 'P2027', anio: 2027, nombre: 'Año lectivo 2027', estado: 'Programado', fechaInicio: '2027-03-15', fechaFin: '2027-12-17', actualizado: '14 oct 2026' },
  { id: 'P2028', anio: 2028, nombre: 'Año lectivo 2028', estado: 'Programado', fechaInicio: '2028-03-16', fechaFin: '2028-12-18', actualizado: '14 oct 2026' },
])

export const periodoVigente = (lista = periodos.leer()) => lista.find(p => p.estado === 'Vigente') ?? lista[0]
export const usePeriodoVigente = () => periodoVigente(periodos.usar())
