import { useState, type ReactNode } from 'react'
import { asignaciones, docentes, especialidades, cursos, secciones, grados, periodos, periodoVigente, nombreDocente, nombreSeccion, planCursos, type Asignacion } from '../base/datos'
import { BotonM2 } from '../base/componentes/Boton'
import { ModalM2, CerrarModal } from '../base/componentes/Modal'
import { irM2, parametrosRuta } from '../base/rutas'
import { cursosCompatibles, nuevoBorrador, desdeAsignacion, revisarAsignacion, guardarAsignacion, finalizarAsignacion, prepararValidacion, leerBorrador, descartarBorrador, type BorradorAsignacion, type Control } from './modelo'
import './asignaciones.css'

const periodoTexto=(pid:string)=>{const p=periodos.leer().find(x=>x.id===pid);return p?p.anio+' · '+p.estado:'Sin periodo'}
const etiquetaEstado=(e:Asignacion['estado'])=>e==='Vigente'?'Activa':e==='Por validar'?'Pendiente':'Retirada'
function Campo({t,children}:{t:string;children:ReactNode}){return <label className="m2a-campo">{t}{children}</label>}
function Aviso({tipo='info',children}:{tipo?:'info'|'ok'|'error'|'neutro';children:ReactNode}){return <div className={'m2a-aviso '+tipo} role={tipo==='error'?'alert':'status'}>{children}</div>}
function Estado({e}:{e:Asignacion['estado']}){return <span className={'m2a-estado '+(e==='Vigente'?'ok':e==='Por validar'?'pendiente':'retirada')}>{etiquetaEstado(e)}</span>}
function Pie(){return <footer className="m2a-pie"><span>I.E. Mariscal Castilla · Gestión Académica</span><span>Datos y documentos de demostración</span></footer>}

/** Figma 1:15123 · PDF 50: Asignación de cursos. */
export default function Asignaciones(){
 const pp=periodos.usar(),aa=asignaciones.usar(),dd=docentes.usar(),ee=especialidades.usar(),cc=cursos.usar(),ss=secciones.usar(),gg=grados.usar()
 const pid=periodoVigente(pp)?.id??''
 const [busca,setBusca]=useState(''),[sid,setSid]=useState(''),[estado,setEstado]=useState(''),[modal,setModal]=useState(false),[editId,setEditId]=useState(''),[page,setPage]=useState(0),[msg,setMsg]=useState('')
 const rows=aa.filter(a=>a.periodoId===pid&&(!sid||a.seccionId===sid)&&(!estado||a.estado===estado)&&((dd.find(d=>d.id===a.docenteId)?nombreDocente(dd.find(d=>d.id===a.docenteId)!):'')+' '+(cc.find(c=>c.id===a.cursoId)?.nombre??'')).toLocaleLowerCase('es').includes(busca.trim().toLocaleLowerCase('es')))
 const actual=aa.find(a=>a.id===editId)
 const pagina=Math.min(page,Math.max(0,Math.ceil(rows.length/5)-1))
 const editable=pp.some(p=>p.id===pid&&p.estado==='Vigente')
 const cerrar=()=>{setModal(false);setEditId('')}
 return <div className="m2a-page">
 <header className="m2a-titulo"><div><h1>Asignación de cursos</h1><p>Asigna docentes por periodo, curso, grado, sección y horas semanales.</p></div><span className="m2a-badge">Periodo lectivo {periodoTexto(pid)}</span></header>
 {msg&&<Aviso tipo="ok">{msg}</Aviso>}
 <section className="m2a-filtros"><Campo t="Buscar por docente o curso"><input value={busca} placeholder="Todos los docentes" onChange={e=>{setBusca(e.target.value);setPage(0)}}/></Campo><Campo t="Grado y sección"><select value={sid} onChange={e=>{setSid(e.target.value);setPage(0)}}><option value="">Todas las secciones</option>{ss.filter(s=>s.periodoId===pid).map(s=><option key={s.id} value={s.id}>{nombreSeccion(s)}</option>)}</select></Campo><Campo t="Estado de asignación"><select value={estado} onChange={e=>{setEstado(e.target.value);setPage(0)}}><option value="">Todos los estados</option><option value="Vigente">Activa</option><option value="Por validar">Pendiente</option><option value="Retirada">Retirada</option></select></Campo><BotonM2 className="m2a-azul" disabled={!editable} onClick={()=>{setEditId('');setModal(true)}}>+ Nueva asignación</BotonM2></section>
 <div className="m2a-subtitulo"><div><h2>Asignaciones registradas</h2><p>Especialidad compatible, horas del plan y validación de cruces antes de guardar.</p></div><small>{rows.length} asignaciones · {rows.filter(a=>a.estado!=='Retirada').reduce((n,a)=>n+a.horasSemanales,0)} h semanales</small></div>
 <section className="m2a-card m2a-listado"><div className="m2a-scroll"><table className="m2a-tabla"><thead><tr>{['Docente · especialidad','Curso · grado','Sección','Horas semanales','Validación','Detalle / gestionar'].map(x=><th key={x}>{x}</th>)}</tr></thead><tbody>{rows.slice(pagina*5,pagina*5+5).map(a=>{const d=dd.find(d=>d.id===a.docenteId),s=ss.find(s=>s.id===a.seccionId&&s.periodoId===a.periodoId);return <tr key={a.id}><td><div className="m2a-persona"><span className="m2a-avatar">{d?.nombres.charAt(0)??'?'}</span><span><b>{d?nombreDocente(d):a.docenteId}</b><small>{ee.filter(e=>d?.especialidadIds.includes(e.id)).map(e=>e.nombre).join(', ')}</small></span></div></td><td>{cc.find(c=>c.id===a.cursoId)?.nombre??a.cursoId} · {gg.find(g=>g.id===s?.gradoId)?.corto??'—'}</td><td>{s?nombreSeccion(s):a.seccionId}</td><td>{a.horasSemanales} h/semana</td><td><Estado e={a.estado}/></td><td><BotonM2 variante="secundario" className="m2a-mini" onClick={()=>{setEditId(a.id);setModal(true)}}>Gestionar</BotonM2></td></tr>})}</tbody></table></div>{!rows.length&&<p className="m2a-vacio">No existen asignaciones para los filtros seleccionados.</p>}{rows.length>5&&<div className="m2a-paginacion"><small>Mostrando {pagina*5+1}–{Math.min(rows.length,(pagina+1)*5)} de {rows.length}</small><div><BotonM2 variante="secundario" className="m2a-mini" disabled={pagina===0} onClick={()=>setPage(pagina-1)}>Anterior</BotonM2><BotonM2 variante="secundario" className="m2a-mini" disabled={(pagina+1)*5>=rows.length} onClick={()=>setPage(pagina+1)}>Siguiente</BotonM2></div></div>}</section>
 <Aviso><b>Control de asignación</b><p>Sin duplicados por periodo, docente, curso, grado y sección. Horas sujetas al plan y disponibilidad.</p></Aviso><Pie/>
 {modal&&(!editId||actual)&&<ModalAsignacion key={editId||'nueva'} pid={pid} original={actual} cerrar={cerrar} finalizada={()=>{cerrar();setMsg('Asignación finalizada correctamente.')}}/>}
 </div>
}

