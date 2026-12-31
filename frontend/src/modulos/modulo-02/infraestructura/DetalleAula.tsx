import { useState } from 'react'
import { aulas, grados, nombreSeccion, periodos, secciones, type Aula, type Seccion } from '../base/datos'
import { hrefM2, parametrosRuta, useHashM2 } from '../base/rutas'
import { BotonM2 } from '../base/componentes/Boton'
import { ModalM2, CerrarModal } from '../base/componentes/Modal'
import { evidenciaVacia, maximoDe, pabellones, pisos, ubicacionDe, ubicaciones } from './catalogos'
import { detalleDe, detalles, estadoVisible } from './datos'
import { Campo, EditarAula, VincularAula, VerificacionesCapacidad } from './AccionesAula'
import { capacidadDeDetalle, guardarAjusteAula, seccionesParaAjuste, validarAjusteAula } from './modeloDetalleAula'
import type { VinculoAula } from './modeloAulas'
import './detalle-aula.css'

const sinDato='Sin dato'
const mostrar=(n:number|undefined,unidad:string)=>n===undefined?'—':n+' '+unidad
const fecha=(iso?:string)=>iso ? iso.split('-').reverse().join('/') : 'Pendiente de registro'
const codigoSeccion=(s:Seccion)=> (grados.leer().find(g=>g.id===s.gradoId)?.codigo ?? s.gradoId)+'-'+s.letra
const nombreCompleto=(s:Seccion)=>nombreSeccion(s)+' ('+codigoSeccion(s)+')'

function Indicador({rotulo,valor,nota,verde=false}:{rotulo:string;valor:string;nota:string;verde?:boolean}){
  return <article className="m2ad-tarjeta m2ad-indicador"><span>{rotulo}</span><strong className={verde?'m2ad-verde':''}>{valor}</strong><small>{nota}</small></article>
}
function Dato({rotulo,valor}:{rotulo:string;valor:string}){
  return <div className="m2ad-dato"><dt>{rotulo}</dt><dd>{valor}</dd></div>
}

export function DetalleAula(){
  useHashM2()
  const id=parametrosRuta().id
  const aula=aulas.usar().find(a=>a.id===id)
  if(!aula)return <section className="m2ad"><h1>Aula no encontrada</h1><a className="m2ad-volver" href={hrefM2('infraestructura')}>← Volver al listado de aulas</a></section>
  return <ContenidoDetalle key={aula.id} aula={aula}/>
}

