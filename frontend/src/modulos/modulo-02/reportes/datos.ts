import { detalleDe } from '../infraestructura/datos'
import { maximoDe } from '../infraestructura/catalogos'
import { aulas, cursos, docentes, grados, periodos, secciones, tutorias, type EstadoSeccion } from '../base/datos'

/** Fila de las consultas de M2-12. Todo sale de los datos compartidos de base/datos. */
export interface FilaSeccion {
  id: string
  gradoId: string
  grado: string // "1.°"
  letra: string
  turno: string
  estado: EstadoSeccion
  salon: string
  tutorCorto: string // "María Quispe"
  tutorCompleto: string // "María Quispe Huamán"
  tutorId: string | null
  aforo: number | null
  maximo?: number | null
  reserva: number | null
  matriculados: number | null
  vacantes: number | null
}

export interface Filtros { periodoId: string; gradoId: string; estado: string; salon: string }
export const TODOS = 'Todos'

/**
 * Secciones que muestran las consultas: las abiertas con matrícula registrada y las inactivas (Figma 1:12254 y 1:12623).
 * Las abiertas sin matrícula y las propuestas aún no tienen datos que reportar. Regla pendiente de confirmación.
 */
export function filasDelPeriodo(periodoId: string): FilaSeccion[] {
  const listaAulas = aulas.leer(), listaDocentes = docentes.leer(), listaTutorias = tutorias.leer(), listaGrados = grados.leer()
  return secciones.leer()
    .filter(s => s.periodoId === periodoId)
    .map(s => {
      const aula = listaAulas.find(a => a.id === s.aulaId)
      const tutoria = listaTutorias.find(t => t.seccionId === s.id && t.periodoId === periodoId && t.estado === 'Activo')
      const tutor = tutoria ? listaDocentes.find(d => d.id === tutoria.docenteId) : undefined
      const grado = listaGrados.find(g => g.id === s.gradoId)
      const activa = s.estado === 'Abierta'
      const aforo = aula?.aforoAprobado ? aula.aforo : null
      const matriculados = activa ? s.matriculados ?? null : null
      return {
        id: s.id, gradoId: s.gradoId, grado: (grado?.numero ?? s.gradoId.slice(-1)) + '.°', letra: s.letra, turno: s.turno, estado: s.estado,
        salon: aula?.codigo ?? s.aulaId,
        tutorCorto: tutor ? tutor.nombres + ' ' + tutor.apellidos.split(' ')[0] : 'Por asignar',
        tutorCompleto: tutor ? tutor.nombres + ' ' + tutor.apellidos : 'Por asignar',
        tutorId: tutor?.id ?? null,
        aforo, maximo: activa && aula?.aforoAprobado ? maximoDe(s) : null, reserva: activa ? s.reserva ?? (aula?detalleDe(aula).reservas:null) : null, matriculados,
        vacantes: aforo !== null && matriculados !== null ? aula?.estado==='Inactivo'?0:Math.max(Math.min(maximoDe(s),aforo) - matriculados, 0) : null,
      }
    })
    .sort((a, b) => a.gradoId.localeCompare(b.gradoId) || a.letra.localeCompare(b.letra))
}

export const filtrar = (filas: FilaSeccion[], f: Filtros) => filas.filter(fila =>
  (f.gradoId === TODOS || fila.gradoId === f.gradoId) && (f.estado === TODOS || fila.estado === f.estado) && (f.salon === TODOS || fila.salon === f.salon))

export const totales = (filas: FilaSeccion[]) => ({
  grados: new Set(filas.map(f => f.gradoId)).size,
  secciones: filas.length,
  matriculados: filas.reduce((suma, f) => suma + (f.matriculados ?? 0), 0),
  vacantes: filas.reduce((suma, f) => suma + (f.vacantes ?? 0), 0),
  docentes: new Set(filas.map(f => f.tutorId).filter(Boolean)).size,
  cursos: cursos.leer().filter(c => c.estado === 'Activo').length,
})

export const aniosRegistrados = () => periodos.leer().map(p => ({ id: p.id, anio: p.anio })).sort((a, b) => a.anio - b.anio)
export const aforoTexto = (f: FilaSeccion) => f.aforo === null ? '—' : f.reserva ? f.aforo + ' / ' + f.reserva + ' · Máx. '+(f.maximo??f.aforo) : f.aforo+' · Máx. '+(f.maximo??f.aforo)