function Campos({b,patch,modo,soloLectura=false}:{b:BorradorAsignacion;patch:(v:Partial<BorradorAsignacion>)=>void;modo:'nuevo'|'editar'|'validacion';soloLectura?:boolean}){
 const dd=docentes.usar(),ss=secciones.usar(),gg=grados.usar();cursos.usar();especialidades.usar();planCursos.usar()
 const [grado,setGrado]=useState(ss.find(s=>s.id===b.seccionId&&s.periodoId===b.periodoId)?.gradoId??'')
 const listaCursos=cursosCompatibles(b.docenteId)
 const listaSecciones=ss.filter(s=>s.periodoId===b.periodoId&&s.estado==='Abierta'&&gg.some(g=>g.id===s.gradoId&&g.estado==='Activo')&&(!grado||modo!=='validacion'||s.gradoId===grado)&&(!b.cursoId||planCursos.leer().some(p=>p.periodoId===b.periodoId&&p.gradoId===s.gradoId&&p.cursoId===b.cursoId)))
 const curso=<Campo t="Curso"><select value={b.cursoId} disabled={soloLectura||!b.docenteId} onChange={e=>patch({cursoId:e.target.value,seccionId:''})}><option value="">Seleccionar curso</option>{listaCursos.map(c=><option key={c.id} value={c.id}>{c.nombre}</option>)}</select></Campo>
 const seccion=<Campo t={modo==='nuevo'?'Grado y sección':'Sección'}><select value={b.seccionId} disabled={soloLectura} onChange={e=>patch({seccionId:e.target.value})}><option value="">Seleccionar sección</option>{listaSecciones.map(s=><option key={s.id} value={s.id}>{nombreSeccion(s)}</option>)}</select></Campo>
 const horas=<Campo t={modo==='validacion'?'Horas solicitadas por semana':'Carga horaria semanal'}><select value={b.horasSemanales||''} disabled={soloLectura} onChange={e=>patch({horasSemanales:Number(e.target.value)})}><option value="">Seleccionar horas</option>{Array.from({length:40},(_,i)=>i+1).map(h=><option key={h} value={h}>{h} h/semana</option>)}</select></Campo>
 const periodo=<Campo t="Periodo lectivo"><input readOnly value={periodoTexto(b.periodoId)}/></Campo>
 const docente=<Campo t="Docente"><select value={b.docenteId} disabled={soloLectura} onChange={e=>patch({docenteId:e.target.value,cursoId:'',seccionId:''})}><option value="">Seleccionar docente</option>{dd.filter(d=>d.estado==='Activo').map(d=><option key={d.id} value={d.id}>{nombreDocente(d)}</option>)}</select></Campo>
 if(modo==='editar')return <div className="m2a-form">{curso}{seccion}{horas}{periodo}</div>
 return <><div className="m2a-form">{periodo}{horas}<div className="m2a-full">{docente}</div></div>
 {modo==='nuevo'&&<Aviso tipo="ok"><b>{b.docenteId?'Seleccione un curso compatible.':'Seleccione un docente para filtrar cursos.'}</b><p>Seleccione docente, curso, sección y horas.</p></Aviso>}
 <div className="m2a-form">{modo==='validacion'?<><Campo t="Grado"><select value={grado} onChange={e=>{setGrado(e.target.value);patch({seccionId:''})}}><option value="">Seleccionar grado</option>{gg.filter(g=>g.estado==='Activo').map(g=><option key={g.id} value={g.id}>{g.denominacion}</option>)}</select></Campo>{seccion}<div className="m2a-full">{curso}</div></>:<>{curso}{seccion}</>}<div className="m2a-full"><Campo t="Observación (opcional)"><textarea rows={3} value={b.observacion} onChange={e=>patch({observacion:e.target.value})} placeholder="Sin observación"/></Campo></div></div></>
}

