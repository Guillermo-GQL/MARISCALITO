import { useState } from 'react'
import { periodos, grados, TURNOS } from '../base/datos'
import { catalogoAnios, detalleInicial, detallesPeriodo, periodoSeleccionado, deIso } from './datos'
import { RegistrarAnio, type NuevoAnio } from './RegistrarAnio'
import { guardarEdicionPeriodo } from './modeloPeriodo'
import { Icono } from './Iconos'
import './periodo.css'

/** Calendario escolar: consulta de solo lectura; editar abre el mismo formulario del listado. */
export default function PeriodoLectivo() {
  const lista=[...periodos.usar()].sort((a,b)=>b.anio-a.anio)
  const detalles=detallesPeriodo.usar()
  const catalogo=catalogoAnios.usar()
  const activos=grados.usar().filter(g=>g.estado==='Activo'&&g.nivelId==='SEC')
  const id=periodoSeleccionado.usar()
  const periodo=lista.find(p=>p.id===id)??lista.find(p=>p.estado==='Vigente')??lista[0]
  const [editando,setEditando]=useState(()=>new URLSearchParams(location.hash.split('?')[1]??'').get('editar')==='1')
  if(!periodo)return <p>No hay periodos registrados.</p>
  const detalle=detalles[periodo.id]??detalleInicial(periodo.anio)
  const denominacion=catalogo.find(a=>a.anio===periodo.anio)?.denominacion??''
  const bimestres=detalle.organizacion.startsWith('Bimestres')
  const etapas=bimestres?detalle.bimestres:detalle.trimestres
  const inicio=deIso(periodo.fechaInicio),fin=deIso(periodo.fechaFin)
  const cerrar=()=>{setEditando(false);if(location.hash.includes('?editar=1'))history.replaceState(null,'','#academico/periodos/calendario')}
  const guardar=(nuevo:NuevoAnio)=>{const error=guardarEdicionPeriodo(periodo.id,nuevo);if(error)return error;cerrar()}
  return <section className="m2p-periodo m2p-calendario-stitch">
    <header className="m2p-cal-cabecera">
      <button className="m2p-listado-boton" onClick={()=>{location.hash='#academico/periodos'}}>← Volver</button>
      <div className="m2p-cal-identidad"><div className="m2p-cal-titulo"><h1>Detalle y calendario escolar</h1><span className={'m2p-listado-estado '+periodo.estado.toLowerCase()}><i/>{periodo.estado}</span><small>Datos de demostración</small></div><p>{periodo.nombre} · Del {inicio} al {fin}</p></div>
      <div className="m2p-cal-acciones"><label>Periodo: <select value={periodo.id} onChange={e=>{setEditando(false);periodoSeleccionado.guardar(e.target.value)}}>{lista.map(p=><option value={p.id} key={p.id}>{p.anio} · {p.estado}</option>)}</select></label>{periodo.estado!=='Cerrado'&&<button className="m2p-listado-primario" onClick={()=>setEditando(true)}>✎ Editar periodo</button>}</div>
    </header>
    <div className="m2p-detalle-stitch">
      <section className="m2p-cal-datos"><h3>Datos del periodo</h3><dl className="m2p-detalle-grid">{[['Año',String(periodo.anio)],['Nombre',periodo.nombre],['Nivel','Secundaria'],['Estado',periodo.estado],['Fecha de inicio',inicio],['Fecha de fin',fin],['Organización',bimestres?'Bimestres (4)':'Trimestres (3)'],['Denominación oficial',denominacion||'Pendiente de definir']].map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl></section>
      <section className="m2p-cal-tabla"><div className="m2p-detalle-titulo"><h3>Etapas</h3><small>Vista de solo lectura</small></div><table className="m2p-reg-etapas"><thead><tr><th>Etapa</th><th>Fecha inicio</th><th>Fecha fin</th></tr></thead><tbody>{etapas.map((e,i)=><tr key={e.nombre}><td>{bimestres?'Bimestre':'Trimestre'} {i+1}</td><td>{e.inicio}</td><td>{e.fin}</td></tr>)}</tbody></table></section>
      <div className="m2p-detalle-dos"><section><h3>Turnos y grados</h3><small>Turnos</small><div className="m2p-detalle-tags">{(detalle.turnoIds??TURNOS).map(t=><span key={t}>{t}</span>)}</div><small>Grados (Secundaria)</small><div className="m2p-detalle-tags">{activos.filter(g=>(detalle.gradoIds??activos.map(x=>x.id)).includes(g.id)).map(g=><span key={g.id}>{g.denominacion}</span>)}</div></section><section><h3>Aprobación del calendario</h3><dl className="m2p-detalle-grid">{[['N.° de resolución directoral',detalle.aprobacion==='Pendiente de aprobación'?'Aprobación pendiente':detalle.acta],['Fecha de aprobación',detalle.fechaAprobacion||'Pendiente'],['PDF adjunto',detalle.pdfAprobacion?.name??'Pendiente']].map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl></section></div>
      <section className="m2p-cal-tabla"><div className="m2p-detalle-titulo"><h3>Feriados del periodo</h3></div><table className="m2p-reg-etapas"><thead><tr><th>Fecha</th><th>Descripción</th></tr></thead><tbody>{(detalle.feriados??[]).slice().sort((a,b)=>a.fecha.localeCompare(b.fecha)).map(f=><tr key={f.fecha}><td>{deIso(f.fecha)}</td><td>{f.descripcion}</td></tr>)}{!detalle.feriados?.length&&<tr><td colSpan={2}>Sin feriados registrados.</td></tr>}</tbody></table></section>
    </div>
    <footer className="m2p-pie"><span>I.E. Mariscal Castilla · Sistema de Gestión de Matrículas y Asistencias<br/>Datos de demostración · {periodo.anio}</span><span>Última actualización: {periodo.actualizado}</span></footer>
    {editando&&periodo.estado!=='Cerrado'&&<RegistrarAnio key={periodo.id} registrados={lista.map(p=>p.anio)} disponibles={[]} edicion={{periodo,detalle,denominacion}} onGuardar={guardar} onCerrar={cerrar}/>}
  </section>
}
