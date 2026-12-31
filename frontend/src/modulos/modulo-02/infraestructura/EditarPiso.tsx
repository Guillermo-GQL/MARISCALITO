import { useState } from 'react'
import { BotonM2 } from '../base/componentes/Boton'
import { CerrarModal,ModalM2 } from '../base/componentes/Modal'
import { pabellones,type Piso,type EstadoFisico } from './catalogos'
import { estadosPiso,guardarEdicionPiso,type EdicionPiso,type ErroresPiso } from './modeloPisos'
import './pabellones.css'
import './infraestructura-modal-piso.css'

/** Stitch: exclusivamente el modal de edición de pisos. Reutiliza el estilo de formulario de infraestructura. */
export function EditarPiso({registro,cerrar,guardado}:{registro:Piso;cerrar:()=>void;guardado:()=>void}){
 const [f,setF]=useState<EdicionPiso>(registro),[errores,setErrores]=useState<ErroresPiso>({})
 const ps=pabellones.usar()
 const cambiar=<K extends keyof EdicionPiso,>(k:K,v:EdicionPiso[K])=>{setF(x=>({...x,[k]:v}));setErrores(x=>({...x,[k]:undefined}))}
 const guardar=()=>{const r=guardarEdicionPiso(registro.id,f);setErrores(r.errores);if(r.registro)guardado()}
 const titulo='Editar piso · '+registro.codigo
 return <ModalM2 titulo={titulo} onCerrar={cerrar} className="m2p-modal m2p-modal-piso"><CerrarModal onClick={cerrar}/><h2>{titulo}</h2><p className="m2p-sub">Registre o actualice un nivel físico vinculado a un pabellón.</p>
 <form noValidate onSubmit={e=>{e.preventDefault();guardar()}}>
 <div className="m2p-form">
 <label>Pabellón <span>*</span><select disabled value={f.pabellonId} aria-invalid={!!errores.pabellonId} aria-describedby={errores.pabellonId?'m2p-piso-padre-error':undefined}>{!ps.some(p=>p.id===f.pabellonId)&&<option value={f.pabellonId}>Pabellón no disponible</option>}{ps.map(p=><option key={p.id} value={p.id}>{p.nombre} ({p.codigo})</option>)}</select>{errores.pabellonId&&<small id="m2p-piso-padre-error" role="alert">{errores.pabellonId}</small>}</label>
 <label>Código dentro del pabellón <span>*</span><input value={f.codigo} required aria-invalid={!!errores.codigo} aria-describedby={errores.codigo?'m2p-piso-codigo-error':undefined} onChange={e=>cambiar('codigo',e.target.value.toUpperCase())}/>{errores.codigo&&<small id="m2p-piso-codigo-error" role="alert">{errores.codigo}</small>}</label>
 <label>Número o nombre <span>*</span><input required value={f.nombre} aria-invalid={!!errores.nombre} aria-describedby={errores.nombre?'m2p-piso-nombre-error':undefined} onChange={e=>cambiar('nombre',e.target.value)}/>{errores.nombre&&<small role="alert" id="m2p-piso-nombre-error">{errores.nombre}</small>}</label>
 <label>Estado <span>*</span><select value={f.estado} required aria-invalid={!!errores.estado} aria-describedby={errores.estado?'m2p-piso-estado-error':undefined} onChange={e=>cambiar('estado',e.target.value as EstadoFisico)}>{estadosPiso.map(e=><option key={e}>{e}</option>)}</select>{errores.estado&&<small id="m2p-piso-estado-error" role="alert">{errores.estado}</small>}</label>
 <label className="m2p-ancho">Descripción (opcional)<textarea rows={3} value={f.descripcion} onChange={e=>cambiar('descripcion',e.target.value)}/></label>
 </div>
 <div className="m2p-nota"><span aria-hidden="true">⛨</span><p>Validación activa: no se permite duplicar el código de piso dentro del mismo pabellón (p. ej., P1 o P2 en PAB-A).</p></div>
 {errores.registro&&<p role="alert" className="m2p-error">{errores.registro}</p>}
 <div className="m2p-acciones"><BotonM2 variante="secundario" onClick={cerrar}>Cancelar</BotonM2><BotonM2 className="m2p-dorado" type="submit">▣ Guardar cambios</BotonM2></div></form></ModalM2>
}
