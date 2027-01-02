import {useState} from 'react'
import {BotonM2} from '../base/componentes/Boton'
import {CerrarModal,ModalM2} from '../base/componentes/Modal'
import {cursos,docentes,especialidades,asignaciones,periodos,type Especialidad} from '../base/datos'
import {asignacionesDeEspecialidad,codigoEspecialidad,guardarCursosEspecialidad,validarCompatibilidad} from './modelo'

/** Las altas y retiros se preparan en memoria y solo se aplican al guardar. */
export default function RelacionarCurso({especialidad,volver,guardado,cambiar}:{especialidad:Especialidad;volver:()=>void;guardado:()=>void;cambiar:(id:string)=>void}){
 const catalogo=cursos.usar(),lista=especialidades.usar(),profesores=docentes.usar()
 asignaciones.usar();periodos.usar()
 const [originales]=useState(()=>[...especialidad.cursoIds])
 const [ids,setIds]=useState(()=>[...originales])
 const [curso,setCurso]=useState(''),[retiro,setRetiro]=useState(''),[error,setError]=useState('')
 const disponibles=catalogo.filter(c=>c.estado==='Activo'&&!ids.includes(c.id))
 const modificados=originales.length!==ids.length||originales.some(id=>!ids.includes(id))
 const vinculadas=asignacionesDeEspecialidad(especialidad,originales)
 const incompatibilidad=validarCompatibilidad(profesores,lista.map(e=>e.id===especialidad.id?{...e,cursoIds:ids}:e))
 const cursoRetiro=catalogo.find(c=>c.id===retiro)
 function guardar(){
  const problema=guardarCursosEspecialidad(especialidad.id,ids,originales)
  if(problema){setError(problema);return}
  guardado()
 }
 return <ModalM2 titulo="Cursos relacionados con especialidad" onCerrar={volver} className="m2e-modal m2e-relacion">
  <CerrarModal onClick={volver}/><header><h2>Cursos relacionados con especialidad</h2><p>Vincula cursos del catálogo institucional sin duplicados ni eliminación del catálogo.</p></header>
  <div className="m2e-franja"><label className="m2e-selector-especialidad">Especialidad: <select aria-label="Especialidad" value={especialidad.id} disabled={modificados||!!retiro} onChange={e=>cambiar(e.target.value)}>{lista.map(e=><option key={e.id} value={e.id}>{codigoEspecialidad(e)} · {e.nombre}</option>)}</select></label><span className="m2e-demo">● Datos de demostración</span></div>
  <div className="m2e-form">
   <label className="m2e-campo" htmlFor="m2e-curso">Agregar curso del catálogo existente</label>
   <div className="m2e-agregar"><select id="m2e-curso" value={curso} onChange={e=>{setCurso(e.target.value);setError('')}}><option value="">Selecciona curso para relacionar...</option>{disponibles.map(c=><option key={c.id} value={c.id}>{c.codigo} · {c.nombre}</option>)}</select><BotonM2 className="m2e-dorado" disabled={especialidad.estado!=='Activo'||!disponibles.some(c=>c.id===curso)||!!retiro} onClick={()=>{setIds(xs=>[...new Set([...xs,curso])]);setCurso('');setError('')}}>＋ Agregar</BotonM2></div>
   <div className="m2e-listado m2e-mini"><table className="m2e-tabla"><thead><tr><th>Código</th><th>Curso relacionado</th><th>Tipo</th><th>Acción</th></tr></thead><tbody>{ids.map(id=>{const c=catalogo.find(c=>c.id===id);return <tr key={id}><td><b>{c?.codigo??id}</b></td><td>{c?.nombre??'Curso no disponible'}</td><td className="m2e-suave">{c?.tipo??'—'}</td><td><BotonM2 variante="secundario" className="m2e-retirar" disabled={!!retiro} onClick={()=>{setRetiro(id);setError('')}}>Retirar relación</BotonM2></td></tr>})}{!ids.length&&<tr><td colSpan={4} className="m2e-vacio">Sin cursos relacionados.</td></tr>}</tbody></table></div>
   {retiro&&<div className="m2e-advertencia" role="status"><b>¿Retirar la relación con {cursoRetiro?.nombre??retiro}?</b><p>Solo se retirará el vínculo al guardar. El curso permanecerá en el catálogo institucional.</p><div className="m2e-acciones"><BotonM2 variante="secundario" onClick={()=>setRetiro('')}>Cancelar retiro</BotonM2><BotonM2 variante="secundario" className="m2e-retirar" onClick={()=>{setIds(xs=>xs.filter(id=>id!==retiro));setRetiro('')}}>Confirmar retiro</BotonM2></div></div>}
   <div className="m2e-advertencia"><span aria-hidden="true">⚠</span><div><b>Advertencia de integridad:</b> {vinculadas.length?'Hay '+vinculadas.length+' asignación(es) docente(s) activa(s) vinculada(s) a estos cursos.':'No hay asignaciones docentes activas vinculadas a estos cursos.'}<p>Retirar una relación requiere confirmación y nunca elimina el curso del catálogo.</p></div></div>
   {modificados&&incompatibilidad&&<p className="m2e-error" role="alert">{incompatibilidad}</p>}
   {error&&<p className="m2e-error" role="alert">{error}</p>}
   <footer><BotonM2 variante="secundario" onClick={volver}>Cancelar</BotonM2><BotonM2 className="m2e-dorado" disabled={!!retiro||!!incompatibilidad} onClick={guardar}>Guardar cambios</BotonM2></footer>
  </div>
 </ModalM2>
}
