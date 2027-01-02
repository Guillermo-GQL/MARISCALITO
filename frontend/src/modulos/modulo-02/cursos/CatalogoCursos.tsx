import { useState } from 'react'
import { BotonM2 } from '../base/componentes/Boton'
import { cursos, grados } from '../base/datos'
import { irM2, rutaDesdeHash, useHashM2 } from '../base/rutas'
import FormularioCurso from './FormularioCurso'
import { ordenarCursos, tipoCurso, type CursoCatalogo } from './elementosCursos'
import { filtrarCursos, textoGradosCurso } from './modelo'
import './catalogo-stitch.css'

const FILTRO_VACIO = { busqueda: '', grado: '', tipo: '' }

/** Listado Stitch: mismo catálogo compartido, sin cambiar datos ni identificadores. */
export default function CatalogoCursos() {
  const catalogo: CursoCatalogo[] = cursos.usar()
  const listaGrados = grados.usar()
  const ruta = rutaDesdeHash(useHashM2())
  const [filtro, setFiltro] = useState(FILTRO_VACIO)
  const [aviso, setAviso] = useState('')
  const filas = filtrarCursos(catalogo, filtro).sort(ordenarCursos)
  const editar = ruta === 'cursos/editar' || ruta === 'cursos/nuevo'
  const cambiar = (campo: keyof typeof filtro, valor: string) => setFiltro(actual => ({ ...actual, [campo]: valor }))
  const cerrar = () => irM2('cursos')
  const guardado = (mensaje: string) => { setAviso(mensaje); cerrar() }

  return <section className="m2cc">
    <header className="m2cc-cabecera">
      <div><h1>Catálogo de cursos</h1><p>Registro maestro de cursos y áreas curriculares de Secundaria (ejemplos de demostración, no plan oficial de la I.E.).</p></div>
      <BotonM2 onClick={() => { setAviso(''); irM2('cursos/nuevo') }}>＋ Nuevo curso o área</BotonM2>
    </header>
    {aviso && <p className="m2cc-aviso" role="status">{aviso}</p>}
    <section className="m2cc-filtros" aria-label="Filtros del catálogo">
      <label className="m2cc-busqueda"><span aria-hidden="true">⌕</span><input type="search" aria-label="Buscar por código o nombre" placeholder="Buscar por código o nombre..." value={filtro.busqueda} onChange={e => cambiar('busqueda', e.target.value)} /></label>
      <select aria-label="Grado" value={filtro.grado} onChange={e => cambiar('grado', e.target.value)}>
        <option value="">Todos los grados</option>{listaGrados.map(g => <option key={g.id} value={g.id}>{g.denominacion}</option>)}
      </select>
      <select aria-label="Tipo" value={filtro.tipo} onChange={e => cambiar('tipo', e.target.value)}>
        <option value="">Todos los tipos</option><option>Área curricular</option><option value="Taller">Curso</option>
      </select>
      <BotonM2 variante="secundario" onClick={() => setFiltro(FILTRO_VACIO)}>Limpiar</BotonM2>
      <span className="m2cc-contador" aria-live="polite">{filas.length === catalogo.length ? catalogo.length+' cursos en catálogo (demo)' : filas.length+' de '+catalogo.length+' cursos (demo)'}</span>
    </section>
    <div className="m2cc-lista"><table className="m2cc-tabla">
      <thead><tr>{['Código', 'Curso o área', 'Tipo', 'Grados', 'Estado', 'Acciones'].map(t => <th key={t} scope="col">{t}</th>)}</tr></thead>
      <tbody>{filas.map(c => <tr key={c.id}>
        <td><strong>{c.codigo}</strong></td><th scope="row">{c.nombre}</th><td>{tipoCurso(c.tipo)}</td><td>{textoGradosCurso(c, listaGrados)}</td>
        <td><span className={'m2cc-estado '+(c.estado === 'Activo' ? 'm2cc-activo' : 'm2cc-inactivo')}>{c.estado}</span></td>
        <td><BotonM2 aria-label={'Editar '+c.nombre} variante="secundario" onClick={() => { setAviso(''); irM2('cursos/editar',{id:c.id}) }}>✎ Editar</BotonM2></td>
      </tr>)}
      {!filas.length && <tr><td className="m2cc-sin-datos" colSpan={6}>No se encontraron cursos con los filtros seleccionados.</td></tr>}</tbody>
    </table></div>
    {editar && <FormularioCurso onCerrar={cerrar} onGuardado={guardado}/>}
  </section>
}
