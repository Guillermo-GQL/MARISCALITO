import { crearAlmacen } from './almacen'
import type { Seccion } from './tipos'

const base = (id: string, aulaId: string, extra: Partial<Seccion> = {}): Seccion => ({
  id, gradoId: 'SEC-' + id[0], letra: id.slice(1), turno: 'Mañana', aulaId, estado: 'Abierta', periodoId: 'P2026', ...extra,
})

/**
 * Fuente única de secciones del periodo 2026: 10 registradas (Figma: 8 abiertas, 1 propuesta y 1 inactiva).
 * "solicitudes" son las solicitudes únicas de apertura (Secciones y apertura); "matriculados", "reserva" y "tutor"
 * son los datos que muestran las consultas. Figma no los muestra para todas las secciones.
 */
export const secciones = crearAlmacen<Seccion[]>([
  base('1A', 'A-101', { solicitudes: 25, matriculados: 12, reserva: 2, tutor: 'María Quispe' }),
  base('1B', 'A-102', { solicitudes: 13, matriculados: 14, reserva: 2, tutor: 'Carlos Medina' }),
  base('2A', 'A-201', { solicitudes: 24, matriculados: 26, maximoAutorizado: 30, reserva: 2, tutor: 'Ana Torres' }),
  base('2B', 'A-202', { estado: 'Propuesta', solicitudes: 8, matriculaHabilitada: true }),
  base('3A', 'A-301', { matriculados: 11, reserva: 2, tutor: 'Elena Paredes' }),
  base('3B', 'A-302'),
  base('4A', 'A-401', { matriculados: 14, reserva: 2, tutor: 'Elena Rojas' }),
  base('4B', 'A-402'),
  base('5A', 'A-501', { estado: 'Inactiva', solicitudes: null }),
  base('5B', 'LAB-01', { matriculados: 15 }), // sección sin cupo: matriculados = aforo
])

/** Nombre visible de una sección, ej. "1.º A". */
export const nombreSeccion = (s: Pick<Seccion, 'gradoId' | 'letra'>) => s.gradoId.replace('SEC-', '') + '.º ' + s.letra
