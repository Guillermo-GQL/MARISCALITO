import {
  asignaciones, aulas, bloques, cursos, docentes, especialidades, grados, horarios,
  periodos, periodoVigente, programaciones, secciones, seSuperponen, tutorias, type Bloque,
} from '../base/datos'

export function useDatosConsulta() {
  return {
    periodos: periodos.usar(), docentes: docentes.usar(), cursos: cursos.usar(),
    especialidades: especialidades.usar(), grados: grados.usar(), secciones: secciones.usar(),
    aulas: aulas.usar(), asignaciones: asignaciones.usar(), horarios: horarios.usar(),
    bloques: bloques.usar(), programaciones: programaciones.usar(), tutorias: tutorias.usar(),
  }
}

type DatosConsulta = ReturnType<typeof useDatosConsulta>
export type FiltrosConsulta = { periodoId: string; docenteId: string; especialidadId: string }

export function filtrosIniciales(datos: DatosConsulta, parametros: Record<string, string>, docentePropio?: string): FiltrosConsulta {
  return {
    periodoId: datos.periodos.find(p => p.id === parametros.periodo)?.id ?? periodoVigente(datos.periodos)?.id ?? '',
    docenteId: docentePropio ?? datos.docentes.find(d => d.id === parametros.docente)?.id
      ?? datos.docentes.find(d => d.id === 'D03')?.id ?? datos.docentes[0]?.id ?? '',
    especialidadId: datos.especialidades.find(e => e.id === parametros.especialidad)?.id ?? '',
  }
}

export function consultarDocente(datos: DatosConsulta, filtros: FiltrosConsulta, soloPublicados=false) {
  const docente = datos.docentes.find(d => d.id === filtros.docenteId)
  const areas = datos.especialidades.filter(e => docente?.especialidadIds.includes(e.id))
  const especialidad = areas.find(e => e.id === filtros.especialidadId)
  const asignacionesDelPeriodo = datos.asignaciones.filter(a => a.periodoId === filtros.periodoId && a.estado !== 'Retirada')
  const carga = asignacionesDelPeriodo
    .filter(a => a.docenteId === docente?.id && (!filtros.especialidadId || especialidad?.cursoIds.includes(a.cursoId)))
    .map(asignacion => {
      const curso = datos.cursos.find(c => c.id === asignacion.cursoId)
      const seccion = datos.secciones.find(s => s.id === asignacion.seccionId && s.periodoId === filtros.periodoId)
      const grado = datos.grados.find(g => g.id === seccion?.gradoId)
      const aula = datos.aulas.find(a => a.id === seccion?.aulaId)
      return { ...asignacion, curso: curso?.nombre ?? '—', grado: grado?.corto ?? '—', seccion: seccion?.letra ?? '—',
        salon: aula?.codigo ?? '—', especialidad: areas.find(e => e.cursoIds.includes(asignacion.cursoId))?.nombre ?? '—' }
    })
  const horariosDelPeriodo = datos.horarios.filter(h => h.periodoId === filtros.periodoId && (soloPublicados?h.estado==='Publicado':h.estado !== 'Inactivo'))
  const bloquesDelPeriodo = datos.bloques.filter(b => horariosDelPeriodo.some(h => h.id === b.horarioId))
  const ocupaciones = datos.programaciones.flatMap(p => {
    const bloque = bloquesDelPeriodo.find(b => b.id === p.bloqueId)
    const asignacion = asignacionesDelPeriodo.find(a => a.id === p.asignacionId)
    const horario = horariosDelPeriodo.find(h => h.id === bloque?.horarioId)
    if (!bloque || !asignacion || horario?.seccionId !== asignacion.seccionId) return []
    return [{ ...p, bloque, asignacion, salon: datos.aulas.find(a => a.id === p.aulaId)?.codigo ?? '—' }]
  })
  const idsCarga = new Set(carga.map(a => a.id))
  const agenda = ocupaciones.flatMap(p => {
    const fila = carga.find(a => a.id === p.asignacionId)
    return fila ? [{ ...p, fila }] : []
  })
  const conflictos = new Set<string>()
  for (const entrada of agenda) {
    for (const otra of ocupaciones) {
      if (entrada.id === otra.id || !seSuperponen(entrada.bloque, otra.bloque)) continue
      if (otra.asignacion.docenteId === docente?.id || otra.aulaId === entrada.aulaId) {
        conflictos.add([entrada.id, otra.id].sort().join('/'))
      }
    }
  }
  const horariosVisibles = new Set(horariosDelPeriodo
    .filter(h => asignacionesDelPeriodo.some(a => idsCarga.has(a.id) && a.seccionId === h.seccionId))
    .map(h => h.id))
  const franjas = new Map<string, Pick<Bloque, 'inicio' | 'fin'>>()
  for (const bloque of bloquesDelPeriodo) {
    if (horariosVisibles.has(bloque.horarioId)) franjas.set(bloque.inicio + '–' + bloque.fin, bloque)
  }
  return {
    docente, areas, carga, agenda, conflictos: conflictos.size,
    tutor: datos.tutorias.some(t => t.docenteId === docente?.id && t.periodoId === filtros.periodoId && t.estado === 'Activo'),
    franjas: [...franjas.values()].sort((a, b) => a.inicio.localeCompare(b.inicio) || a.fin.localeCompare(b.fin)),
    horas: carga.reduce((suma, a) => suma + a.horasSemanales, 0),
    cursos: new Set(carga.map(a => a.cursoId)).size,
    secciones: new Set(carga.map(a => a.seccionId)).size,
  }
}
