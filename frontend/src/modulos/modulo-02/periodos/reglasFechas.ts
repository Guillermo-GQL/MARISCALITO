/** Fechas escolares válidas en formato dd/mm/aaaa. */
function valorFecha(texto: string): number | null {
  const partes = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(texto)
  if (!partes) return null
  const [, d, m, a] = partes.map(Number)
  if (a < 1000) return null
  const fecha = new Date(Date.UTC(a, m - 1, d))
  return fecha.getUTCFullYear() === a && fecha.getUTCMonth() === m - 1 && fecha.getUTCDate() === d ? fecha.getTime() : null
}
function formato(valor: number): string {
  const f = new Date(valor)
  return [String(f.getUTCDate()).padStart(2, '0'), String(f.getUTCMonth()+1).padStart(2, '0'), String(f.getUTCFullYear())].join('/')
}
export function fechaPermitida(fecha: string, minimo?: string, maximo?: string): boolean {
  const valor = valorFecha(fecha)
  const min = minimo ? valorFecha(minimo) : null, max = maximo ? valorFecha(maximo) : null
  return valor !== null && (min === null || valor >= min) && (max === null || valor <= max)
}
export function limitesEscolares(anio: number, campo: 'inicio' | 'fin', inicio: string, fin: string) {
  const primero = Date.UTC(anio, 0, 1), ultimo = Date.UTC(anio, 11, 31), dia = 86400000
  const otro = valorFecha(campo === 'fin' ? inicio : fin)
  return {
    minimo: formato(campo === 'fin' && otro !== null ? Math.max(primero, otro + dia) : primero),
    maximo: formato(campo === 'inicio' && otro !== null ? Math.min(ultimo, otro - dia) : ultimo),
  }
}
export function errorFechasEscolares(anio: number, inicio: string, fin: string): string | null {
  const i = valorFecha(inicio), f = valorFecha(fin)
  if (i === null || f === null) return 'Ingresa fechas válidas.'
  if (f <= i) return 'La fecha de fin debe ser posterior al inicio del calendario escolar.'
  if (!fechaPermitida(inicio, '01/01/' + anio, '31/12/' + anio) || !fechaPermitida(fin, '01/01/' + anio, '31/12/' + anio)) return 'El calendario escolar debe quedar dentro del año ' + anio + '.'
  return null
}
