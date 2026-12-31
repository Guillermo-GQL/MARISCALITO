/** Figma: "Tutorías asignadas" (1:15596). Ruta: #academico/tutorias. Modales: "Nueva tutoría" (1:16652) y "Gestionar tutoría" (1:16712). */
import { useEffect, useMemo, useState } from 'react'
import { docentes, gradoPorId, nombreDocente, nombreSeccion, periodoVigente, periodos, secciones, tutorias } from '../base/datos'
import type { Tutoria } from '../base/datos'
import { BotonM2 } from '../base/componentes/Boton'
import { CerrarModal, ModalM2 } from '../base/componentes/Modal'
import { actualizarTutoria, crearTutoria, etiquetaEstado, FORMULARIO_VACIO, gradosActivos, inicialDocente, normalizar, observaciones,
  seccionesDisponibles, tutorActivoDeSeccion, validarTutoria, type FormularioTutoria } from './datos'
import './tutorias.css'

type FiltroEstado = '' | Tutoria['estado']

/* ── Campos ── */

function Seleccion({ id, etiqueta, valor, onCambio, placeholder, opciones, deshabilitado }: {
  id: string; etiqueta: string; valor: string; onCambio: (valor: string) => void; placeholder: string
  opciones: { valor: string; texto: string }[]; deshabilitado?: boolean
}) {
  return <div className="m2t-campo">
    <label htmlFor={id}>{etiqueta}</label>
    <select id={id} value={valor} disabled={deshabilitado} onChange={e => onCambio(e.target.value)} className={valor ? '' : 'm2t-vacio'}>
      <option value="">{placeholder}</option>
      {opciones.map(o => <option key={o.valor} value={o.valor}>{o.texto}</option>)}
    </select>
  </div>
}

function DatoFijo({ id, etiqueta, valor }: { id: string; etiqueta: string; valor: string }) {
  return <div className="m2t-campo">
    <label htmlFor={id}>{etiqueta}</label>
    <input id={id} value={valor} readOnly aria-readonly="true" className="m2t-fijo" />
  </div>
}

/* ── Nueva tutoría ── */

function NuevaTutoria({ onCerrar, onGuardada }: { onCerrar: () => void; onGuardada: (mensaje: string) => void }) {
  const [f, setF] = useState<FormularioTutoria>({ ...FORMULARIO_VACIO })
  const [error, setError] = useState<string | null>(null)
  const listaPeriodos = periodos.usar()
  const listaDocentes = docentes.usar()
  const cambiar = (campo: keyof FormularioTutoria, valor: string) => {
    setError(null)
    setF(actual => {
      const siguiente = { ...actual, [campo]: valor }
      if (campo === 'periodoId' || campo === 'gradoId') siguiente.seccionId = ''
      return siguiente
    })
  }
  const completo = !!(f.periodoId && f.gradoId && f.seccionId && f.docenteId)
  const secs = f.periodoId && f.gradoId ? seccionesDisponibles(f.periodoId, f.gradoId) : []
  const sinSecciones = !!(f.periodoId && f.gradoId) && secs.length === 0

  const guardar = () => {
    const problema = validarTutoria(f)
    if (problema) { setError(problema); return }
    const nueva = crearTutoria(f)
    const seccion = secciones.leer().find(s => s.id === nueva.seccionId)
    onGuardada('Tutoría registrada para ' + (seccion ? nombreSeccion(seccion) : 'la sección') + '.')
  }

  return <ModalM2 titulo="Nueva tutoría" onCerrar={onCerrar} className="m2t-modal m2t-modal-nueva">
    <CerrarModal onClick={onCerrar} />
    <h2 className="m2t-modal-titulo">Nueva tutoría</h2>
    <p className="m2t-modal-sub">Selecciona el periodo, grado, sección y docente tutor.</p>
    <div className="m2t-formulario">
      <Seleccion id="m2t-periodo" etiqueta="Periodo lectivo" valor={f.periodoId} onCambio={v => cambiar('periodoId', v)} placeholder="Seleccionar periodo"
        opciones={listaPeriodos.map(p => ({ valor: p.id, texto: p.anio + ' · ' + p.estado }))} />
      <Seleccion id="m2t-grado" etiqueta="Grado" valor={f.gradoId} onCambio={v => cambiar('gradoId', v)} placeholder="Seleccionar grado"
        opciones={gradosActivos().map(g => ({ valor: g.id, texto: g.denominacion }))} />
      <div className="m2t-completo">
        <Seleccion id="m2t-docente" etiqueta="Docente tutor" valor={f.docenteId} onCambio={v => cambiar('docenteId', v)} placeholder="Seleccionar docente"
          opciones={listaDocentes.filter(d => d.estado === 'Activo').map(d => ({ valor: d.id, texto: nombreDocente(d) }))} />
      </div>
      <Seleccion id="m2t-seccion" etiqueta="Sección" valor={f.seccionId} onCambio={v => cambiar('seccionId', v)}
        placeholder={sinSecciones ? 'Sin secciones disponibles' : 'Seleccionar sección'} deshabilitado={!f.periodoId || !f.gradoId || sinSecciones}
        opciones={secs.map(s => ({ valor: s.id, texto: nombreSeccion(s) + (tutorActivoDeSeccion(s.periodoId, s.id) ? ' · con tutor' : '') }))} />
      <label className="m2t-campo">Desde<input type="date" value={f.desde??""} onChange={e=>cambiar("desde",e.target.value)}/></label><label className="m2t-campo">Hasta<input type="date" value={f.hasta??""} onChange={e=>cambiar("hasta",e.target.value)}/></label>
      <div className="m2t-campo">
        <label htmlFor="m2t-observacion">Observación (opcional)</label>
        <input id="m2t-observacion" value={f.observacion} placeholder="Agregar una nota sobre la tutoría" onChange={e => cambiar('observacion', e.target.value)} />
      </div>
    </div>
    {error
      ? <p className="m2t-nota m2t-nota-error" role="alert">{error}</p>
      : <p className="m2t-nota">Solo se permite un tutor activo por sección en el periodo.</p>}
    <div className="m2t-acciones">
      <BotonM2 variante="secundario" className="m2t-cancelar" onClick={onCerrar}>Cancelar</BotonM2>
      <BotonM2 className="m2t-guardar" disabled={!completo} onClick={guardar}>Guardar tutoría</BotonM2>
    </div>
  </ModalM2>
}

