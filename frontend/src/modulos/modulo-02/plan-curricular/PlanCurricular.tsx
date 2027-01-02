import { useState, type FormEvent } from 'react'
import { BotonM2 } from '../base/componentes/Boton'
import { ModalM2, CerrarModal } from '../base/componentes/Modal'
import { cursos, cursosPeriodo, grados, niveles, periodos, periodoVigente, planCursos, asignaciones, programaciones, secciones, type PlanCurso, type Curso } from '../base/datos'
import { guardarAsignacionPlan, habilitarCurso, motivoRetiroPlan, retirarCurso } from './modelo'
import './plan-curricular.css'

type Editor = { id?: string; cursoId: string; horas: string; version: string; fecha: string; documento: string }
const vacio: Editor = { cursoId:'', horas:'', version:'', fecha:'', documento:'' }
const normalizar=(s:string)=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim()
const coincide=(c:Curso,q:string)=>normalizar(c.codigo+' '+c.nombre).includes(normalizar(q))

export default function PlanCurricular() {
  const listaPeriodos=periodos.usar()
  const listaNiveles=niveles.usar()
  const listaGrados=grados.usar()
  const catalogo=cursos.usar()
  const registros=planCursos.usar()
  const habilitaciones=cursosPeriodo.usar()
  // Suscripciones: los bloqueos de retiro se recalculan ante cambios de otras pantallas.
  asignaciones.usar(); programaciones.usar(); secciones.usar()
  const [periodoId,setPeriodo]=useState(()=>periodoVigente(listaPeriodos)?.id??'')
  const [nivelId,setNivel]=useState(()=>listaNiveles.find(n=>n.estado==='Activo')?.id??'')
  const [gradoId,setGrado]=useState(()=>listaGrados.find(g=>g.numero===2&&g.nivelId===nivelId&&g.estado==='Activo')?.id??listaGrados.find(g=>g.nivelId===nivelId&&g.estado==='Activo')?.id??'')
  const [busqueda,setBusqueda]=useState('')
  const [busquedaCatalogo,setBusquedaCatalogo]=useState('')
  const [modal,setModal]=useState<'habilitar'|'editor'|'retirar'|null>(null)
  const [editor,setEditor]=useState<Editor>(vacio)
  const [error,setError]=useState('')
  const [mensaje,setMensaje]=useState('')
  const periodo=listaPeriodos.find(p=>p.id===periodoId)
  const nivel=listaNiveles.find(n=>n.id===nivelId)
  const gradosNivel=listaGrados.filter(g=>g.nivelId===nivelId).sort((a,b)=>a.numero-b.numero)
  const grado=gradosNivel.find(g=>g.id===gradoId)
  const cerrado=!periodo||periodo.estado==='Cerrado'
  const puedeEditar=!cerrado&&nivel?.estado==='Activo'&&grado?.estado==='Activo'
  const idsHabilitados=new Set(habilitaciones.filter(r=>r.periodoId===periodoId).map(r=>r.cursoId))
  const catalogoNivel=catalogo.filter(c=>c.nivelId===nivelId&&c.estado==='Activo')
  const candidatos=catalogoNivel.filter(c=>!idsHabilitados.has(c.id))
  const habilitados=catalogoNivel.length-candidatos.length
  const asignados=registros.filter(r=>r.periodoId===periodoId&&r.gradoId===gradoId)
  const cursosPorId=new Map(catalogo.map(c=>[c.id,c]))
  const horas=asignados.reduce((s,r)=>s+r.horasSemanales,0)
  const versiones=[...new Set(asignados.map(a=>a.versionCuadroHoras).filter(Boolean))]
  const referencia=versiones.length===1&&asignados.every(a=>a.versionCuadroHoras===versiones[0])?'Cuadro de Horas '+versiones[0]:versiones.length?'Referencias de aprobación parciales o distintas':'Sin versión registrada'
  const disponibles=catalogoNivel.filter(c=>idsHabilitados.has(c.id)&&c.gradoIds.includes(gradoId)&&!asignados.some(a=>a.cursoId===c.id))
  const cursoEditor=cursosPorId.get(editor.cursoId)
  const actual=asignados.find(a=>a.id===editor.id)
  const motivoRetiro=actual?motivoRetiroPlan(periodoId,actual.cursoId,gradoId):'La asignación ya no existe.'
  const periodoTexto=periodo?periodo.anio+' ('+periodo.estado+')':'—'
  const gradoTexto=grado?grado.corto+' de '+(nivel?.nombre.toLowerCase()??''):'—'

  function limpiar(){setModal(null);setError('');setMensaje('')}
  function abrirEditor(r?:PlanCurso){
    setEditor(r?{id:r.id,cursoId:r.cursoId,horas:String(r.horasSemanales),version:r.versionCuadroHoras??'',fecha:r.fechaAprobacion??'',documento:r.documentoSustento??''}:{...vacio})
    setError('');setMensaje('');setModal('editor')
  }
  function guardar(e:FormEvent<HTMLFormElement>){
    e.preventDefault()
    const problema=guardarAsignacionPlan({periodoId,gradoId,cursoId:editor.cursoId,horasSemanales:Number(editor.horas),versionCuadroHoras:editor.version,fechaAprobacion:editor.fecha,documentoSustento:editor.documento},editor.id)
    if(problema){setError(problema);return}
    limpiar();setMensaje('Asignación guardada correctamente.')
  }
  function habilitar(id:string){
    const problema=habilitarCurso(periodoId,id)
    setError(problema)
    if(!problema)setMensaje('Curso habilitado en el periodo.')
  }
  function confirmarRetiro(){
    if(!actual||motivoRetiro){setError(motivoRetiro);return}
    const problema=retirarCurso(periodoId,actual.cursoId,gradoId)
    if(problema){setError(problema);return}
    limpiar();setMensaje('Asignación retirada del grado. Se conservó su historial.')
  }
  function actualizar(campo:keyof Editor,valor:string){setEditor(e=>({...e,[campo]:valor}));setError('')}

  return <section className="m2pc">
    <header className="m2pc-cabecera">
      <div><h1>Cursos por periodo y grado</h1><p>Habilitación de cursos del periodo y asignación de horas pedagógicas semanales al grado (datos de demostración, no asignación a docente ni sección).</p></div>
      <div className="m2pc-acciones">
        <BotonM2 variante="secundario" disabled={cerrado||nivel?.estado!=='Activo'} onClick={()=>{setBusquedaCatalogo('');setError('');setMensaje('');setModal('habilitar')}}>☷ 1. Habilitar cursos del periodo</BotonM2>
        <BotonM2 disabled={!puedeEditar} onClick={()=>abrirEditor()}>＋ 2. Asignar curso al grado</BotonM2>
      </div>
    </header>
    <div className="m2pc-filtros">
      <select aria-label="Periodo lectivo" value={periodoId} onChange={e=>{setPeriodo(e.target.value);limpiar()}}>{listaPeriodos.map(p=><option key={p.id} value={p.id}>Periodo {p.anio} ({p.estado})</option>)}</select>
      <select aria-label="Nivel educativo" value={nivelId} onChange={e=>{setNivel(e.target.value);setGrado(listaGrados.find(g=>g.nivelId===e.target.value&&g.estado==='Activo')?.id??'');limpiar()}}>{listaNiveles.map(n=><option key={n.id} value={n.id}>{n.nombre}</option>)}</select>
      <select aria-label="Grado" value={gradoId} onChange={e=>{setGrado(e.target.value);limpiar()}}><option value="" disabled>Selecciona grado</option>{gradosNivel.map(g=><option key={g.id} value={g.id}>{g.corto} de {nivel?.nombre.toLowerCase()}{g.estado==='Inactivo'?' (inactivo)':''}</option>)}</select>
      <label className="m2pc-busqueda"><span aria-hidden="true">⌕</span><input aria-label="Buscar curso o código" placeholder="Buscar curso o código..." value={busqueda} onChange={e=>setBusqueda(e.target.value)}/></label>
    </div>
    <p className="m2pc-resumen">{asignados.length} cursos asignados · {horas} horas semanales · {referencia}{cerrado?' · Solo consulta':''}</p>
    {mensaje&&<p role="status" className="m2pc-mensaje">{mensaje}</p>}
    <div className="m2pc-listado"><table className="m2pc-tabla" aria-label="Cursos asignados al grado">
      <thead><tr><th>Código</th><th>Curso o área</th><th>Tipo</th><th>Horas ped. sem.</th><th>Acciones</th></tr></thead>
      <tbody>{asignados.filter(r=>{const c=cursosPorId.get(r.cursoId);return !busqueda||(c&&coincide(c,busqueda))}).map(r=>{
        const c=cursosPorId.get(r.cursoId)
        return <tr key={r.id}><td>{c?.codigo??r.cursoId}</td><th scope="row">{c?.nombre??'Curso no disponible'}</th><td>{c?.tipo??'—'}</td><td><strong>{r.horasSemanales} h</strong></td><td>{puedeEditar?<BotonM2 variante="secundario" onClick={()=>abrirEditor(r)}>✎ Editar</BotonM2>:'Solo consulta'}</td></tr>
      })}{!asignados.some(r=>!busqueda||(cursosPorId.get(r.cursoId)&&coincide(cursosPorId.get(r.cursoId)!,busqueda)))&&<tr><td className="m2pc-vacio" colSpan={5}>No hay cursos asignados para esta consulta.</td></tr>}</tbody>
    </table></div>

    {modal==='habilitar'&&<ModalM2 titulo="Habilitar cursos del periodo" className="m2pc-modal m2pc-modal-habilitar" onCerrar={limpiar}>
      <CerrarModal onClick={limpiar}/><header><h2>Habilitar cursos del periodo</h2><p>Selecciona cursos del catálogo institucional para habilitarlos en el periodo. No asigna horas ni secciones.</p></header>
      <div className="m2pc-contexto"><span>Periodo: <b>{periodoTexto}</b></span><span>Nivel: <b>{nivel?.nombre}</b></span><span className="m2pc-habilitados">● {habilitados} de {catalogoNivel.length} habilitados</span><label className="m2pc-busqueda"><span aria-hidden="true">⌕</span><input aria-label="Buscar en catálogo" placeholder="Buscar en catálogo..." value={busquedaCatalogo} onChange={e=>setBusquedaCatalogo(e.target.value)}/></label></div>
      {error&&<p className="m2pc-error" role="alert">{error}</p>}
      {!candidatos.length?<div className="m2pc-completado"><span aria-hidden="true">✓</span><p>{catalogoNivel.length?'Todos los cursos ya están habilitados en este periodo':'No hay cursos activos en el catálogo de este nivel.'}</p></div>:<div className="m2pc-candidatos">{candidatos.filter(c=>coincide(c,busquedaCatalogo)).map(c=><div key={c.id}><span><b>{c.codigo}</b> · {c.nombre}<small>{c.tipo}</small></span><BotonM2 variante="secundario" onClick={()=>habilitar(c.id)}>Habilitar</BotonM2></div>)}{!candidatos.some(c=>coincide(c,busquedaCatalogo))&&<p className="m2pc-vacio">No hay coincidencias.</p>}</div>}
      <footer><BotonM2 variante="secundario" onClick={limpiar}>Cerrar</BotonM2></footer>
    </ModalM2>}
    {modal==='editor'&&<ModalM2 titulo={editor.id?'Editar asignación de curso al grado':'Asignar curso al grado'} className="m2pc-modal m2pc-modal-editor" onCerrar={limpiar}>
      <CerrarModal onClick={limpiar}/><header><h2>{editor.id?'Editar asignación de curso al grado':'Asignar curso al grado'}</h2><p>Registra la carga horaria semanal según el Cuadro de Distribución de Horas aprobado (demo).</p></header>
      <form onSubmit={guardar} className="m2pc-form">
        <div className="m2pc-tres"><label>Periodo lectivo<input readOnly value={periodoTexto}/></label><label>Nivel<input readOnly value={nivel?.nombre??'—'}/></label><label>Grado<input readOnly value={gradoTexto}/></label></div>
        <label>Curso habilitado compatible <span>*</span><select required disabled={!!editor.id} value={editor.cursoId} onChange={e=>actualizar('cursoId',e.target.value)}><option value="">Selecciona curso...</option>{editor.id&&cursoEditor?<option value={cursoEditor.id}>{cursoEditor.codigo} · {cursoEditor.nombre} ({cursoEditor.tipo})</option>:disponibles.map(c=><option key={c.id} value={c.id}>{c.codigo} · {c.nombre} ({c.tipo})</option>)}</select><small>{editor.id?'En edición, la clave periodo + grado + curso permanece bloqueada.':!disponibles.length?'No hay cursos habilitados compatibles pendientes de asignación.':'Solo cursos habilitados, compatibles y sin asignación previa.'}</small></label>
        <div className="m2pc-dos"><label>Horas pedagógicas semanales <span>*</span><input type="number" min="1" step="1" required value={editor.horas} onChange={e=>actualizar('horas',e.target.value)}/><small>Entero positivo mayor a 0.</small></label>
          <label>Versión del Cuadro de Horas <span>*</span><input required placeholder="Ej. v1.2" value={editor.version} onChange={e=>actualizar('version',e.target.value)}/><small>Referencia aprobada por Dirección.</small></label></div>
        <div className="m2pc-dos"><label>Fecha de aprobación <span>*</span><input type="date" required value={editor.fecha} onChange={e=>actualizar('fecha',e.target.value)}/></label><label>Documento o sustento (opcional)<input value={editor.documento} onChange={e=>actualizar('documento',e.target.value)}/></label></div>
        <div className="m2pc-info"><b>Asignaciones registradas en {gradoTexto} ({periodo?.anio}): {asignados.length} cursos · {horas} h semanales</b><p>{asignados.map(a=>{const c=cursosPorId.get(a.cursoId);return (c?c.codigo+' '+c.nombre:a.cursoId)+' ('+a.horasSemanales+' h)'}).join(', ')||'Sin asignaciones registradas.'}</p></div>
        {error&&<p className="m2pc-error" role="alert">{error}</p>}
        <footer>{editor.id&&<BotonM2 variante="secundario" className="m2pc-retirar" onClick={()=>{setError('');setModal('retirar')}}>♜ Retirar del grado</BotonM2>}<div className="m2pc-acciones"><BotonM2 variante="secundario" onClick={limpiar}>Cancelar</BotonM2><BotonM2 type="submit" className="m2pc-dorado" disabled={!puedeEditar||!editor.cursoId||!editor.horas||!editor.version.trim()||!editor.fecha}>{editor.id?'Guardar cambios':'Asignar curso'}</BotonM2></div></footer>
      </form>
    </ModalM2>}
    {modal==='retirar'&&<ModalM2 titulo="Retirar asignación de curso" className="m2pc-modal m2pc-modal-retiro" onCerrar={()=>{setError('');setModal('editor')}}>
      <CerrarModal onClick={()=>{setError('');setModal('editor')}}/><header><h2><span className="m2pc-alerta">⚠</span> Retirar asignación de curso</h2></header>
      <div className="m2pc-retiro-contenido"><div className="m2pc-info"><div className="m2pc-retiro-resumen"><b>{cursoEditor?.nombre} ({cursoEditor?.codigo})</b><b>{actual?.horasSemanales??'—'} h semanales</b></div><p>Periodo {periodo?.anio} · {gradoTexto} · Ref: {actual?.versionCuadroHoras??'Sin registro'}</p></div>
        <p>Esta acción afecta únicamente a la asignación seleccionada en <b>{gradoTexto} ({periodo?.anio})</b>. No elimina el curso del catálogo institucional ni modifica otros grados.</p>
        <div className={motivoRetiro?'m2pc-error':'m2pc-advertencia'} role="status"><b>{motivoRetiro||'No existen bloques de horario ni asignaciones docentes vinculados.'}</b>{!motivoRetiro&&<p>Puedes confirmar el retiro de esta asignación. El sistema conservará el historial y los registros previos del periodo.</p>}</div>
        {error&&<p className="m2pc-error" role="alert">{error}</p>}</div>
      <footer><BotonM2 variante="secundario" onClick={()=>{setError('');setModal('editor')}}>Cancelar</BotonM2><BotonM2 className="m2pc-rojo" disabled={!!motivoRetiro} onClick={confirmarRetiro}>Retirar asignación</BotonM2></footer>
    </ModalM2>}
  </section>
}
