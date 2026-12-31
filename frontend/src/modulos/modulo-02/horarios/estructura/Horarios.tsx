import { useState } from 'react'
import { DIAS, periodos, grados, secciones, horarios, bloques, programaciones, asignaciones, cursos, docentes, aulas, planCursos, nombreDocente, type DiaSemana, type Horario } from '../../base/datos'
import { irM2, parametrosRuta } from '../../base/rutas'
import { leerSesionM2 } from '../../base/sesion'
import { ModalM2, CerrarModal } from '../../base/componentes/Modal'
import { BotonM2 } from '../../base/componentes/Boton'
import { codigoSeccion } from '../../estructura-academica/datos'
import { comprobar, guardarSolicitud, revisarHorario, franjas, recreo, parametros, publicarHorario, solicitudDe, rangoValido, cambiarEstadoHorario, type Solicitud } from './modelo'
import './horarios.css'

const horas=(n:number)=>Number(n.toFixed(2)).toLocaleString('es-PE')
const estadoVisible=(h?:Horario)=>h?.estado==='Publicado'?'Activo':h?.estado??'Borrador'
function Estado({estado}:{estado:string}){return <span className={'m2h-estado m2h-estado-'+estado.toLowerCase()}>{estado}</span>}
export default function Horarios(){
 const pp=periodos.usar(),gg=grados.usar(),ss=secciones.usar(),hh=horarios.usar(),bb=bloques.usar(),ps=programaciones.usar(),aa=asignaciones.usar(),cc=cursos.usar(),dd=docentes.usar(),au=aulas.usar()
 planCursos.usar()
 const q=parametrosRuta()
 const [pid,setPid]=useState(q.periodoId||pp.find(p=>p.estado==='Vigente')?.id||pp[0]?.id||'')
 const [gid,setGid]=useState(ss.find(s=>s.id===q.seccionId)?.gradoId||'SEC-2')
 const [sid,setSid]=useState(q.seccionId||'2A')
 const [modal,setModal]=useState<Solicitud|null>(null),[revisando,setRevisando]=useState(false),[cambiando,setCambiando]=useState(false),[mensaje,setMensaje]=useState('')
 const lista=ss.filter(s=>s.periodoId===pid&&s.gradoId===gid);const sec=lista.find(s=>s.id===sid)||lista[0]
 const h=hh.find(h=>h.periodoId===pid&&h.seccionId===sec?.id),b=bb.filter(x=>x.horarioId===h?.id),p=ps.filter(x=>b.some(y=>y.id===x.bloqueId))
 const periodo=pp.find(p=>p.id===pid),grado=gg.find(g=>g.id===gid)
 const cerrado=!periodo||periodo.estado==='Cerrado',editable=!!sec&&sec.estado==='Abierta'&&!cerrado&&h?.estado!=='Inactivo',agregable=editable&&h?.estado!=='Publicado'
 const base:Horario|undefined=sec?(h??{id:'',periodoId:pid,seccionId:sec.id,estado:'Borrador'}):undefined
 const revision=base?revisarHorario(base):undefined
 const totalCruces=revision?Object.values(revision.cruces).reduce((n,v)=>n+v,0):0
 const faltantes=revision?.carga.filter(x=>x.aprobadas!==x.programadas)??[]
 const resumen=faltantes.length===1?(faltantes[0].aprobadas>faltantes[0].programadas?'Falta ':'Excede ')+horas(Math.abs(faltantes[0].aprobadas-faltantes[0].programadas))+' h de '+(cc.find(x=>x.id===faltantes[0].cursoId)?.nombre??'curso'):faltantes.length?faltantes.length+' cursos por completar o ajustar':revision?.carga.length?'Carga curricular completa':'Sin plan curricular'
 const nombre=sec?(grado?.corto??'')+' '+sec.letra+' ('+codigoSeccion(sec)+')':'Sin sección'
 const filas=[...new Map([...franjas,...b.map(x=>[x.inicio,x.fin] as const)].map(f=>[f.join('-'),f])).values()].map(f=>({inicio:f[0],fin:f[1],numero:franjas.findIndex(x=>x[0]===f[0]&&x[1]===f[1])+1,recreo:false})).concat([{...recreo,numero:0,recreo:true}]).sort((a,z)=>a.inicio.localeCompare(z.inicio)||Number(a.recreo)-Number(z.recreo))
 const abrirNuevo=(dia:DiaSemana,inicio:string,fin:string)=>{if(agregable&&sec)setModal({periodoId:pid,seccionId:sec.id,dia,inicio,fin,asignacionId:'',aulaId:sec.aulaId})}
 const listo=(m:string)=>{setModal(null);setRevisando(false);setCambiando(false);setMensaje(m)}
 return <div className="m2h-pagina m2h-stitch">
  <header className="m2h-cabecera-stitch"><div><h1>Horarios por sección</h1><p>Grilla semanal de lunes a viernes por horas pedagógicas, con control de cruces y validación curricular.</p></div><button className="m2h-texto-accion" disabled={!sec} onClick={()=>irM2('horarios/programacion/historial',{periodoId:pid,seccionId:sec?.id??''})}>◷ Ver historial</button></header>
  <div className="m2h-filtros-stitch">
   <label>Periodo<select aria-label="Periodo lectivo" value={pid} onChange={e=>{setPid(e.target.value);setSid('');setMensaje('')}}>{pp.map(p=><option key={p.id} value={p.id}>Periodo {p.anio} ({p.estado})</option>)}</select></label>
   <label>Grado<select aria-label="Grado" value={gid} onChange={e=>{setGid(e.target.value);setSid('');setMensaje('')}}>{gg.map(g=><option key={g.id} value={g.id}>{g.corto} de secundaria</option>)}</select></label>
   <label>Sección<select aria-label="Sección" value={sec?.id??''} onChange={e=>{setSid(e.target.value);setMensaje('')}}>{!lista.length&&<option value="">Sin secciones</option>}{lista.map(s=><option key={s.id} value={s.id}>Sección {s.letra} ({codigoSeccion(s)} · Aula {au.find(a=>a.id===s.aulaId)?.codigo??'—'})</option>)}</select></label>
  </div>
  {mensaje&&<div role="status" className="m2h-aviso info">{mensaje}</div>}
  {sec&&revision?<><div className="m2h-barra-stitch">
   <Estado estado={estadoVisible(h)}/><div className="m2h-carga"><b>{horas(revision.programadas)} de {horas(revision.aprobadas)} horas</b><progress max={revision.aprobadas||1} value={Math.min(revision.programadas,revision.aprobadas||1)} aria-label="Avance de horas curriculares"/></div>
   <span className={'m2h-indicador '+(faltantes.length||!revision.carga.length?'pendiente':'ok')}>{resumen}</span>
   <span className={'m2h-indicador '+(totalCruces?'error':'ok')}>{totalCruces?totalCruces+' cruces activos':'Sin cruces activos'}</span>
   <div className="m2h-barra-botones">{h?.estado==='Publicado'&&<BotonM2 variante="secundario" disabled={!editable} onClick={()=>setCambiando(true)}>Desactivar</BotonM2>}{h?.estado==='Inactivo'?<BotonM2 disabled={cerrado||sec.estado!=='Abierta'} onClick={()=>setCambiando(true)}>Reactivar borrador</BotonM2>:<BotonM2 disabled={!sec} onClick={()=>setRevisando(true)}>{h?.estado==='Publicado'||!editable?'Ver validación':'◎ Revisar y activar'}</BotonM2>}</div>
  </div>
  {!editable&&<p className="m2h-lectura" role="status">{cerrado?'Periodo cerrado: solo consulta.':sec.estado!=='Abierta'?'Solo las secciones abiertas admiten programación.':'Horario inactivo: solo consulta hasta reactivarlo.'}</p>}
  <div className="m2h-scroll m2h-grilla-stitch"><table className="m2h-tabla m2h-grilla"><thead><tr><th scope="col">Hora pedagógica</th>{DIAS.map(d=><th scope="col" key={d}>{d}</th>)}</tr></thead><tbody>
  {filas.map(f=>f.recreo?<tr key="recreo" className="m2h-recreo"><th scope="row">{f.inicio} – {f.fin}</th><td colSpan={5}>Recreo institucional (20 min)</td></tr>:<tr key={f.inicio+f.fin}><th scope="row"><b>{f.numero?f.numero+'.ª hora':'Bloque registrado'}</b><small>{f.inicio} – {f.fin}</small></th>{DIAS.map(d=>{
   const bs=b.filter(x=>x.dia===d&&x.inicio===f.inicio&&x.fin===f.fin)
   const programas=p.filter(x=>bs.some(y=>y.id===x.bloqueId))
   return <td key={d}>{programas.length?programas.map(prog=>{const a=aa.find(a=>a.id===prog.asignacionId),curso=cc.find(c=>c.id===a?.cursoId),doc=dd.find(x=>x.id===a?.docenteId),s=solicitudDe(prog),v=s?comprobar(s):undefined;return <button key={prog.id} type="button" className={'m2h-bloque '+(v&&!v.valido?'cruce':'')} disabled={!editable} title={v&&!v.valido?[...v.errores,...v.cruces.map(c=>'Cruce de '+c.tipo)].join(' · '):'Editar con autorización'} onClick={()=>{if(s)irM2('horarios/programacion/cambio',parametros(s))}}><b>{curso?.nombre??'Curso'}</b><small>{doc?nombreDocente(doc):'Docente'} · {au.find(a=>a.id===prog.aulaId)?.codigo??'—'}</small></button>}):agregable&&!!f.numero?<button className="m2h-agregar-celda" aria-label={'Agregar curso '+d+' '+f.inicio} onClick={()=>abrirNuevo(d,f.inicio,f.fin)}>＋ Agregar curso</button>:<span className="m2h-libre">—</span>}</td>
  })}</tr>)}
  </tbody></table></div>
  {agregable&&<div className="m2h-extra"><button className="m2h-texto-accion" onClick={()=>abrirNuevo('' as DiaSemana,'08:00','08:45')}>＋ Agregar otro bloque</button>{revision.aprobadas>franjas.length*DIAS.length&&<small>El plan supera las 25 franjas de referencia. Configure las horas adicionales autorizadas.</small>}</div>}
  {b.some(x=>!franjas.some(f=>f[0]===x.inicio&&f[1]===x.fin))&&<p className="m2h-lectura">Los bloques registrados fuera de las franjas de referencia se conservan y se muestran en su hora original.</p>}
  </>:<div className="m2h-card">No hay secciones para el periodo y grado seleccionados.</div>}
  {modal&&sec&&<Agregar inicial={modal} nombre={nombre} periodo={String(periodo?.anio??'')} cerrar={()=>setModal(null)} guardado={()=>listo('Bloque guardado correctamente.')}/>}
  {revisando&&base&&<Validar h={base} nombre={nombre} anio={String(periodo?.anio??'')} cerrar={()=>setRevisando(false)} guardado={()=>listo('Horario activado correctamente.')}/>}
  {cambiando&&h&&<EstadoModal h={h} nombre={nombre} cerrar={()=>setCambiando(false)} guardado={()=>listo(h.estado==='Inactivo'?'Horario reactivado como borrador. Requiere revisión antes de activarse.':'Horario desactivado. Historial conservado.')}/>}
 </div>
}