/* ── Gestionar tutoría ── */

function GestionarTutoria({ tutoria, onCerrar, onGuardada }: { tutoria: Tutoria; onCerrar: () => void; onGuardada: (mensaje: string) => void }) {
  const [fechaCambio,setFechaCambio]=useState('')
  const historial=tutorias.usar()
  const [docenteId, setDocenteId] = useState(tutoria.docenteId)
  const [estado, setEstado] = useState<Tutoria['estado']>(tutoria.estado)
  const [error, setError] = useState<string | null>(null)
  const listaDocentes = docentes.usar()
  const periodo = periodos.leer().find(p => p.id === tutoria.periodoId)
  const seccion = secciones.leer().find(s => s.id === tutoria.seccionId)
  const huboCambio = docenteId !== tutoria.docenteId || estado !== tutoria.estado
  const opcionesDocente = listaDocentes.filter(d => d.estado === 'Activo' || d.id === tutoria.docenteId)

  const guardar = () => {
    if (!seccion) return
    const problema = validarTutoria({ periodoId: tutoria.periodoId, gradoId: seccion.gradoId, seccionId: tutoria.seccionId, docenteId, observacion: '' }, estado, tutoria.id)
    if (problema) { setError(problema); return }
    if(docenteId!==tutoria.docenteId&&!confirm('¿Confirmas el reemplazo y cierre del tramo anterior?'))return
    const fallo=actualizarTutoria(tutoria.id, { docenteId, estado },fechaCambio)
    if(fallo){setError(fallo);return}
    onGuardada('Tutoría de ' + nombreSeccion(seccion) + ' actualizada.')
  }

  return <ModalM2 titulo="Gestionar tutoría" onCerrar={onCerrar} className="m2t-modal m2t-modal-gestionar">
    <CerrarModal onClick={onCerrar} />
    <h2 className="m2t-modal-titulo">Gestionar tutoría</h2>
    <p className="m2t-modal-sub">Consulta y actualiza los datos de la tutoría asignada.</p><details><summary>Historial de tutoría</summary>{historial.filter(t=>t.periodoId===tutoria.periodoId&&t.seccionId===tutoria.seccionId).map(t=><p key={t.id}>{listaDocentes.find(d=>d.id===t.docenteId)?.nombres} · {t.desde??periodo?.fechaInicio} – {t.hasta??periodo?.fechaFin} · {t.estado}</p>)}</details>
    <div className="m2t-formulario">
      <div className="m2t-completo">
        <Seleccion id="m2t-g-docente" etiqueta="Tutor responsable" valor={docenteId} onCambio={v => { setError(null); setDocenteId(v) }} placeholder="Seleccionar docente"
          opciones={opcionesDocente.map(d => ({ valor: d.id, texto: nombreDocente(d) }))} />
      </div>
      {docenteId!==tutoria.docenteId&&<label className="m2t-campo">Fecha del reemplazo<input type="date" value={fechaCambio} onChange={e=>setFechaCambio(e.target.value)}/></label>}
      <DatoFijo id="m2t-g-seccion" etiqueta="Sección" valor={seccion ? nombreSeccion(seccion) : '—'} />
      <DatoFijo id="m2t-g-estudiantes" etiqueta="Estudiantes a cargo" valor={seccion?.matriculados != null ? String(seccion.matriculados) : '—'} />
      <DatoFijo id="m2t-g-periodo" etiqueta="Periodo lectivo" valor={periodo ? String(periodo.anio) : '—'} />
      <Seleccion id="m2t-g-estado" etiqueta="Estado" valor={estado} onCambio={v => { setError(null); setEstado(v as Tutoria['estado']) }} placeholder="Seleccionar estado"
        opciones={[{ valor: 'Activo', texto: 'Activa' }, { valor: 'Inactivo', texto: 'Inactiva' }]} />
    </div>
    {error
      ? <p className="m2t-nota m2t-nota-error" role="alert">{error}</p>
      : <p className="m2t-nota">Solo se permite un tutor activo por sección en el periodo.</p>}
    <div className="m2t-acciones">
      <BotonM2 variante="secundario" className="m2t-cancelar" onClick={onCerrar}>Cancelar</BotonM2>
      <BotonM2 className="m2t-guardar" disabled={!huboCambio || !docenteId} onClick={guardar}>Guardar cambios</BotonM2>
    </div>
  </ModalM2>
}