function ContenidoDetalle({aula}:{aula:Aula}){
  detalles.usar(); secciones.usar(); ubicaciones.usar(); pisos.usar(); pabellones.usar(); grados.usar()
  const p=periodos.usar().find(p=>p.estado==='Vigente')
  const [modal,setModal]=useState<'editar'|'vincular'|'ajustar'|null>(null)
  const [aviso,setAviso]=useState('')
  const d=detalleDe(aula), lugar=ubicacionDe(aula.id)
  const ligadas=p?seccionesParaAjuste(aula,p.id):[]
  const s=ligadas.find(s=>s.estado==='Abierta')??ligadas[0]
  const c=capacidadDeDetalle(aula,s)
  const estado=estadoVisible(aula)
  const textoEstado=estado==='Activo'?'Operativa':estado==='Inactivo'?'Inactiva':'Sobreaforo'
  const titulo='Aula '+aula.codigo+' · '+aula.nombre
  const cerrar=()=>setModal(null)
  const guardado=(m:string)=>{setModal(null);setAviso(m)}
  return <div className="m2ad">
    <header className="m2ad-cabecera"><div><h1>{titulo} <span className={'m2ad-estado m2ad-estado-'+estado.toLowerCase()}>{textoEstado}</span></h1>
      <p>{[lugar.pabellon?.nombre,lugar.piso?.nombre,'Turno '+d.turno,s?nombreSeccion(s):'Sin sección vinculada'].filter(Boolean).join(' · ')}</p>
    </div><div className="m2ad-botones">
      <BotonM2 variante="secundario" onClick={()=>setModal('editar')}>✎ Editar aula</BotonM2>
      <BotonM2 variante="secundario" onClick={()=>setModal('vincular')}>Vincular sección</BotonM2>
      <BotonM2 onClick={()=>setModal('ajustar')}>Ajustar máximo autorizado</BotonM2>
    </div></header>
    {aviso&&<p className="m2ad-aviso" role="status">{aviso}</p>}
    <section className="m2ad-indicadores" aria-label="Capacidad y ocupación">
      <Indicador rotulo="Aforo acreditado" valor={mostrar(c.aforo,'cupos')} nota={aula.aforoAprobado?'Tope físico verificable':'Pendiente de acreditación'}/>
      <Indicador rotulo="Máximo de sección" valor={mostrar(c.maximo,'estudiantes')} nota={s?'Sección '+nombreCompleto(s):'Sin sección vinculada'}/>
      <Indicador rotulo="Ocupación real (M3)" valor={mostrar(c.matriculados,'matriculados')} nota="M3 · Datos de demostración"/>
      <Indicador rotulo="Vacantes disponibles" valor={mostrar(c.vacantes,'vacantes')} nota={'Reserva registrada: '+(s?.reserva??sinDato)} verde={c.vacantes!==undefined&&c.vacantes>0}/>
    </section>
    <div className="m2ad-paneles">
      <section className="m2ad-tarjeta m2ad-panel"><header><h2>Aforo acreditado y sección vinculada</h2><small>{p?'Periodo '+p.anio:'Sin periodo vigente'}</small></header>
        <dl className="m2ad-datos">
          <Dato rotulo="Documento de sustento" valor={d.documento||'Pendiente de registro'}/>
          <Dato rotulo="Entidad verificadora" valor={d.entidad||'Pendiente de registro'}/>
          <Dato rotulo="Fecha de verificación" valor={fecha(d.fechaVerificacion)}/>
          <Dato rotulo="Sección vinculada" valor={s?nombreCompleto(s)+' · '+s.turno:'Sin sección vinculada'}/>
        </dl>
        <div className="m2ad-desglose"><header><strong>Desglose de vacantes y reserva (solo lectura)</strong><small>Fuente: M3 · Demostración</small></header>
          {c.maximo!==undefined&&c.aforo!==undefined&&c.matriculados!==undefined&&c.vacantes!==undefined
            ?<p>De un máximo autorizado de <b>{c.maximo} estudiantes</b> (aforo acreditado {c.aforo}), se registran <b>{c.matriculados} matriculados</b> y <b>{c.vacantes} vacantes disponibles.</b></p>
            :<p>No hay datos suficientes de aforo, sección u ocupación para calcular las vacantes.</p>}
          <small>Reserva normativa dentro del cupo autorizado (sin sumar capacidad extra).</small>
          {c.matriculados!==undefined&&c.maximo!==undefined&&c.matriculados>c.maximo&&<p className="m2ad-error" role="alert">La matrícula supera el máximo autorizado.</p>}
        </div>
      </section>
      <section className="m2ad-tarjeta m2ad-panel"><header><h2>Accesibilidad y apoyos coordinables</h2><small className={d.accesibilidad&&d.recorridoAccesible?'m2ad-verde':''}>{d.accesibilidad&&d.recorridoAccesible?'Datos registrados':'Pendiente'}</small></header>
        <dl className="m2ad-datos m2ad-datos-una">
          <Dato rotulo="Accesibilidad del aula y recorrido" valor={[d.accesibilidad,d.recorridoAccesible?'Recorrido: '+d.recorridoAccesible:''].filter(Boolean).join(' · ')||'Pendiente de registro'}/>
          <Dato rotulo="Apoyos coordinables" valor={d.apoyos||'Pendiente de registro'}/>
          <Dato rotulo="Condición operativa y seguridad" valor={'Cualquier incremento del máximo autorizado requiere autorización expresa de Dirección'+(c.aforo!==undefined?' sin superar el aforo acreditado ('+c.aforo+').':'.')}/>
        </dl>
      </section>
    </div>
    <a className="m2ad-volver" href={hrefM2('infraestructura')}>← Volver al listado de aulas</a>
    {modal==='editar'&&<EditarAula aula={aula} onCerrar={cerrar} onGuardado={guardado}/>}
    {modal==='vincular'&&<VincularAula aula={aula} onCerrar={cerrar} onGuardado={guardado}/>}
    {modal==='ajustar'&&<AjustarMaximo aula={aula} periodoId={p?.id??''} seccionInicial={s} cerrar={cerrar} guardado={guardado}/>}
  </div>
}

