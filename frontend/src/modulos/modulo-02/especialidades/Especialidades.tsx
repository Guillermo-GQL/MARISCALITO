import {useState,type FormEvent} from 'react'
import {BotonM2} from '../base/componentes/Boton'
import {CerrarModal,ModalM2} from '../base/componentes/Modal'
import {cursos,docentes,especialidades,nombreDocente,type Especialidad} from '../base/datos'
import {irM2,parametrosRuta,rutaDesdeHash,useHashM2} from '../base/rutas'
import {codigoEspecialidad,coincideEspecialidad,guardarEspecialidad,guardarDocentesEspecialidad,validarCodigoEspecialidad,validarNombreEspecialidad,type EspecialidadEditable} from './modelo'
import {codigoDocente,documentoOculto} from '../docentes/modelo'
import RelacionarCurso from './RelacionarCurso'
import './especialidades.css'

type Dialogo={modo:'editor'|'cursos'|'docentes';id?:string}
export default function Especialidades(){
 const hash=useHashM2(),ruta=rutaDesdeHash(hash),lista=especialidades.usar(),profesores=docentes.usar(),catalogo=cursos.usar()
 const [busqueda,setBusqueda]=useState(''),[dialogo,setDialogo]=useState<Dialogo|null>(null),[aviso,setAviso]=useState('')
 const desdeRuta=ruta==='especialidades/relacionar'
 const actual=desdeRuta?{modo:'cursos' as const,id:parametrosRuta().id}:dialogo
 const seleccionado=lista.find(e=>e.id===actual?.id)
 const filas=lista.filter(e=>coincideEspecialidad(e,busqueda))
 const cerrar=()=>{setDialogo(null);if(desdeRuta)irM2('especialidades')}
 const confirmar=(texto:string)=>{cerrar();setAviso(texto)}
 function abrir(modo:Dialogo['modo'],id?:string){setAviso('');setDialogo({modo,id})}
 return <section className="m2e-pagina">
  <header className="m2e-encabezado"><div><h1>Especialidades</h1><p>Catálogo de especialidades docentes y su vinculación con cursos del catálogo institucional (datos de demostración).</p></div><BotonM2 className="m2e-primario" onClick={()=>abrir('editor')}>＋ Nueva especialidad</BotonM2></header>
  {aviso&&<p className="m2e-exito" role="status">{aviso}</p>}
  <div className="m2e-filtros"><label className="m2e-busqueda"><span aria-hidden="true">⌕</span><input aria-label="Buscar por código o nombre" placeholder="Buscar por código o nombre..." type="search" value={busqueda} onChange={e=>setBusqueda(e.target.value)}/></label><small>{filas.length} especialidades registradas</small></div>
  <div className="m2e-listado"><table className="m2e-tabla"><thead><tr>{['Código','Nombre de especialidad','Cursos relacionados','Docentes vinculados','Acciones'].map(t=><th key={t} scope="col">{t}</th>)}</tr></thead><tbody>{filas.map(e=>{
    const relacionados=e.cursoIds.map(id=>catalogo.find(c=>c.id===id)).filter(c=>!!c)
    const cantidad=profesores.filter(d=>d.especialidadIds.includes(e.id)).length
    const textoCursos=e.cursoIds.length===1?'1 curso':e.cursoIds.length+' cursos'
    return <tr key={e.id}><td><b>{codigoEspecialidad(e)}</b></td><th scope="row"><button type="button" className="m2e-enlace" title="Editar datos de especialidad" onClick={()=>abrir('editor',e.id)}>{e.nombre}</button>{e.estado==='Inactivo'&&<small className="m2e-inactivo">Inactiva</small>}</th>
      <td><button type="button" className="m2e-enlace m2e-suave" title="Gestionar cursos relacionados" onClick={()=>abrir('cursos',e.id)}>{textoCursos}{relacionados.length?' ('+relacionados.map(c=>c.codigo+' '+c.nombre).join(', ')+')':''}</button></td>
      <td><button type="button" className="m2e-enlace" title="Gestionar docentes vinculados" onClick={()=>abrir('docentes',e.id)}>{cantidad} {cantidad===1?'docente':'docentes'}</button></td>
      <td><BotonM2 variante="secundario" aria-label={'Editar cursos de '+e.nombre} onClick={()=>abrir('cursos',e.id)}>✎ Editar</BotonM2></td></tr>
  })}{!filas.length&&<tr><td colSpan={5} className="m2e-vacio">No se encontraron especialidades.</td></tr>}</tbody></table></div>
  {actual?.modo==='editor'&&<EditorEspecialidad key={actual.id??'nuevo'} especialidad={seleccionado} cerrar={cerrar} guardado={()=>confirmar(seleccionado?'Especialidad actualizada.':'Especialidad registrada correctamente.')}/>}
  {actual?.modo==='cursos'&&seleccionado&&<RelacionarCurso key={seleccionado.id} especialidad={seleccionado} volver={cerrar} guardado={()=>confirmar('Relaciones de cursos guardadas.')} cambiar={id=>desdeRuta?irM2('especialidades/relacionar',{id}):setDialogo({modo:'cursos',id})}/>}
  {actual?.modo==='docentes'&&seleccionado&&<GestionarDocentes key={seleccionado.id} especialidad={seleccionado} cerrar={cerrar} guardado={()=>confirmar('Docentes vinculados actualizados.')}/>}
  {desdeRuta&&!seleccionado&&<div className="m2e-error" role="alert">La especialidad solicitada no existe. <BotonM2 variante="secundario" onClick={cerrar}>Volver</BotonM2></div>}
 </section>
}