/* ── Pantalla ── */

export default function Tutorias() {
  const periodo = periodoVigente(periodos.usar())
  const lista = tutorias.usar()
  const listaDocentes = docentes.usar()
  const listaSecciones = secciones.usar()
  const notas = observaciones.usar()
  const [cargando, setCargando] = useState(true)
  const [busqueda, setBusqueda] = useState('')
  const [seccionFiltro, setSeccionFiltro] = useState('')
  const [estadoFiltro, setEstadoFiltro] = useState<FiltroEstado>('')
  const [nueva, setNueva] = useState(false)
  const [gestionando, setGestionando] = useState<string | null>(null)
  const [aviso, setAviso] = useState<string | null>(null)

  useEffect(() => { const t = setTimeout(() => setCargando(false), 350); return () => clearTimeout(t) }, [])
  useEffect(() => { if (!aviso) return; const t = setTimeout(() => setAviso(null), 4000); return () => clearTimeout(t) }, [aviso])

  const filas = useMemo(() => lista
    .filter(t => t.periodoId === periodo.id)
    .map(t => {
      const docente = listaDocentes.find(d => d.id === t.docenteId)
      const seccion = listaSecciones.find(s => s.id === t.seccionId)
      return docente && seccion ? { t, docente, seccion, grado: gradoPorId(seccion.gradoId) } : null
    })
    .filter((x): x is NonNullable<typeof x> => x !== null)
    .sort((a, b) => nombreDocente(a.docente).localeCompare(nombreDocente(b.docente), 'es')), [lista, listaDocentes, listaSecciones, periodo.id])

  const visibles = filas.filter(({ t, docente, seccion }) => {
    if (seccionFiltro && seccion.id !== seccionFiltro) return false
    if (estadoFiltro && t.estado !== estadoFiltro) return false
    const q = normalizar(busqueda)
    return !q || normalizar(nombreDocente(docente)).includes(q) || normalizar(nombreSeccion(seccion)).includes(q)
  })
  const seccionesConTutoria = filas.map(f => f.seccion).sort((a, b) => nombreSeccion(a).localeCompare(nombreSeccion(b), 'es'))
  const hayFiltros = !!(busqueda || seccionFiltro || estadoFiltro)
  const tutoriaGestion = gestionando ? lista.find(t => t.id === gestionando) : undefined
  const limpiar = () => { setBusqueda(''); setSeccionFiltro(''); setEstadoFiltro('') }
  const exito = (mensaje: string) => { setNueva(false); setGestionando(null); setAviso(mensaje) }

  return <div className="m2t">
    <p className="m2t-ruta">Docentes / Tutorías asignadas</p>
    <header className="m2t-cabecera">
      <div>
        <h1>Tutorías asignadas</h1>
        <p>Asigna un docente tutor responsable a cada sección y consulta su estado de atención.</p>
      </div>
      <span className="m2t-periodo">Periodo lectivo {periodo.anio}</span>
    </header>

    <section className="m2t-filtros" aria-label="Filtros de tutorías">
      <div className="m2t-campo m2t-campo-buscar">
        <label htmlFor="m2t-buscar">Buscar tutoría</label>
        <input id="m2t-buscar" type="search" value={busqueda} placeholder="Buscar por docente o sección" onChange={e => setBusqueda(e.target.value)} />
      </div>
      <div className="m2t-campo m2t-campo-filtro">
        <label htmlFor="m2t-f-seccion">Sección</label>
        <select id="m2t-f-seccion" value={seccionFiltro} onChange={e => setSeccionFiltro(e.target.value)}>
          <option value="">Todas las secciones</option>
          {seccionesConTutoria.map(s => <option key={s.id} value={s.id}>{nombreSeccion(s)}</option>)}
        </select>
      </div>
      <div className="m2t-campo m2t-campo-filtro">
        <label htmlFor="m2t-f-estado">Estado</label>
        <select id="m2t-f-estado" value={estadoFiltro} onChange={e => setEstadoFiltro(e.target.value as FiltroEstado)}>
          <option value="">Todos los estados</option>
          <option value="Activo">Activa</option>
          <option value="Inactivo">Inactiva</option>
        </select>
      </div>
      <BotonM2 className="m2t-nueva" onClick={() => setNueva(true)}>+ Nueva tutoría</BotonM2>
    </section>

    <div className="m2t-titulo-lista">
      <div>
        <h2>Tutorías registradas</h2>
        <p>Consulta los tutores responsables, las secciones asignadas y el turno correspondiente.</p>
      </div>
      <span>{visibles.length} {visibles.length === 1 ? 'tutoría asignada' : 'tutorías asignadas'}</span>
    </div>

    <section className="m2t-tarjeta m2t-tabla-tarjeta" aria-busy={cargando}>
      <table className="m2t-tabla">
        <thead>
          <tr><th>Docente</th><th>Grado</th><th>Sección</th><th>Turno</th><th>Estado</th><th>Acción</th></tr>
        </thead>
        <tbody>
          {cargando && [0, 1, 2, 3, 4].map(i => <tr key={i} className="m2t-esqueleto" aria-hidden="true"><td colSpan={6}><span /></td></tr>)}
          {!cargando && visibles.map(({ t, docente, seccion, grado }) => <tr key={t.id}>
            <td data-label="Docente"><span className="m2t-docente"><i aria-hidden="true">{inicialDocente(docente)}</i>
              <span>{nombreDocente(docente)}{notas[t.id] && <small title={notas[t.id]}>{notas[t.id]}</small>}</span></span></td>
            <td data-label="Grado">{grado?.corto ?? '—'}</td>
            <td data-label="Sección">{nombreSeccion(seccion)}</td>
            <td data-label="Turno">{seccion.turno}</td>
            <td data-label="Estado"><span className={'m2t-estado m2t-estado-' + t.estado.toLowerCase()}>{etiquetaEstado(t.estado)}</span></td>
            <td data-label="Acción"><button type="button" className="m2t-gestionar" onClick={() => setGestionando(t.id)}
              aria-label={'Gestionar tutoría de ' + nombreSeccion(seccion)}>Gestionar</button></td>
          </tr>)}
        </tbody>
      </table>
      {!cargando && visibles.length === 0 && <div className="m2t-vacio-estado" role="status">
        <strong>{hayFiltros ? 'Sin resultados' : 'Aún no hay tutorías registradas'}</strong>
        <p>{hayFiltros ? 'Ninguna tutoría coincide con los filtros elegidos.' : 'Registra la primera con «Nueva tutoría».'}</p>
        {hayFiltros && <button type="button" className="m2t-enlace" onClick={limpiar}>Limpiar filtros</button>}
      </div>}
    </section>

    <section className="m2t-control" aria-label="Control de tutorías">
      <h3>Control de tutorías</h3>
      <p>Cada sección debe contar con un único docente tutor durante el periodo lectivo vigente.</p>
    </section>

    {aviso && <div className="m2t-aviso" role="status">{aviso}</div>}
    {nueva && <NuevaTutoria onCerrar={() => setNueva(false)} onGuardada={exito} />}
    {tutoriaGestion && <GestionarTutoria tutoria={tutoriaGestion} onCerrar={() => setGestionando(null)} onGuardada={exito} />}
  </div>
}
