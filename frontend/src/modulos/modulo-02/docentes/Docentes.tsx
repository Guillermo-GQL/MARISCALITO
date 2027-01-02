import {useState,type ReactNode} from 'react'
import {docentes,especialidades,asignaciones,tutorias,periodos,cursos,secciones,nombreDocente,nombreSeccion,periodoVigente,type Docente,type CondicionDocente} from '../base/datos'
import {BotonM2} from '../base/componentes/Boton'
import {ModalM2,CerrarModal} from '../base/componentes/Modal'
import {parametrosRuta} from '../base/rutas'
import {celularOculto,codigoDocente,coincideBusqueda,consultarPersonasM1,docenteDePersona,documentoOculto,guardarDocente,historialDocente,registrarDocenteM1,siguienteIdDocente,type BorradorDocente} from './modelo'
import type {Usuario} from '../../modulo-01/usuarios/datosUsuarios'
import './docentes.css'

const LIMITE=10
const tiposDoc=(d:Docente)=>d.tipoDocumento??'DNI'
const especialidadTexto=(d:Docente,lista=especialidades.leer())=>lista.filter(e=>d.especialidadIds.includes(e.id)).map(e=>e.nombre).join(', ')||'Sin especialidad'
export function AvisoDoc({tipo='info',children}:{tipo?:'info'|'ok'|'error'|'neutral';children:ReactNode}){return <div className={'m2d-aviso '+tipo} role={tipo==='error'?'alert':'status'}>{children}</div>}
function Campo({t,children}:{t:string;children:ReactNode}){return <label className="m2d-campo">{t}{children}</label>}
function ResumenAsignaciones({d,pid}:{d:Docente;pid:string}){
 const aa=asignaciones.usar(),cc=cursos.usar(),ss=secciones.usar(),tt=tutorias.usar()
 const lista=aa.filter(a=>a.docenteId===d.id&&a.periodoId===pid&&a.estado==='Vigente')
 const tut=tt.filter(t=>t.docenteId===d.id&&t.periodoId===pid&&t.estado==='Activo')
 const sec=(id:string)=>{const s=ss.find(s=>s.id===id&&s.periodoId===pid);return s?nombreSeccion(s):id}
 return <AvisoDoc><b>Asignación vigente · Periodo {periodos.leer().find(p=>p.id===pid)?.anio}</b>{lista.length?lista.map(a=><p key={a.id}>{cc.find(c=>c.id===a.cursoId)?.nombre??a.cursoId} · {sec(a.seccionId)} · {a.horasSemanales} h semanales</p>):<p>Sin asignaciones vigentes.</p>}{tut.length>0&&<p>Tutoría: {tut.map(t=>sec(t.seccionId)).join(', ')}</p>}</AvisoDoc>
}