function EditorEspecialidad({especialidad,cerrar,guardado}:{especialidad?:EspecialidadEditable;cerrar:()=>void;guardado:()=>void}){
 const [codigo,setCodigo]=useState(especialidad?codigoEspecialidad(especialidad):''),[nombre,setNombre]=useState(especialidad?.nombre??'')
 const [area,setArea]=useState(especialidad?.areaCurricular??''),[estado,setEstado]=useState(especialidad?.estado??'Activo'),[observacion,setObservacion]=useState(especialidad?.observacion??'')
 const [error,setError]=useState(''),[tocadoCodigo,setTocadoCodigo]=useState(false)
 const problemaCodigo=validarCodigoEspecialidad(codigo,especialidad?.id)
 const problemaNombre=nombre.trim()?validarNombreEspecialidad(nombre,especialidad?.id):'El nombre de la especialidad es obligatorio.'
 const titulo=especialidad?'Editar especialidad':'Nueva especialidad'
 function enviar(e:FormEvent<HTMLFormElement>){
  e.preventDefault()
  const r=guardarEspecialidad({codigo,nombre,...(especialidad?{areaCurricular:area,estado,observacion}:{})},especialidad?.id)
  if(r.error){setError(r.error);return}
  guardado()
 }
 return <ModalM2 titulo={titulo} onCerrar={cerrar} className="m2e-modal m2e-editor">
  <CerrarModal onClick={cerrar}/><header><h2>{titulo}</h2><p>Registra o actualiza una especialidad docente con código único.</p></header>
  <div className="m2e-franja"><span className="m2e-pill">{especialidad?'Edición de catálogo':'Alta en catálogo'}</span><span className="m2e-demo">● Datos de demostración</span></div>
  <form onSubmit={enviar} className="m2e-form">
   <label className="m2e-campo">Código único <span>*</span><input required maxLength={30} placeholder="Ej. ESP-05" value={codigo} onBlur={()=>setTocadoCodigo(true)} onChange={e=>{setCodigo(e.target.value.toUpperCase());setError('');setTocadoCodigo(true)}} aria-invalid={tocadoCodigo&&!!problemaCodigo}/>{tocadoCodigo&&problemaCodigo&&<small className="m2e-campo-error">{problemaCodigo}</small>}</label>
   <label className="m2e-campo">Nombre de especialidad <span>*</span><input required maxLength={100} placeholder="Ej. Inglés" value={nombre} onChange={e=>{setNombre(e.target.value);setError('')}} aria-invalid={!!problemaNombre}/>{problemaNombre&&<small className="m2e-campo-error">{problemaNombre}</small>}</label>
   {especialidad&&<details className="m2e-avanzado"><summary>Área curricular y estado</summary><div className="m2e-dos"><label className="m2e-campo">Área curricular<input required value={area} onChange={e=>{setArea(e.target.value);setError('')}}/></label><label className="m2e-campo">Estado<select value={estado} onChange={e=>{setEstado(e.target.value as Especialidad['estado']);setError('')}}><option>Activo</option><option>Inactivo</option></select></label></div><label className="m2e-campo">Observación (opcional)<textarea value={observacion} onChange={e=>setObservacion(e.target.value)}/></label></details>}
   {error&&<p className="m2e-error" role="alert">{error}</p>}
   <footer><BotonM2 variante="secundario" onClick={cerrar}>Cancelar</BotonM2><BotonM2 className="m2e-dorado" type="submit" disabled={!!problemaCodigo||!!problemaNombre||!!especialidad&&!area.trim()}>{especialidad?'Guardar cambios':'Guardar especialidad'}</BotonM2></footer>
  </form>
 </ModalM2>
}

