/** Figma: "Secciones y apertura" (1:8561), "Nueva sección" (1:12147) y "Editar sección" (1:16894). Ruta: #academico/secciones. */
import { useEffect, useState } from 'react'
import { aulaPorId, grados, nombreSeccion, periodoVigente, periodos, secciones, TURNOS } from '../base/datos'
import type { Seccion, Turno } from '../base/datos'
import { BotonM2 } from '../base/componentes/Boton'
import { CerrarModal, ModalM2 } from '../base/componentes/Modal'
import { maximoDe } from '../infraestructura/catalogos'
import { hrefM2, irM2 } from '../base/rutas'
import { aulasDisponibles, formularioDeSeccion, guardarSeccion, LETRAS, MINIMO_APERTURA, solicitudesUnicas, SECCION_VACIA, validarSeccion, type FormularioSeccion } from './datos'
import './secciones.css'

type Errores = ReturnType<typeof validarSeccion>

function Campo({ id, etiqueta, error, children }: { id: string; etiqueta: string; error?: string; children: React.ReactNode }) {
  return <div className="m2s-campo">
    <label htmlFor={id}>{etiqueta}</label>{children}
    {error && <p id={id + '-error'} className="m2s-error" role="alert">{error}</p>}
  </div>
}

function Aviso({ titulo, texto, error }: { titulo: string; texto: string; error?: boolean }) {
  return <div className={'m2s-aviso' + (error ? ' m2s-aviso-error' : '')} role={error ? 'alert' : undefined}>
    <i aria-hidden="true">!</i><div><strong>{titulo}</strong><span>{texto}</span></div>
  </div>
}

/* ── Nueva / Editar sección ── */

