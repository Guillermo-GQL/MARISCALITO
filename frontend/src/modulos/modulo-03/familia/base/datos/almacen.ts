import { useSyncExternalStore } from 'react'

/**
 * Almacén mínimo en memoria (sin backend). Cada entidad crea el suyo con crearAlmacen().
 * Las pantallas lo leen con usar() y lo cambian con guardar(); todas se actualizan solas.
 * Cuando exista una API, solo hay que reemplazar el contenido inicial y guardar().
 */
export function crearAlmacen<T>(inicial: T) {
  let valor = inicial
  const oyentes = new Set<() => void>()
  const leer = () => valor
  const suscribir = (oyente: () => void) => { oyentes.add(oyente); return () => { oyentes.delete(oyente) } }
  const guardar = (siguiente: T | ((actual: T) => T)) => {
    valor = typeof siguiente === 'function' ? (siguiente as (actual: T) => T)(valor) : siguiente
    oyentes.forEach(oyente => oyente())
  }
  const usar = () => useSyncExternalStore(suscribir, leer)
  return { leer, guardar, usar }
}
