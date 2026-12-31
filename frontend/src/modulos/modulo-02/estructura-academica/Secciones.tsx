/** Figma: "Secciones y apertura" (1:8561), "Nueva sección" (1:12147) y "Editar sección" (1:16894). Ruta: #academico/secciones. */
import { useEffect, useState } from 'react'
import { aulaPorId, grados, nombreSeccion, periodoVigente, periodos, secciones, TURNOS } from '../base/datos'
import type { Seccion, Turno } from '../base/datos'
import { BotonM2 } from '../base/componentes/Boton'
import { CerrarModal, ModalM2 } from '../base/componentes/Modal'
import { maximoDe } from '../infraestructura/catalogos'
import { EvaluarAperturaModal } from './RevisionApertura'
import { aulasDisponibles, codigoSeccion, formularioDeSeccion, guardarSeccion, LETRAS, SECCION_VACIA, validarSeccion, type FormularioSeccion } from './datos'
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

function FormularioSeccionModal({ editando, periodoInicial, gradoInicial, onCerrar, onGuardado }: { editando?: Seccion; periodoInicial?:string; gradoInicial?:string; onCerrar: () => void; onGuardado: (mensaje: string, seccion?: Seccion) => void }) {
  const lista = periodos.usar()
  const listaGrados=grados.usar()
  const vigente = periodoVigente(lista)
  const [f, setF] = useState<FormularioSeccion>(editando ? formularioDeSeccion(editando) : { ...SECCION_VACIA(periodoInicial??vigente.id), gradoId: listaGrados.find(g => g.id === gradoInicial && g.estado === 'Activo')?.id ?? listaGrados.find(g => g.estado === 'Activo')?.id ?? '', letra: 'A', turno: 'Mañana' })
  const [matricula, setMatricula] = useState(editando?.matriculaHabilitada ? 'Habilitada' : 'No habilitada')
  const [errores, setErrores] = useState<Errores>({})
  const aulasOk = aulasDisponibles(f, editando?.id)
  const aula = f.aulaId ? aulaPorId(f.aulaId) : undefined
  const cambiar = (campo: keyof FormularioSeccion, valor: string) => {
    setF(actual => ({ ...actual, [campo]: valor, ...(campo === 'turno' || campo === 'periodoId' ? { aulaId: '',maximo:'' } : campo==='aulaId' ? {maximo:valor ? String(editando ? Math.min(maximoDe(editando),aulaPorId(valor)?.aforo??0) : aulaPorId(valor)?.aforo??'') : ''} : {}) }))
    setErrores(actual => ({ ...actual, [campo]: undefined }))
  }
  const guardar = () => {
    const encontrados = validarSeccion(f, editando?.id)
    if (Object.keys(encontrados).length) { setErrores(encontrados); return }
    const s = guardarSeccion(f, editando?.id, matricula === 'Habilitada')
    onGuardado(editando ? `Sección ${nombreSeccion(s)} actualizada.` : `Propuesta ${nombreSeccion(s)} registrada.`,s)
  }
  const aria = (campo: keyof FormularioSeccion) => ({ 'aria-invalid': !!errores[campo], 'aria-describedby': errores[campo] ? 'm2s-' + campo + '-error' : undefined })
  const titulo = editando ? 'Editar sección' : 'Registrar nueva sección'
  const periodoSeleccionado = lista.find(p => p.id === f.periodoId)

  return <ModalM2 titulo={titulo} onCerrar={onCerrar} className="m2s-modal m2s-modal-stitch m2s-modal-registro">
    <CerrarModal onClick={onCerrar} />
    <h2 className="m2s-modal-titulo">{titulo} <Estado estado={editando?.estado ?? "Propuesta"} /></h2>
    <p className="m2s-modal-sub">{editando ? 'Actualiza los datos de la sección sin cambiar su identificación.' : 'Registre la propuesta de sección vinculada a un aula y su aforo acreditado.'}</p>
    <div className="m2s-formulario m2s-registro-grid">
      <Campo id="m2s-periodoId" etiqueta="Periodo lectivo *" error={errores.periodoId}>
        {editando
          ? <input id="m2s-periodoId" value={periodoSeleccionado ? periodoSeleccionado.anio + " (" + periodoSeleccionado.estado + ")" : f.periodoId} disabled />
          : <select id="m2s-periodoId" value={f.periodoId} onChange={e => cambiar('periodoId', e.target.value)} {...aria('periodoId')}>
              {lista.filter(p => p.estado !== 'Cerrado').map(p => <option key={p.id} value={p.id}>{p.anio} ({p.estado})</option>)}
            </select>}
      </Campo>
      <Campo id="m2s-gradoId" etiqueta="Grado *" error={errores.gradoId}>
        {editando
          ? <input id="m2s-gradoId" value={grados.leer().find(g => g.id === f.gradoId)?.corto ?? f.gradoId} disabled />
          : <select id="m2s-gradoId" value={f.gradoId} onChange={e => cambiar('gradoId', e.target.value)} {...aria('gradoId')}>
              <option value="">Seleccionar grado</option>
              {listaGrados.filter(g => g.estado === 'Activo').map(g => <option key={g.id} value={g.id}>{g.corto + ' de secundaria'}</option>)}
            </select>}
      </Campo>
      <Campo id="m2s-letra" etiqueta="Denominación *" error={errores.letra}>
        {editando
          ? <input id="m2s-letra" value={f.letra} disabled />
          : <select id="m2s-letra" value={f.letra} onChange={e => cambiar('letra', e.target.value)} {...aria('letra')}>
              <option value="">Seleccionar letra</option>
              {LETRAS.map((l,i) => <option key={l} value={l}>{l} ({String(i+1).padStart(2,"0")})</option>)}
            </select>}
      </Campo>
      <Campo id="m2s-codigo" etiqueta="Código único *"><input id="m2s-codigo" value={codigoSeccion(f, periodoSeleccionado?.anio)} readOnly /></Campo>
      <Campo id="m2s-turno" etiqueta="Turno *" error={errores.turno}>
        <select id="m2s-turno" value={f.turno} onChange={e => cambiar('turno', e.target.value as Turno)} {...aria('turno')}>
          <option value="">Seleccionar turno</option>
          {TURNOS.map(t => <option key={t} value={t}>{t}</option>)}
        </select>
      </Campo>
      <Campo id="m2s-aulaId" etiqueta="Aula propuesta *" error={errores.aulaId}>
        <select id="m2s-aulaId" value={f.aulaId} onChange={e => cambiar('aulaId', e.target.value)} {...aria('aulaId')}>
          <option value="">{aulasOk.length ? 'Seleccionar aula' : 'Sin aulas disponibles'}</option>
          {aulasOk.map(a => <option key={a.id} value={a.id}>{a.codigo}</option>)}
          {editando && aula && !aulasOk.some(a => a.id === aula.id) && <option value={aula.id}>{aula.codigo}</option>}
        </select>
      </Campo>
      <Campo id="m2s-aforo" etiqueta="Aforo acreditado (aula)"><input id="m2s-aforo" value={aula?.aforoAprobado?String(aula.aforo):'—'} disabled/></Campo>
      <Campo id="m2s-maximo" etiqueta="Capacidad máxima *" error={errores.maximo}><input id="m2s-maximo" type="number" min={1} max={aula?.aforo} disabled={!aula} placeholder="Seleccione un aula primero" {...aria("maximo")} value={f.maximo} onChange={ev=>cambiar('maximo',ev.target.value)}/></Campo>
      {editando
        ? <>
            <Campo id="m2s-estado" etiqueta="Estado de la sección"><input id="m2s-estado" value={editando.estado} disabled /></Campo>
            <Campo id="m2s-matricula" etiqueta="Matrícula del periodo">
              <select id="m2s-matricula" value={matricula} onChange={e => setMatricula(e.target.value)}>
                <option value="Habilitada">Habilitada</option><option value="No habilitada">No habilitada</option>
              </select>
            </Campo>
          </>
        : <>
            <Campo id="m2s-estado" etiqueta="Estado de la sección"><input id="m2s-estado" value="Propuesta (apertura no automática)" disabled /></Campo>
            <p className="m2s-estado-nota">Toda sección nueva inicia como <b>Propuesta</b> y requiere evaluación de Dirección para pasar a Abierta.</p>
          </>}
    </div>
    {editando
      ? <Aviso titulo="El máximo no puede superar el aforo acreditado." texto="Clave única: periodo + grado + sección. Cancelar descarta cambios." />
      : <Aviso titulo="Validación activa" texto="No se permiten denominaciones duplicadas por periodo y grado (incluso si existe una sección inactiva), ni doble uso del aula en el mismo periodo y turno." />}
    <div className="m2s-acciones">
      <BotonM2 variante="secundario" onClick={onCerrar}>Cancelar</BotonM2>
      <BotonM2 className="m2s-principal" onClick={guardar}>{editando ? 'Guardar cambios' : 'Guardar propuesta'}</BotonM2>
    </div>
  </ModalM2>
}


