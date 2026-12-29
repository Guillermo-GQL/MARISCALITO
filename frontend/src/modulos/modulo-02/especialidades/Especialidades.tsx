import { useEffect, useState, type FormEvent } from 'react'
import { BotonM2 } from '../base/componentes/Boton'
import { CerrarModal, ModalM2 } from '../base/componentes/Modal'
import { cursos, docentes, especialidades, nombreDocente, usePeriodoVigente, type Docente, type Especialidad } from '../base/datos'
import { irM2, parametrosRuta, rutaDesdeHash, useHashM2 } from '../base/rutas'
import { validarNombreEspecialidad, validarCompatibilidad, registrarHistorial } from './modelo'
import RelacionarCurso from './RelacionarCurso'
import './especialidades.css'

type EspecialidadEditable = Especialidad & { observacion?: string }
type Dialogo = { modo: 'editor'; id?: string } | { modo: 'gestionar'; id: string } | null
const OTRA_AREA = 'Otra área (especificar)'
const AREAS_PRIORITARIAS = ['Comunicación', 'Matemática', 'Ciencia y Tecnología', 'Educación Física']

/** Figma: M2 · Coordinador · 05 · Especialidades (1:14681). */
export default function Especialidades() {
  const hash = useHashM2()
  const ruta = rutaDesdeHash(hash)
  const lista: EspecialidadEditable[] = especialidades.usar()
  const profesores = docentes.usar()
  const periodo = usePeriodoVigente()
  const [busqueda, setBusqueda] = useState('')
  const [estado, setEstado] = useState('')
  const [dialogo, setDialogo] = useState<Dialogo>(null)
  const [aviso, setAviso] = useState<{ titulo: string; texto: string } | null>(null)
  const seleccionado = lista.find(e => e.id === dialogo?.id)
  const relacion = lista.find(e => e.id === parametrosRuta().id)
  const filas = lista.filter(e => e.nombre.toLocaleLowerCase('es').includes(busqueda.trim().toLocaleLowerCase('es')) && (!estado || e.estado === estado))
  const contar = (id: string) => profesores.filter(d => d.especialidadIds.includes(id)).length

  if (ruta === 'especialidades/relacionar') {
    if (!relacion) return <section className="m2e-pagina"><p>La especialidad solicitada no existe.</p><BotonM2 variante="secundario" onClick={() => irM2('especialidades')}>Volver</BotonM2></section>
    return <RelacionarCurso key={relacion.id} especialidad={relacion} volver={() => irM2('especialidades')} />
  }

  function guardarEspecialidad(datos: Omit<EspecialidadEditable, 'id' | 'cursoIds'>, id?: string) {
    const nueva: EspecialidadEditable = { ...datos, id: id ?? 'ESP-' + crypto.randomUUID(), cursoIds: [] }
    registrarHistorial()
    especialidades.guardar(actual => id ? actual.map(e => e.id === id ? { ...e, ...datos } : e) : [...actual, nueva])
    setDialogo(id ? { modo: 'gestionar', id } : null)
    setAviso({ titulo: id ? 'Especialidad actualizada' : 'Especialidad registrada', texto: 'Registro confirmado, datos y listado actualizados.' })
  }

  return <section className="m2e-pagina">
    <header className="m2e-encabezado"><div><h1>Especialidades</h1>
      <p>Registra especialidades y relaciónalas con los docentes y cursos correspondientes.</p></div>
      {periodo && <span className="m2e-pill m2e-periodo">Periodo lectivo {periodo.anio} · {periodo.estado}</span>}</header>
    <div className="m2e-filtros">
      <label className="m2e-campo">Buscar especialidad<input type="search" placeholder="Buscar por nombre" value={busqueda} onChange={e => setBusqueda(e.target.value)} /></label>
      <label className="m2e-campo">Estado<select value={estado} onChange={e => setEstado(e.target.value)}>
        <option value="">Todas las especialidades</option><option value="Activo">Activa</option><option value="Inactivo">Inactiva</option></select></label>
      <BotonM2 className="m2e-primario" onClick={() => setDialogo({ modo: 'editor' })}>+ Nueva especialidad</BotonM2>
    </div>
    <div className="m2e-archivo">
      <div><h2>Archivo de especialidades</h2><p>Consulta, actualiza y asigna especialidades a los docentes registrados.</p></div>
      <span>{filas.length} especialidades registradas</span>
    </div>
    <div className="m2e-listado">
      <div className="m2e-scroll"><table className="m2e-tabla">
        <thead><tr>{['Especialidad', 'Docentes asignados', 'Cursos relacionados', 'Estado', 'Acción'].map(t => <th scope="col" key={t}>{t}</th>)}</tr></thead>
        <tbody>{filas.map(e => <tr key={e.id}>
          <th scope="row"><span className="m2e-nombre"><span className={'m2e-letra' + (e.estado === 'Inactivo' ? ' m2e-letra-inactiva' : '')} aria-hidden="true">{e.nombre.charAt(0).toLocaleUpperCase('es')}</span>{e.nombre}</span></th>
          <td>{contar(e.id)} docentes</td><td>{e.cursoIds.length} cursos</td>
          <td><EstadoEspecialidad estado={e.estado} /></td>
          <td><BotonM2 className="m2e-gestionar" variante="secundario" aria-label={'Gestionar ' + e.nombre}
            onClick={() => setDialogo({ modo: 'gestionar', id: e.id })}>Gestionar</BotonM2></td>
        </tr>)}
        {!filas.length && <tr><td colSpan={5}>No se encontraron especialidades con los filtros seleccionados.</td></tr>}</tbody>
      </table></div>
    </div>
    <aside className="m2e-nota"><strong>Control de asignación</strong><p>Una misma especialidad no puede asignarse dos veces al mismo docente.</p></aside>
    <footer className="m2e-pie"><span>I.E. Mariscal Castilla · Gestión Académica</span><span>Última actualización: 14 oct 2026 · 09:20</span></footer>
    {dialogo?.modo === 'editor' && <EditorEspecialidad especialidad={seleccionado}
      cerrar={() => setDialogo(seleccionado ? { modo: 'gestionar', id: seleccionado.id } : null)} guardar={guardarEspecialidad} />}
    {dialogo?.modo === 'gestionar' && seleccionado && <GestionarEspecialidad key={seleccionado.id} especialidad={seleccionado}
      profesores={profesores} cerrar={() => setDialogo(null)} editar={() => setDialogo({ modo: 'editor', id: seleccionado.id })}
      confirmar={() => { setDialogo(null); setAviso({ titulo: 'Cambios guardados', texto: 'Se actualizaron las relaciones de la especialidad.' }) }} />}
    {aviso && <AvisoEspecialidad {...aviso} cerrar={() => setAviso(null)} />}
  </section>
}