function FormularioSeccionModal({ editando, periodoInicial, onCerrar, onGuardado }: { editando?: Seccion; periodoInicial?:string; onCerrar: () => void; onGuardado: (mensaje: string) => void }) {
  const lista = periodos.usar()
  const listaGrados=grados.usar()
  const vigente = periodoVigente(lista)
  const [f, setF] = useState<FormularioSeccion>(editando ? formularioDeSeccion(editando) : SECCION_VACIA(periodoInicial??vigente.id))
  const [matricula, setMatricula] = useState(editando?.matriculaHabilitada ? 'Habilitada' : 'No habilitada')
  const [errores, setErrores] = useState<Errores>({})
  const aulasOk = aulasDisponibles(f, editando?.id)
  const aula = f.aulaId ? aulaPorId(f.aulaId) : undefined
  const cambiar = (campo: keyof FormularioSeccion, valor: string) => {
    setF(actual => ({ ...actual, [campo]: valor, ...(campo === 'turno' || campo === 'periodoId' ? { aulaId: '',maximo:'' } : campo==='aulaId'&&!editando ? {maximo:String(aulaPorId(valor)?.aforo??'')} : {}) }))
    setErrores(actual => ({ ...actual, [campo]: undefined }))
  }
  const guardar = () => {
    const encontrados = validarSeccion(f, editando?.id)
    if (Object.keys(encontrados).length) { setErrores(encontrados); return }
    const s = guardarSeccion(f, editando?.id, matricula === 'Habilitada')
    onGuardado(editando ? `Sección ${nombreSeccion(s)} actualizada.` : `Propuesta ${nombreSeccion(s)} registrada.`)
  }
  const aria = (campo: keyof FormularioSeccion) => ({ 'aria-invalid': !!errores[campo], 'aria-describedby': errores[campo] ? 'm2s-' + campo + '-error' : undefined })
  const titulo = editando ? 'Editar sección' : 'Nueva sección'

  return <ModalM2 titulo={titulo} onCerrar={onCerrar} className="m2s-modal">
    <CerrarModal onClick={onCerrar} />
    <h2 className="m2s-modal-titulo">{titulo}</h2>
    <p className="m2s-modal-sub">{editando ? 'Actualiza los datos y valida los requisitos de apertura.' : 'Registra la propuesta y valida el criterio de apertura.'}</p>
    <div className="m2s-formulario">
      <Campo id="m2s-periodoId" etiqueta="Periodo lectivo" error={errores.periodoId}>
        {editando
          ? <input id="m2s-periodoId" value={vigente.id === f.periodoId ? String(vigente.anio) : f.periodoId} disabled />
          : <select id="m2s-periodoId" value={f.periodoId} onChange={e => cambiar('periodoId', e.target.value)} {...aria('periodoId')}>
              {lista.filter(p => p.estado !== 'Cerrado').map(p => <option key={p.id} value={p.id}>{p.anio} · {p.estado}</option>)}
            </select>}
      </Campo>
      <Campo id="m2s-gradoId" etiqueta="Grado" error={errores.gradoId}>
        {editando
          ? <input id="m2s-gradoId" value={grados.leer().find(g => g.id === f.gradoId)?.corto ?? f.gradoId} disabled />
          : <select id="m2s-gradoId" value={f.gradoId} onChange={e => cambiar('gradoId', e.target.value)} {...aria('gradoId')}>
              <option value="">Seleccionar grado</option>
              {listaGrados.filter(g => g.estado === 'Activo').map(g => <option key={g.id} value={g.id}>{g.denominacion.split(' ')[0]}</option>)}
            </select>}
      </Campo>
      <Campo id="m2s-letra" etiqueta="Sección" error={errores.letra}>
        {editando
          ? <input id="m2s-letra" value={f.letra} disabled />
          : <select id="m2s-letra" value={f.letra} onChange={e => cambiar('letra', e.target.value)} {...aria('letra')}>
              <option value="">Seleccionar letra</option>
              {LETRAS.map(l => <option key={l} value={l}>{l}</option>)}
            </select>}
      </Campo>
      <Campo id="m2s-turno" etiqueta="Turno" error={errores.turno}>
        <select id="m2s-turno" value={f.turno} onChange={e => cambiar('turno', e.target.value as Turno)} {...aria('turno')}>
          <option value="">Seleccionar turno</option>
          {TURNOS.map(t => <option key={t} value={t}>{t}</option>)}
        </select>
      </Campo>
      <Campo id="m2s-aulaId" etiqueta="Aula propuesta" error={errores.aulaId}>
        <select id="m2s-aulaId" value={f.aulaId} onChange={e => cambiar('aulaId', e.target.value)} {...aria('aulaId')}>
          <option value="">{aulasOk.length ? 'Seleccionar aula' : 'Sin aulas disponibles'}</option>
          {aulasOk.map(a => <option key={a.id} value={a.id}>{a.codigo}</option>)}
          {editando && aula && !aulasOk.some(a => a.id === aula.id) && <option value={aula.id}>{aula.codigo}</option>}
        </select>
      </Campo>
      <Campo id="m2s-aforo" etiqueta="Aforo acreditado"><input id="m2s-aforo" value={aula?.aforoAprobado?String(aula.aforo):'—'} disabled/></Campo>
      <Campo id="m2s-maximo" etiqueta="Máximo autorizado" error={errores.maximo}><input id="m2s-maximo" type="number" min={1} max={aula?.aforo} value={f.maximo} onChange={ev=>cambiar('maximo',ev.target.value)}/></Campo>
      {editando
        ? <>
            <Campo id="m2s-estado" etiqueta="Estado"><input id="m2s-estado" value={editando.estado} disabled /></Campo>
            <Campo id="m2s-matricula" etiqueta="Matrícula del periodo">
              <select id="m2s-matricula" value={matricula} onChange={e => setMatricula(e.target.value)}>
                <option value="Habilitada">Habilitada</option><option value="No habilitada">No habilitada</option>
              </select>
            </Campo>
          </>
        : <>
            <Campo id="m2s-solicitudes" etiqueta="Solicitudes únicas"><input id="m2s-solicitudes" value="0" disabled /></Campo>
            <Campo id="m2s-aprobacion" etiqueta="Aprobación"><input id="m2s-aprobacion" value="Pendiente de Dirección" disabled /></Campo>
          </>}
    </div>
    {editando
      ? <Aviso titulo="El máximo no puede superar el aforo acreditado." texto="Clave única: periodo + grado + sección. Cancelar descarta cambios." />
      : <Aviso titulo={aula?.aforoAprobado ? `${aula.codigo}: aforo aprobado ${aula.aforo}. Guardar no abre ni matricula automáticamente.` : 'Elige un aula con aforo aprobado. Guardar no abre ni matricula automáticamente.'}
          texto="La información se valida antes de guardar." />}
    <div className="m2s-acciones">
      <BotonM2 variante="secundario" onClick={onCerrar}>Cancelar</BotonM2>
      <BotonM2 className="m2s-principal" onClick={guardar}>{editando ? 'Guardar cambios' : 'Guardar propuesta'}</BotonM2>
    </div>
  </ModalM2>
}

