import {useState,type ReactNode,type FormEvent} from 'react'
import {asignaciones,docentes,especialidades,cursos,secciones,grados,niveles,periodos,periodoVigente,nombreDocente,nombreSeccion,planCursos,cursosPeriodo,programaciones,bloques,type Asignacion} from '../base/datos'
import {BotonM2} from '../base/componentes/Boton'
import {ModalM2,CerrarModal} from '../base/componentes/Modal'
import {irM2,parametrosRuta} from '../base/rutas'
import {codigoDocente} from '../docentes/modelo'
import {codigoEspecialidad} from '../especialidades/modelo'
import {cursosCompatibles,cursoHabilitado,planAprobado,nuevoBorrador,desdeAsignacion,revisarAsignacion,guardarAsignacion,finalizarAsignacion,leerBorrador,descartarBorrador,type BorradorAsignacion} from './modelo'
import './asignaciones.css'

function Campo({t,children}:{t:string;children:ReactNode}){return <label className="m2a-campo">{t}{children}</label>}
type Contexto={b:BorradorAsignacion;id?:string}
export default function Asignaciones({contextoInicial,alSalir}:{contextoInicial?:Contexto;alSalir?:()=>void}={}){
 const pp=periodos.usar(),aa=asignaciones.usar(),dd=docentes.usar(),cc=cursos.usar(),ss=secciones.usar(),gg=grados.usar()
 const [pid,setPid]=useState(()=>contextoInicial?.b.periodoId??periodoVigente(pp)?.id??'')
 const [did,setDid]=useState(''),[gid,setGid]=useState(''),[sid,setSid]=useState(''),[cid,setCid]=useState('')
 const [modal,setModal]=useState(!!contextoInicial),[editId,setEditId]=useState(contextoInicial?.id??''),[msg,setMsg]=useState('')
 const seccionDe=(a:Asignacion)=>ss.find(s=>s.id===a.seccionId&&s.periodoId===a.periodoId)
 const filas=aa.filter(a=>a.periodoId===pid&&(!did||a.docenteId===did)&&(!gid||seccionDe(a)?.gradoId===gid)&&(!sid||a.seccionId===sid)&&(!cid||a.cursoId===cid))
 const actual=aa.find(a=>a.id===editId)
 const periodo=pp.find(p=>p.id===pid),editable=periodo?.estado==='Vigente'
 const cerrar=()=>{setModal(false);setEditId('');alSalir?.()}
 function guardada(a:Asignacion){
  setPid(a.periodoId);setDid('');setGid('');setSid('');setCid('')
  setMsg(a.estado==='Retirada'?'Asignación finalizada. Se conserva el registro.':'Asignación guardada correctamente.');cerrar()
 }
 return <section className="m2a-page">
  <header className="m2a-titulo"><div><h1>Asignación de cursos</h1><p>Asignación de docentes a cursos por periodo, grado y sección abierta.</p></div><BotonM2 className="m2a-azul" disabled={!editable} onClick={()=>{setEditId('');setMsg('');setModal(true)}}>＋ Nueva asignación</BotonM2></header>
  {msg&&<div className="m2a-exito" role="status">{msg}</div>}
  <div className="m2a-filtros">
   <select aria-label="Periodo lectivo" value={pid} onChange={e=>{setPid(e.target.value);setGid('');setSid('');setMsg('')}}>{pp.map(p=><option key={p.id} value={p.id}>Periodo {p.anio} ({p.estado})</option>)}</select>
   <select aria-label="Docente" value={did} onChange={e=>setDid(e.target.value)}><option value="">Todos los docentes</option>{dd.map(d=><option key={d.id} value={d.id}>{nombreDocente(d)} ({codigoDocente(d)})</option>)}</select>
   <select aria-label="Grado" value={gid} onChange={e=>{setGid(e.target.value);setSid('')}}><option value="">Grado: Todos</option>{gg.map(g=><option key={g.id} value={g.id}>{g.denominacion}</option>)}</select>
   <select aria-label="Sección" value={sid} onChange={e=>setSid(e.target.value)}><option value="">Sección: Todas</option>{ss.filter(s=>s.periodoId===pid&&(!gid||s.gradoId===gid)).map(s=><option key={s.id} value={s.id}>{nombreSeccion(s)} ({s.estado})</option>)}</select>
   <select aria-label="Curso" value={cid} onChange={e=>setCid(e.target.value)}><option value="">Curso: Todos</option>{cc.map(c=><option key={c.id} value={c.id}>{c.codigo} · {c.nombre}</option>)}</select>
  </div>
  <p className="m2a-contador">{filas.length} asignaciones{!editable?' · Solo consulta':''}</p>
  <div className="m2a-listado"><table className="m2a-tabla"><thead><tr>{['Periodo','Docente','Curso','Grado','Sección','Horas sem.','Acciones'].map(x=><th key={x} scope="col">{x}</th>)}</tr></thead>
   <tbody>{filas.map(a=>{const d=dd.find(d=>d.id===a.docenteId),c=cc.find(c=>c.id===a.cursoId),s=seccionDe(a),g=gg.find(g=>g.id===s?.gradoId);return <tr key={a.id}><td>{periodo?.anio??a.periodoId}</td><th scope="row">{d?nombreDocente(d)+' ('+codigoDocente(d)+')':a.docenteId}</th><td>{c?c.codigo+' · '+c.nombre:a.cursoId}</td><td className="m2a-suave">{g?.corto??'—'}</td><td>{s?nombreSeccion(s):a.seccionId}</td><td><b>{a.horasSemanales} h</b>{a.estado!=='Vigente'&&<small className="m2a-estado">{a.estado}</small>}</td><td><BotonM2 variante="secundario" onClick={()=>{setEditId(a.id);setMsg('');setModal(true)}}>{editable&&a.estado!=='Retirada'?'✎ Editar':'Ver'}</BotonM2></td></tr>})}
   {!filas.length&&<tr><td colSpan={7} className="m2a-vacio">No existen asignaciones para los filtros seleccionados.</td></tr>}</tbody></table></div>
  {modal&&(!editId||actual)&&<ModalAsignacion key={editId||'nueva'} pid={pid} original={actual} inicial={contextoInicial?.b} cerrar={cerrar} guardada={guardada}/>}
 </section>
}