function EstadoEspecialidad({ estado }: { estado: Especialidad['estado'] }) {
  return <span className={'m2e-pill ' + (estado === 'Activo' ? 'm2e-activa' : 'm2e-inactiva')}>{estado === 'Activo' ? 'Activa' : 'Inactiva'}</span>
}

/** Figma: M2 · Especialidades · Modal nueva (1:14990) y Selector área curricular (1:15059). */
function EditorEspecialidad({ especialidad, cerrar, guardar }: {
  especialidad?: EspecialidadEditable; cerrar: () => void
  guardar: (datos: Omit<EspecialidadEditable, 'id' | 'cursoIds'>, id?: string) => void
}) {
  const catalogo = cursos.usar()
  const areas = AREAS_PRIORITARIAS.filter(area => catalogo.some(c => c.nombre === area && c.estado === 'Activo'))
  const [nombre, setNombre] = useState(especialidad?.nombre ?? '')
  const [area, setArea] = useState(especialidad?.areaCurricular ?? '')
  const [personalizada, setPersonalizada] = useState(Boolean(area && !areas.includes(area)))
  const [observacion, setObservacion] = useState(especialidad?.observacion ?? '')
  const [estado, setEstado] = useState<Especialidad['estado']>(especialidad?.estado ?? 'Activo')
  const [selector, setSelector] = useState(false)
  const [error, setError] = useState('')
  const titulo = especialidad ? 'Editar especialidad' : 'Nueva especialidad'

  function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    if (!nombre.trim() || !area.trim()) { setError('Nombre y área obligatorios. Pulsa el campo para elegir un valor.'); return }
    const problema=validarNombreEspecialidad(nombre,especialidad?.id)
    if(problema){setError(problema);return}
    if(especialidad){
      const problema=validarCompatibilidad(docentes.leer(),especialidades.leer().map(e=>e.id===especialidad.id?{...e,estado}:e))
      if(problema){setError(problema);return}
    }
    guardar({ nombre: nombre.trim(), areaCurricular: area.trim(), estado, observacion: observacion.trim() }, especialidad?.id)
  }

  return <ModalM2 titulo={titulo} onCerrar={cerrar} className="m2e-modal m2e-editor">
    <CerrarModal onClick={cerrar} />
    <h2>{titulo}</h2><p className="m2e-subtitulo">Registra una especialidad para asignarla posteriormente a docentes y cursos.</p>
    <form onSubmit={enviar}>
      <label className="m2e-campo">Nombre de la especialidad<input required value={nombre} onChange={e => setNombre(e.target.value)} /></label>
      <div className="m2e-doble">
        <label className="m2e-campo">Estado inicial<select value={estado} onChange={e => setEstado(e.target.value as Especialidad['estado'])}>
          <option value="Activo">Activa</option><option value="Inactivo">Inactiva</option></select></label>
        <div className="m2e-campo m2e-area"><span id="m2e-area-label">Área curricular</span>
          <button type="button" className="m2e-elegir-area" aria-labelledby="m2e-area-label" aria-expanded={selector} onClick={() => setSelector(!selector)}>{personalizada ? OTRA_AREA : area}</button>
          {selector && <div role="group" aria-label="Opciones de área curricular" className="m2e-opciones">
            {[...areas, OTRA_AREA].map(opcion => <button type="button" key={opcion} onClick={() => {
              setPersonalizada(opcion === OTRA_AREA)
              setArea(opcion === OTRA_AREA ? '' : opcion)
              setSelector(false)
            }}>{opcion}</button>)}
          </div>}
        </div>
      </div>
      {personalizada && <label className="m2e-campo">Especificar área curricular<input required value={area} onChange={e => setArea(e.target.value)} /></label>}
      <label className="m2e-campo">Observación (opcional)<textarea placeholder="Agrega una nota interna sobre esta especialidad." value={observacion} onChange={e => setObservacion(e.target.value)} /></label>
      <p className={'m2e-ayuda' + (error ? ' m2e-ayuda-error' : '')} role={error ? 'alert' : undefined}>{error || 'Nombre y área obligatorios. Pulsa el campo para elegir un valor.'}</p>
      <div className="m2e-acciones"><BotonM2 variante="secundario" onClick={cerrar}>Cancelar</BotonM2>
        <BotonM2 className="m2e-primario" type="submit">Guardar especialidad</BotonM2></div>
    </form>
  </ModalM2>
}

