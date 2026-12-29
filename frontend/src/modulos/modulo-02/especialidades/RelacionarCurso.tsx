import { useState, type ReactNode } from 'react'
import { BotonM2 } from '../base/componentes/Boton'
import { cursos, docentes, especialidades, type Especialidad } from '../base/datos'
import { validarCompatibilidad, registrarHistorial } from './modelo'
import informacion from './recursos/informacion.svg'
import candado from './recursos/candado.svg'
import alerta from './recursos/alerta.svg'
import confirmar from './recursos/confirmar.svg'

/** Figma: M2 · Especialidades · Relacionar curso (1:5648). */
export default function RelacionarCurso({ especialidad, volver }: { especialidad: Especialidad; volver: () => void }) {
  const catalogo = cursos.usar()
  const vinculados = catalogo.filter(c => especialidad.cursoIds.includes(c.id))
  const vigentes = catalogo.filter(c => c.estado === 'Activo')
  const [vinculo, setVinculo] = useState('')
  const [cursoId, setCursoId] = useState('')
  const [modificar, setModificar] = useState(false)
  const [validado, setValidado] = useState(false)
  const [error, setError] = useState('')
  const origen = modificar ? vinculo : ''
  const curso = vigentes.find(c => c.id === cursoId)
  const duplicado = Boolean(curso && curso.id !== origen && especialidad.cursoIds.includes(curso.id))
  const detalle = error || (duplicado ? 'Este curso ya está relacionado con la especialidad.' : !curso ? 'Selecciona un curso vigente del catálogo.' : '')

  function seleccionar(id: string) {
    setCursoId(id); setValidado(false); setError('')
  }

  function confirmarVinculo() {
    if (detalle || !curso) return
    const actual = especialidades.leer().find(e => e.id === especialidad.id)
    if (!actual) return
    if (origen && !actual.cursoIds.includes(origen)) { setError('El vínculo seleccionado ya no está disponible.'); return }
    if (curso.id !== origen && actual.cursoIds.includes(curso.id)) { setError('Este curso ya está relacionado con la especialidad.'); return }
    const siguientes=especialidades.leer().map(e => e.id === actual.id
      ? { ...e, cursoIds: origen ? e.cursoIds.map(id => id === origen ? curso.id : id) : [...e.cursoIds, curso.id] } : e)
    const problema=validarCompatibilidad(docentes.leer(),siguientes)
    if(problema){setError(problema);return}
    registrarHistorial()
    especialidades.guardar(siguientes)
    volver()
  }

  const selector = (nombre: string, invalido = false) => <label className="m2e-campo">{nombre}
    <select aria-label={nombre} value={cursoId} aria-invalid={invalido} onChange={e => seleccionar(e.target.value)}>
      <option value="">Seleccionar curso</option>{vigentes.map(c => <option key={c.id} value={c.id}>{c.codigo} · {c.nombre}</option>)}</select>
  </label>

  return <section className="m2e-pagina m2e-vinculo">
    <header className="m2e-encabezado"><div><h1>Relacionar curso del catálogo</h1><p>Especialidad seleccionada · Relaciones del catálogo</p></div>
      <span className="m2e-pill m2e-periodo">Especialidad {especialidad.estado === 'Activo' ? 'activa' : 'inactiva'}</span></header>
    <Nota icono={informacion} tipo="azul" titulo="Relación de catálogo">Este vínculo define compatibilidad entre especialidad y curso. Las asignaciones a docentes, grados, secciones y periodos se gestionan por separado.</Nota>
    <div className="m2e-vinculo-grid">
      <div className="m2e-vinculo-columna">
        <article className="m2e-vinculo-tarjeta"><h2>Especialidad seleccionada</h2>
          <div className="m2e-campo">Nombre<div className="m2e-lectura">{especialidad.nombre}</div></div>
          <span className="m2e-pill m2e-periodo">{vinculados.length} cursos</span>
          <p>Las relaciones pertenecen únicamente a la especialidad seleccionada. No modifican cursos ni carga docente.</p></article>
        <article className="m2e-vinculo-tarjeta"><h2>Vínculos existentes</h2>
          <div className="m2e-mini-tabla"><table><thead><tr><th scope="col">Código</th><th scope="col">Curso del catálogo</th></tr></thead>
            <tbody>{vinculados.map(c => <tr key={c.id}><td>{c.codigo}</td><td><button type="button" aria-pressed={vinculo === c.id} onClick={() => {
              setVinculo(c.id); setModificar(false); seleccionar(c.id)
            }}>{c.nombre}</button></td></tr>)}
              {!vinculados.length && <tr><td colSpan={2}>No hay vínculos registrados.</td></tr>}</tbody></table></div>
          <p>Catálogo actual. Pulsa una fila para seleccionar su vínculo.</p></article>
        <Nota icono={candado} titulo="Unicidad de relaciones">No se repite un par especialidad–curso ni especialidad–docente. Las relaciones existentes se consultan o actualizan, no se duplican.</Nota>
      </div>
      <div className="m2e-vinculo-columna">
        <article className="m2e-vinculo-tarjeta"><h2>1. Curso del catálogo vigente</h2>
          {selector('Curso del catálogo', Boolean(detalle))}
          {detalle && <><span className="m2e-error">{detalle}</span><Nota icono={alerta} tipo="error" titulo="Validación de la relación seleccionada">{detalle}</Nota></>}
          <div className="m2e-herramientas">
            <BotonM2 variante="secundario" disabled={!vinculo} onClick={() => { setModificar(true); setValidado(false); setError('') }}>Modificar vínculo</BotonM2>
            <BotonM2 disabled={Boolean(detalle)} onClick={() => setValidado(true)}>Validar selección</BotonM2>
            {modificar && <BotonM2 variante="secundario" onClick={() => { setModificar(false); seleccionar('') }}>Cancelar modificación</BotonM2>}
          </div></article>
        <article className="m2e-vinculo-tarjeta"><h2>2. Selecciona y confirma la operación</h2>
          {selector('Seleccionar otro curso del catálogo')}
          <div className="m2e-mini-tabla"><table><thead><tr><th scope="col">Selección</th><th scope="col">Curso</th><th scope="col">Compatibilidad</th></tr></thead>
            <tbody><tr><td>●</td><td>{curso?.nombre ?? 'Elige un curso en los campos superiores'}</td><td>Catálogo vigente</td></tr>
            <tr><td>—</td><td>Los pares existentes no se duplican</td><td>Validación al confirmar</td></tr></tbody></table></div>
          <Nota icono={confirmar} tipo="exito" titulo="Confirmación de cambios">{validado && curso ? curso.nombre + ' está listo para confirmar.'
            : curso ? 'Valida la relación seleccionada.' : 'No hay un curso seleccionado.'}</Nota>
          <p>{detalle || (modificar ? 'Se actualizará el vínculo existente.' : 'Confirma para guardar el vínculo.')}</p></article>
      </div>
    </div>
    <div className="m2e-vinculo-acciones"><p>Selecciona un vínculo existente para retirarlo o modificarlo. Los duplicados no se guardan.</p>
      <div className="m2e-acciones"><BotonM2 variante="secundario" onClick={volver}>Volver</BotonM2>
        <BotonM2 disabled={Boolean(detalle) || !validado} onClick={confirmarVinculo}>Confirmar vínculo</BotonM2></div></div>
    <footer className="m2e-pie"><span>I.E. Mariscal Castilla · Gestión Académica</span><span>Datos y documentos de demostración</span></footer>
  </section>
}

function Nota({ icono, titulo, tipo = 'neutro', children }: { icono: string; titulo: string; tipo?: 'azul' | 'neutro' | 'error' | 'exito'; children: ReactNode }) {
  return <aside className={'m2e-vinculo-nota m2e-vinculo-' + tipo} role={tipo === 'error' ? 'alert' : undefined}>
    <img src={icono} width="18" height="18" alt="" /><div><strong>{titulo}</strong><p>{children}</p></div>
  </aside>
}