function Estado({ estado }: { estado: Seccion['estado'] }) {
  return <span className={'m2s-estado m2s-estado-' + estado.toLowerCase()}>{estado}</span>
}

function CatalogoDenominaciones({ onCerrar }: { onCerrar: () => void }) {
  return <ModalM2 titulo="Catálogo de denominaciones" onCerrar={onCerrar} className="m2s-modal m2s-modal-stitch m2s-catalogo-modal">
    <CerrarModal onClick={onCerrar} /><h2 className="m2s-modal-titulo">Catálogo de denominaciones</h2>
    <p className="m2s-modal-sub">Denominaciones disponibles para las secciones institucionales. La misma denominación puede usarse en grados o periodos distintos.</p>
    <div className="m2s-denominaciones">{LETRAS.map((l,i) => <span key={l}>{l} ({String(i+1).padStart(2,'0')})</span>)}</div>
    <div className="m2s-acciones"><BotonM2 variante="secundario" onClick={onCerrar}>Cerrar</BotonM2></div>
  </ModalM2>
}

type ModalSeccion = {tipo:'nueva'|'catalogo'} | {tipo:'editar'|'evaluar';id:string}
export default function Secciones() {
  const listaPeriodos = periodos.usar(), listaGrados = grados.usar(), todas = secciones.usar()
  const [periodoId,setPeriodoId] = useState(periodoVigente(listaPeriodos).id)
  const periodo = listaPeriodos.find(p => p.id === periodoId) ?? periodoVigente(listaPeriodos)
  const [gradoId,setGradoId] = useState(listaGrados.find(g => g.numero === 2)?.id ?? '')
  const [turno,setTurno] = useState(''), [estado,setEstado] = useState(''), [busqueda,setBusqueda] = useState('')
  const [modal,setModal] = useState<ModalSeccion|null>(null)
  const [aviso,setAviso] = useState('')
  useEffect(() => { if (!aviso) return; const t = setTimeout(() => setAviso(''),4000); return () => clearTimeout(t) },[aviso])
  const delPeriodo = todas.filter(s => s.periodoId === periodo.id)
  const norm = (v:string) => v.toLocaleLowerCase('es').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim()
  const visibles = delPeriodo.filter(s => (!gradoId || s.gradoId === gradoId) && (!turno || s.turno === turno) && (!estado || s.estado === estado) && norm(codigoSeccion(s)+' '+codigoSeccion(s,periodo.anio)+' Sección '+s.letra+' '+nombreSeccion(s)).includes(norm(busqueda))).sort((a,b) => a.gradoId.localeCompare(b.gradoId)||a.letra.localeCompare(b.letra))
  const grado = listaGrados.find(g => g.id === gradoId)
  const seccionModal = modal && 'id' in modal ? todas.find(s => s.id === modal.id) : undefined
  const cerrar = () => setModal(null)
  const listo = (mensaje:string, guardada?:Seccion) => { cerrar(); setAviso(mensaje); if(guardada){setPeriodoId(guardada.periodoId);setGradoId(guardada.gradoId);setTurno('');setEstado('');setBusqueda('')} }
  const limpiar = () => { setGradoId('');setTurno('');setEstado('');setBusqueda('') }
  return <div className="m2s m2s-stitch">
    <header className="m2s-cabecera"><div><h1>Secciones y apertura</h1><p>Gestión de secciones por periodo y grado, y evaluación de apertura.</p></div><div className="m2s-cabecera-botones"><BotonM2 variante="secundario" onClick={() => setModal({tipo:'catalogo'})}>Catálogo de denominaciones</BotonM2><BotonM2 className="m2s-nueva" disabled={periodo.estado==='Cerrado'} onClick={() => setModal({tipo:'nueva'})}>＋ Nueva sección</BotonM2></div></header>
    <section className="m2s-tarjeta m2s-lista">
      <div className="m2s-filtros">
        <div className="m2s-filtros-campos">
          <select aria-label="Periodo lectivo" value={periodo.id} onChange={e=>setPeriodoId(e.target.value)}>{listaPeriodos.map(p=><option key={p.id} value={p.id}>{p.anio} ({p.estado})</option>)}</select>
          <select aria-label="Grado" value={gradoId} onChange={e=>setGradoId(e.target.value)}><option value="">Todos los grados</option>{listaGrados.map(g=><option key={g.id} value={g.id}>{g.denominacion}</option>)}</select>
          <select aria-label="Turno" value={turno} onChange={e=>setTurno(e.target.value)}><option value="">Todos los turnos</option>{TURNOS.map(t=><option key={t}>{t}</option>)}</select>
          <select aria-label="Estado" value={estado} onChange={e=>setEstado(e.target.value)}><option value="">Todos los estados</option>{(['Propuesta','Abierta','Inactiva'] as const).map(t=><option key={t}>{t}</option>)}</select>
          <div className="m2s-filtros-buscar"><input aria-label="Buscar código o sección" placeholder="Buscar código o sección..." value={busqueda} onChange={e=>setBusqueda(e.target.value)}/><button className="m2s-editar" onClick={limpiar}>Limpiar</button></div>
        </div>
        <span role="status">{visibles.length} {visibles.length===1?'sección':'secciones'}{grado?' en '+grado.denominacion:''}</span>
      </div>
      <div className="m2s-tabla-contenedor">
        <table className="m2s-tabla"><thead><tr><th>Código</th><th>Grado</th><th>Sección</th><th>Turno</th><th>Aula</th><th>Capacidad</th><th>Estado</th><th className="m2s-derecha">Acciones</th></tr></thead><tbody>
          {visibles.map(s=>{const aula=aulaPorId(s.aulaId);return <tr key={s.id}>
            <td data-label="Código"><b>{codigoSeccion(s)}</b></td><td data-label="Grado">{listaGrados.find(g=>g.id===s.gradoId)?.denominacion??s.gradoId}</td><td data-label="Sección">Sección {s.letra}</td><td data-label="Turno">{s.turno}</td><td data-label="Aula">{aula?.codigo??'—'}</td><td data-label="Capacidad">{aula?.aforoAprobado?maximoDe(s)+' / aforo '+aula.aforo:'—'}</td><td data-label="Estado"><Estado estado={s.estado}/></td><td data-label="Acciones" className="m2s-derecha"><div className="m2s-acciones-tabla">{s.estado==='Propuesta'&&<BotonM2 disabled={periodo.estado==='Cerrado'} onClick={()=>setModal({tipo:'evaluar',id:s.id})}>Evaluar apertura</BotonM2>}<button className="m2s-editar" disabled={periodo.estado==='Cerrado'} onClick={()=>setModal({tipo:'editar',id:s.id})} aria-label={'Editar sección '+nombreSeccion(s)}>✎ Editar</button></div></td>
          </tr>})}
        </tbody></table>
        {!visibles.length&&<div className="m2s-vacio" role="status">No hay secciones que coincidan con los filtros.</div>}
      </div>
      <footer className="m2s-leyenda"><div>Estados permitidos: <Estado estado="Propuesta"/> <Estado estado="Abierta"/> (Activa) <Estado estado="Inactiva"/> (conserva historial)</div><span>Total de secciones abiertas en {periodo.anio}: {delPeriodo.filter(s=>s.estado==='Abierta').length}</span></footer>
    </section>
    {aviso&&<div className="m2s-aviso-flotante" role="status">{aviso}</div>}
    {modal?.tipo==='nueva'&&<FormularioSeccionModal periodoInicial={periodo.id} gradoInicial={gradoId} onCerrar={cerrar} onGuardado={listo}/>}
    {modal?.tipo==='editar'&&seccionModal&&<FormularioSeccionModal editando={seccionModal} onCerrar={cerrar} onGuardado={listo}/>}
    {modal?.tipo==='evaluar'&&seccionModal&&<EvaluarAperturaModal key={seccionModal.id} seccionId={seccionModal.id} onCerrar={cerrar} onGuardado={listo}/>}
    {modal?.tipo==='catalogo'&&<CatalogoDenominaciones onCerrar={cerrar}/>}
  </div>
}
