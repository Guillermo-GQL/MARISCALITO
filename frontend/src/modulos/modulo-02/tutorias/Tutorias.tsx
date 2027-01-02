import {useState,type FormEvent,type ReactNode} from 'react'
import {aulas,docentes,grados,niveles,nombreDocente,nombreSeccion,periodoVigente,periodos,secciones,tutorias,type Seccion,type Tutoria} from '../base/datos'
import {BotonM2} from '../base/componentes/Boton'
import {CerrarModal,ModalM2} from '../base/componentes/Modal'
import {codigoDocente} from '../docentes/modelo'
import {editarTutoria,etiquetaEstado,finalizarTutoria,FORMULARIO_VACIO,historialCambiosTutoria,normalizar,observaciones,rangoTutoria,registrarTutoria,reemplazarTutoria,tutorActivoDeSeccion,validarEdicionTutoria,validarReemplazo,validarTutoria,type FormularioTutoria} from './datos'
import './tutorias.css'

type Modo='reemplazar'|'editar'|'nuevo'
type Contexto={periodoId:string;seccionId:string}
const fechaTexto=(fecha?:string)=>fecha?fecha.split('-').reverse().join('/'):'—'
function Campo({t,children}:{t:string;children:ReactNode}){return <label className="m2t-campo">{t}{children}</label>}
function Estado({t,periodoCerrado=false}:{t?:Tutoria;periodoCerrado?:boolean}){return <span className={'m2t-estado '+(!t?'sin':t.estado==='Activo'&&!periodoCerrado?'vigente':'finalizada')}>{!t?'Sin tutor':periodoCerrado&&t.estado==='Activo'?'Histórica':etiquetaEstado(t.estado)}</span>}
function codigoSeccion(s:Seccion){return (grados.leer().find(g=>g.id===s.gradoId)?.codigo??s.gradoId)+'-'+s.letra}
function textoDocente(id?:string){const d=docentes.leer().find(d=>d.id===id);return d?nombreDocente(d)+' ('+codigoDocente(d)+')':id??'Sin tutor'}
function detalleSeccion(s:Seccion){
 const aula=aulas.leer().find(a=>a.id===s.aulaId)
 return codigoSeccion(s)+' · '+(s.estado==='Propuesta'?'En propuesta':s.estado==='Inactiva'?'Inactiva':aula?'Aula '+aula.codigo:'Sin aula')
}
export default function Tutorias(){
 const pp=periodos.usar(),ss=secciones.usar(),tt=tutorias.usar(),dd=docentes.usar(),gg=grados.usar()
 aulas.usar()
 const [pid,setPid]=useState(()=>periodoVigente(pp)?.id??''),[gid,setGid]=useState(''),[sid,setSid]=useState(''),[did,setDid]=useState(''),[q,setQ]=useState('')
 const [editor,setEditor]=useState<Contexto|null>(null),[historial,setHistorial]=useState<Contexto|null>(null),[aviso,setAviso]=useState('')
 const p=pp.find(p=>p.id===pid),cerrado=!p||p.estado==='Cerrado'
 const filas=ss.filter(s=>s.periodoId===pid&&(!gid||s.gradoId===gid)&&(!sid||s.id===sid)).sort((a,b)=>(gg.find(g=>g.id===a.gradoId)?.numero??0)-(gg.find(g=>g.id===b.gradoId)?.numero??0)||a.letra.localeCompare(b.letra)).map(s=>({s,t:tutorActivoDeSeccion(pid,s.id,undefined,tt)})).filter(({s,t})=>(!did||t?.docenteId===did)&&normalizar(nombreSeccion(s)+' '+detalleSeccion(s)+' '+textoDocente(t?.docenteId)).includes(normalizar(q)))
 function abrir(s?:Seccion){setAviso('');setEditor({periodoId:pid,seccionId:s?.id??''})}
 return <section className="m2t">
  <header className="m2t-cabecera"><div><h1>Tutorías asignadas</h1><p>Asigna un tutor a cada sección.</p></div><BotonM2 className="m2t-azul" disabled={cerrado} onClick={()=>abrir()}>＋ Asignar tutor</BotonM2></header>
  {aviso&&<p className="m2t-exito" role="status">{aviso}</p>}
  <div className="m2t-filtros">
   <select aria-label="Periodo" value={pid} onChange={e=>{setPid(e.target.value);setGid('');setSid('');setAviso('')}}>{pp.map(p=><option key={p.id} value={p.id}>Periodo {p.anio} ({p.estado})</option>)}</select>
   <select aria-label="Grado" value={gid} onChange={e=>{setGid(e.target.value);setSid('')}}><option value="">Grado: Todos</option>{gg.map(g=><option key={g.id} value={g.id}>{g.denominacion}</option>)}</select>
   <select aria-label="Sección" value={sid} onChange={e=>setSid(e.target.value)}><option value="">Sección: Todas</option>{ss.filter(s=>s.periodoId===pid&&(!gid||s.gradoId===gid)).map(s=><option key={s.id} value={s.id}>{nombreSeccion(s)}</option>)}</select>
   <select aria-label="Docente" value={did} onChange={e=>setDid(e.target.value)}><option value="">Docente: Todos</option>{dd.map(d=><option key={d.id} value={d.id}>{nombreDocente(d)} ({codigoDocente(d)})</option>)}</select>
   <label className="m2t-busqueda"><span aria-hidden="true">⌕</span><input aria-label="Buscar sección o docente" placeholder="Buscar sección o docente..." value={q} onChange={e=>setQ(e.target.value)}/></label>
  </div>
  <div className="m2t-listado"><table className="m2t-tabla"><thead><tr>{['Sección','Turno','Tutor','Desde','Hasta','Estado','Acciones'].map(x=><th key={x} scope="col">{x}</th>)}</tr></thead><tbody>
  {filas.map(({s,t})=>{const rango=t?rangoTutoria(t):null;return <tr key={s.id}><th scope="row"><button type="button" className="m2t-enlace" aria-label={'Historial de tutoría de '+nombreSeccion(s)} title="Ver historial de tutoría" onClick={()=>setHistorial({periodoId:pid,seccionId:s.id})}>{nombreSeccion(s)}<small>{detalleSeccion(s)}</small></button></th><td className="m2t-suave">{s.turno}</td><td className={!t?'m2t-suave':''}>{textoDocente(t?.docenteId)}</td><td>{fechaTexto(rango?.desde)}</td><td>{fechaTexto(rango?.hasta)}</td><td><Estado t={t} periodoCerrado={cerrado}/></td><td>{cerrado?<BotonM2 variante="secundario" onClick={()=>setHistorial({periodoId:pid,seccionId:s.id})}>Ver historial</BotonM2>:<BotonM2 variante="secundario" title={s.estado!=='Abierta'?'La sección debe estar abierta para asignar un tutor':undefined} disabled={s.estado!=='Abierta'} onClick={()=>abrir(s)}>{t?'✎ Editar':'＋ Asignar tutor'}</BotonM2>}</td></tr>})}
  {!filas.length&&<tr><td colSpan={7} className="m2t-vacio">No existen secciones para los filtros seleccionados.</td></tr>}</tbody></table></div>
  {editor&&<EditorTutoria key={editor.periodoId+'|'+editor.seccionId} contexto={editor} cerrar={()=>setEditor(null)} guardado={(texto,contexto)=>{setPid(contexto.periodoId);setGid('');setSid('');setDid('');setQ('');setEditor(null);setAviso(texto)}} verHistorial={ctx=>{setEditor(null);setHistorial(ctx)}}/>}
  {historial&&<HistorialTutoria contexto={historial} cerrar={()=>setHistorial(null)}/>}
 </section>
}

