import { crearAlmacen } from './almacen'
import type { Nivel } from './tipos'

/** Fuente única de niveles educativos. La institución solo tiene secundaria. */
export const niveles = crearAlmacen<Nivel[]>([
  { id: 'SEC', nombre: 'Secundaria', estado: 'Activo' },
])
