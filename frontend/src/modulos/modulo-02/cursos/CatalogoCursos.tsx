import { useState } from 'react'
import { BotonM2 } from '../base/componentes/Boton'
import { cursos, grados } from '../base/datos'
import { irM2 } from '../base/rutas'
import {
  BLOQUE_GENERAL, IconoCurso, LIMITE_PAGINA, Paginacion, PieCursos, SelectorCursos,
  gradosCurso, ordenarCursos, tipoCurso, type CursoCatalogo,
} from './elementosCursos'
import comunicacion from './recursos/comunicacion.svg'
import buscar from './recursos/buscar.svg'
import editar from './recursos/editar.svg'
import informacion from './recursos/informacion.svg'
import './cursos.css'

/** Figma: M2 · Coordinador · NUEVO · 04 · Catálogo de cursos (1:10866). */
export default function CatalogoCursos() {
  const catalogo: CursoCatalogo[] = cursos.usar()
  const listaGrados = grados.usar()
  const [filtro, setFiltro] = useState({ curso: '', tipo: '', grado: '' })
  const [pagina, setPagina] = useState(0)
  const [selector, setSelector] = useState(false)
  const filtrados = catalogo.filter(c => (!filtro.curso || c.id === filtro.curso)
    && (!filtro.tipo || c.tipo === filtro.tipo) && (!filtro.grado || c.gradoIds.includes(filtro.grado))).sort(ordenarCursos)
  const paginaActual = Math.min(pagina, Math.max(0, Math.ceil(filtrados.length / LIMITE_PAGINA) - 1))
  const filas = filtrados.slice(paginaActual * LIMITE_PAGINA, (paginaActual + 1) * LIMITE_PAGINA)

  function filtrar(campo: keyof typeof filtro, valor: string) {
    setFiltro(actual => ({ ...actual, [campo]: valor }))
    setPagina(0)
    setSelector(false)
  }
  return <section className="m2c-pagina m2c-catalogo">
    <header className="m2c-encabezado"><div><h1>Catálogo de cursos</h1><p>Registra y actualiza los cursos y áreas curriculares.</p></div>
      <BotonM2 className="m2c-boton m2c-nuevo" onClick={() => irM2('cursos/nuevo')}>+ Nuevo curso</BotonM2>
    </header>
    <div className="m2c-tarjeta m2c-filtros">
      <div className="m2c-campo"><span id="m2c-filtro-curso">Curso</span>
        <BotonM2 variante="secundario" className="m2c-filtro-curso" onClick={() => setSelector(true)} aria-labelledby="m2c-filtro-curso m2c-curso-elegido">
          <img src={buscar} alt="" /><span id="m2c-curso-elegido">{catalogo.find(c => c.id === filtro.curso)?.nombre ?? 'Todos los cursos'}</span>
        </BotonM2>
      </div>
      <label className="m2c-campo">Tipo<select value={filtro.tipo} onChange={e => filtrar('tipo', e.target.value)}><option value="">Todos los tipos</option><option>Área curricular</option><option value="Taller">Curso</option></select></label>
      <label className="m2c-campo">Grado<select value={filtro.grado} onChange={e => filtrar('grado', e.target.value)}><option value="">Todos los grados</option>
        {listaGrados.map(g => <option value={g.id} key={g.id}>{g.denominacion}</option>)}</select></label>
      <BotonM2 className="m2c-boton m2c-limpiar" variante="secundario" onClick={() => { setFiltro({ curso: '', tipo: '', grado: '' }); setPagina(0) }}>Limpiar filtros</BotonM2>
    </div>
    <article className="m2c-tarjeta m2c-listado">
      <div className="m2c-listado-cabecera"><span className="m2c-icono"><img alt="" src={comunicacion} /></span><h2>Cursos registrados</h2>
        <span className="m2c-contador"><strong>{filtrados.length}</strong> cursos</span></div>
      <div className="m2c-tabla-contenedor"><table className="m2c-tabla">
        <thead><tr>{['Código', 'Curso o área curricular', 'Tipo', 'Grados', 'Bloque', 'Acciones'].map(t => <th key={t} scope="col">{t}</th>)}</tr></thead>
        <tbody>{filas.map(c => <tr key={c.id}><td>{c.codigo}</td><th scope="row"><span className="m2c-curso-nombre"><IconoCurso curso={c} />{c.nombre}</span></th>
          <td><span className="m2c-etiqueta">{tipoCurso(c.tipo)}</span></td><td><span className="m2c-etiqueta m2c-etiqueta-azul">{gradosCurso(c, listaGrados)}</span></td>
          <td>{c.bloque ?? BLOQUE_GENERAL}</td><td><BotonM2 aria-label={'Editar ' + c.nombre} className="m2c-editar" variante="secundario" onClick={() => irM2('cursos/editar', { id: c.id })}>
            <img alt="" src={editar} />Editar</BotonM2></td></tr>)}
          {!filas.length && <tr><td colSpan={6}>No se encontraron cursos con los filtros seleccionados.</td></tr>}</tbody>
      </table></div>
      <Paginacion total={filtrados.length} pagina={paginaActual} cambiar={setPagina} />
    </article>
    <aside className="m2c-nota"><img alt="" src={informacion} /><p>Datos para revisar el flujo de gestión.</p></aside>
    <PieCursos />
    {selector && <SelectorCursos opciones={[{ id: '', texto: 'Todos los cursos' }, ...[...catalogo].sort(ordenarCursos).map(c => ({ id: c.id, texto: c.nombre }))]}
      onCerrar={() => setSelector(false)} elegir={id => filtrar('curso', id)} />}
  </section>
}