/** Figma 1:16221, 1:16354 · PDF 51–52. */
function ModalAsignacion({pid,original,cerrar,finalizada}:{pid:string;original?:Asignacion;cerrar:()=>void;finalizada:()=>void}){
 const [b,setB]=useState(original?desdeAsignacion(original):nuevoBorrador(pid))
 const [error,setError]=useState(''),[confirmar,setConfirmar]=useState(false)
 const d=docentes.leer().find(d=>d.id===b.docenteId)
 const readonly=original?.estado==='Retirada'||periodos.leer().find(p=>p.id===b.periodoId)?.estado!=='Vigente'
 const patch=(v:Partial<BorradorAsignacion>)=>{setB(x=>({...x,...v}));setError('');setConfirmar(false)}
 const v=revisarAsignacion(b,original?.id)
 const titulo=original?'Gestionar asignación':'Nueva asignación de curso'
 const pasar=()=>{prepararValidacion(b,original?.id);cerrar();irM2('asignaciones/validacion',original?{id:original.id}:undefined)}
 return <ModalM2 titulo={titulo} onCerrar={cerrar} className={'m2a-modal '+(original?'m2a-gestionar':'')}><CerrarModal onClick={cerrar}/><h1>{titulo}</h1><p>{original?'Revisa y actualiza los datos de la asignación vigente.':'Vincula un docente con un curso y una sección del periodo vigente.'}</p>
 {original?<div className="m2a-identidad"><span className="m2a-avatar">{d?.nombres.charAt(0)??'?'}</span><div><b>{d?nombreDocente(d):b.docenteId}</b><small>Especialidad: {especialidades.leer().filter(e=>d?.especialidadIds.includes(e.id)).map(e=>e.nombre).join(', ')}</small></div><Estado e={original.estado}/></div>:<h3 className="m2a-paso">1. Datos de la asignación</h3>}
 <Campos b={b} patch={patch} modo={original?'editar':'nuevo'} soloLectura={readonly}/>
 <Aviso tipo={v.valido?'ok':original?'ok':'info'}>{original&&<b>{v.valido?'Validación correcta':'Pendiente de validación'}</b>}<p>{v.valido?'Asignación compatible. Revisa los controles antes de guardar.':'Seleccione docente, curso, sección y horas.'}</p></Aviso>
 {readonly&&<Aviso tipo="neutro">Solo consulta: la asignación no está disponible para editar.</Aviso>}{error&&<Aviso tipo="error">{error}</Aviso>}
 {confirmar&&<Aviso tipo="error"><b>¿Finalizar la asignación?</b><p>El registro se conserva en el historial como retirado.</p><BotonM2 variante="secundario" onClick={()=>setConfirmar(false)}>Cancelar</BotonM2><BotonM2 className="m2a-rojo" onClick={()=>{if(!original)return;const r=finalizarAsignacion(original.id);if(r){setError(r);setConfirmar(false)}else finalizada()}}>Confirmar</BotonM2></Aviso>}
 <div className="m2a-acciones">{original&&<BotonM2 variante="secundario" className="m2a-finalizar" disabled={readonly} onClick={()=>setConfirmar(true)}>Finalizar asignación</BotonM2>}<BotonM2 variante="secundario" onClick={cerrar}>Cancelar</BotonM2><BotonM2 className="m2a-azul" disabled={readonly} onClick={pasar}>{original?'Guardar cambios':'Guardar'}</BotonM2></div>
 </ModalM2>
}

