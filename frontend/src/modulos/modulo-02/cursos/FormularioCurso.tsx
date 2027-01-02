import { useState, type FormEvent } from 'react'
import { BotonM2 } from '../base/componentes/Boton'
import { CerrarModal, ModalM2 } from '../base/componentes/Modal'
import { cursos, grados, niveles, type Curso } from '../base/datos'
import { parametrosRuta, rutaDesdeHash, useHashM2 } from '../base/rutas'
import { eliminarCursoCatalogo, guardarCursoCatalogo, motivoEliminacionCurso, type DatosCursoCatalogo } from './modelo'
import './catalogo-stitch.css'

type Props = { onCerrar: () => void; onGuardado: (mensaje:string) => void }

export default function FormularioCurso({onCerrar,onGuardado}:Props) {
  const hash = useHashM2()
  const catalogo = cursos.usar()
  const editando = rutaDesdeHash(hash) === 'cursos/editar'
  const { id } = parametrosRuta()
  const existente = editando ? catalogo.find(c => c.id === id) : undefined
  if (editando && !existente) return <ModalM2 titulo="Curso no encontrado" className="m2cc-modal" onCerrar={onCerrar}>
    <CerrarModal onClick={onCerrar}/><h2>Curso no encontrado</h2><p>El curso solicitado ya no existe.</p>
    <div className="m2cc-modal-pie"><BotonM2 variante="secundario" onClick={onCerrar}>Volver al catálogo</BotonM2></div>
  </ModalM2>
  return <EditorCurso key={hash} existente={existente} onCerrar={onCerrar} onGuardado={onGuardado}/>
}

function EditorCurso({existente,onCerrar,onGuardado}:Props & {existente?:Curso}) {
  const listaGrados = grados.usar(), listaNiveles = niveles.usar(), catalogo = cursos.usar()
  const nivelInicial=existente?.nivelId??listaNiveles.find(n=>n.estado==='Activo')?.id??''
  const gradoIdsInicial=existente?.gradoIds??listaGrados.filter(g=>g.nivelId===nivelInicial&&g.estado==='Activo').map(g=>g.id)
  const [f,setF]=useState<DatosCursoCatalogo>({
    codigo:existente?.codigo??'',nombre:existente?.nombre??'',tipo:existente?.tipo??'Área curricular',
    nivelId:nivelInicial,estado:existente?.estado??'Activo',gradoIds:[...gradoIdsInicial],
  })
  const [error,setError]=useState('')
  const [confirmar,setConfirmar]=useState(false)
  const [tocados,setTocados]=useState(false)
  const repetido=catalogo.find(c=>c.id!==existente?.id&&f.codigo.trim()&&c.codigo.trim().toUpperCase()===f.codigo.trim().toUpperCase())
  const cambiar=<K extends keyof DatosCursoCatalogo,>(k:K,v:DatosCursoCatalogo[K])=>{setF(actual=>({...actual,[k]:v}));setError('');setConfirmar(false)}
  const titulo=existente?'Editar curso · '+existente.codigo+' '+existente.nombre:'Nuevo curso o área'
  const guardar=(e:FormEvent<HTMLFormElement>)=>{
    e.preventDefault();setTocados(true)
    const resultado=guardarCursoCatalogo(f,existente?.id)
    if(resultado.error){setError(resultado.error);return}
    onGuardado(existente?'Curso actualizado correctamente.':'Curso registrado correctamente.')
  }
  const pedirEliminar=()=>{
    if(!existente)return
    const motivo=motivoEliminacionCurso(existente.id)
    if(motivo){setError(motivo);return}
    setConfirmar(true);setError('')
  }
  const eliminar=()=>{
    if(!existente)return
    const motivo=eliminarCursoCatalogo(existente.id)
    if(motivo){setConfirmar(false);setError(motivo);return}
    onGuardado('Curso eliminado correctamente.')
  }
  return <ModalM2 titulo={titulo} className="m2cc-modal" onCerrar={onCerrar}>
    <CerrarModal onClick={onCerrar}/>
    <header className="m2cc-modal-cabecera"><h2>{titulo} <span className="m2cc-demo">Ejemplo</span></h2><p>Registro del catálogo institucional (sin asignación de docentes ni estudiantes).</p></header>
    <form noValidate onSubmit={guardar}>
      <div className="m2cc-form">
        <div className="m2cc-form-fila m2cc-form-nombre">
          <label>Código único <span>*</span><input required value={f.codigo} maxLength={10} aria-invalid={!!repetido&&tocados} onBlur={()=>setTocados(true)} onChange={e=>cambiar('codigo',e.target.value.toUpperCase())}/>{repetido&&tocados&&<small role="alert">Código en uso: {repetido.nombre}.</small>}</label>
          <label>Nombre del curso o área <span>*</span><input required maxLength={100} value={f.nombre} onChange={e=>cambiar('nombre',e.target.value)}/></label>
        </div>
        <div className="m2cc-form-fila m2cc-form-tres">
          <label>Tipo <span>*</span><select value={f.tipo} onChange={e=>cambiar('tipo',e.target.value as Curso['tipo'])}><option>Área curricular</option><option value="Taller">Curso</option></select></label>
          <label>Nivel <span>*</span><select value={f.nivelId} onChange={e=>{setF(x=>({...x,nivelId:e.target.value,gradoIds:[]}));setError('');setConfirmar(false)}}>
            <option value="">Seleccione nivel</option>{listaNiveles.filter(n=>n.estado==='Activo'||n.id===f.nivelId).map(n=><option key={n.id} value={n.id}>{n.nombre}</option>)}</select></label>
          <label>Estado <span>*</span><select value={f.estado} onChange={e=>cambiar('estado',e.target.value as Curso['estado'])}><option>Activo</option><option>Inactivo</option></select></label>
        </div>
        <fieldset className="m2cc-grados"><legend>Grados en que se dicta <span>*</span></legend><div>
          {listaGrados.filter(g=>g.nivelId===f.nivelId).sort((a,b)=>a.numero-b.numero).map(g=><label key={g.id}>
            <input type="checkbox" checked={f.gradoIds.includes(g.id)} disabled={g.estado!=='Activo'&&!f.gradoIds.includes(g.id)} onChange={e=>cambiar('gradoIds',e.target.checked?[...f.gradoIds,g.id]:f.gradoIds.filter(id=>id!==g.id))}/>{g.corto}{g.estado!=='Activo'?' (inactivo)':''}</label>)}
          {!listaGrados.some(g=>g.nivelId===f.nivelId)&&<small>No hay grados para el nivel seleccionado.</small>}
        </div></fieldset>
        {error&&<p className="m2cc-error" role="alert">{error}</p>}
        {confirmar&&<div className="m2cc-confirmar" role="alert"><p>¿Eliminar definitivamente este curso del catálogo?</p><div><BotonM2 variante="secundario" onClick={()=>setConfirmar(false)}>No eliminar</BotonM2><BotonM2 variante="secundario" className="m2cc-eliminar" onClick={eliminar}>Confirmar eliminación</BotonM2></div></div>}
      </div>
      <div className="m2cc-modal-pie">
        {existente&&<BotonM2 variante="secundario" className="m2cc-eliminar" onClick={pedirEliminar}>▣ Eliminar</BotonM2>}
        <div className="m2cc-modal-acciones"><BotonM2 variante="secundario" onClick={onCerrar}>Cancelar</BotonM2><BotonM2 type="submit" className="m2cc-dorado" disabled={!!repetido||confirmar}>▣ {existente?'Guardar cambios':'Guardar curso'}</BotonM2></div>
      </div>
    </form>
  </ModalM2>
}
