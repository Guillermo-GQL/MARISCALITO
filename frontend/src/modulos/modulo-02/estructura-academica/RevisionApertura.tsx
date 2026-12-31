/** Stitch: evaluación de apertura en modal; la ruta anterior sigue disponible. */
import { useState } from 'react'
import { aulaPorId, aulas, grados, periodos, secciones } from '../base/datos'
import { BotonM2 } from '../base/componentes/Boton'
import { CerrarModal, ModalM2 } from '../base/componentes/Modal'
import { irM2, parametrosRuta, useHashM2 } from '../base/rutas'
import { maximoDe, ubicaciones, ubicacionOperativa } from '../infraestructura/catalogos'
import { abrirSeccion, aprobacionDe, aprobaciones, bloqueosDeApertura, codigoSeccion, MINIMO_APERTURA, historialEvaluaciones, registrarAprobacion, solicitudesUnicas, type AprobacionDireccion } from './datos'
import { demandaM3, demandaConsumida } from './demandaM3'
import './secciones.css'

const hoy = () => new Date().toLocaleDateString('sv-SE')
const fechaVisible = (f?: string) => f ? f.split('-').reverse().join('/') : 'Pendiente'
function EstadoRecurso({ ok }: { ok:boolean }) {
  return <span className={'m2s-estado m2s-estado-'+(ok?'abierta':'propuesta')}>{ok?'OK':'Pendiente'}</span>
}
export function EvaluarAperturaModal({ seccionId,onCerrar,onGuardado }: { seccionId:string;onCerrar:()=>void;onGuardado:(mensaje:string)=>void }) {
  const seccion = secciones.usar().find(s=>s.id===seccionId)
  const listaPeriodos = periodos.usar()
  grados.usar(); aulas.usar(); ubicaciones.usar(); aprobaciones.usar(); demandaM3.usar(); demandaConsumida.usar()
  const historial = historialEvaluaciones.usar()
  const [evaluacion,setEvaluacion] = useState<AprobacionDireccion>(()=>({fechaEvaluacion:hoy(),...aprobacionDe(seccionId)}))
  const [error,setError] = useState('')
  if (!seccion) return <ModalM2 titulo="Evaluar apertura" className="m2s-modal m2s-modal-stitch" onCerrar={onCerrar}><CerrarModal onClick={onCerrar}/><p>La sección ya no está disponible.</p><BotonM2 variante="secundario" onClick={onCerrar}>Volver</BotonM2></ModalM2>
  const periodo = listaPeriodos.find(p=>p.id===seccion.periodoId)
  const grado = grados.leer().find(g=>g.id===seccion.gradoId)
  const aula = aulaPorId(seccion.aulaId)
  const unicas = solicitudesUnicas(seccion), maximo = maximoDe(seccion)
  const aforoOk = !!aula?.aforoAprobado && aula.estado==='Activo' && ubicacionOperativa(ubicaciones.leer()[seccion.aulaId]) && maximo<=aula.aforo && maximo>=MINIMO_APERTURA && !secciones.leer().some(s=>s.id!==seccion.id&&s.periodoId===seccion.periodoId&&s.turno===seccion.turno&&s.aulaId===seccion.aulaId&&s.estado!=='Inactiva')
  const verificados = Number(aforoOk)+Number(!!evaluacion.mobiliario)+Number(!!evaluacion.docentes)
  const editable = seccion.estado==='Propuesta' && !!periodo && periodo.estado!=='Cerrado'
  const decision = evaluacion.decision ?? (evaluacion.aprobada?'Aprobada':'Pendiente')
  const cambiar = <K extends keyof AprobacionDireccion,>(clave:K,valor:AprobacionDireccion[K]) => {setEvaluacion(v=>({...v,[clave]:valor}));setError('')}
  const guardar = () => {
    if(!editable)return
    if(!evaluacion.fechaEvaluacion){setError('Registra la fecha de evaluación.');return}
    if(decision!=='Pendiente'&&(!evaluacion.fecha||!evaluacion.documento?.trim()||!evaluacion.responsable?.trim())){setError('Registra la fecha de decisión, evidencia y responsable de Dirección.');return}
    const borrador = {...evaluacion,decision,aprobada:decision==='Aprobada'}
    const problema=registrarAprobacion(seccion,borrador)
    if(problema){setError(problema);return}
    if(borrador.aprobada){
      const fallo=abrirSeccion(seccion)
      if(fallo){setError(fallo);return}
      onGuardado('Evaluación aprobada y sección '+codigoSeccion(seccion)+' abierta.')
    } else onGuardado('Evaluación guardada. La sección permanece como Propuesta.')
  }
  const titulo = 'Evaluar apertura · '+(grado?.denominacion.split(' ')[0]??'Grado')+' '+seccion.letra+' ('+codigoSeccion(seccion)+')'
  const bloqueos = bloqueosDeApertura(seccion,{...evaluacion,aprobada:decision==='Aprobada'})
  return <ModalM2 titulo={titulo} className="m2s-modal m2s-modal-stitch m2s-modal-evaluar" onCerrar={onCerrar}>
    <CerrarModal onClick={onCerrar}/>
    <h2 className="m2s-modal-titulo">{titulo} <span className={'m2s-estado m2s-estado-'+seccion.estado.toLowerCase()}>{seccion.estado}</span></h2>
    <p className="m2s-modal-sub">Datos de demostración · Periodo {periodo?.anio??'—'} · {grado?.denominacion} · Turno {seccion.turno} · Aula {aula?.codigo??'—'}<br/>(Máximo registrado: {maximo} estudiantes)</p>
    <fieldset disabled={!editable} className="m2s-evaluacion-form">
      <div className="m2s-evaluacion-metricas">
        <div><span>Demanda registrada (M3 · solo lectura)</span><strong>{unicas} estudiantes únicos en espera</strong><small>Fuente: M3 · Datos de demostración · Sin listado nominal.</small></div>
        <div><span>Fecha de corte de Matrícula (M3)</span><strong>No informada</strong><label className="m2s-campo">Fecha de evaluación<input type="date" value={evaluacion.fechaEvaluacion??''} onChange={e=>cambiar('fechaEvaluacion',e.target.value)}/></label></div>
        <div><span>Mínimo de referencia <b className="m2s-obligatorio">Obligatorio</b></span><strong>{MINIMO_APERTURA} estudiantes en espera</strong><small>{unicas<MINIMO_APERTURA?'Faltan '+(MINIMO_APERTURA-unicas)+' estudiantes únicos.':'Mínimo de demanda cumplido.'} RF-10 · mínimo por sección.</small></div>
      </div>
      <div className="m2s-minimo-regla"><div><label><input type="checkbox" checked={!!evaluacion.minimoConfirmado} onChange={e=>cambiar('minimoConfirmado',e.target.checked)}/> Confirmar regla de mínimo por Dirección</label><input aria-label="Sustento de regla de mínimo" placeholder="Sustento de regla (opcional)" value={evaluacion.sustentoMinimo??''} onChange={e=>cambiar('sustentoMinimo',e.target.value)}/></div><p>Distinto del aforo físico del aula. El mínimo de {MINIMO_APERTURA} es obligatorio según RF-10 y se cuenta por sección.</p></div>
      <section className="m2s-recursos"><header><b>Comprobación de recursos</b><span>{verificados} de 3 verificados · {3-verificados} pendientes</span></header>
        <div><span><b>Aforo acreditado ({aula?.codigo??'—'} · {aula?.aforo??'—'} cupos)</b><small>{aforoOk?'Capacidad propuesta ('+maximo+') dentro del límite acreditado.':'El aula o la capacidad no cumple los requisitos de apertura.'}</small></span><EstadoRecurso ok={aforoOk}/></div>
        <div><span><b>Mobiliario disponible</b><small>Confirmación de disponibilidad por Coordinación Académica.</small></span><label><input type="checkbox" aria-label="Mobiliario disponible" checked={!!evaluacion.mobiliario} onChange={e=>cambiar('mobiliario',e.target.checked)}/><EstadoRecurso ok={!!evaluacion.mobiliario}/></label></div>
        <div><span><b>Disponibilidad de docentes</b><small>Confirmar cobertura docente antes de la apertura.</small></span><label><input type="checkbox" aria-label="Disponibilidad de docentes" checked={!!evaluacion.docentes} onChange={e=>cambiar('docentes',e.target.checked)}/><EstadoRecurso ok={!!evaluacion.docentes}/></label></div>
      </section>
      <div className="m2s-decision-grid">
        <label className="m2s-campo m2s-criterio-evidencia">Criterio aplicado y evidencia<textarea rows={4} placeholder="Registre los criterios y el sustento de la evaluación." value={evaluacion.criterio??''} onChange={e=>cambiar('criterio',e.target.value)}/></label>
        <label className="m2s-campo">Decisión de Dirección (simulada)<select value={decision} onChange={e=>{const valor=e.target.value as NonNullable<AprobacionDireccion['decision']>;setEvaluacion(v=>({...v,decision:valor,aprobada:valor==='Aprobada'}));setError('')}}><option>Pendiente</option><option>Aprobada</option><option>No aprobada</option></select></label>
        <label className="m2s-campo">Fecha de decisión<input type="date" value={evaluacion.fecha??''} onChange={e=>cambiar('fecha',e.target.value)}/></label>
        <label className="m2s-campo">Evidencia / referencia<input placeholder="Ej. Acta Dir. N.º 014-2026" value={evaluacion.documento??''} onChange={e=>cambiar('documento',e.target.value)}/></label>
        <label className="m2s-campo">Responsable<input placeholder="Nombre del responsable" value={evaluacion.responsable??''} onChange={e=>cambiar('responsable',e.target.value)}/></label>
      </div>
    </fieldset>
    {editable&&<div className="m2s-alerta-apertura" role={error?'alert':undefined}>{error||(!seccion.matriculaHabilitada?'Habilite el periodo de matrícula de esta propuesta desde Editar sección. ': '')}{!error&&(bloqueos.length?'La sección permanece en estado Propuesta hasta acreditar los requisitos: '+bloqueos.join(', ')+'.':'Al guardar la decisión Aprobada, se abrirá la sección. No se genera matrícula automática.')}</div>}
    {!editable&&<div className="m2s-alerta-apertura">Evaluación de solo lectura: la sección no está en estado Propuesta o el periodo está cerrado.</div>}
    {historial.some(h=>h.seccionId===seccion.id&&h.periodoId===seccion.periodoId)&&<details className="m2s-historial"><summary>Historial de evaluaciones</summary>{historial.filter(h=>h.seccionId===seccion.id&&h.periodoId===seccion.periodoId).map((h,i)=><p key={i}>{fechaVisible(h.evaluacion.fechaEvaluacion??h.evaluacion.fecha)} · {h.evaluacion.decision??(h.evaluacion.aprobada?'Aprobada':'Pendiente')} · {h.evaluacion.responsable??'—'} · {h.evaluacion.documento??'—'}</p>)}</details>}
    <div className="m2s-acciones"><BotonM2 variante="secundario" onClick={onCerrar}>Volver</BotonM2><BotonM2 className="m2s-principal" disabled={!editable} onClick={guardar}>▣ Guardar evaluación</BotonM2></div>
  </ModalM2>
}

export default function RevisionApertura(){
  useHashM2()
  const todas=secciones.usar()
  const id=parametrosRuta().id
  const seccion=id?todas.find(s=>s.id===id):todas.find(s=>s.estado==='Propuesta')
  const volver=()=>irM2('secciones')
  return <div className="m2s m2s-stitch"><header className="m2s-cabecera"><h1>Secciones y apertura</h1></header>{seccion?<EvaluarAperturaModal key={seccion.id} seccionId={seccion.id} onCerrar={volver} onGuardado={volver}/>:<div className="m2s-vacio"><p>No hay una propuesta disponible para evaluar.</p><BotonM2 variante="secundario" onClick={volver}>Volver</BotonM2></div>}</div>
}
