import { crearAlmacen } from './almacen'
import type { Planificacion, PrevisionGrado } from './tipos'

/** Figma: "02 · Planificación de matrícula" (tabla de previsión). */
export const prevision = crearAlmacen<PrevisionGrado[]>([
  { id: 'G1', grado: 1, secciones: '1.º · A y B', continuaran: 0, nuevosPrevistos: 46, capacidad: 50, vacantesGenerales: 46, vacantesReservadas: 4, formalizadas: 44 },
  { id: 'G2', grado: 2, secciones: '2.º · Única', continuaran: 26, nuevosPrevistos: 3, capacidad: 30, vacantesGenerales: 2, vacantesReservadas: 2, formalizadas: 28 },
  { id: 'G3', grado: 3, secciones: '3.º · Única', continuaran: 22, nuevosPrevistos: 2, capacidad: 28, vacantesGenerales: 4, vacantesReservadas: 2, formalizadas: 23 },
  { id: 'G4', grado: 4, secciones: '4.º · A', continuaran: 20, nuevosPrevistos: 2, capacidad: 26, vacantesGenerales: 4, vacantesReservadas: 2, formalizadas: 22 },
  { id: 'G5', grado: 5, secciones: '5.º · A y B', continuaran: 25, nuevosPrevistos: 2, capacidad: 38, vacantesGenerales: 9, vacantesReservadas: 4, formalizadas: 26 },
])

/** Figma: "02 · Planificación de matrícula", "Ventana · Aprobar planificación" y "Ventana · Historial de planificación". */
export const planificacion = crearAlmacen<Planificacion>({
  periodo: 2027,
  padronReferencia: 'Padrón final 2026',
  cortePadron: '30/11/2026',
  responsable: 'Dirección de secundaria',
  validacionRecursos: 'Aulas, mobiliario y docentes · M02',
  estado: 'por-aprobar',
  registroAprobacion: 'Dirección de secundaria · 04/02/2027',
  historial: [
    { fecha: '30/11/2026', actor: 'Subdirección', detalle: 'Corte de padrón registrado.' },
    { fecha: '04/02/2027', actor: 'Dirección', detalle: 'Revisión de oferta y recursos de M02.' },
  ],
})

/** Totales de la previsión: 148 previstos, 143 formalizadas, 172 de capacidad, 14 reservadas. */
export function totalesPrevision(filas: PrevisionGrado[]) {
  const suma = (campo: keyof PrevisionGrado) => filas.reduce((total, fila) => total + (fila[campo] as number), 0)
  const previstos = suma('continuaran') + suma('nuevosPrevistos')
  const formalizadas = suma('formalizadas')
  return { previstos, formalizadas, capacidad: suma('capacidad'), reservadas: suma('vacantesReservadas'), diferencia: previstos - formalizadas }
}
