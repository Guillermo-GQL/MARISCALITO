import { useState } from 'react'
import { Superposicion } from './Ventanas'
import { Icono } from './Iconos'
import { aIso, deIso, detalleInicial, etapasDelAnio, ORGANIZACIONES, type DetallePeriodo } from './datos'
import { grados, TURNOS, type PeriodoLectivo } from '../base/datos'
import { validarPeriodo, ESTADOS, type DatosPeriodo, type TabPeriodo } from './modeloPeriodo'
import { errorFechasEscolares, limitesEscolares } from './reglasFechas'

export type NuevoAnio = DatosPeriodo
type Tab = TabPeriodo
const TABS: Tab[]=['Datos generales','Calendario','Turnos y grados','Feriados','Aprobación']
type Catalogo = {anio:number;denominacion:string}

export function RegistrarAnio({ registrados, disponibles, edicion, onGuardar, onCerrar }: {
  registrados: number[]; disponibles: Catalogo[]; edicion?: {periodo:PeriodoLectivo;detalle:DetallePeriodo;denominacion:string}; onGuardar: (nuevo: NuevoAnio) => void|string; onCerrar: () => void
}) {
  const sugerido = edicion?.periodo.anio ?? disponibles[0]?.anio ?? Math.max(...registrados)+1
  const titulo=edicion?'Editar periodo lectivo · '+sugerido:'Registrar periodo lectivo'
  const activos=grados.usar().filter(g=>g.estado==='Activo'&&g.nivelId==='SEC')
  const inicial=(a:number):DetallePeriodo=>({...detalleInicial(a),organizacion:'Bimestres · 4 etapas',turnoIds:[...TURNOS],gradoIds:activos.map(g=>g.id),feriados:[],documento:'Sin documento',aprobacion:'Pendiente de aprobación',acta:'Sin constancia',fechaAprobacion:'',fechaDocumento:'',adecuaciones:'Adecuaciones pendientes de aprobación'})
  const [tab,setTab]=useState<Tab>('Datos generales')
  const [anio,setAnio]=useState(sugerido)
  const [nombre,setNombre]=useState(edicion?.periodo.nombre??('Año Escolar '+sugerido+' — Secundaria'))
  const [nombreEditado,setNombreEditado]=useState(false)
  const [inicio,setInicio]=useState(edicion?deIso(edicion.periodo.fechaInicio):'16/03/'+sugerido)
  const [fin,setFin]=useState(edicion?deIso(edicion.periodo.fechaFin):'18/12/'+sugerido)
  const [estado,setEstado]=useState(edicion?.periodo.estado??'Programado')
  const [detalle,setDetalle]=useState(()=>edicion?{...edicion.detalle,turnoIds:edicion.detalle.turnoIds??[...TURNOS],gradoIds:edicion.detalle.gradoIds??activos.map(g=>g.id),feriados:edicion.detalle.feriados??[]}:inicial(sugerido))
  const [error,setError]=useState('')
  const cambiar=(d:Partial<DetallePeriodo>)=>{setDetalle(a=>({...a,...d}));setError('')}
  const clave=detalle.organizacion.startsWith('Bimestres')?'bimestres':'trimestres'
  const etapas=detalle[clave]
  const errorFechas=errorFechasEscolares(anio,inicio,fin)
  const cambiarAnio=(a:number)=>{setAnio(a);if(!nombreEditado)setNombre('Año Escolar '+a+' — Secundaria');setInicio('16/03/'+a);setFin('18/12/'+a);setDetalle(d=>({...d,...etapasDelAnio(a),feriados:[],fechaAprobacion:'',fechaDocumento:'',pdfAprobacion:undefined}));setError('')}
  const fallo=(t:Tab,m:string)=>{setTab(t);setError(m)}
  const guardar=()=>{
    if(!edicion&&!disponibles.some(a=>a.anio===anio))return fallo('Datos generales','Selecciona un año disponible del catálogo.')
    const datos={anio,nombre:nombre.trim(),estado,inicio,fin,detalle}
    const problema=validarPeriodo(datos,edicion?.periodo.id)
    if(problema)return fallo(problema.tab,problema.mensaje)
    if(edicion&&estado==='Cerrado'&&!window.confirm('¿Cerrar el periodo? Después solo podrás consultarlo.'))return
    const mensaje=onGuardar(datos)
    if(mensaje)setError(mensaje)
  }
  const fecha=(lado:'inicio'|'fin',etiqueta:string,valor:string,set:(v:string)=>void)=>{
    const l=limitesEscolares(anio,lado,inicio,fin)
    return <label className="m2p-registrar-campo"><span>{etiqueta}</span><input type="date" value={aIso(valor)} min={aIso(l.minimo)} max={aIso(l.maximo)} onChange={e=>{set(deIso(e.target.value));setError('')}} aria-invalid={Boolean(errorFechas)}/></label>
  }
  const toggle=(xs:string[],v:string)=>xs.includes(v)?xs.filter(x=>x!==v):[...xs,v]
  return <Superposicion titulo={titulo} onCerrar={onCerrar} className={"m2p-registrar m2p-registrar-stitch"+(edicion?" m2p-editar-stitch":"")}>
    <div className="m2p-reg-titulo"><h2>{titulo}</h2><span>Nivel: Secundaria</span><small>Datos de demostración</small></div>
    <p className="m2p-registrar-sub">Dirección aprueba el calendario escolar; Coordinación académica {edicion?'actualiza':'registra'} los datos y el sustento.</p>
    <button type="button" className="m2p-registrar-x" aria-label="Cerrar" onClick={onCerrar}><Icono nombre="cerrar"/></button>
    <nav className="m2p-reg-tabs" role="tablist" aria-label="Registro del periodo">{TABS.map(t=><button key={t} type="button" role="tab" aria-selected={t===tab} onClick={()=>{setTab(t);setError('')}}>{t}</button>)}</nav>
    <section className="m2p-reg-contenido" role="tabpanel">
      <header><h3>{tab}</h3><small>Campos obligatorios *</small></header>
      {tab==='Datos generales'&&<>
        <div className="m2p-reg-grid tres">
          <label className="m2p-registrar-campo"><span>{edicion?'Año del periodo':'Año desde catálogo *'}</span>{edicion?<><input value={anio} readOnly/><small>El año del periodo no se modifica al editar.</small></>:<select value={anio} onChange={e=>cambiarAnio(Number(e.target.value))}>{disponibles.map(a=><option key={a.anio} value={a.anio}>{a.anio}</option>)}</select>}</label>
          <label className="m2p-registrar-campo"><span>Nivel institucional *</span><select value="Secundaria" onChange={()=>{}}><option>Secundaria</option></select></label>
          <label className="m2p-registrar-campo"><span>{edicion?'Estado *':'Estado inicial'}</span>{edicion?<select value={estado} onChange={e=>{setEstado(e.target.value as DatosPeriodo['estado']);setError('')}}>{ESTADOS.map(v=><option key={v}>{v}</option>)}</select>:<input value="Programado" readOnly/>}</label>
        </div>
        <div className="m2p-reg-grid dos">
          <label className="m2p-registrar-campo"><span>Nombre del periodo *</span><input value={nombre} onChange={e=>{setNombre(e.target.value);setNombreEditado(true);setError('')}}/><small>{edicion?'Generado según año y nivel; editable si requiere ajuste.':'Generado automáticamente según año y nivel.'}</small></label>
          <label className="m2p-registrar-campo"><span>Denominación oficial del año (opcional)</span><input value={edicion?.denominacion??disponibles.find(a=>a.anio===anio)?.denominacion??''} placeholder="Pendiente de definir (para informes y boletas)" readOnly/><small>Vinculada al año del catálogo; puede completarse después.</small></label>
        </div>
        <div className="m2p-reg-nota"><span><Icono nombre="calendario" tam={16}/> {edicion?'Fechas del periodo: '+inicio+' al '+fin+' ('+detalle.organizacion+')':'Fechas del periodo: configúralas en la pestaña Calendario.'}</span><button onClick={()=>setTab('Calendario')}>Ir a Calendario</button></div>
      </>}
      {tab==='Calendario'&&<>
        <div className="m2p-reg-grid dos">{fecha('inicio','Inicio del calendario escolar *',inicio,setInicio)}{fecha('fin','Fin del calendario escolar *',fin,setFin)}</div>
        {errorFechas&&<p className="m2p-reg-error" role="alert">{errorFechas}</p>}
        <label className="m2p-registrar-campo"><span>Organización del calendario *</span><select value={detalle.organizacion} onChange={e=>cambiar({organizacion:e.target.value as DetallePeriodo['organizacion']})}>{ORGANIZACIONES.map(o=><option key={o}>{o}</option>)}</select></label>
        <table className="m2p-reg-etapas"><thead><tr><th>Etapa</th><th>Inicio</th><th>Fin</th></tr></thead><tbody>{etapas.map((e,i)=><tr key={e.nombre}><td>{e.nombre}</td>{(['inicio','fin'] as const).map(lado=><td key={lado}><input aria-label={e.nombre+' '+lado} type="date" value={aIso(e[lado])} min={aIso(inicio)} max={aIso(fin)} onChange={ev=>cambiar({[clave]:etapas.map((x,j)=>j===i?{...x,[lado]:deIso(ev.target.value)}:x)})}/></td>)}</tr>)}</tbody></table>
      </>}
      {tab==='Turnos y grados'&&<><h4>Turnos habilitados</h4><div className="m2p-reg-opciones">{TURNOS.map(t=><label key={t}><input type="checkbox" checked={detalle.turnoIds?.includes(t)??false} onChange={()=>cambiar({turnoIds:toggle(detalle.turnoIds??[],t)})}/>{t}</label>)}</div><h4>Grados de secundaria</h4><div className="m2p-reg-opciones">{activos.map(g=><label key={g.id}><input type="checkbox" checked={detalle.gradoIds?.includes(g.id)??false} onChange={()=>cambiar({gradoIds:toggle(detalle.gradoIds??[],g.id)})}/>{g.denominacion}</label>)}</div></>}
      {tab==='Feriados'&&<><p>Registra los feriados dentro de las fechas del periodo.</p>{(detalle.feriados??[]).map((f,i)=><div className="m2p-reg-grid feriado" key={i}><input aria-label="Fecha del feriado" type="date" value={f.fecha} min={aIso(inicio)} max={aIso(fin)} onChange={e=>cambiar({feriados:(detalle.feriados??[]).map((x,j)=>j===i?{...x,fecha:e.target.value}:x)})}/><input aria-label="Descripción del feriado" value={f.descripcion} onChange={e=>cambiar({feriados:(detalle.feriados??[]).map((x,j)=>j===i?{...x,descripcion:e.target.value}:x)})}/><button onClick={()=>cambiar({feriados:(detalle.feriados??[]).filter((_,j)=>j!==i)})}>Quitar</button></div>)}<button className="m2p-reg-secundario" onClick={()=>cambiar({feriados:[...(detalle.feriados??[]),{fecha:'',descripcion:''}]})}>+ Añadir feriado</button></>}
      {tab==='Aprobación'&&<div className="m2p-reg-grid dos">
        <label className="m2p-registrar-campo"><span>Entidad fuente</span><select value={detalle.entidad} onChange={e=>cambiar({entidad:e.target.value as DetallePeriodo['entidad']})}>{['MINEDU','DRE','UGEL','ADECUACIÓN DEL COLEGIO'].map(v=><option key={v}>{v}</option>)}</select></label>
        <label className="m2p-registrar-campo"><span>Documento fuente</span><input value={detalle.documento==='Sin documento'?'':detalle.documento} onChange={e=>cambiar({documento:e.target.value})}/></label>
        <label className="m2p-registrar-campo"><span>Fecha del documento fuente</span><input type="date" value={aIso(detalle.fechaDocumento)} onChange={e=>cambiar({fechaDocumento:deIso(e.target.value)})}/></label>
        <label className="m2p-registrar-campo"><span>Aprobación</span><select value={detalle.aprobacion} onChange={e=>cambiar({aprobacion:e.target.value})}><option>Pendiente de aprobación</option><option>Aprobada por Dirección · Secundaria</option></select></label>
        <label className="m2p-registrar-campo"><span>Resolución directoral</span><input value={detalle.acta==='Sin constancia'?'':detalle.acta} onChange={e=>cambiar({acta:e.target.value})}/></label>
        <label className="m2p-registrar-campo"><span>Fecha de aprobación</span><input type="date" value={aIso(detalle.fechaAprobacion)} onChange={e=>cambiar({fechaAprobacion:deIso(e.target.value)})}/></label>
        <label className="m2p-registrar-campo"><span>Adecuaciones</span><select value={detalle.adecuaciones} onChange={e=>cambiar({adecuaciones:e.target.value})}>{['Adecuaciones pendientes de aprobación','Adecuaciones aprobadas para secundaria','Sin adecuaciones'].map(v=><option key={v}>{v}</option>)}</select></label>
        <label className="m2p-registrar-campo"><span>PDF adjunto (opcional, demostración local)</span><input type="file" accept="application/pdf,.pdf" onChange={e=>{const f=e.target.files?.[0];if(!f)return;if(!f.name.toLowerCase().endsWith('.pdf')||f.size>10*1024*1024){setError('Selecciona un PDF de hasta 10 MB.');e.target.value='';return}cambiar({pdfAprobacion:f})}}/>{detalle.pdfAprobacion&&<small>{detalle.pdfAprobacion.name} · <button type="button" onClick={()=>cambiar({pdfAprobacion:undefined})}>Quitar adjunto</button></small>}</label>
      </div>}
      {error&&<p className="m2p-reg-error" role="alert">{error}</p>}
    </section>
    <footer className="m2p-registrar-pie"><small>{edicion?'El calendario de este periodo funciona como registro único compartido para los demás módulos.':'El periodo registrado será consultado por los demás módulos sin duplicar registros.'}</small><div><button className="m2p-registrar-cancelar" onClick={onCerrar}>Cancelar</button><button className="m2p-registrar-guardar" onClick={guardar}><Icono nombre="documento" tam={16}/> {edicion?'Guardar cambios':'Guardar periodo'}</button></div></footer>
  </Superposicion>
}