export default function RegistroDocentes({inicialId=''}:{inicialId?:string}={}){
 const ds=docentes.usar(),es=especialidades.usar(),pp=periodos.usar()
 const [busca,setBusca]=useState(''),[cond,setCond]=useState(''),[especialidad,setEspecialidad]=useState(''),[pagina,setPagina]=useState(0)
 const [modal,setModal]=useState<'nuevo'|'ficha'|'editar'|null>(inicialId?'ficha':null),[id,setId]=useState(inicialId),[aviso,setAviso]=useState('')
 const [retornoBusqueda,setRetornoBusqueda]=useState(false)
 const pid=periodoVigente(pp)?.id??''
 const filtrados=ds.filter(d=>(!cond||d.condicion===cond)&&(!especialidad||(especialidad==='sin'?d.especialidadIds.length===0:d.especialidadIds.includes(especialidad)))&&coincideBusqueda([nombreDocente(d),d.dni,codigoDocente(d),d.id,documentoOculto(d.dni,tiposDoc(d))],busca))
 const totalPaginas=Math.max(1,Math.ceil(filtrados.length/LIMITE))
 const page=Math.min(pagina,totalPaginas-1),sel=ds.find(d=>d.id===id)
 const abrir=(d:Docente,m:'ficha'|'editar',desdeBusqueda=false)=>{setId(d.id);setRetornoBusqueda(desdeBusqueda);setModal(m)}
 const cerrar=()=>{setModal(null);setRetornoBusqueda(false)}
 const cerrarFicha=()=>{if(retornoBusqueda){setModal('nuevo');setRetornoBusqueda(false)}else cerrar()}
 return <section className="m2d-page">
  <header className="m2d-titulo"><div><h1>Registro de docentes</h1><p>Registra como docentes a personas ya inscritas en el sistema.</p></div><BotonM2 className="m2d-primario" onClick={()=>{setAviso('');setModal('nuevo')}}>♙ Registrar docente</BotonM2></header>
  {aviso&&<AvisoDoc tipo="ok">{aviso}</AvisoDoc>}
  <div className="m2d-filtros">
    <label className="m2d-busqueda"><span aria-hidden="true">⌕</span><input aria-label="Buscar nombre, documento o código" placeholder="Buscar nombre, documento o código..." value={busca} onChange={e=>{setBusca(e.target.value);setPagina(0)}}/></label>
    <select aria-label="Condición laboral" value={cond} onChange={e=>{setCond(e.target.value);setPagina(0)}}><option value="">Todas las condiciones</option><option>Nombrado</option><option>Contratado</option></select>
    <select aria-label="Especialidad" value={especialidad} onChange={e=>{setEspecialidad(e.target.value);setPagina(0)}}><option value="">Todas las especialidades</option>{es.map(e=><option key={e.id} value={e.id}>{e.nombre}</option>)}<option value="sin">Sin especialidad</option></select>
    <small className="m2d-contador">{filtrados.length} docentes registrados</small>
  </div>
  <div className="m2d-listado"><div className="m2d-scroll"><table className="m2d-tabla"><thead><tr>{['Código','Docente','Documento','Condición','Especialidad(es)','Contacto (demo)','Acciones'].map(t=><th key={t} scope="col">{t}</th>)}</tr></thead>
  <tbody>{filtrados.slice(page*LIMITE,(page+1)*LIMITE).map(d=><tr key={d.id}><td><b>{codigoDocente(d)}</b></td><td><button className="m2d-identidad" onClick={()=>abrir(d,'ficha')}>{nombreDocente(d)}</button>{d.estado==='Inactivo'&&<small className="m2d-inactivo">Inactivo</small>}</td><td className="m2d-suave">{documentoOculto(d.dni,tiposDoc(d))}</td><td><span className={'m2d-condicion '+(d.condicion==='Nombrado'?'nombrado':'contratado')}>{d.condicion}</span></td><td>{especialidadTexto(d,es)}</td><td className="m2d-suave">{d.correo||'Sin correo'} · {celularOculto(d.celular)}</td><td><BotonM2 variante="secundario" className="m2d-mini" onClick={()=>abrir(d,'editar')}>✎ Editar</BotonM2></td></tr>)}
  {!filtrados.length&&<tr><td colSpan={7} className="m2d-vacio">No se encontraron docentes con estos filtros.</td></tr>}</tbody></table></div>
  <div className="m2d-paginacion"><small>Página {page+1} de {totalPaginas} · Catálogo local.</small><div><BotonM2 variante="secundario" disabled={page===0} onClick={()=>setPagina(page-1)}>Anterior</BotonM2><span className="m2d-pagina-actual" aria-current="page">{page+1}</span><BotonM2 variante="secundario" disabled={page+1>=totalPaginas} onClick={()=>setPagina(page+1)}>Siguiente</BotonM2></div></div></div>
  {modal==='nuevo'&&<AltaDocente pid={pid} cerrar={cerrar} verFicha={d=>abrir(d,'ficha',true)} guardado={d=>{cerrar();setBusca('');setCond('');setEspecialidad('');setPagina(Math.floor(ds.length/LIMITE));setAviso(codigoDocente(d)+' registrado correctamente.')}}/>}
  {modal==='editar'&&sel&&<EditarDocente key={sel.id} original={sel} pidInicial={pid} cerrar={cerrarFicha} guardado={()=>{cerrarFicha();setAviso('Ficha docente actualizada correctamente.')}}/>}
  {modal==='ficha'&&sel&&<FichaDocente d={sel} pid={pid} cerrar={cerrarFicha} editar={()=>setModal('editar')}/>}
 </section>
}

