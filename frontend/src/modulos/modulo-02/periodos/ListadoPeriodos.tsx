import { useState } from 'react'
import { periodos, type PeriodoLectivo, type EstadoPeriodo } from '../base/datos'
import { catalogoAnios, detallesPeriodo, detalleInicial, periodoSeleccionado, deIso, aIso } from './datos'
import { RegistrarAnio, type NuevoAnio } from './RegistrarAnio'
import { Icono } from './Iconos'
import { guardarEdicionPeriodo } from './modeloPeriodo'
import './periodo.css'

export default function ListadoPeriodos() {
  const lista = [...periodos.usar()].sort((a,b)=>b.anio-a.anio)
  const catalogo = catalogoAnios.usar()
  const detalles = detallesPeriodo.usar()
  const [nombre,setNombre] = useState('')
  const [anio,setAnio] = useState('')
  const [estado,setEstado] = useState('')
  const [catalogoAbierto,setCatalogoAbierto] = useState(false)
  const [registro,setRegistro] = useState(false)
  const [editandoId,setEditandoId] = useState<string|null>(null)
  const editando=lista.find(p=>p.id===editandoId&&p.estado!=='Cerrado')
  const [nuevoAnio,setNuevoAnio] = useState('')
  const [denominacion,setDenominacion] = useState('')
  const [mensaje,setMensaje] = useState('')
  const [editCatalogo,setEditCatalogo]=useState<number|null>(null)
  const [editDenom,setEditDenom]=useState('')
  const disponibles = catalogo.filter(a=>!lista.some(p=>p.anio===a.anio)).sort((a,b)=>a.anio-b.anio)
  const vigente = lista.find(p=>p.estado==='Vigente')
  const filas = lista.filter(p=>(!anio || String(p.anio)===anio) && (!estado || p.estado===estado) &&
    (p.nombre+' Año Escolar '+p.anio+' Secundaria').toLocaleLowerCase().includes(nombre.trim().toLocaleLowerCase()))
  function abrir(p: PeriodoLectivo, editar=false) {
    periodoSeleccionado.guardar(p.id)
    if(editar&&p.estado!=='Cerrado'){setMensaje('');setEditandoId(p.id);return}
    location.hash='#academico/periodos/calendario'
  }
  function guardar(nuevo: NuevoAnio) {
    if (periodos.leer().some(p=>p.anio===nuevo.anio)) { setRegistro(false);setMensaje('El año ya tiene un periodo registrado.');return }
    const id='P'+nuevo.anio
    periodos.guardar(xs=>[...xs,{id,anio:nuevo.anio,nombre:nuevo.nombre,estado:'Programado',fechaInicio:aIso(nuevo.inicio),fechaFin:aIso(nuevo.fin),actualizado:new Date().toLocaleDateString('es-PE')}])
    detallesPeriodo.guardar(xs=>({...xs,[id]:nuevo.detalle}))
    periodoSeleccionado.guardar(id)
    setRegistro(false);setCatalogoAbierto(false);setNombre('');setAnio('');setEstado('');setMensaje('Periodo lectivo '+nuevo.anio+' registrado como Programado.')
  }
  function agregarAnio() {
    const numero=Number(nuevoAnio)
    if(!/^\d{4}$/.test(nuevoAnio)||numero<1000||catalogo.some(a=>a.anio===numero)){setMensaje('El año debe tener cuatro dígitos y ser único.');return}
    catalogoAnios.guardar(xs=>[...xs,{anio:numero,denominacion:denominacion.trim()}]);setNuevoAnio('');setDenominacion('');setMensaje('Año añadido al catálogo.')
  }
  return <section className="m2p-periodo m2p-listado-stitch">
    <header className="m2p-listado-cabecera">
      <div><div className="m2p-listado-titulo"><h1>Periodos lectivos</h1><small>Datos de demostración</small></div><p>Gestiona el calendario escolar de la institución</p></div>
      <div className="m2p-listado-botones"><span className="m2p-vigente-indicador"><i/> Año vigente: <strong>{vigente?.anio??'—'}</strong></span>
        <button className="m2p-listado-boton" onClick={()=>{setCatalogoAbierto(v=>!v);setMensaje('')}} aria-expanded={catalogoAbierto}><Icono nombre="calendario"/> Catálogo de años</button>
        <button className="m2p-listado-primario" onClick={()=>{setMensaje(''); if(disponibles.length){setRegistro(true)}else{setCatalogoAbierto(true);setMensaje('Añade un año disponible al catálogo antes de registrar un periodo.')}}}><Icono nombre="mas"/> Nuevo periodo</button></div>
    </header>
    {catalogoAbierto&&<section className="m2p-periodo-catalogo"><p>Un año del catálogo no crea un periodo lectivo.</p><label>Año<input maxLength={4} value={nuevoAnio} onChange={e=>setNuevoAnio(e.target.value)}/></label><label>Denominación oficial<input value={denominacion} onChange={e=>setDenominacion(e.target.value)}/></label><button onClick={agregarAnio}>Añadir año</button><ul>{[...catalogo].sort((a,b)=>b.anio-a.anio).map(a=><li key={a.anio}>{a.anio} · {a.denominacion||'Pendiente de publicación'} {editCatalogo===a.anio?<><input aria-label={'Denominación de '+a.anio} value={editDenom} onChange={e=>setEditDenom(e.target.value)}/><button onClick={()=>{catalogoAnios.guardar(xs=>xs.map(x=>x.anio===a.anio?{...x,denominacion:editDenom.trim()}:x));setEditCatalogo(null)}}>Guardar denominación</button><button onClick={()=>setEditCatalogo(null)}>Cancelar</button></>:<button onClick={()=>{setEditCatalogo(a.anio);setEditDenom(a.denominacion)}}>Editar denominación</button>} {!lista.some(p=>p.anio===a.anio)&&<button onClick={()=>catalogoAnios.guardar(xs=>xs.filter(x=>x.anio!==a.anio))}>Eliminar</button>}</li>)}</ul></section>}
    {mensaje&&<p className="m2p-listado-mensaje" role="status">{mensaje}</p>}
    <section className="m2p-listado-filtros" aria-label="Filtros de periodos">
      <label>Buscar por nombre<input placeholder="Ej. Año Escolar 2026 — Secundaria" value={nombre} onChange={e=>setNombre(e.target.value)}/></label>
      <label>Año<select value={anio} onChange={e=>setAnio(e.target.value)}><option value="">Todos</option>{lista.map(p=><option key={p.id}>{p.anio}</option>)}</select></label>
      <label>Estado<select value={estado} onChange={e=>setEstado(e.target.value)}><option value="">Todos</option>{(['Programado','Vigente','Cerrado'] as EstadoPeriodo[]).map(e=><option key={e}>{e}</option>)}</select></label>
      <button className="m2p-listado-boton" onClick={()=>{setNombre('');setAnio('');setEstado('')}}>Limpiar</button>
    </section>
    <section className="m2p-listado-info"><div><p><Icono nombre="info" tam={16}/> Registro único de periodo lectivo: los demás módulos consultan este mismo calendario.</p><div className="m2p-listado-leyenda"><span><i className="programado"/> <b>Programado:</b> en preparación, editable antes de iniciar.</span><span><i className="vigente"/> <b>Vigente:</b> periodo lectivo actual, admite ajustes autorizados.</span><span><i className="cerrado"/> <b>Cerrado:</b> finalizado, solo consulta sin modificaciones.</span></div></div><small>{filas.length} {filas.length===1?'periodo registrado':'periodos registrados'}</small></section>
    <div className="m2p-listado-tabla"><table><thead><tr>{['Año','Nombre','Denominación oficial','Inicio','Fin','Organización','Estado','Acciones'].map(x=><th key={x}>{x}</th>)}</tr></thead><tbody>
      {filas.map(p=>{const d=detalles[p.id]??detalleInicial(p.anio);return <tr key={p.id}><td><strong>{p.anio}</strong></td><td>{p.nombre}</td><td className="m2p-listado-muted">{catalogo.find(a=>a.anio===p.anio)?.denominacion||'Pendiente de publicación'}</td><td>{deIso(p.fechaInicio)}</td><td>{deIso(p.fechaFin)}</td><td>{d.organizacion.startsWith('Bimestres')?'Bimestres (4)':'Trimestres (3)'}</td><td><span className={'m2p-listado-estado '+p.estado.toLowerCase()}><i/>{p.estado}</span></td><td><div className="m2p-listado-acciones"><button className="m2p-listado-boton" aria-label={'Ver periodo '+p.anio} onClick={()=>abrir(p)}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg></button>{p.estado==='Cerrado'?<button className="m2p-listado-boton" onClick={()=>abrir(p)}><Icono nombre="candado" tam={14}/> Solo consulta</button>:<button className="m2p-listado-boton" onClick={()=>abrir(p,true)}>✎ Editar</button>}</div></td></tr>})}
      {!filas.length&&<tr><td colSpan={8}>No se encontraron periodos con los filtros seleccionados.</td></tr>}
    </tbody></table></div>
    <footer className="m2p-pie"><span>I.E. Mariscal Castilla · Sistema de Gestión de Matrículas y Asistencias<br/>Datos de demostración · {vigente?.anio}</span><span>Última actualización: {vigente?.actualizado??'—'}</span></footer>
    {editando&&<RegistrarAnio key={editando.id} registrados={lista.map(p=>p.anio)} disponibles={disponibles} edicion={{periodo:editando,detalle:detalles[editando.id]??detalleInicial(editando.anio),denominacion:catalogo.find(a=>a.anio===editando.anio)?.denominacion??''}} onGuardar={nuevo=>{const error=guardarEdicionPeriodo(editando.id,nuevo);if(error)return error;setEditandoId(null);setMensaje('Periodo lectivo '+nuevo.anio+' actualizado.')}} onCerrar={()=>setEditandoId(null)}/>}
    {registro&&<RegistrarAnio registrados={lista.map(p=>p.anio)} disponibles={disponibles} onGuardar={guardar} onCerrar={()=>setRegistro(false)}/>}
  </section>
}