function ModalAsignacion({pid,original,inicial,cerrar,guardada}:{pid:string;original?:Asignacion;inicial?:BorradorAsignacion;cerrar:()=>void;guardada:(a:Asignacion)=>void}){
 const pp=periodos.usar(),dd=docentes.usar(),ee=especialidades.usar(),cc=cursos.usar(),ss=secciones.usar(),gg=grados.usar(),nn=niveles.usar()
 asignaciones.usar();planCursos.usar();cursosPeriodo.usar();const programas=programaciones.usar();bloques.usar()
 const [b,setB]=useState(()=>inicial??(original?desdeAsignacion(original):nuevoBorrador(pid)))
 const [gradoId,setGrado]=useState(()=>ss.find(s=>s.id===b.seccionId&&s.periodoId===b.periodoId)?.gradoId??'')
 const [horas,setHoras]=useState(()=>b.horasSemanales?String(b.horasSemanales):'')
 const [error,setError]=useState(''),[confirmar,setConfirmar]=useState(false)
 const d=dd.find(d=>d.id===b.docenteId),sec=ss.find(s=>s.id===b.seccionId&&s.periodoId===b.periodoId)
 const g=gg.find(g=>g.id===gradoId)
 const readonly=original?original.estado==='Retirada'||pp.find(p=>p.id===original.periodoId)?.estado!=='Vigente':false
 const conHorario=!!original&&programas.some(p=>p.asignacionId===original.id)
 const identidadBloqueada=readonly||conHorario
 const esDocente=ee.filter(e=>d?.especialidadIds.includes(e.id)&&e.estado==='Activo')
 const compatibles=cursosCompatibles(b.docenteId).filter(c=>cursoHabilitado(b.periodoId,c.id)&&gg.some(g=>g.estado==='Activo'&&g.nivelId===c.nivelId&&nn.some(n=>n.id===g.nivelId&&n.estado==='Activo')&&c.gradoIds.includes(g.id)&&!!planAprobado(b.periodoId,g.id,c.id)))
 const listaGrados=gg.filter(g=>g.estado==='Activo'&&nn.some(n=>n.id===g.nivelId&&n.estado==='Activo')&&(!b.cursoId||compatibles.some(c=>c.id===b.cursoId&&c.nivelId===g.nivelId&&c.gradoIds.includes(g.id))&&!!planAprobado(b.periodoId,g.id,b.cursoId))&&ss.some(s=>s.periodoId===b.periodoId&&s.gradoId===g.id&&s.estado==='Abierta'))
 const listaSecciones=ss.filter(s=>s.periodoId===b.periodoId&&s.gradoId===gradoId&&s.estado==='Abierta')
 const ref=gradoId&&b.cursoId&&cursoHabilitado(b.periodoId,b.cursoId)?planAprobado(b.periodoId,gradoId,b.cursoId):undefined
 const fecha=ref?.fechaAprobacion?.split('-').reverse().join('/')
 const referencia=ref?ref.horasSemanales+' h aprobadas · '+(ref.versionCuadroHoras?'Cuadro '+ref.versionCuadroHoras:'Sin versión registrada')+(fecha?' · '+fecha:' · Sin fecha registrada'):'Selecciona curso y grado'
 const textoEspecialidades=esDocente.map(e=>codigoEspecialidad(e)+' '+e.nombre+' → '+e.cursoIds.map(id=>cc.find(c=>c.id===id)).filter(c=>!!c).map(c=>c.codigo+' '+c.nombre).join(', ')).join(' · ')
 const v=revisarAsignacion(b,original?.id)
 const errores=v.controles.filter(c=>c.estado==='error')
 const titulo=original?(readonly?'Detalle de asignación':'Editar asignación docente')+(sec?' · '+nombreSeccion(sec):''):'Nueva asignación docente'
 function patch(p:Partial<BorradorAsignacion>){setB(a=>({...a,...p}));setError('');setConfirmar(false)}
 function limpiarCarga(p:Partial<BorradorAsignacion>){setGrado('');setHoras('');patch({...p,seccionId:'',horasSemanales:0})}
 function guardar(e:FormEvent<HTMLFormElement>){e.preventDefault();const r=guardarAsignacion(b,original?.id);if(r.asignacion){guardada(r.asignacion);return}setError(r.controles.filter(c=>c.estado!=='ok').map(c=>c.texto).join(' '))}
 function finalizar(){if(!original)return;const problema=finalizarAsignacion(original.id);if(problema){setError(problema);setConfirmar(false);return}guardada({...original,estado:'Retirada'})}
 const cursoActual=cc.find(c=>c.id===b.cursoId)
 return <ModalM2 titulo={titulo} onCerrar={cerrar} className="m2a-modal"><CerrarModal onClick={cerrar}/>
  <header><h2>{titulo}</h2><p>Vincula docente, curso habilitado, grado y sección abierta respetando las horas aprobadas en M2 - 05 (sin crear horario).</p></header>
  <div className="m2a-franja"><span className="m2a-badge">Asignación de curso</span><span className="m2a-demo">● Datos de demostración</span></div>
  <form onSubmit={guardar} className="m2a-form">
   <div className="m2a-dos">
    <Campo t="Periodo lectivo"><select required value={b.periodoId} disabled={identidadBloqueada} onChange={e=>limpiarCarga({periodoId:e.target.value,cursoId:''})}><option value="">Selecciona periodo...</option>{pp.map(p=><option key={p.id} value={p.id} disabled={p.estado!=='Vigente'&&p.id!==b.periodoId}>{p.anio} ({p.estado})</option>)}</select></Campo>
    <Campo t="Docente"><select required value={b.docenteId} disabled={identidadBloqueada} onChange={e=>limpiarCarga({docenteId:e.target.value,cursoId:''})}><option value="">Selecciona docente...</option>{dd.filter(d=>d.estado==='Activo'||d.id===b.docenteId).map(d=><option key={d.id} value={d.id}>{codigoDocente(d)} · {nombreDocente(d)}</option>)}</select></Campo>
   </div>
   <div className="m2a-relaciones"><span>Especialidades y cursos relacionados (solo lectura):</span><b>{textoEspecialidades||'Sin especialidades compatibles registradas.'}</b></div>
   <div className="m2a-tres">
    <Campo t="Curso"><select required value={b.cursoId} disabled={identidadBloqueada||!b.docenteId} onChange={e=>limpiarCarga({cursoId:e.target.value})}><option value="">Selecciona curso...</option>{compatibles.map(c=><option key={c.id} value={c.id}>{c.codigo} · {c.nombre}</option>)}{cursoActual&&!compatibles.some(c=>c.id===cursoActual.id)&&<option value={cursoActual.id} disabled>{cursoActual.codigo} · {cursoActual.nombre} (no disponible)</option>}</select></Campo>
    <Campo t="Grado"><select required value={gradoId} disabled={identidadBloqueada||!b.cursoId} onChange={e=>{setGrado(e.target.value);setHoras('');patch({seccionId:'',horasSemanales:0})}}><option value="">Selecciona grado...</option>{listaGrados.map(g=><option key={g.id} value={g.id}>{g.denominacion}</option>)}{g&&!listaGrados.some(x=>x.id===g.id)&&<option value={g.id} disabled>{g.denominacion} (no disponible)</option>}</select></Campo>
    <Campo t="Sección"><select required value={b.seccionId} disabled={identidadBloqueada||!gradoId} onChange={e=>patch({seccionId:e.target.value})}><option value="">Selecciona sección...</option>{listaSecciones.map(s=><option key={s.id} value={s.id}>{s.letra} ({s.estado})</option>)}{sec&&!listaSecciones.some(s=>s.id===sec.id)&&<option value={sec.id} disabled>{sec.letra} ({sec.estado})</option>}</select></Campo>
   </div>
   <div className="m2a-dos">
    <Campo t="Horas pedagógicas semanales *"><input required type="number" min="1" step="1" max={ref?(b.seccionId?v.horasPendientes:ref.horasSemanales):undefined} readOnly={readonly} value={horas} onChange={e=>{setHoras(e.target.value);patch({horasSemanales:Number(e.target.value)})}}/><small>Entero positivo; no debe superar las horas aprobadas.{ref&&b.seccionId?' Disponibles: '+v.horasPendientes+' h.':''}</small></Campo>
    <Campo t="Referencia aprobada (M2 - 05)"><output className="m2a-referencia">{referencia}</output><small>Validado contra el plan curricular del periodo.</small></Campo>
   </div>
   {readonly&&<div className="m2a-aviso">Solo consulta: periodo no vigente o asignación retirada.</div>}
   {conHorario&&!readonly&&<div className="m2a-aviso">Esta asignación tiene bloques programados; su docente, curso, periodo y sección no pueden cambiar hasta actualizar los horarios autorizados.</div>}
   {!readonly&&errores.length>0&&<div className="m2a-error" role="alert">{errores.map(c=><p key={c.titulo}>{c.texto}</p>)}</div>}
   {!readonly&&<details className="m2a-adicional"><summary>Opciones adicionales</summary><Campo t="Observación (opcional)"><textarea rows={2} value={b.observacion} onChange={e=>patch({observacion:e.target.value})}/></Campo>{original&&<BotonM2 variante="secundario" className="m2a-retirar" onClick={()=>setConfirmar(true)}>Finalizar asignación</BotonM2>}</details>}
   {confirmar&&<div className="m2a-advertencia" role="status"><b>¿Finalizar asignación?</b><p>Se conserva el registro como retirado, sin eliminar el curso ni el docente.</p><div className="m2a-acciones"><BotonM2 variante="secundario" onClick={()=>setConfirmar(false)}>Cancelar</BotonM2><BotonM2 variante="secundario" className="m2a-retirar" onClick={finalizar}>Confirmar retiro</BotonM2></div></div>}
   {error&&<p className="m2a-error" role="alert">{error}</p>}
   <footer><BotonM2 variante="secundario" onClick={cerrar}>{readonly?'Cerrar':'Cancelar'}</BotonM2>{!readonly&&<BotonM2 type="submit" className="m2a-dorado" disabled={!v.valido||confirmar}>{original?'Guardar cambios':'Guardar asignación'}</BotonM2>}</footer>
  </form>
 </ModalM2>
}

/** Compatibilidad con la antigua subruta de validación; utiliza el mismo formulario y las mismas reglas. */
export function ValidacionCarga(){
 const [contexto]=useState(()=>{const guardado=leerBorrador(),id=parametrosRuta().id||guardado?.id;const a=asignaciones.leer().find(x=>x.id===id);return id&&!a?null:{b:guardado?.b??(a?desdeAsignacion(a):nuevoBorrador(periodoVigente()?.id??'')),id:a?.id}})
 const salir=()=>{descartarBorrador();irM2('asignaciones')}
 if(!contexto)return <section className="m2a-page"><p>La asignación solicitada ya no existe.</p><BotonM2 variante="secundario" onClick={salir}>Volver</BotonM2></section>
 return <Asignaciones contextoInicial={contexto} alSalir={salir}/>
}
