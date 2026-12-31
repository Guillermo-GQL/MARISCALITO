import { useEffect,useState } from 'react'
import { aulas } from '../base/datos'
import { BotonM2 } from '../base/componentes/Boton'
import { CerrarModal,ModalM2 } from '../base/componentes/Modal'
import { pabellones,pisos,ubicaciones,type Pabellon,type EstadoFisico } from './catalogos'
import { estadosPabellon,guardarPabellon,type FormularioPabellon,type ErroresPabellon } from './modeloPabellones'
import './pabellones.css'

const vacio:FormularioPabellon={codigo:'',nombre:'',estado:'Operativo',descripcion:''}
const normalizar=(v:string)=>v.trim().toLocaleLowerCase('es').normalize('NFD').replace(/[\u0300-\u036f]/g,'')
const cantidad=(n:number,singular:string,plural:string)=>n+' '+(n===1?singular:plural)
function Estado({estado}:{estado:EstadoFisico}){return <span className={'m2p-estado m2p-estado-'+(estado==='Operativo'?'operativo':estado==='Inactivo'?'inactivo':'mantenimiento')}>{estado}</span>}

function Formulario({registro,cerrar,guardado}:{registro?:Pabellon;cerrar:()=>void;guardado:(mensaje:string)=>void}){
 const [f,setF]=useState<FormularioPabellon>(registro??vacio),[errores,setErrores]=useState<ErroresPabellon>({})
 const cambiar=<K extends keyof FormularioPabellon,>(k:K,v:FormularioPabellon[K])=>{setF(x=>({...x,[k]:v}));setErrores(x=>({...x,[k]:undefined}))}
 const titulo=registro?'Editar pabellón · '+registro.codigo:'Nuevo pabellón'
 const guardar=()=>{const r=guardarPabellon(f,registro?.id);setErrores(r.errores);if(r.registro)guardado(registro?'Pabellón actualizado.':'Pabellón registrado.')}
 return <ModalM2 titulo={titulo} onCerrar={cerrar} className="m2p-modal"><CerrarModal onClick={cerrar}/><h2>{titulo}</h2><p className="m2p-sub">Registre o actualice la información física del pabellón institucional.</p>
 <form noValidate onSubmit={e=>{e.preventDefault();guardar()}}>
 <div className="m2p-form">
 <label>Código único <span>*</span><input value={f.codigo} required aria-invalid={!!errores.codigo} aria-describedby={errores.codigo?'m2p-codigo-error':undefined} onChange={e=>cambiar('codigo',e.target.value.toUpperCase())}/>{errores.codigo&&<small id="m2p-codigo-error" role="alert">{errores.codigo}</small>}</label>
 <label>Estado <span>*</span><select value={f.estado} required aria-invalid={!!errores.estado} aria-describedby={errores.estado?'m2p-estado-error':undefined} onChange={e=>cambiar('estado',e.target.value as EstadoFisico)}>{estadosPabellon.map(e=><option key={e}>{e}</option>)}</select>{errores.estado&&<small id="m2p-estado-error" role="alert">{errores.estado}</small>}</label>
 <label className="m2p-ancho">Nombre del pabellón <span>*</span><input required value={f.nombre} aria-invalid={!!errores.nombre} aria-describedby={errores.nombre?'m2p-nombre-error':undefined} onChange={e=>cambiar('nombre',e.target.value)}/>{errores.nombre&&<small role="alert" id="m2p-nombre-error">{errores.nombre}</small>}</label>
 <label className="m2p-ancho">Descripción (opcional)<textarea rows={3} value={f.descripcion} onChange={e=>cambiar('descripcion',e.target.value)}/></label>
 </div>
 <div className="m2p-nota"><span aria-hidden="true">⛨</span><p>Campos obligatorios marcados con (*). El sistema valida unicidad y rechaza códigos duplicados (p. ej., si ingresa un código ya existente como PAB-A).</p></div>
 {errores.registro&&<p role="alert" className="m2p-error">{errores.registro}</p>}
 <div className="m2p-acciones"><BotonM2 variante="secundario" onClick={cerrar}>Cancelar</BotonM2><BotonM2 className="m2p-dorado" type="submit">▣ {registro?'Guardar cambios':'Guardar pabellón'}</BotonM2></div></form></ModalM2>
}

export function Pabellones(){
 const ps=pabellones.usar(),fs=pisos.usar(),us=ubicaciones.usar(),aa=aulas.usar()
 const [q,setQ]=useState(''),[estado,setEstado]=useState(''),[modal,setModal]=useState<{registro?:Pabellon}|null>(null),[aviso,setAviso]=useState('')
 useEffect(()=>{if(!aviso)return;const t=setTimeout(()=>setAviso(''),4000);return()=>clearTimeout(t)},[aviso])
 const filas=ps.filter(p=>(!estado||p.estado===estado)&&normalizar(p.codigo+' '+p.nombre).includes(normalizar(q))).sort((a,b)=>a.codigo.localeCompare(b.codigo))
 return <div className="m2p"><header className="m2p-cabecera"><div><h1>Pabellones</h1><p>Catálogo de pabellones físicos de la institución.</p></div><BotonM2 onClick={()=>setModal({})}>＋ Nuevo pabellón</BotonM2></header>
 <section className="m2p-lista"><div className="m2p-filtros"><input aria-label="Buscar por código o nombre de pabellón" placeholder="Buscar por código o nombre de pabellón..." value={q} onChange={e=>setQ(e.target.value)}/><select aria-label="Estado" value={estado} onChange={e=>setEstado(e.target.value)}><option value="">Todos los estados</option>{estadosPabellon.map(e=><option key={e}>{e}</option>)}</select></div>
 <div className="m2p-scroll"><table className="m2p-tabla"><thead><tr>{['Código','Nombre','N.º de pisos','N.º de aulas','Estado','Acciones'].map(t=><th scope="col" key={t}>{t}</th>)}</tr></thead><tbody>{filas.map(p=>{const delPabellon=fs.filter(f=>f.pabellonId===p.id);const numAulas=aa.filter(a=>delPabellon.some(f=>f.id===us[a.id])).length;return <tr key={p.id}><td data-label="Código"><b>{p.codigo}</b></td><td data-label="Nombre">{p.nombre}</td><td data-label="N.º de pisos">{cantidad(delPabellon.length,'piso','pisos')}</td><td data-label="N.º de aulas">{cantidad(numAulas,'aula','aulas')}</td><td data-label="Estado"><Estado estado={p.estado}/></td><td data-label="Acciones"><button className="m2p-editar" aria-label={'Editar '+p.codigo} onClick={()=>setModal({registro:p})}>Editar</button></td></tr>})}</tbody></table>{!filas.length&&<p className="m2p-vacio" role="status">No hay pabellones con los filtros seleccionados.</p>}</div></section>
 {aviso&&<div className="m2p-aviso" role="status">{aviso}</div>}
 {modal&&<Formulario registro={modal.registro} cerrar={()=>setModal(null)} guardado={m=>{setModal(null);setAviso(m);setQ('');setEstado('')}}/>}
 </div>
}