/** Figma: M2 · Especialidades · Gestionar (1:15079). */
function GestionarEspecialidad({ especialidad, profesores, cerrar, editar, confirmar }: {
  especialidad: EspecialidadEditable; profesores: Docente[]; cerrar: () => void; editar: () => void; confirmar: () => void
}) {
  const catalogo = cursos.usar()
  const vinculados = catalogo.filter(c => especialidad.cursoIds.includes(c.id))
  const [asignados, setAsignados] = useState(() => profesores.filter(d => d.especialidadIds.includes(especialidad.id)).map(d => d.id))
  const [retirar, setRetirar] = useState(false)
  const [retirados, setRetirados] = useState<string[]>([])
  const [agregar, setAgregar] = useState(false)
  const [docente, setDocente] = useState('')
  const [errorGestion,setErrorGestion]=useState('')
  const disponibles = profesores.filter(d => d.estado === 'Activo' && !asignados.includes(d.id))
  const visibles = vinculados.filter(c => !retirados.includes(c.id))
  const tieneCambios = retirados.length > 0 || profesores.some(p => asignados.includes(p.id) !== p.especialidadIds.includes(especialidad.id))

  function guardar() {
    const siguientes=docentes.leer().map(d => {
      if (asignados.includes(d.id)) return d.especialidadIds.includes(especialidad.id) ? d : { ...d, especialidadIds: [...d.especialidadIds, especialidad.id] }
      return d.especialidadIds.includes(especialidad.id) ? { ...d, especialidadIds: d.especialidadIds.filter(id => id !== especialidad.id) } : d
    })
    const catalogoNuevo=especialidades.leer().map(e => e.id === especialidad.id ? {...e,cursoIds:e.cursoIds.filter(id=>!retirados.includes(id))}:e)
    const problema=validarCompatibilidad(siguientes,catalogoNuevo)
    if(problema){setErrorGestion(problema);return}
    if(siguientes.some(d=>d.estado==='Activo'&&d.especialidadIds.length===0&&docentes.leer().find(x=>x.id===d.id)?.especialidadIds.length)){setErrorGestion('Un docente activo debe conservar al menos una especialidad.');return}
    registrarHistorial()
    docentes.guardar(siguientes)
    especialidades.guardar(catalogoNuevo)
    confirmar()
  }

  return <ModalM2 titulo="Gestionar especialidad" onCerrar={cerrar} className="m2e-modal m2e-modal-gestionar">
    <CerrarModal onClick={cerrar} /><h2>Gestionar especialidad</h2><p className="m2e-subtitulo">Consulta sus asignaciones y mantén la información actualizada.</p>
    <div className="m2e-ficha"><button type="button" aria-label={'Editar ' + especialidad.nombre} onClick={editar}
      disabled={tieneCambios} title="Editar especialidad"><strong>{especialidad.nombre}</strong><span>{especialidad.areaCurricular}</span></button><EstadoEspecialidad estado={especialidad.estado} /></div>
    <section><h3>Docentes asignados</h3><BotonM2 variante="secundario" onClick={() => setAgregar(!agregar)}>Añadir docente</BotonM2>
      {agregar && <div className="m2e-herramientas">
        <select aria-label="Docente disponible" value={docente} onChange={e => setDocente(e.target.value)}>
          <option value="">Seleccionar docente</option>{disponibles.map(d => <option key={d.id} value={d.id}>{nombreDocente(d)}</option>)}</select>
        <BotonM2 disabled={!disponibles.some(d => d.id === docente)} onClick={() => {
          setAsignados(actual => actual.includes(docente) ? actual : [...actual, docente]); setDocente(''); setAgregar(false)
        }}>Añadir</BotonM2>
      </div>}
      <div className="m2e-relacion-lista m2e-docentes">
        {profesores.filter(d => asignados.includes(d.id)).map(d => <div className="m2e-relacion-item" key={d.id}>
          <div><strong>{nombreDocente(d)}</strong><span>DNI {d.dni}</span></div>
          <button type="button" className="m2e-retiro-docente" onClick={() => setAsignados(actual => actual.filter(id => id !== d.id))} aria-label={'Retirar a ' + nombreDocente(d)}>Retirar</button></div>)}
        {!asignados.length && <p>Sin docentes asignados.</p>}
      </div>
    </section>
    <section><h3>Cursos relacionados</h3><div className="m2e-herramientas">
      <BotonM2 variante="secundario" disabled={tieneCambios} onClick={() => irM2('especialidades/relacionar', { id: especialidad.id })}>Vincular curso</BotonM2>
      <BotonM2 disabled={!visibles.length} onClick={() => setRetirar(!retirar)}>Retirar vínculo</BotonM2>
    </div><div className="m2e-relacion-lista"><strong>{visibles.length} cursos</strong>
      {visibles.map(c => retirar ? <button type="button" key={c.id} className="m2e-retiro-curso" onClick={() => setRetirados(actual => [...actual, c.id])}>
        Retirar {c.codigo} · {c.nombre}</button> : <span key={c.id}>{c.codigo} · {c.nombre}</span>)}
      {!visibles.length && <p>Sin cursos relacionados.</p>}
    </div></section>
    {errorGestion&&<p className="m2e-error" role="alert">{errorGestion}</p>}<div className="m2e-gestionar-pie"><div><p>Añade o retira docentes; pulsa Guardar para confirmar las relaciones.</p>
      <p>No se permite repetir el vínculo especialidad–docente ni especialidad–curso.</p></div>
      <BotonM2 className="m2e-primario" onClick={guardar}>Guardar</BotonM2></div>
  </ModalM2>
}

/** Figma: M2 · Especialidades · Especialidad creada (1:15071). */
function AvisoEspecialidad({ titulo, texto, cerrar }: { titulo: string; texto: string; cerrar: () => void }) {
  useEffect(() => {
    const timer = window.setTimeout(cerrar, 7000)
    return () => window.clearTimeout(timer)
  }, [cerrar])
  return <aside className="m2e-toast" role="status"><span aria-hidden="true">✓</span><div><strong>{titulo}</strong><p>{texto}</p></div>
    <button type="button" onClick={cerrar} aria-label="Cerrar aviso">Listo</button></aside>
}