function AjustarMaximo({aula,periodoId,seccionInicial,cerrar,guardado}:{aula:Aula;periodoId:string;seccionInicial?:Seccion;cerrar:()=>void;guardado:(m:string)=>void}){
  const ps=periodos.usar(), gs=grados.usar(); secciones.usar(); detalles.usar()
  const [grado,setGrado]=useState(seccionInicial?.gradoId??'')
  const [f,setF]=useState<VinculoAula>({periodoId,seccionId:seccionInicial?.id??'',maximo:seccionInicial?String(maximoDe(seccionInicial)):'',motivo:'',referencia:'',responsable:'',evidencia:evidenciaVacia()})
  const [errorGuardar,setErrorGuardar]=useState('')
  const opciones=seccionesParaAjuste(aula,periodoId).filter(s=>!grado||s.gradoId===grado)
  const s=opciones.find(s=>s.id===f.seccionId)
  const nuevo=f.maximo.trim()?Number(f.maximo):undefined
  const c=capacidadDeDetalle(aula,s), aumento=!!s&&nuevo!==undefined&&nuevo>maximoDe(s)
  const proyectado=nuevo!==undefined&&Number.isSafeInteger(nuevo)&&nuevo>=c.minimo&&nuevo<=aula.aforo?capacidadDeDetalle(aula,s,nuevo).vacantes:undefined
  const error=validarAjusteAula(aula.id,f)
  const cambiar=(v:Partial<VinculoAula>)=>{setF(x=>({...x,...v}));setErrorGuardar('')}
  const elegir=(seccion?:Seccion)=>cambiar({seccionId:seccion?.id??'',maximo:seccion?String(maximoDe(seccion)):'',motivo:'',referencia:'',responsable:'',evidencia:evidenciaVacia()})
  const evidencia=f.evidencia??evidenciaVacia()
  const titulo='Ajustar máximo autorizado · '+aula.codigo
  return <ModalM2 titulo={titulo} onCerrar={cerrar} className="m2p-modal m2ad-ajuste"><CerrarModal onClick={cerrar}/>
    <h2>{titulo}</h2><p className="m2p-sub">Control de capacidad física vinculada a sección existente. No registra alumnos. Las vacantes resultantes son una consulta de M3.</p>
    <form noValidate onSubmit={e=>{e.preventDefault();const msg=guardarAjusteAula(aula.id,f);if(msg)setErrorGuardar(msg);else guardado('Máximo autorizado actualizado.')}}>
      <div className="m2p-form m2ad-form">
        <div className="m2ad-contexto">
          <Campo etiqueta="Periodo"><input readOnly value={ps.find(p=>p.id===periodoId)?.anio??'Sin periodo'}/></Campo>
          <Campo etiqueta="Grado"><select value={grado} onChange={e=>{const id=e.target.value;setGrado(id);const disponibles=seccionesParaAjuste(aula,periodoId).filter(s=>!id||s.gradoId===id);elegir(disponibles.length===1?disponibles[0]:undefined)}}><option value="">Seleccione grado</option>{gs.filter(g=>g.estado==='Activo').map(g=><option key={g.id} value={g.id}>{g.denominacion}</option>)}</select></Campo>
          <Campo etiqueta="Sección existente"><select value={f.seccionId} onChange={e=>elegir(opciones.find(s=>s.id===e.target.value))}><option value="">{opciones.length?'Seleccione sección':'Sin secciones disponibles'}</option>{opciones.map(s=><option key={s.id} value={s.id}>{nombreCompleto(s)}</option>)}</select></Campo>
          <Campo etiqueta="Aula"><input readOnly value={aula.codigo}/></Campo>
        </div>
        <div className="m2ad-lectura">
          <div><span>Aforo acreditado (solo lectura)</span><strong>{mostrar(c.aforo,'cupos')}</strong></div>
          <div><span>Máximo actual autorizado</span><strong>{mostrar(c.maximo,'estudiantes')}</strong></div>
          <div><span>Ocupación real M3 (solo lectura)</span><strong>{mostrar(c.matriculados,'matriculados')}</strong></div>
          <div><span>Vacantes resultantes</span><strong>{mostrar(proyectado,'vacantes')}</strong></div>
        </div>
        <div className="m2ad-maximo-fila">
          <div><Campo etiqueta="Nuevo máximo autorizado" obligatorio><input type="number" step={1} min={c.minimo} max={aula.aforo} value={f.maximo} onChange={e=>cambiar({maximo:e.target.value})}/></Campo><small className="m2ad-rango">Rango válido: {c.matriculados===undefined||c.aforo===undefined?'Sin datos suficientes':c.minimo+' (mínimo) a '+c.aforo+' (aforo)'}</small></div>
          <Campo etiqueta="Autorización de Dirección y referencia" obligatorio={aumento}><input value={f.referencia} onChange={e=>cambiar({referencia:e.target.value})}/></Campo>
        </div>
        <Campo etiqueta="Fecha de autorización" obligatorio={aumento}><input type="date" value={evidencia.fechaAutorizacion} onChange={e=>cambiar({evidencia:{...evidencia,fechaAutorizacion:e.target.value}})}/></Campo>
        <Campo etiqueta="Responsable que autoriza" obligatorio={aumento}><input value={f.responsable} onChange={e=>cambiar({responsable:e.target.value})}/></Campo>
        <label className="m2p-ancho">Motivo{aumento&&<span> *</span>}<input value={f.motivo} onChange={e=>cambiar({motivo:e.target.value})}/></label>
        <VerificacionesCapacidad valor={evidencia} cambiar={valor=>cambiar({evidencia:valor})}/>
      </div>
      {(errorGuardar||error)&&<p className="m2ad-error" role="status">{errorGuardar||error}</p>}
      <div className="m2p-acciones"><BotonM2 variante="secundario" onClick={cerrar}>Cancelar</BotonM2><BotonM2 type="submit" className="m2p-dorado" disabled={!!error}>▣ Guardar ajuste</BotonM2></div>
    </form>
  </ModalM2>
}
