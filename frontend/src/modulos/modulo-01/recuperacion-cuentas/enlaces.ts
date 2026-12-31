/** Enlaces de recuperación de un solo uso (prototipo sin backend; vigencia de 1 minuto). */
export const VIGENCIA_MS = 60_000
const CLAVE = 'mariscalito.m1.recuperacion.enlaces'

interface Enlace { codigo: string; expira: number; usado: boolean }

function leer(): Enlace[] {
  try { return JSON.parse(sessionStorage.getItem(CLAVE) ?? '[]') as Enlace[] } catch { return [] }
}
function guardar(lista: Enlace[]) {
  try { sessionStorage.setItem(CLAVE, JSON.stringify(lista)) } catch { /* sin almacenamiento */ }
}

export function emitirEnlace(): string {
  const codigo = Math.random().toString(36).slice(2, 10)
  guardar([{ codigo, expira: Date.now() + VIGENCIA_MS, usado: false }, ...leer()].slice(0, 20))
  return codigo
}

export type EstadoEnlace = 'valido' | 'vencido' | 'usado'

export function estadoEnlace(codigo: string | null): { estado: EstadoEnlace; expira: number } {
  const e = leer().find(x => x.codigo === codigo)
  if (!e) return { estado: 'vencido', expira: 0 }
  if (e.usado) return { estado: 'usado', expira: e.expira }
  return { estado: Date.now() < e.expira ? 'valido' : 'vencido', expira: e.expira }
}

export function consumirEnlace(codigo: string) {
  guardar(leer().map(x => x.codigo === codigo ? { ...x, usado: true } : x))
}

export function expirarEnlace(codigo: string) {
  guardar(leer().map(x => x.codigo === codigo ? { ...x, expira: Date.now() - 1 } : x))
}