function EditorTutoria({contexto,cerrar,guardado,verHistorial}:{contexto:Contexto;cerrar:()=>void;guardado:(texto:string,ctx:Contexto)=>void;verHistorial:(ctx:Contexto)=>void}){
 const pp=periodos.usar(),ss=secciones.usar(),dd=docentes.usar(),tt=tutorias.usar(),gg=grados.usar(),nn=niveles.usar()
 const notas=observaciones.usar()
 const [modo,setModo]=useState<Modo>(()=>tutorActivoDeSeccion(contexto.periodoId,contexto.seccionId)?'reemplazar':'nuevo')
 function armar(periodoId:string,seccionId:string,m:Modo):FormularioTutoria{
  const p=pp.find(p=>p.id===periodoId),s=ss.find(s=>s.id===seccionId&&s.periodoId===periodoId)
  const t=tutorActivoDeSeccion(periodoId,seccionId,undefined,tt)
  const rango=t?rangoTutoria(t):null
  return {...FORMULARIO_VACIO,periodoId,seccionId:s?.id??'',gradoId:s?.gradoId??'',docenteId:m==='editar'&&t?t.docenteId:'',desde:m==='editar'?rango?.desde??'':m==='reemplazar'?'':p?.fechaInicio??'',hasta:m!=='nuevo'?rango?.hasta??p?.fechaFin??'':p?.fechaFin??'',observacion:m==='editar'&&t?t.motivo??notas[t.id]??'':''}
 }
 const [f,setF]=useState(()=>armar(contexto.periodoId,contexto.seccionId,modo))
 const [confirmado,setConfirmado]=useState(false),[error,setError]=useState(''),[finalizar,setFinalizar]=useState(false),[fechaCierre,setFechaCierre]=useState('')
 const p=pp.find(p=>p.id===f.periodoId),s=ss.find(s=>s.id===f.seccionId&&s.periodoId===f.periodoId)
 const t=tutorActivoDeSeccion(f.periodoId,f.seccionId,undefined,tt),rango=t?rangoTutoria(t):null
 const disponibles=ss.filter(s=>s.periodoId===f.periodoId&&s.estado==='Abierta'&&gg.some(g=>g.id===s.gradoId&&g.estado==='Activo'&&nn.some(n=>n.id===g.nivelId&&n.estado==='Activo'))&&(modo==='nuevo'?!tutorActivoDeSeccion(f.periodoId,s.id,undefined,tt):!!tutorActivoDeSeccion(f.periodoId,s.id,undefined,tt)))
 const ctx={periodoId:f.periodoId,seccionId:f.seccionId}
 const problema=modo==='nuevo'?validarTutoria(f):!t?'Selecciona una sección con tutor vigente.':modo==='reemplazar'?validarReemplazo(t.id,f):validarEdicionTutoria(t.id,f)
 const titulo=(modo==='reemplazar'?'Reemplazar tutor de sección':modo==='editar'?'Editar tutoría de sección':'Asignar nuevo tutor')+(s?' · '+nombreSeccion(s):'')
 function reset(){setError('');setConfirmado(false);setFinalizar(false);setFechaCierre('')}
 function cambiarModo(m:Modo){const compatible=m==='nuevo'?!t:!!t;setModo(m);setF(armar(f.periodoId,compatible?f.seccionId:'',m));reset()}
 function cambiarPeriodo(id:string){setF(armar(id,'',modo));reset()}
 function cambiarSeccion(id:string){setF(armar(f.periodoId,id,modo));reset()}
 function patch(v:Partial<FormularioTutoria>){setF(a=>({...a,...v}));reset()}
 function guardar(e:FormEvent<HTMLFormElement>){
  e.preventDefault()
  const r=modo==='nuevo'?registrarTutoria(f):!t?{error:'Tutoría no disponible.',tutoria:undefined}:modo==='reemplazar'?reemplazarTutoria(t.id,f,confirmado):editarTutoria(t.id,f)
  if(r.error){setError(r.error);return}
  if(r.tutoria)guardado(modo==='reemplazar'?'Tutor reemplazado; tramo anterior conservado.':modo==='editar'?'Tutoría actualizada; historial conservado.':'Tutoría registrada correctamente.',ctx)
 }
 function confirmarFinalizacion(){if(!t)return;const r=finalizarTutoria(t.id,fechaCierre,true);if(r)setError(r);else guardado('Tutoría finalizada; historial conservado.',ctx)}
 const completo=!!(f.periodoId&&f.seccionId&&f.docenteId&&f.desde&&f.hasta)
 return <ModalM2 titulo={titulo} onCerrar={cerrar} className="m2t-modal m2t-editor"><CerrarModal onClick={cerrar}/>
  <header><h2>{titulo}</h2><p>Gestiona la responsabilidad de tutor de sección dentro del periodo lectivo sin solapamientos activos y preservando el historial.</p></header>
  <div className="m2t-franja"><div className="m2t-tabs" aria-label="Operación de tutoría">{([['reemplazar',s&&t?'Reemplazar ('+nombreSeccion(s)+')':'Reemplazar'],['editar','Editar'],['nuevo','Asignar nuevo']] as [Modo,string][]).map(([m,l])=><BotonM2 key={m} variante="secundario" className={modo===m?'m2t-tab-activa':''} aria-pressed={modo===m} onClick={()=>cambiarModo(m)}>{l}</BotonM2>)}</div><span className="m2t-demo">● Datos de demostración</span></div>
  <form className="m2t-form" onSubmit={guardar}>
   <div className="m2t-dos">
    <Campo t="Periodo lectivo"><select required value={f.periodoId} onChange={e=>cambiarPeriodo(e.target.value)}><option value="">Seleccionar periodo...</option>{pp.map(p=><option key={p.id} value={p.id} disabled={p.estado==='Cerrado'}>{p.anio} ({fechaTexto(p.fechaInicio)} – {fechaTexto(p.fechaFin)} · {p.estado})</option>)}</select></Campo>
    <Campo t="Sección"><select required value={f.seccionId} onChange={e=>cambiarSeccion(e.target.value)}><option value="">Seleccionar sección...</option>{disponibles.map(s=><option key={s.id} value={s.id}>{nombreSeccion(s)} ({codigoSeccion(s)} · {s.turno} · {s.estado})</option>)}</select></Campo>
   </div>
   {modo!=='nuevo'&&<div className="m2t-info m2t-vigente"><span>Tutor vigente actual:</span><b>{t?textoDocente(t.docenteId)+' · '+fechaTexto(rango?.desde)+' – '+fechaTexto(rango?.hasta):'Selecciona una sección con tutor'}</b></div>}
   <div className="m2t-tres">
    <Campo t={modo==='reemplazar'?'Nuevo docente tutor *':'Docente tutor *'}><select required disabled={modo==='editar'} value={f.docenteId} onChange={e=>patch({docenteId:e.target.value})}><option value="">Seleccionar docente...</option>{dd.filter(d=>modo==='editar'?d.id===t?.docenteId:d.estado==='Activo'&&(modo!=='reemplazar'||d.id!==t?.docenteId)).map(d=><option key={d.id} value={d.id}>{codigoDocente(d)} · {nombreDocente(d)}</option>)}</select></Campo>
    <Campo t="Fecha de inicio *"><input required type="date" min={p?.fechaInicio} max={p?.fechaFin} value={f.desde??''} onChange={e=>patch({desde:e.target.value})}/></Campo>
    <Campo t="Fecha de fin *"><input required type="date" min={f.desde||p?.fechaInicio} max={p?.fechaFin} value={f.hasta??''} onChange={e=>patch({hasta:e.target.value})}/></Campo>
   </div>
   <Campo t={modo==='reemplazar'?'Motivo del reemplazo (opcional - demo)':'Observación (opcional - demo)'}><input value={f.observacion} onChange={e=>patch({observacion:e.target.value})}/></Campo>
   {modo==='reemplazar'&&<div className="m2t-info"><p>El historial previo se conserva intacto (sin eliminar registros). Al confirmar, el tramo de <b>{t?textoDocente(t.docenteId):'tutor anterior'}</b> se cerrará automáticamente al día previo al nuevo inicio.</p><label className="m2t-check"><input type="checkbox" checked={confirmado} onChange={e=>{setConfirmado(e.target.checked);setError('')}}/>Confirmo el reemplazo y el ajuste automático de cierre del tutor anterior.</label></div>}
   {modo==='editar'&&t&&<details className="m2t-adicional"><summary>Finalizar tutoría</summary><p>El registro permanecerá en el historial; la sección quedará sin tutor vigente.</p><Campo t="Fecha de cierre"><input type="date" min={rango?.desde} max={rango?.hasta} value={fechaCierre} onChange={e=>{setFechaCierre(e.target.value);setFinalizar(false);setError('')}}/></Campo>{!finalizar?<BotonM2 variante="secundario" className="m2t-retirar" disabled={!fechaCierre} onClick={()=>setFinalizar(true)}>Finalizar tutoría</BotonM2>:<div className="m2t-acciones"><BotonM2 variante="secundario" onClick={()=>setFinalizar(false)}>Cancelar cierre</BotonM2><BotonM2 variante="secundario" className="m2t-retirar" onClick={confirmarFinalizacion}>Confirmar finalización</BotonM2></div>}</details>}
   {completo&&problema&&<p className="m2t-error" role="alert">{problema}</p>}
   {error&&<p className="m2t-error" role="alert">{error}</p>}
   <footer>{s&&<button type="button" className="m2t-enlace m2t-ver-historial" onClick={()=>verHistorial(ctx)}>Ver historial</button>}<div><BotonM2 variante="secundario" onClick={cerrar}>Cancelar</BotonM2><BotonM2 className="m2t-dorado" type="submit" disabled={!!problema||!completo||modo==='reemplazar'&&!confirmado||finalizar}>{modo==='reemplazar'?'Confirmar y guardar':modo==='editar'?'Guardar cambios':'Guardar tutoría'}</BotonM2></div></footer>
  </form>
 </ModalM2>
}
function HistorialTutoria({contexto,cerrar}:{contexto:Contexto;cerrar:()=>void}){
 const pp=periodos.usar(),ss=secciones.usar(),tt=tutorias.usar()
 docentes.usar();aulas.usar();grados.usar()
 const notas=observaciones.usar(),cambios=historialCambiosTutoria.usar()
 const p=pp.find(p=>p.id===contexto.periodoId),s=ss.find(s=>s.id===contexto.seccionId&&s.periodoId===contexto.periodoId)
 const actual=tutorActivoDeSeccion(contexto.periodoId,contexto.seccionId,undefined,tt)
 const filas=tt.filter(t=>t.periodoId===contexto.periodoId&&t.seccionId===contexto.seccionId).sort((a,b)=>rangoTutoria(a).desde.localeCompare(rangoTutoria(b).desde))
 const auditoria=cambios.filter(h=>h.despues.periodoId===contexto.periodoId&&h.despues.seccionId===contexto.seccionId)
 const titulo='Historial de tutoría'+(s?' · '+nombreSeccion(s):'')
 return <ModalM2 titulo={titulo} onCerrar={cerrar} className="m2t-modal m2t-historial"><CerrarModal onClick={cerrar}/><header><h2>{titulo}</h2><p>Trazabilidad histórica de tutores de sección para el periodo {p?.anio??'—'}.</p></header>
  <div className="m2t-info m2t-tres m2t-contexto"><div><small>Periodo lectivo</small><div>{p?p.anio+' ('+p.estado+')':'—'}</div></div><div><small>Sección</small><div>{s?nombreSeccion(s)+' ('+detalleSeccion(s)+' · '+s.turno+')':'—'}</div></div><div><small>Tutor vigente</small><div>{textoDocente(actual?.docenteId)}</div></div></div>
  <div className="m2t-form"><div className="m2t-info"><p>◷ Historial: los tramos finalizados no se eliminan ni se sobrescriben. Los ajustes autorizados del tramo activo quedan registrados en el historial de cambios.</p><span className="m2t-demo">● Datos de demostración</span></div>
   <div className="m2t-listado m2t-listado-historial"><table className="m2t-tabla"><thead><tr>{['Docente tutor','Inicio','Fin','Estado','Tipo / Motivo','Responsable'].map(x=><th key={x}>{x}</th>)}</tr></thead><tbody>{filas.map(t=>{const rango=rangoTutoria(t);return <tr key={t.id}><td>{textoDocente(t.docenteId)}</td><td>{fechaTexto(rango.desde)}</td><td>{fechaTexto(rango.hasta)}</td><td><Estado t={t} periodoCerrado={p?.estado==='Cerrado'}/></td><td className="m2t-suave">{t.tipo??'Registro previo'}{t.motivo||notas[t.id]?' · '+(t.motivo||notas[t.id]):''}</td><td className="m2t-suave">{t.responsable??'Sin registro'}</td></tr>})}{!filas.length&&<tr><td colSpan={6} className="m2t-vacio">Sin tutorías registradas.</td></tr>}</tbody></table></div>
   {filas.some(t=>!t.desde||!t.hasta)&&<small>Las fichas previas sin fechas explícitas muestran los límites del periodo lectivo.</small>}
   {auditoria.length>0&&<details className="m2t-adicional"><summary>Historial de cambios ({auditoria.length})</summary>{auditoria.map((h,i)=><p key={i}>{h.accion} · {h.responsable} · {h.antes?fechaTexto(rangoTutoria(h.antes).desde)+' – '+fechaTexto(rangoTutoria(h.antes).hasta)+' → ':''}{textoDocente(h.despues.docenteId)} · {fechaTexto(rangoTutoria(h.despues).desde)} – {fechaTexto(rangoTutoria(h.despues).hasta)} ({etiquetaEstado(h.despues.estado)})</p>)}</details>}
   <footer><BotonM2 variante="secundario" onClick={cerrar}>Cerrar</BotonM2></footer>
  </div>
 </ModalM2>
}