/* ── Pantalla ── */

export default function Secciones() {
  const listaPeriodos=periodos.usar()
  const [periodoId,setPeriodoId]=useState(periodoVigente(listaPeriodos).id)
  const periodo=listaPeriodos.find(p=>p.id===periodoId)??periodoVigente(listaPeriodos)
  const todas = secciones.usar()
  const [cargando, setCargando] = useState(true)
  const [modal, setModal] = useState<{ tipo: 'nueva' } | { tipo: 'editar'; id: string } | null>(null)
  const [aviso, setAviso] = useState<string | null>(null)
  useEffect(() => { const t = setTimeout(() => setCargando(false), 350); return () => clearTimeout(t) }, [])
  useEffect(() => { if (!aviso) return; const t = setTimeout(() => setAviso(null), 4000); return () => clearTimeout(t) }, [aviso])

  const delPeriodo = todas.filter(s => s.periodoId === periodo.id)
    .sort((a, b) => a.gradoId.localeCompare(b.gradoId) || a.letra.localeCompare(b.letra))
  const cuenta = (estado: Seccion['estado']) => delPeriodo.filter(s => s.estado === estado).length
  const propuesta = delPeriodo.find(s => s.estado === 'Propuesta')
  const seccionModal = modal?.tipo === 'editar' ? todas.find(s => s.id === modal.id) : undefined
  const verRevision = () => propuesta ? irM2('secciones/revision', { id: propuesta.id }) : setAviso('No hay propuestas pendientes de revisión.')
  const listo = (mensaje: string) => { setModal(null); setAviso(mensaje) }

  return <div className="m2s">
    <header className="m2s-cabecera">
      <div>
        <h1>Secciones y apertura</h1><select aria-label="Periodo" value={periodo.id} onChange={e=>setPeriodoId(e.target.value)}>{listaPeriodos.map(p=><option key={p.id} value={p.id}>{p.anio} · {p.estado}</option>)}</select>
        <p>Periodo {periodo.anio} · Secundaria · Turno mañana · Apertura por sección con {MINIMO_APERTURA} solicitudes únicas y aprobación de Dirección.</p>
      </div>
      <BotonM2 className="m2s-nueva" disabled={periodo.estado==="Cerrado"} onClick={() => setModal({ tipo: 'nueva' })}>＋ Nueva sección</BotonM2>
    </header>

    <section className="m2s-kpis" aria-label="Resumen de secciones">
      <article className="m2s-tarjeta m2s-kpi"><span>Secciones abiertas</span><strong>{cuenta('Abierta')}</strong><small>Periodo {periodo.anio}</small></article>
      <article className="m2s-tarjeta m2s-kpi"><span>Secciones propuestas</span><strong>{cuenta('Propuesta')}</strong><small>Propuestas</small></article>
      <article className="m2s-tarjeta m2s-kpi"><span>Secciones inactivas</span><strong>{cuenta('Inactiva')}</strong><small>Inactivas</small></article>
      <article className="m2s-tarjeta m2s-kpi m2s-kpi-criterio"><span>Criterio de apertura</span><strong>{MINIMO_APERTURA} estudiantes únicos</strong><small>Mínimo por sección</small></article>
    </section>

    <div className="m2s-cuerpo">
      <section className="m2s-tarjeta m2s-lista" aria-busy={cargando}>
        <h2>Secciones por grado</h2>
        <p className="m2s-sub">Consulta las solicitudes y el estado de apertura de cada sección.</p>
        <div className="m2s-tabla-contenedor">
          <table className="m2s-tabla">
            <thead><tr><th>Grado</th><th>Sección</th><th>Turno</th><th>Aula</th><th>Capacidad</th><th>Solicitudes únicas</th><th>Estado</th></tr></thead>
            <tbody>
              {cargando && [0, 1, 2, 3, 4].map(i => <tr key={i} className="m2s-esqueleto" aria-hidden="true"><td colSpan={7}><span /></td></tr>)}
              {!cargando && delPeriodo.map(s => {
                const aula = aulaPorId(s.aulaId)
                return <tr key={s.id}>
                  <td data-label="Grado"><b>{s.gradoId.replace('SEC-', '')}.º</b>
                    <button type="button" className="m2s-enlace" disabled={periodo.estado==="Cerrado"} onClick={() => setModal({ tipo: 'editar', id: s.id })} aria-label={'Editar sección ' + nombreSeccion(s)}>Editar</button></td>
                  <td data-label="Sección"><b>{s.letra}</b></td>
                  <td data-label="Turno">{s.turno}</td>
                  <td data-label="Aula">{aula?.codigo ?? '—'}</td>
                  <td data-label="Capacidad">{aula?.aforoAprobado ? maximoDe(s) : '—'}</td>
                  <td data-label="Solicitudes únicas">{s.estado==='Propuesta'?solicitudesUnicas(s):s.solicitudes ?? '—'}</td>
                  <td data-label="Estado"><span className={'m2s-estado m2s-estado-' + s.estado.toLowerCase()}>{s.estado}</span></td>
                </tr>
              })}
            </tbody>
          </table>
          {!cargando && delPeriodo.length === 0 && <div className="m2s-vacio" role="status"><strong>Aún no hay secciones en el periodo {periodo.anio}</strong><p>Usa «Nueva sección» para registrar la primera propuesta.</p></div>}
        </div>
        <p className="m2s-pie">{delPeriodo.length} secciones registradas. Solicitudes ≠ matrícula.</p>
      </section>

      <aside className="m2s-tarjeta m2s-criterio" aria-label="Criterio de apertura">
        <h2>Criterio de apertura</h2>
        <div className="m2s-minimo"><span>Mínimo requerido</span><strong>{MINIMO_APERTURA} estudiantes únicos</strong><small>en CADA sección</small></div>
        <h3>Reglas aplicadas</h3>
        <ul>
          <li>Se cuenta una vez cada estudiante</li>
          <li>Se evalúa cada sección por separado</li>
          <li>Requiere aprobación de Dirección</li>
          <li>Clave: periodo + grado + sección</li>
        </ul>
        <BotonM2 variante="secundario" className="m2s-ver" onClick={verRevision}>Ver solicitudes</BotonM2>
        {propuesta
          ? <a className="m2s-revision" href={hrefM2('secciones/revision', { id: propuesta.id })}><strong>Revisión de apertura</strong>
              <span>Consulta requisitos y aprobación de {nombreSeccion(propuesta)}.</span></a>
          : <div className="m2s-revision m2s-revision-vacia"><strong>Revisión de apertura</strong><span>No hay propuestas pendientes.</span></div>}
      </aside>
    </div>

    {aviso && <div className="m2s-aviso-flotante" role="status">{aviso}</div>}
    {modal?.tipo === 'nueva' && <FormularioSeccionModal periodoInicial={periodo.id} onCerrar={() => setModal(null)} onGuardado={listo} />}
    {modal?.tipo === 'editar' && seccionModal && <FormularioSeccionModal editando={seccionModal} onCerrar={() => setModal(null)} onGuardado={listo} />}
  </div>
}