function Agregar({inicial,periodo,nombre,cerrar,guardado}:{inicial:Solicitud;periodo:string;nombre:string;cerrar:()=>void;guardado:()=>void}){
 const [s,set]=useState(inicial),[error,setError]=useState(''),[curso,setCurso]=useState('')
 const cc=cursos.usar(),dd=docentes.usar(),au=aulas.usar(),plan=planCursos.usar(),sec=secciones.usar().find(x=>x.id===s.seccionId&&x.periodoId===s.periodoId)
 const aa=asignaciones.usar().filter(a=>a.periodoId===s.periodoId&&a.seccionId===s.seccionId&&a.estado==='Vigente'&&cc.some(c=>c.id===a.cursoId&&c.estado==='Activo')&&dd.some(d=>d.id===a.docenteId&&d.estado==='Activo')&&plan.some(p=>p.periodoId===s.periodoId&&p.gradoId===sec?.gradoId&&p.cursoId===a.cursoId))
 const cambia=(p:Partial<Solicitud>)=>{set(x=>({...x,...p}));setError('')}
 const malHora=!!s.inicio&&!!s.fin&&s.fin<=s.inicio
 const guardar=()=>{if(!rangoValido(s)){setError('Selecciona un día válido y una hora de fin posterior al inicio.');return}const v=comprobar(s);if(v.errores.length){setError(v.errores.join(' '));return}if(v.cruces.length){irM2('horarios/programacion',parametros(s));return}const r=guardarSolicitud(s);if(r.valido)guardado();else setError([...r.errores,...r.cruces.map(c=>'Cruce de '+c.tipo)].join(' '))}
 return <ModalM2 titulo={'Nuevo bloque horario · '+nombre} onCerrar={cerrar} className="m2h-modal m2h-modal-stitch m2h-modal-nuevo"><CerrarModal onClick={cerrar}/><h1>Nuevo bloque horario · {nombre}</h1><p>Periodo {periodo} · Validación de disponibilidad de docente, aula y sección (incluye superposición parcial).</p><form onSubmit={e=>{e.preventDefault();guardar()}}>
 <div className="m2h-form m2h-nuevo-grid"><label>Periodo / Sección<input readOnly value={periodo+' · '+nombre.split(' (')[0]}/></label><label>Día *<select required value={s.dia} onChange={e=>cambia({dia:e.target.value as DiaSemana})}><option value="">Seleccione día...</option>{DIAS.map(d=><option key={d}>{d}</option>)}</select></label><label>Inicio<input aria-label="Inicio" type="time" required value={s.inicio} onChange={e=>cambia({inicio:e.target.value})}/></label><label>Fin<input aria-label="Fin" type="time" required value={s.fin} aria-invalid={malHora} onChange={e=>cambia({fin:e.target.value})}/></label>
 <label>Curso *<select required value={curso} onChange={e=>{setCurso(e.target.value);cambia({asignacionId:''})}}><option value="">Seleccione curso...</option>{[...new Set(aa.map(a=>a.cursoId))].map(id=><option key={id} value={id}>{cc.find(c=>c.id===id)?.nombre}</option>)}</select></label>
 <label>Docente *<select required value={s.asignacionId} onChange={e=>cambia({asignacionId:e.target.value})}><option value="">Seleccione docente...</option>{aa.filter(a=>a.cursoId===curso).map(a=><option key={a.id} value={a.id}>{nombreDocente(dd.find(d=>d.id===a.docenteId)!)}</option>)}</select></label>
 <label>Aula *<select required value={s.aulaId} onChange={e=>cambia({aulaId:e.target.value})}><option value="">Seleccione aula...</option>{au.filter(a=>a.estado==='Activo'&&a.aforoAprobado&&(sec?.matriculados??0)<=a.aforo).map(a=><option key={a.id} value={a.id}>{a.codigo}</option>)}</select></label></div>
 {!aa.length&&<p className="m2h-lectura">No hay asignaciones docentes vigentes para esta sección en el plan curricular.</p>}
 {(malHora||error)&&<div role="alert" className="m2h-aviso error">{malHora?'La hora de fin debe ser posterior al inicio.':error}</div>}
 <div className="m2h-acciones final"><BotonM2 variante="secundario" onClick={cerrar}>Cancelar</BotonM2><BotonM2 type="submit" className="m2h-dorado" disabled={malHora||!aa.length}>▣ Guardar bloque</BotonM2></div></form></ModalM2>
}
function Validar({h,nombre,anio,cerrar,guardado}:{h:Horario;nombre:string;anio:string;cerrar:()=>void;guardado:()=>void}){
 const [error,setError]=useState('');const cc=cursos.usar();programaciones.usar();bloques.usar();planCursos.usar();horarios.usar();asignaciones.usar()
 const v=revisarHorario(h),activable=h.estado==='Borrador'&&v.valido
 const faltan=v.carga.filter(x=>x.aprobadas!==x.programadas)
 return <ModalM2 titulo={'Validar y activar horario · '+nombre} onCerrar={cerrar} className="m2h-modal m2h-modal-stitch m2h-modal-validar">
 <CerrarModal onClick={cerrar}/><h1>Validar y activar horario · {nombre}</h1><p>Referencia curricular: Plan curricular {anio} · Periodo {anio}</p>
 <div className="m2h-cruces-grid">{(['Docente','Salón','Sección'] as const).map(k=><div key={k}><span>Cruces de {k==='Salón'?'aula':k.toLowerCase()}</span><span className={'m2h-indicador '+(v.cruces[k]?'error':'ok')}>{v.cruces[k]?'Conflicto':'OK'} ({v.cruces[k]})</span></div>)}</div>
 <div className="m2h-scroll"><table className="m2h-tabla m2h-validacion-tabla"><thead><tr><th>Curso</th><th>Programadas</th><th>Aprobadas</th><th>Diferencia</th></tr></thead><tbody>{v.carga.map(x=>{const dif=x.programadas-x.aprobadas;return <tr key={x.cursoId}><td>{cc.find(c=>c.id===x.cursoId)?.nombre??x.cursoId}</td><td>{horas(x.programadas)} h</td><td>{horas(x.aprobadas)} h</td><td><span className={'m2h-indicador '+(dif?'pendiente':'ok')}>{dif?((dif>0?'+':'')+horas(dif)+' h ('+(dif<0?'Falta ':'Excede ')+horas(Math.abs(dif))+' h)'):'0 h (OK)'}</span></td></tr>})}</tbody></table></div>
 {!v.carga.length&&<p className="m2h-lectura">No existe un plan curricular para este periodo y grado.</p>}
 <div className={'m2h-aviso '+(v.valido?'ok':'warn')}><b>Horas programadas: {horas(v.programadas)} / {horas(v.aprobadas)} h aprobadas. {faltan.length?'Completa el 100 % de horas por curso.':!v.valido?'Revisa las validaciones pendientes.':h.estado==='Publicado'?'Horario activo.':'Horario listo para activar.'}</b><p>Nota: toda edición o desactivación de un horario activo requiere registrar motivo, autorización y responsable en el historial de cambios.</p>{v.errores.map(e=><p key={e}>{e}</p>)}</div>
 {error&&<div role="alert" className="m2h-aviso error">{error}</div>}
 <div className="m2h-acciones final"><BotonM2 variante="secundario" onClick={cerrar}>Cancelar</BotonM2><BotonM2 variante="secundario" onClick={cerrar}>Volver a edición</BotonM2><BotonM2 disabled={!activable} onClick={()=>publicarHorario(h)?guardado():setError('El horario ya no cumple las condiciones de activación. Revisa los datos.')}>◎ Activar horario</BotonM2></div></ModalM2>
}
function EstadoModal({h,nombre,cerrar,guardado}:{h:Horario;nombre:string;cerrar:()=>void;guardado:()=>void}){
 const [motivo,setMotivo]=useState(''),[autorizacion,setAutorizacion]=useState(''),[error,setError]=useState('')
 const responsable=leerSesionM2()?.nombre??'Coordinación académica',destino=h.estado==='Inactivo'?'Borrador':'Inactivo',titulo=(destino==='Borrador'?'Reactivar borrador':'Desactivar horario')+' · '+nombre
 return <ModalM2 titulo={titulo} className="m2h-modal m2h-modal-stitch" onCerrar={cerrar}><CerrarModal onClick={cerrar}/><h1>{titulo}</h1><p>El cambio conserva los bloques anteriores y registra la autorización en el historial.</p><div className="m2h-form"><label>Motivo *<input value={motivo} maxLength={255} onChange={e=>setMotivo(e.target.value)}/></label><label>Autorización de Dirección *<input value={autorizacion} onChange={e=>setAutorizacion(e.target.value)}/></label><label>Responsable<input readOnly value={responsable}/></label></div>{error&&<div role="alert" className="m2h-aviso error">{error}</div>}<div className="m2h-acciones final"><BotonM2 variante="secundario" onClick={cerrar}>Cancelar</BotonM2><BotonM2 className="m2h-dorado" onClick={()=>{const e=cambiarEstadoHorario(h.id,destino,motivo,responsable,autorizacion);if(e)setError(e);else guardado()}}>Guardar cambio</BotonM2></div></ModalM2>
}