function ControlVisual({c,i}:{c:Control;i:number}){return <div className={'m2a-control '+(c.estado==='ok'||c.estado==='pendiente'&&(i===0||i===3)?'ok':'error')}><span aria-hidden="true">{c.estado==='ok'?'✓':c.estado==='error'?'!':'○'}</span><div><b>{c.estado==='pendiente'?'Pendiente':c.estado==='ok'?'Validado':'No válido'}</b><p>{c.texto}</p><small>{c.titulo}</small></div></div>}
/** Figma 1:6107 · PDF 53. */
export function ValidacionCarga(){
 const pid=periodoVigente()?.id??''
 const [contexto]=useState(()=>{const guardado=leerBorrador(),id=parametrosRuta().id;const a=asignaciones.leer().find(x=>x.id===id);return guardado??{b:a?desdeAsignacion(a):nuevoBorrador(pid),id:a?.id}})
 const [b,setB]=useState(contexto.b),[error,setError]=useState('')
 asignaciones.usar();docentes.usar();cursos.usar();especialidades.usar();secciones.usar();grados.usar();periodos.usar();planCursos.usar()
 const v=revisarAsignacion(b,contexto.id),s=secciones.leer().find(s=>s.id===b.seccionId&&s.periodoId===b.periodoId)
 const patch=(p:Partial<BorradorAsignacion>)=>{setB(x=>({...x,...p}));setError('')}
 const salir=()=>{descartarBorrador();irM2('asignaciones')}
 return <div className="m2a-page"><header className="m2a-titulo"><div><h1>Validación de carga docente</h1><p>Revisión automática de compatibilidad, horas del plan y unicidad antes de guardar.</p></div><span className="m2a-badge">{v.valido?'Validación correcta':'Pendiente de validación'}</span></header>
 <div className="m2a-validacion"><div><section className="m2a-card m2a-bloque"><h2>{contexto.id?'Actualizar asignación de curso':'Nueva asignación de curso'}</h2><Campos b={b} patch={patch} modo="validacion"/></section>
 <section className="m2a-card m2a-bloque"><h2>{s?nombreSeccion(s):'Seleccionar sección'} ⌄</h2><div className="m2a-kpis">{[['Plan semanal',v.horasPlan,b.cursoId?'Horas del plan':'Seleccionar curso'],['Ya asignadas',v.horasAsignadas,b.docenteId?'Horas comprometidas':'Seleccionar docente'],['Pendientes',v.horasPendientes,v.valido?'Carga disponible':'Pendiente de validación']].map(([t,n,d])=><div key={t} className="m2a-kpi"><small>{t}</small><strong>{n} h</strong><small>{d}</small></div>)}</div><p>{v.valido?'Todos los controles fueron validados.':'Seleccione todos los datos.'}</p></section></div>
 <aside className="m2a-card m2a-bloque"><h2>Validación del sistema</h2><span className="m2a-badge">Comprobación automática</span>{v.controles.map((c,i)=><ControlVisual key={c.titulo} c={c} i={i}/>)}<p>Estos controles no son una declaración del usuario. La validación no puede omitirse con una casilla.</p></aside></div>
 <Aviso tipo={v.valido?'ok':'error'}><b>{v.valido?'Validación correcta':'Pendiente de validación'}</b><p>{error|| (v.valido?'Puede guardar la asignación.':'Seleccione docente, curso, sección y horas.')}</p></Aviso>
 <div className="m2a-acciones"><BotonM2 variante="secundario" onClick={salir}>Cancelar</BotonM2><BotonM2 className="m2a-azul" disabled={!v.valido} onClick={()=>{const r=guardarAsignacion(b,contexto.id);if(r.asignacion)salir();else setError(r.controles.filter(c=>c.estado!=='ok').map(c=>c.texto).join(' '))}}>Guardar</BotonM2></div><Pie/></div>
}
