import { useState, type FormEvent } from 'react'
import { aulas } from '../base/datos'
import { BotonM2 } from '../base/componentes/Boton'
import { CerrarModal, ModalM2 } from '../base/componentes/Modal'
import { pabellones, pisos, ubicaciones, type EstadoFisico, type Pabellon, type Piso } from './catalogos'
import { EditarPiso } from './EditarPiso'
import './infraestructura.css'

const estados: EstadoFisico[]=['Operativo','En mantenimiento','Inactivo']
type Editor={id:string;codigo:string;nombre:string;estado:EstadoFisico;descripcion:string;pabellonId:string}
const vacio:Editor={id:'',codigo:'',nombre:'',estado:'Operativo',descripcion:'',pabellonId:''}
function Catalogo({esPiso}:{esPiso:boolean}){
  const ps=pabellones.usar(), fs=pisos.usar(), us=ubicaciones.usar(), aa=aulas.usar()
  const [q,setQ]=useState(''),[estado,setEstado]=useState(''),[padre,setPadre]=useState('')
  const [editor,setEditor]=useState<Editor|null>(null),[error,setError]=useState(''),[aviso,setAviso]=useState('')
  const titulo=esPiso?'Pisos':'Pabellones', singular=esPiso?'piso':'pabellón'
  const rows=(esPiso?fs:ps).filter(r=>(!estado||r.estado===estado)&&(!esPiso||!padre||(r as Piso).pabellonId===padre)&&[r.codigo,r.nombre].join(' ').toLowerCase().includes(q.trim().toLowerCase()))
  const dependencias=(id:string)=>esPiso?aa.filter(a=>us[a.id]===id).length:fs.filter(f=>f.pabellonId===id).length
  const editar=(r?:Piso|Pabellon)=>{setError('');setEditor(r?{...r,pabellonId:'pabellonId' in r?r.pabellonId:''}:{...vacio,pabellonId:esPiso?ps.find(p=>p.estado==='Operativo')?.id??'':''})}
  const guardar=(ev:FormEvent)=>{ev.preventDefault();if(!editor)return
    const codigo=editor.codigo.trim().toUpperCase(),nombre=editor.nombre.trim()
    if(!codigo||!nombre)return setError('Completa código y nombre.')
    if(esPiso&&!ps.some(p=>p.id===editor.pabellonId&&(p.estado==='Operativo'||editor.id)))return setError('Selecciona un pabellón operativo.')
    if((esPiso?fs:ps).some(r=>r.id!==editor.id&&r.codigo.toUpperCase()===codigo&&(!esPiso||(r as Piso).pabellonId===editor.pabellonId)))return setError('Código duplicado.')
    if(editor.id&&editor.estado!=='Operativo'&&dependencias(editor.id))return setError('Existen registros vinculados; regularízalos antes de desactivar o poner en mantenimiento.')
    const registro={id:editor.id||crypto.randomUUID(),codigo,nombre,estado:editor.estado,descripcion:editor.descripcion.trim()}
    if(esPiso)pisos.guardar(xs=>[...xs.filter(x=>x.id!==registro.id),{...registro,pabellonId:editor.pabellonId}])
    else pabellones.guardar(xs=>[...xs.filter(x=>x.id!==registro.id),registro])
    setEditor(null);setAviso('Cambios guardados en el catálogo de infraestructura.')
  }
  const eliminar=()=>{if(!editor?.id)return;if(dependencias(editor.id))return setError('No se puede eliminar un registro con dependencias.');if(!confirm('¿Eliminar este registro?'))return
    if(esPiso)pisos.guardar(xs=>xs.filter(x=>x.id!==editor.id));else pabellones.guardar(xs=>xs.filter(x=>x.id!==editor.id));setEditor(null);setAviso('Registro eliminado.')}
  return <div className="m2i"><header className="m2i-cabecera"><div><h1>{titulo}</h1><p>{esPiso?'Catálogo de pisos y niveles físicos por pabellón.':'Catálogo de pabellones físicos de la institución.'}</p></div><BotonM2 onClick={()=>editar()}>＋ Nuevo {singular}</BotonM2></header>
  {aviso&&<p role="status">{aviso}</p>}
  <section className="m2i-tarjeta m2i-lista"><div className="m2i-filtros"><input aria-label="Buscar" placeholder="Buscar por código o nombre" value={q} onChange={e=>setQ(e.target.value)}/>{esPiso&&<select aria-label="Pabellón" value={padre} onChange={e=>setPadre(e.target.value)}><option value="">Todos los pabellones</option>{ps.map(p=><option key={p.id} value={p.id}>{p.nombre}</option>)}</select>}<select aria-label="Estado" value={estado} onChange={e=>setEstado(e.target.value)}><option value="">Todos los estados</option>{estados.map(s=><option key={s}>{s}</option>)}</select></div>
  <div className="m2i-tabla-contenedor"><table className="m2i-tabla"><thead><tr>{esPiso&&<th>Pabellón</th>}<th>Código</th><th>Nombre</th>{!esPiso&&<th>N.º de pisos</th>}<th>N.º de aulas</th><th>Estado</th><th>Acciones</th></tr></thead><tbody>{rows.map(r=><tr key={r.id}>{esPiso&&<td>{ps.find(p=>p.id===(r as Piso).pabellonId)?.nombre}</td>}<td>{r.codigo}</td><td>{r.nombre}</td>{!esPiso&&<td>{dependencias(r.id)}</td>}<td>{esPiso?dependencias(r.id):aa.filter(a=>fs.some(f=>f.pabellonId===r.id&&f.id===us[a.id])).length}</td><td>{r.estado}</td><td><BotonM2 variante="secundario" onClick={()=>editar(r)}>Editar</BotonM2></td></tr>)}</tbody></table>{!rows.length&&<p>No hay registros con los filtros seleccionados.</p>}</div></section>
  {editor&&esPiso&&editor.id&&<EditarPiso registro={editor} cerrar={()=>setEditor(null)} guardado={()=>{setEditor(null);setAviso('Cambios guardados en el catálogo de infraestructura.')}}/>}
  {editor&&(!esPiso||!editor.id)&&<ModalM2 titulo={'Formulario de '+singular} onCerrar={()=>setEditor(null)} className="m2i-modal"><CerrarModal onClick={()=>setEditor(null)}/><h2>{editor.id?'Editar':'Nuevo'} {singular}</h2><form onSubmit={guardar}><div className="m2i-formulario">{esPiso&&<label className="m2i-campo">Pabellón<select value={editor.pabellonId} disabled={!!editor.id&&dependencias(editor.id)>0} onChange={e=>setEditor({...editor,pabellonId:e.target.value})}><option value="">Seleccione</option>{ps.map(p=><option key={p.id} value={p.id}>{p.nombre}</option>)}</select></label>}{(['codigo','nombre','descripcion'] as const).map(k=><label className="m2i-campo" key={k}>{k==='codigo'?'Código único':k==='nombre'?'Nombre':'Descripción (opcional)'}<input value={editor[k]} onChange={e=>setEditor({...editor,[k]:e.target.value})}/></label>)}<label className="m2i-campo">Estado<select value={editor.estado} onChange={e=>setEditor({...editor,estado:e.target.value as EstadoFisico})}>{estados.map(s=><option key={s}>{s}</option>)}</select></label></div>{error&&<p role="alert" className="m2i-error">{error}</p>}<div className="m2i-acciones">{editor.id&&<BotonM2 variante="secundario" onClick={eliminar}>Eliminar</BotonM2>}<BotonM2 variante="secundario" onClick={()=>setEditor(null)}>Cancelar</BotonM2><button type="submit" className="m2-boton m2i-principal">Guardar</button></div></form></ModalM2>}</div>
}
export { Pabellones } from './Pabellones'
export const Pisos=()=> <Catalogo esPiso/>