function GestionarDocentes({especialidad,cerrar,guardado}:{especialidad:Especialidad;cerrar:()=>void;guardado:()=>void}){
 const lista=docentes.usar()
 const [inicial]=useState(()=>lista.filter(d=>d.especialidadIds.includes(especialidad.id)).map(d=>d.id))
 const [ids,setIds]=useState(inicial),[docente,setDocente]=useState(''),[error,setError]=useState('')
 const disponibles=lista.filter(d=>d.estado==='Activo'&&!ids.includes(d.id))
 const vinculados=lista.filter(d=>ids.includes(d.id))
 function guardar(){const problema=guardarDocentesEspecialidad(especialidad.id,ids,inicial);if(problema){setError(problema);return}guardado()}
 return <ModalM2 titulo="Docentes vinculados" onCerrar={cerrar} className="m2e-modal m2e-relacion"><CerrarModal onClick={cerrar}/><header><h2>Docentes vinculados con especialidad</h2><p>{codigoEspecialidad(especialidad)} · {especialidad.nombre}</p></header>
 <div className="m2e-form"><label className="m2e-campo">Agregar docente registrado</label><div className="m2e-agregar"><select aria-label="Docente disponible" value={docente} onChange={e=>{setDocente(e.target.value);setError('')}}><option value="">Selecciona docente...</option>{disponibles.map(d=><option key={d.id} value={d.id}>{codigoDocente(d)} · {nombreDocente(d)}</option>)}</select><BotonM2 className="m2e-dorado" disabled={especialidad.estado!=='Activo'||!disponibles.some(d=>d.id===docente)} onClick={()=>{setIds(xs=>[...new Set([...xs,docente])]);setDocente('');setError('')}}>＋ Agregar</BotonM2></div>
 <div className="m2e-listado m2e-mini"><table className="m2e-tabla"><thead><tr><th>Código</th><th>Docente</th><th>Documento</th><th>Acción</th></tr></thead><tbody>{vinculados.map(d=><tr key={d.id}><td>{codigoDocente(d)}</td><td>{nombreDocente(d)}</td><td>{documentoOculto(d.dni,d.tipoDocumento??'DNI')}</td><td><BotonM2 variante="secundario" className="m2e-retirar" onClick={()=>{setIds(xs=>xs.filter(id=>id!==d.id));setError('')}}>Retirar relación</BotonM2></td></tr>)}{!vinculados.length&&<tr><td colSpan={4} className="m2e-vacio">Sin docentes vinculados.</td></tr>}</tbody></table></div>
 {error&&<p className="m2e-error" role="alert">{error}</p>}
 <footer><BotonM2 variante="secundario" onClick={cerrar}>Cancelar</BotonM2><BotonM2 className="m2e-dorado" onClick={guardar}>Guardar cambios</BotonM2></footer></div>
 </ModalM2>
}
