import { useState, type FormEvent } from 'react'
import { BotonM2 } from '../base/componentes/Boton'
import { asignaciones, cursos, grados, periodos, periodoVigente, planCursos, secciones, crearAlmacen, type PlanCurso, type Curso } from '../base/datos'
import { IconoCurso, LIMITE_PAGINA, Paginacion, PieCursos, ordenarCursos } from '../cursos/elementosCursos'
import informacion from '../cursos/recursos/informacion.svg'
import '../cursos/cursos.css'
import './plan-curricular.css'

export const historialPlan=crearAlmacen<{fecha:string;antes:PlanCurso;despues:PlanCurso|null}[]>([])

type Paso = 'habilitar' | 'horas'

/** Figma: M2 · Coordinador · NUEVO · 05 · Cursos por periodo y grado (1:11393). */
export default function PlanCurricular() {
  const listaPeriodos = periodos.usar()
  const listaGrados = grados.usar().filter(g => g.estado === 'Activo')
  const catalogo = cursos.usar()
  const registros = planCursos.usar()
  const [periodoId, setPeriodo] = useState(() => periodoVigente(listaPeriodos)?.id ?? '')
  const [gradoId, setGrado] = useState(() => listaGrados[0]?.id ?? '')
  const [paso, setPaso] = useState<Paso>('habilitar')
  const [pagina, setPagina] = useState(0)
  const [editor, setEditor] = useState<{ curso: Curso; horas: string } | null>(null)
  const [mensaje, setMensaje] = useState('')
  const periodo = listaPeriodos.find(p => p.id === periodoId)
  const grado = listaGrados.find(g => g.id === gradoId)
  const cerrado = !periodo || periodo.estado === 'Cerrado'
  const registrosPeriodo = registros.filter(r => r.periodoId === periodoId)
  const idsHabilitados = new Set(registrosPeriodo.map(r => r.cursoId))
  const registrosGrado = registrosPeriodo.filter(r => r.gradoId === gradoId)
  const horasGrado = new Map(registrosGrado.map(r => [r.cursoId, r.horasSemanales]))
  const habilitados = catalogo.filter(c => idsHabilitados.has(c.id)).sort(ordenarCursos)
  const candidatos = catalogo.filter(c => c.estado === 'Activo' && !idsHabilitados.has(c.id))
  const visibles = paso === 'habilitar'
    ? [...habilitados, ...(cerrado ? [] : candidatos)]
    : habilitados.filter(c => c.gradoIds.includes(gradoId))
  const totalHoras = [...horasGrado.values()].reduce((suma, horas) => suma + horas, 0)
  const pendiente = habilitados.some(c => c.gradoIds.includes(gradoId) && !horasGrado.get(c.id))
  const paginaActual = Math.min(pagina, Math.max(0, Math.ceil(visibles.length / LIMITE_PAGINA) - 1))
  const filas = visibles.slice(paginaActual * LIMITE_PAGINA, (paginaActual + 1) * LIMITE_PAGINA)

  function cambiarContexto() {
    setPagina(0)
    setEditor(null)
    setMensaje('')
  }

  function habilitar(id: string) {
    const curso = candidatos.find(c => c.id === id)
    if (!curso || cerrado || !listaGrados.some(g => curso.gradoIds.includes(g.id))) return
    planCursos.guardar(actual => [...actual, ...listaGrados.filter(g => curso.gradoIds.includes(g.id))
      .filter(g => !actual.some(p => p.periodoId === periodoId && p.gradoId === g.id && p.cursoId === id))
      .map(g => ({ id: crypto.randomUUID(), periodoId, gradoId: g.id, cursoId: id, horasSemanales: 0 }))])
    setMensaje(curso.nombre + ' se incluyó en el periodo. Sus horas quedan pendientes.')
  }

  function retirar(curso: Curso) {
    if (cerrado) return
    if (asignaciones.leer().some(a => a.periodoId === periodoId && a.cursoId === curso.id && a.estado !== 'Retirada')) {
      setMensaje('No se puede retirar un curso con asignaciones en este periodo.')
      return
    }
    historialPlan.guardar(xs=>[...xs,...planCursos.leer().filter(r=>r.periodoId===periodoId&&r.cursoId===curso.id).map(antes=>({fecha:new Date().toISOString(),antes,despues:null}))])
    planCursos.guardar(actual => actual.filter(r => r.periodoId !== periodoId || r.cursoId !== curso.id))
    setMensaje(curso.nombre + ' se retiró del periodo.')
  }

  function guardarHoras(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    if (!editor || cerrado || !grado || !idsHabilitados.has(editor.curso.id) || !editor.curso.gradoIds.includes(grado.id)) return
    const horas = Number(editor.horas)
    if (!editor.horas.trim() || !Number.isSafeInteger(horas) || horas <= 0) {
      setMensaje('Ingresa un número entero positivo de horas pedagógicas semanales.')
      return
    }
    const cargaPorSeccion=new Map<string,number>()
    for(const a of asignaciones.leer().filter(a=>a.periodoId===periodoId&&a.cursoId===editor.curso.id&&a.estado!=='Retirada'&&secciones.leer().find(s=>s.id===a.seccionId&&s.periodoId===periodoId)?.gradoId===gradoId)) cargaPorSeccion.set(a.seccionId,(cargaPorSeccion.get(a.seccionId)??0)+a.horasSemanales)
    if([...cargaPorSeccion.values()].some(n=>n>horas)){setMensaje('Las horas no pueden quedar por debajo de la carga asignada.');return}
    planCursos.guardar(actual => {
      const fila = actual.find(p => p.periodoId === periodoId && p.gradoId === gradoId && p.cursoId === editor.curso.id)
      if(fila&&fila.horasSemanales!==horas)historialPlan.guardar(xs=>[...xs,{fecha:new Date().toISOString(),antes:fila,despues:{...fila,horasSemanales:horas}}])
      return fila ? actual.map(p => p.id === fila.id ? { ...p, horasSemanales: horas } : p)
        : [...actual, { id: crypto.randomUUID(), periodoId, gradoId, cursoId: editor.curso.id, horasSemanales: horas }]
    })
    setMensaje(horas ? 'Horas semanales guardadas.' : 'Curso pendiente de asignación de horas.')
    setEditor(null)
  }

  return <section className="m2c-pagina m2c-plan">
    <header className="m2c-encabezado"><div><h1>Cursos por periodo y grado</h1>
      <p>Habilita cursos del periodo, asigna horas por grado y valida código, tipo, bloque y horas semanales.</p></div></header>
    <div className="m2c-tarjeta m2c-plan-filtros">
      <label className="m2c-campo">Periodo lectivo<select aria-label="Periodo lectivo" value={periodoId} onChange={e => { setPeriodo(e.target.value); cambiarContexto() }}>
        {listaPeriodos.map(p => <option key={p.id} value={p.id}>{p.anio}</option>)}</select></label>
      <label className="m2c-campo">Grado del plan<select aria-label="Grado del plan" value={gradoId} onChange={e => { setGrado(e.target.value); cambiarContexto() }}>
        {listaGrados.map(g => <option key={g.id} value={g.id}>{g.denominacion}</option>)}</select></label>
      <div className="m2c-plan-estado"><span>Estado</span><strong>{periodo?.estado ?? '—'}</strong></div>
    </div>
    <aside className="m2c-nota"><img alt="" src={informacion} /><p>Cursos sin horas quedan pendientes y no se pueden asignar a docente ni horario.</p></aside>
    <div className="m2c-plan-pasos" aria-label="Pasos del plan">
      <BotonM2 variante="secundario" aria-pressed={paso === 'habilitar'} onClick={() => { setPaso('habilitar'); cambiarContexto() }}>1. Cursos del periodo</BotonM2>
      <BotonM2 variante="secundario" aria-pressed={paso === 'horas'} onClick={() => { setPaso('horas'); cambiarContexto() }}>2. Plan por grado</BotonM2>
      <small>Clave única: periodo + grado + curso. Periodo cerrado: solo consulta.</small>
    </div>
    <div className="m2c-plan-resumen">
      <h2>{paso === 'habilitar' ? 'Cursos habilitados para el periodo' : 'Horas semanales por grado'}</h2>
      <div className={'m2c-plan-carga' + (pendiente || !totalHoras ? ' m2c-plan-pendiente' : '')}>
        <span aria-hidden="true" className="m2c-plan-reloj" />
        <span>{totalHoras} h asignadas · {pendiente || !totalHoras ? 'Plan pendiente' : 'Plan configurado'}</span>
      </div>
    </div>
    {mensaje && <div role="status" className="m2c-nota">{mensaje}</div>}
    {editor ? <form onSubmit={guardarHoras} className="m2c-tarjeta m2c-formulario m2c-plan-editor">
      <h2>Asignar curso al grado</h2>
      <p>{editor.curso.codigo} · {editor.curso.nombre} · {grado?.denominacion} · {periodo?.anio}</p>
      <label className="m2c-campo">Horas pedagógicas por semana
        <input required type="number" value={editor.horas} min={0} step={1} onChange={e => setEditor({ ...editor, horas: e.target.value })} /></label>
      <div className="m2c-acciones"><BotonM2 variante="secundario" onClick={() => { setEditor(null); setMensaje('') }}>Cancelar</BotonM2>
        <BotonM2 type="submit">Guardar horas</BotonM2></div>
    </form> : <article className="m2c-tarjeta m2c-listado">
      <div className="m2c-tabla-contenedor"><table className="m2c-tabla m2c-plan-tabla" aria-label="Cursos del plan">
        <thead><tr><th scope="col">Código</th><th scope="col">{paso === 'habilitar' ? 'Curso o área curricular' : 'Curso del periodo'}</th>
          <th scope="col">{paso === 'habilitar' ? 'Estado en el periodo' : 'Horas semanales'}</th><th scope="col">{paso === 'habilitar' ? 'Acción' : 'Acciones'}</th></tr></thead>
        <tbody>{filas.map(curso => {
          const horas = horasGrado.get(curso.id) ?? 0
          const incluido = idsHabilitados.has(curso.id)
          const accionPeriodo = incluido ? 'Retirar' : 'Incluir'
          const accionHoras = horas ? 'Editar horas' : 'Asignar horas'
          return <tr key={curso.id}><td>{curso.codigo}</td><th scope="row"><span className="m2c-curso-nombre"><IconoCurso curso={curso} />{curso.nombre}</span></th>
            <td><span className="m2c-etiqueta">
              {paso === 'habilitar' ? (incluido ? 'Incluido en el periodo' : 'No incluido') : horas ? horas + ' h' : 'Pendiente'}</span></td>
            <td>{cerrado ? 'Solo consulta' : <BotonM2 variante="secundario" aria-label={(paso === 'habilitar' ? accionPeriodo + ' ' : 'Asignar horas a ') + curso.nombre}
              onClick={() => {
                if (paso === 'horas') setEditor({ curso, horas: String(horas) })
                else if (incluido) retirar(curso)
                else habilitar(curso.id)
              }}>{paso === 'habilitar' ? accionPeriodo : accionHoras}</BotonM2>}</td></tr>
        })}{!filas.length && <tr><td colSpan={4}>No hay cursos en el plan seleccionado.</td></tr>}</tbody>
      </table></div>
      <Paginacion total={visibles.length} pagina={paginaActual} cambiar={setPagina}
        resumen={`Página ${paginaActual + 1} de ${Math.max(1, Math.ceil(visibles.length / LIMITE_PAGINA))} · ${visibles.length} cursos`} />
    </article>}
    <PieCursos />
  </section>
}
