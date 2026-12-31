import type { Grado, Nivel } from '../base/datos/tipos'

export const denominaciones = ['Primero', 'Segundo', 'Tercero', 'Cuarto', 'Quinto'].map(n => n + ' de secundaria')
export const normalizar = (valor: string) => valor.trim().normalize('NFC').replace(/\s+/g, ' ').toLocaleLowerCase('es')
export type BorradorGrado = { nivelId: string; orden: string; codigo: string; denominacion: string }
export type ErroresGrado = Partial<Record<keyof BorradorGrado, string>>

/** RF-09: el catálogo institucional es independiente del periodo y conserva los inactivos. */
export function validarGrado(b: BorradorGrado, lista: Grado[], niveles: Nivel[], id?: string): ErroresGrado {
  const errores: ErroresGrado = {}
  const nivel = niveles.find(n => n.id === b.nivelId)
  const numero = Number(b.orden)
  const codigo = b.codigo.trim().toUpperCase()
  const nombre = normalizar(b.denominacion)
  const otros = lista.filter(g => g.id !== id)
  if (!nivel || nivel.nombre !== 'Secundaria' || (!id && nivel.estado !== 'Activo')) errores.nivelId = 'Selecciona el nivel Secundaria activo.'
  if (!/^[1-5]$/.test(b.orden)) errores.orden = 'Solo se admiten los grados del 1 al 5 de secundaria.'
  else if (otros.some(g => g.nivelId === b.nivelId && g.numero === numero)) errores.orden = 'Ese orden ya está registrado en el nivel, incluso si está inactivo.'
  if (!/^[A-Z0-9-]{2,10}$/.test(codigo)) errores.codigo = 'Usa entre 2 y 10 letras mayúsculas, números o guiones.'
  else if (otros.some(g => g.codigo.trim().toUpperCase() === codigo)) errores.codigo = 'El código ya está registrado.'
  if (!nombre || nombre.length > 50 || nombre !== normalizar(denominaciones[numero - 1] ?? '')) errores.denominacion = 'Ingresa la denominación oficial correspondiente al orden, de primero a quinto de secundaria.'
  else if (otros.some(g => g.nivelId === b.nivelId && normalizar(g.denominacion) === nombre)) errores.denominacion = 'La denominación ya está registrada en el nivel.'
  return errores
}