/** El alta consulta el catálogo real del M1 local; las cinco fichas históricas se muestran aparte. */
function AltaDocente({pid,cerrar,verFicha,guardado}:{pid:string;cerrar:()=>void;verFicha:(d:Docente)=>void;guardado:(d:Docente)=>void}){
 const ds=docentes.usar()
 const [consulta,setConsulta]=useState(consultarPersonasM1),[paso,setPaso]=useState<1|2>(1)
 const [q,setQ]=useState(''),[tipo,setTipo]=useState(''),[seleccion,setSeleccion]=useState(''),[cond,setCond]=useState<CondicionDocente|''>(''),[error,setError]=useState('')
 const persona=consulta.personas.find(p=>p.id===seleccion)
 const vinculada=persona?docenteDePersona(persona,ds):undefined
 const coincide=(p:Usuario)=>coincideBusqueda(tipo==='documento'?[p.dni,documentoOculto(p.dni)]:tipo==='codigo'?[p.codigo,p.id]:[p.nombres,p.apellidos,p.dni,p.codigo,p.id,documentoOculto(p.dni)],q)
 const locales=ds.filter(d=>!consulta.personas.some(p=>docenteDePersona(p,ds)?.id===d.id)).filter(d=>coincideBusqueda(tipo==='documento'?[d.dni,documentoOculto(d.dni,tiposDoc(d))]:tipo==='codigo'?[codigoDocente(d),d.id]:[nombreDocente(d),d.dni,codigoDocente(d),documentoOculto(d.dni,tiposDoc(d))],q))
 function continuar(){
  const nueva=consultarPersonasM1();setConsulta(nueva)
  const p=nueva.personas.find(p=>p.id===seleccion)
  if(!p||docenteDePersona(p,ds)){setError(nueva.error||'Selecciona una persona disponible de Módulo 1.');return}
  setError('');setPaso(2)
 }
 if(paso===2&&persona)return <ModalM2 titulo="Registrar docente (Paso 2 de 2)" className="m2d-modal m2d-modal-alta" onCerrar={cerrar}>
  <CerrarModal onClick={cerrar}/><header className="m2d-modal-cabecera"><h2>Registrar docente (Paso 2 de 2)</h2><p>Ficha de persona reutilizada desde Módulo 1 (registro único, sin duplicar persona).</p></header>
  <div className="m2d-franja"><span className="m2d-paso">Alta desde Módulo 1</span><span className="m2d-demo">● Datos de demostración</span></div>
  <form className="m2d-form" onSubmit={e=>{e.preventDefault();const r=registrarDocenteM1(persona.id,cond,pid);if(r.docente)guardado(r.docente);else setError(r.errores.join(' '))}}>
   <section className="m2d-identidad-recuperada"><div className="m2d-linea"><b>Identidad recuperada de Módulo 1 (solo lectura)</b><span>{persona.codigo||persona.id}</span></div><div className="m2d-tres"><Campo t="Tipo y N.º documento"><input readOnly value={documentoOculto(persona.dni)}/></Campo><Campo t="Nombres"><input readOnly value={persona.nombres}/></Campo><Campo t="Apellidos"><input readOnly value={persona.apellidos}/></Campo></div></section>
   <div className="m2d-dos"><Campo t="Correo institucional / contacto"><input readOnly value={persona.correo||'Sin dato'}/><small>Actualizable solo según permisos de Módulo 1.</small></Campo><Campo t="Celular (enmascarado)"><input readOnly value={celularOculto(persona.telefono)}/></Campo></div>
   <div className="m2d-dos"><Campo t="Código de docente"><input readOnly value={codigoDocente({id:siguienteIdDocente(ds)})}/><small>Código asignado automáticamente en M2.</small></Campo><Campo t="Condición laboral *"><select required value={cond} onChange={e=>{setCond(e.target.value as CondicionDocente|'');setError('')}}><option value="">Selecciona condición...</option><option>Nombrado</option><option>Contratado</option></select>{!cond&&<small className="m2d-requerido">Campo obligatorio: selecciona Nombrado o Contratado para guardar.</small>}</Campo></div>
   {error&&<AvisoDoc tipo="error">{error}</AvisoDoc>}
   <footer className="m2d-modal-pie"><BotonM2 variante="secundario" onClick={()=>{setPaso(1);setError('')}}>Volver</BotonM2><div><BotonM2 variante="secundario" onClick={cerrar}>Cancelar</BotonM2><BotonM2 className="m2d-dorado" type="submit" disabled={!cond||!!vinculada}>Guardar docente</BotonM2></div></footer>
  </form>
 </ModalM2>
 return <ModalM2 titulo="Buscar persona en Módulo 1" className="m2d-modal m2d-modal-buscar" onCerrar={cerrar}>
  <CerrarModal onClick={cerrar}/><header className="m2d-modal-cabecera"><span className="m2d-paso">Paso 1 de 2 · Consulta Módulo 1</span><h2>Buscar persona en Módulo 1</h2><p>Selecciona una persona ya registrada en Módulo 1 para incorporarla como docente. No crea personas ni cuentas nuevas.</p></header>
  <div className="m2d-franja m2d-filtros-modal"><select aria-label="Buscar por tipo" value={tipo} onChange={e=>setTipo(e.target.value)}><option value="">Todos (DNI / Código)</option><option value="documento">Documento</option><option value="codigo">Código</option></select><label className="m2d-busqueda"><span aria-hidden="true">⌕</span><input aria-label="Buscar persona" placeholder="Buscar por documento, código o nombre..." value={q} onChange={e=>setQ(e.target.value)}/></label><span className="m2d-demo">● Demo M1</span></div>
  <div className="m2d-personas">
   {consulta.error&&<AvisoDoc tipo="error">{consulta.error}</AvisoDoc>}
   {consulta.personas.filter(coincide).map(p=>{const d=docenteDePersona(p,ds);return <div className={'m2d-persona '+(seleccion===p.id?'seleccionada':'')+(d?' registrada':'')} key={p.id}><label><input type="radio" name="persona" checked={seleccion===p.id} disabled={!!d} onChange={()=>{setSeleccion(p.id);setError('')}}/><span><b>{p.nombres} {p.apellidos}</b> <small>{p.codigo||p.id}</small>{d&&<span className="m2d-ya">Ya registrada como {codigoDocente(d)}</span>}<small className="m2d-persona-contacto">{documentoOculto(p.dni)} · {p.correo||'Sin correo'} · Celular {celularOculto(p.telefono)}</small></span></label>{d?<BotonM2 variante="secundario" onClick={()=>verFicha(d)}>◉ Ver ficha</BotonM2>:<span className="m2d-elegible">● Elegible</span>}</div>})}
   {locales.length>0&&<><p className="m2d-locales">Fichas locales previas (sin coincidencia en Módulo 1)</p>{locales.map(d=><div key={d.id} className="m2d-persona registrada"><label><input type="radio" disabled/><span><b>{nombreDocente(d)}</b> <span className="m2d-ya">Ya registrada como {codigoDocente(d)}</span><small className="m2d-persona-contacto">{documentoOculto(d.dni,tiposDoc(d))} · {d.correo||'Sin correo'} · Celular {celularOculto(d.celular)}</small></span></label><BotonM2 variante="secundario" onClick={()=>verFicha(d)}>◉ Ver ficha</BotonM2></div>)}</>}
   {!consulta.personas.some(coincide)&&!locales.length&&<p className="m2d-vacio">No hay coincidencias. Registra a la persona primero en Módulo 1.</p>}
  </div>
  {error&&<AvisoDoc tipo="error">{error}</AvisoDoc>}
  <footer className="m2d-modal-pie"><small>Seleccionado: <b>{persona?.codigo||persona?.id||'—'}</b></small><div><BotonM2 variante="secundario" onClick={cerrar}>Cancelar</BotonM2><BotonM2 className="m2d-dorado" disabled={!persona||!!vinculada||!!consulta.error} onClick={continuar}>Continuar →</BotonM2></div></footer>
 </ModalM2>
}

