import { useRef, useState, type FormEvent } from 'react'
import { BotonM2 } from '../base/componentes/Boton'
import { CerrarModal, ModalM2 } from '../base/componentes/Modal'
import { cursos, grados, niveles, planCursos, type Curso } from '../base/datos'
import { irM2, parametrosRuta, useHashM2 } from '../base/rutas'
import { validarCatalogoCurso } from './modelo'
import { BLOQUE_GENERAL, PieCursos, gradosCurso, tipoCurso, type CursoCatalogo } from './elementosCursos'
import alerta from './recursos/alerta.svg'
import candado from './recursos/candado.svg'
import './cursos.css'

export default function FormularioCurso() {
  const hash = useHashM2()
  const catalogo: CursoCatalogo[] = cursos.usar()
  const { id } = parametrosRuta()
  const existente = catalogo.find(c => c.id === id)
  if (id && !existente) return <section className="m2c-pagina"><p role="status">El curso solicitado no existe.</p>
    <BotonM2 variante="secundario" onClick={() => irM2('cursos')}>Volver al catálogo</BotonM2></section>
  return <EditorCurso key={hash} existente={existente} catalogo={catalogo} />
}

/** Figma: M2 · Cursos · Código duplicado (1:5913). */
function EditorCurso({ existente, catalogo }: { existente?: CursoCatalogo; catalogo: CursoCatalogo[] }) {
  const listaGrados = grados.usar()
  const listaNiveles = niveles.usar()
  const nivelInicial = existente?.nivelId ?? listaNiveles[0]?.id ?? ''
  const [formulario, setFormulario] = useState({
    codigo: existente?.codigo ?? '', nombre: existente?.nombre ?? '', tipo: existente?.tipo ?? 'Taller' as Curso['tipo'],
    nivelId: nivelInicial, bloque: existente?.bloque ?? BLOQUE_GENERAL,
    gradoIds: existente?.gradoIds ?? listaGrados.filter(g => g.nivelId === nivelInicial && g.estado==='Activo').map(g => g.id),
  })
  const [interaccion, setInteraccion] = useState(false)
  const [error, setError] = useState('')
  const [verRegistro, setVerRegistro] = useState(false)
  const codigoRef = useRef<HTMLInputElement>(null)
  const codigo = formulario.codigo.trim().toUpperCase()
  const repetido = catalogo.find(c => c.id !== existente?.id && codigo && c.codigo.toUpperCase() === codigo)
  const titulo = existente ? 'Editar curso' : 'Nuevo curso'

  function guardar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setInteraccion(true)
    const nombre = formulario.nombre.trim()
    if (repetido) return
    const problema=validarCatalogoCurso(codigo,nombre,formulario.gradoIds,formulario.nivelId,existente?.id)
    if(problema){setError(problema);return}
    if (!codigo || !nombre || !formulario.gradoIds.length) {
      setError('Completa el código, el nombre y al menos un grado.')
      return
    }
    if (existente && planCursos.leer().some(p => p.cursoId === existente.id && !formulario.gradoIds.includes(p.gradoId))) {
      setError('Retira primero el curso de los planes que utilizan los grados que quieres quitar.')
      return
    }
    const curso: CursoCatalogo = { ...formulario, codigo, nombre,
      id: existente?.id ?? 'C-' + crypto.randomUUID(), estado: existente?.estado ?? 'Activo' }
    cursos.guardar(actual => existente ? actual.map(c => c.id === curso.id ? curso : c) : [...actual, curso])
    irM2('cursos')
  }

  return <section className="m2c-pagina m2c-estado">
    <header className="m2c-encabezado"><div><h1>Catálogo de cursos</h1><p>Registra y actualiza los cursos y áreas curriculares.</p></div>
      <span className="m2c-etiqueta m2c-etiqueta-azul">{titulo}</span></header>
    <form className="m2c-tarjeta m2c-formulario" onSubmit={guardar}>
      <h2>{titulo}</h2><p>Completa los datos del catálogo. El código identifica al curso de forma única.</p>
      <div className="m2c-formulario-fila">
        <div className="m2c-campo"><label htmlFor="m2c-codigo">Código *</label><input id="m2c-codigo" ref={codigoRef} required value={formulario.codigo}
          aria-invalid={Boolean(repetido && interaccion)} aria-describedby={repetido && interaccion ? 'm2c-codigo-error' : undefined}
          onBlur={() => setInteraccion(true)} onChange={e => setFormulario({ ...formulario, codigo: e.target.value })} />
          {repetido && interaccion && <small id="m2c-codigo-error" className="m2c-error">Código en uso. {codigo} ya pertenece a {repetido.nombre}.</small>}</div>
        <label className="m2c-campo">Nombre del curso o área curricular *<input required value={formulario.nombre}
          onChange={e => setFormulario({ ...formulario, nombre: e.target.value })} /></label>
      </div>
      <div className="m2c-formulario-fila">
        <label className="m2c-campo">Tipo *<select value={formulario.tipo} onChange={e => setFormulario({ ...formulario, tipo: e.target.value as Curso['tipo'] })}>
          <option value="Taller">Curso</option><option>Área curricular</option></select></label>
        <label className="m2c-campo">Bloque *<select value={formulario.bloque} onChange={e => setFormulario({ ...formulario, bloque: e.target.value })}>
          {[...new Set([BLOQUE_GENERAL, ...catalogo.flatMap(c => c.bloque ? [c.bloque] : [])])].map(b => <option key={b}>{b}</option>)}</select></label>
      </div>
      <small>Tipos disponibles: Curso / Área curricular. La clasificación se administra en el catálogo institucional.</small>
      {listaNiveles.length > 1 && <label className="m2c-campo">Nivel *<select required value={formulario.nivelId}
        onChange={e => setFormulario({ ...formulario, nivelId: e.target.value, gradoIds: [] })}>
        {listaNiveles.map(n => <option key={n.id} value={n.id}>{n.nombre}</option>)}</select></label>}
      <fieldset className="m2c-grados"><legend>Grados en los que se dicta *</legend>
        <div>{listaGrados.filter(g => g.nivelId === formulario.nivelId).map(g => <label key={g.id}>
          <input type="checkbox" checked={formulario.gradoIds.includes(g.id)}
            onChange={e => setFormulario({ ...formulario, gradoIds: e.target.checked ? [...formulario.gradoIds, g.id] : formulario.gradoIds.filter(id => id !== g.id) })} />{g.corto}</label>)}</div>
      </fieldset>
      {repetido && interaccion && <aside className="m2c-alerta m2c-alerta-error" role="alert"><img alt="" src={alerta} /><div>
        <strong>No se puede guardar el curso</strong><p>Ya existe un registro con el código {codigo}. Cambia el código por uno disponible o consulta el curso existente. Los demás datos del formulario se conservan.</p></div></aside>}
      {error && <p className="m2c-error" role="alert">{error}</p>}
      <div className="m2c-formulario-pie"><small>El código se comprueba automáticamente en todo el catálogo; el mismo código no se reutiliza para otro curso.</small>
        <div className="m2c-acciones"><BotonM2 variante="secundario" onClick={() => irM2('cursos')}>Cancelar</BotonM2>
          {repetido && interaccion && <BotonM2 variante="secundario" onClick={() => codigoRef.current?.focus()}>Corregir código</BotonM2>}
          <BotonM2 type="submit" disabled={Boolean(repetido && interaccion)}>Guardar curso</BotonM2>
        </div>
      </div>
    </form>
    {repetido && interaccion && <article className="m2c-tarjeta m2c-formulario">
      <h2>Registro que utiliza este código</h2><div className="m2c-registro-previo">
        <div><strong>{repetido.codigo} · {repetido.nombre}</strong><small>{tipoCurso(repetido.tipo)} · {repetido.bloque ?? BLOQUE_GENERAL} · {gradosCurso(repetido, listaGrados)}</small></div>
        <span className="m2c-etiqueta">Ya registrado</span><BotonM2 variante="secundario" onClick={() => setVerRegistro(true)}>Ver existente</BotonM2></div>
    </article>}
    <aside className="m2c-alerta m2c-alerta-suave"><img alt="" src={candado} /><div><strong>Datos del catálogo de demostración</strong>
      <p>Los nombres, códigos y bloques son datos de ejemplo para la gestión. No se incorpora ni se infiere normativa curricular.</p></div></aside>
    <PieCursos detalle="Datos y documentos de demostración" />
    {verRegistro && repetido && <ModalM2 titulo="Curso existente" className="m2c-selector" onCerrar={() => setVerRegistro(false)}>
      <div className="m2c-selector-cabecera"><h2>Curso existente</h2><CerrarModal onClick={() => setVerRegistro(false)} /></div>
      <strong>{repetido.codigo} · {repetido.nombre}</strong>
      <p>{tipoCurso(repetido.tipo)} · {repetido.bloque ?? BLOQUE_GENERAL} · {gradosCurso(repetido, listaGrados)}</p>
    </ModalM2>}
  </section>
}
