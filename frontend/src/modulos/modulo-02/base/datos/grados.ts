import { crearAlmacen } from './almacen'
import type { Grado } from './tipos'

const NOMBRES = ['Primero', 'Segundo', 'Tercero', 'Cuarto', 'Quinto']

/** Fuente única de grados (SEC-1 a SEC-5). */
export const grados = crearAlmacen<Grado[]>(NOMBRES.map((nombre, i) => ({
  id: 'SEC-' + (i + 1),
  codigo: 'SEC-' + String(i + 1).padStart(2, '0'),
  numero: i + 1,
  corto: i + 1 + '.º',
  denominacion: nombre + ' de secundaria',
  nivelId: 'SEC',
  estado: 'Activo',
  actualizado: '14 oct 2026',
})))

export const gradoPorId = (id: string) => grados.leer().find(g => g.id === id)