/** Mantiene las operaciones académicas existentes en edición, sin modificar la identidad M1. */
function EditarDocente({original,pidInicial,cerrar,guardado}:{original:Docente;pidInicial:string;cerrar:()=>void;guardado:()=>void}){
 const ee=especialidades.usar(),pp=periodos.usar()
 const [b,setB]=useState<BorradorDocente>({...original,especialidadIds:[...original.especialidadIds]})
 const [pid,setPid]=useState(pidInicial),[error,setError]=useState('')
 const patch=(p:Partial<BorradorDocente>)=>{setB(x=>({...x,...p}));setError('')}
 return <ModalM2 titulo="Editar docente" className="m2d-modal m2d-modal-alta" onCerrar={cerrar}><CerrarModal onClick={cerrar}/><header className="m2d-modal-cabecera"><h2>Editar docente · {codigoDocente(original)}</h2><p>Actualiza la condición laboral y el vínculo académico sin cambiar la identidad registrada.</p></header><form className="m2d-form" onSubmit={e=>{e.preventDefault();const r=guardarDocente(b,pid,original.id);if(r.docente)guardado();else setError(r.errores.join(' '))}}>
 <section className="m2d-identidad-recuperada"><b>Identidad registrada (solo lectura)</b><div className="m2d-tres"><Campo t="Documento"><input readOnly value={documentoOculto(b.dni,b.tipoDocumento??'DNI')}/></Campo><Campo t="Nombres"><input readOnly value={b.nombres}/></Campo><Campo t="Apellidos"><input readOnly value={b.apellidos}/></Campo></div></section>
 <div className="m2d-dos"><Campo t="Correo"><input readOnly value={b.correo||'Sin dato'}/></Campo><Campo t="Celular"><input readOnly value={celularOculto(b.celular)}/></Campo></div>
 <div className="m2d-tres"><Campo t="Condición laboral *"><select value={b.condicion} onChange={e=>patch({condicion:e.target.value as CondicionDocente})}><option>Nombrado</option><option>Contratado</option></select></Campo><Campo t="Estado"><select value={b.estado} onChange={e=>patch({estado:e.target.value as Docente['estado']})}><option>Activo</option><option>Inactivo</option></select></Campo><Campo t="Periodo lectivo"><select value={pid} onChange={e=>setPid(e.target.value)}>{pp.map(p=><option key={p.id} value={p.id}>{p.anio} · {p.estado}</option>)}</select></Campo></div>
 <fieldset className="m2d-especialidades"><legend>Especialidades</legend>{ee.filter(e=>e.estado==='Activo'||b.especialidadIds.includes(e.id)).map(e=><label key={e.id}><input type="checkbox" checked={b.especialidadIds.includes(e.id)} onChange={ev=>patch({especialidadIds:ev.target.checked?[...new Set([...b.especialidadIds,e.id])]:b.especialidadIds.filter(x=>x!==e.id)})}/>{e.nombre}</label>)}</fieldset>
 {error&&<AvisoDoc tipo="error">{error}</AvisoDoc>}<footer className="m2d-modal-pie"><div><BotonM2 variante="secundario" onClick={cerrar}>Cancelar</BotonM2><BotonM2 className="m2d-dorado" type="submit">Guardar cambios</BotonM2></div></footer></form></ModalM2>
}
function FichaDocente({d,pid,cerrar,editar}:{d:Docente;pid:string;cerrar:()=>void;editar:()=>void}){
 const hist=historialDocente.usar().filter(x=>x.docenteId===d.id),ee=especialidades.usar()
 return <ModalM2 titulo="Ficha del docente" className="m2d-modal m2d-modal-alta" onCerrar={cerrar}><CerrarModal onClick={cerrar}/><header className="m2d-modal-cabecera"><h2>Ficha del docente · {codigoDocente(d)}</h2><p>{nombreDocente(d)} · {d.estado}</p></header><div className="m2d-form"><section className="m2d-identidad-recuperada"><b>Datos personales</b><p>{documentoOculto(d.dni,tiposDoc(d))} · {d.correo||'Sin correo'} · {celularOculto(d.celular)}</p></section><section className="m2d-identidad-recuperada"><b>Datos académicos</b><p>{d.condicion} · {especialidadTexto(d,ee)}</p></section><ResumenAsignaciones d={d} pid={pid}/><small>Historial de cambios: {hist.length} registros.</small></div><footer className="m2d-modal-pie"><BotonM2 variante="secundario" onClick={editar}>Editar</BotonM2><BotonM2 variante="secundario" onClick={cerrar}>Cerrar</BotonM2></footer></ModalM2>
}
/** Conserva la antigua subruta para enlaces existentes, mostrando la ficha sin duplicar registros. */
export function PersonaRecuperada(){return <RegistroDocentes inicialId={parametrosRuta().id??''}/>}
