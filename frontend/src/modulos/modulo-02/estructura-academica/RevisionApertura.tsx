/** Figma: "Revisión de apertura" (1:5228). Ruta: #academico/secciones/revision?id=2B (propuesta que se revisa). */
import { useEffect, useState } from 'react'
import { aulaPorId, grados, nombreSeccion, periodos, secciones } from '../base/datos'
import { BotonM2 } from '../base/componentes/Boton'
import { irM2, parametrosRuta, useHashM2 } from '../base/rutas'
import { abrirSeccion, aprobacionDe, aprobaciones, bloqueosDeApertura, faltanParaMinimo, MINIMO_APERTURA, historialEvaluaciones, registrarAprobacion, solicitudesUnicas } from './datos'
import './secciones.css'

function Dato({ etiqueta, valor }: { etiqueta: string; valor: string }) {
  return <div className="m2s-campo"><span className="m2s-etiqueta-gris">{etiqueta}</span><output className="m2s-valor">{valor}</output></div>
}

export default function RevisionApertura() {
  useHashM2() // se actualiza si cambia ?id=
  const todas = secciones.usar()
  aprobaciones.usar()
  const periodosLista = periodos.usar()
  const id = parametrosRuta().id
  const seccion = todas.find(s => s.id === id) ?? todas.find(s => s.estado === 'Propuesta')
  const [evaluacion,setEvaluacion]=useState(aprobacionDe(seccion?.id??''))
  const historial=historialEvaluaciones.usar()
  const [matricula, setMatricula] = useState<boolean | null>(null)
  const [aviso, setAviso] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  useEffect(() => { setMatricula(null); setError(null);setEvaluacion(aprobacionDe(seccion?.id??'')) }, [seccion?.id])
  useEffect(() => { if (!aviso) return; const t = setTimeout(() => setAviso(null), 4000); return () => clearTimeout(t) }, [aviso])

  if (!seccion) return <div className="m2s"><section className="m2s-tarjeta m2s-vacio-pagina" role="status">
    <h1>Revisión de apertura</h1><p>No hay propuestas de sección para revisar.</p>
    <BotonM2 variante="secundario" onClick={() => irM2('secciones')}>Volver</BotonM2></section></div>

  const nombre = nombreSeccion(seccion)
  const periodo = periodosLista.find(p => p.id === seccion.periodoId)
  const grado = grados.leer().find(g => g.id === seccion.gradoId)
  const aula = aulaPorId(seccion.aulaId)
  const aprobacion = aprobacionDe(seccion.id)
  const unicas = solicitudesUnicas(seccion)
  const faltan = faltanParaMinimo(seccion)
  const registros=unicas
  const bloqueos = bloqueosDeApertura(seccion)
  const esPropuesta = seccion.estado === 'Propuesta' && periodo?.estado!=='Cerrado'
  const habilitada = matricula ?? !!seccion.matriculaHabilitada
  const huboCambio = matricula !== null && matricula !== !!seccion.matriculaHabilitada

  const guardar = () => {
    secciones.guardar(lista => lista.map(s => s.id === seccion.id ? { ...s, matriculaHabilitada: habilitada } : s))
    setMatricula(null); setAviso('Propuesta ' + nombre + ' guardada.')
  }
  const aprobar = () => { const problema=registrarAprobacion(seccion,evaluacion);setError(problema);if(!problema)setAviso('Evaluación registrada (simulada).') }
  const actualizar = () => setAviso(`Solicitudes actualizadas: ${registros} registros, ${unicas} personas únicas.`)
  const abrir = () => {
    const problema = abrirSeccion(seccion)
    if (problema) { setError(problema); return }
    setError(null); setAviso('Sección ' + nombre + ' abierta.')
  }

  return <div className="m2s m2s-revision-pagina">
    <header className="m2s-cabecera">
      <div>
        <h1>Revisión de apertura · {nombre}</h1>
        <p>
          <button type="button" className="m2s-enlace m2s-enlace-texto" disabled={!esPropuesta} aria-pressed={habilitada}
            onClick={() => setMatricula(!habilitada)}>Matrícula {habilitada ? 'habilitada' : 'no habilitada'}</button> · Pulsa para cambiar su estado.
        </p>
      </div>
      <span className={'m2s-estado m2s-estado-' + seccion.estado.toLowerCase()}>{seccion.estado}</span>
    </header>

    <section className="m2s-tarjeta m2s-bloque" aria-labelledby="m2s-id-titulo">
      <h2 id="m2s-id-titulo">Identificación de la propuesta</h2>
      <div className="m2s-identificacion">
        <Dato etiqueta="Periodo" valor={periodo ? String(periodo.anio) : '—'} />
        <Dato etiqueta="Grado" valor={grado?.corto ?? '—'} />
        <Dato etiqueta="Sección" valor={seccion.letra} />
        <Dato etiqueta="Turno" valor={seccion.turno} />
      </div>
      <p className="m2s-clave">Clave única: {periodo?.anio} + {grado?.corto} + {seccion.letra} · Se está revisando la propuesta existente. No se permite crear otra con la misma clave.</p>
    </section>

    <section className="m2s-metricas" aria-label="Conteo de solicitudes">
      <article className="m2s-tarjeta m2s-metrica"><span>Solicitudes únicas</span><strong>{unicas}</strong>
        <small>Fuente M3 · Datos de demostración</small></article>
      <article className="m2s-tarjeta m2s-metrica"><span>Mínimo por sección</span><strong>{MINIMO_APERTURA}</strong><small>Se evalúa cada sección por separado</small></article>
      <article className="m2s-tarjeta m2s-metrica"><span>Faltan para el mínimo</span><strong>{faltan}</strong><small>{faltan > 0 ? 'No se puede abrir todavía' : 'Cumple el mínimo'}</small></article>
    </section>

    <div className="m2s-revision-cuerpo">
      <div className="m2s-columna">
        <section className="m2s-tarjeta m2s-bloque">
          <h2>Demanda registrada (M3 · solo lectura)</h2><p>{unicas} estudiantes únicos en espera. No se muestra nómina de estudiantes.</p>
          <fieldset disabled={!esPropuesta}><legend>Comprobación de recursos y decisión</legend>
          {(['minimoConfirmado','mobiliario','docentes'] as const).map((k,i)=><label key={k} style={{display:'block'}}><input type="checkbox" checked={!!evaluacion[k]} onChange={e=>setEvaluacion({...evaluacion,[k]:e.target.checked})}/> {['Mínimo confirmado por Dirección','Mobiliario disponible','Disponibilidad docente'][i]}</label>)}
          <label className="m2s-campo">Criterio y evidencia<textarea value={evaluacion.criterio??''} onChange={e=>setEvaluacion({...evaluacion,criterio:e.target.value})}/></label>
          <label><input type="checkbox" checked={evaluacion.aprobada} onChange={e=>setEvaluacion({...evaluacion,aprobada:e.target.checked})}/> Decisión aprobada por Dirección (simulada)</label>
          {(['fecha','documento','responsable'] as const).map(k=><label className="m2s-campo" key={k}>{k==='documento'?'Referencia de decisión':k==='fecha'?'Fecha de decisión':'Responsable'}<input type={k==='fecha'?'date':'text'} value={evaluacion[k]??''} onChange={e=>setEvaluacion({...evaluacion,[k]:e.target.value})}/></label>)}</fieldset>
          <h3>Historial de evaluaciones</h3>{historial.filter(h=>h.seccionId===seccion.id&&h.periodoId===seccion.periodoId).map((h,i)=><p key={i}>{h.evaluacion.fecha??'Pendiente'} · {h.evaluacion.aprobada?'Aprobada':'Pendiente/no aprobada'} · {h.evaluacion.responsable??'—'} · {h.evaluacion.documento??'—'}</p>)}
        </section>
        <aside className="m2s-nota-solicitudes"><i aria-hidden="true">i</i><div><strong>Las solicitudes no son matrícula.</strong>
          <span>La matrícula efectiva debe ser menor o igual al aforo aprobado del salón. Las solicitudes de apertura no generan vacantes ni matrícula automática.</span></div></aside>
      </div>

      <section className="m2s-tarjeta m2s-bloque m2s-requisitos">
        <h2>Requisitos y aprobación</h2>
        <div className={'m2s-requisito' + (faltan === 0 ? ' m2s-requisito-ok' : '')}><i aria-hidden="true">{faltan === 0 ? '✓' : '!'}</i>
          <div><strong>{faltan === 0 ? 'Mínimo cumplido' : `Mínimo pendiente · ${unicas} de ${MINIMO_APERTURA}`}</strong>
            <span>{faltan === 0 ? `Cuenta con ${unicas} personas únicas.` : `Se requieren ${faltan} personas únicas adicionales.`}</span></div></div>
        <div className={'m2s-requisito' + (aprobacion.aprobada ? ' m2s-requisito-ok' : '')}><i aria-hidden="true">{aprobacion.aprobada ? '✓' : '!'}</i>
          <div><strong>{aprobacion.aprobada ? 'Aprobación de Dirección registrada' : 'Aprobación de Dirección pendiente'}</strong>
            <span>{aprobacion.aprobada ? 'Aprobación simulada para la demostración.' : 'Registra la aprobación del periodo y sección.'}</span></div></div>
        <Dato etiqueta="Responsable de aprobación" valor={aprobacion.aprobada ? 'Dirección · Aprobado' : 'Dirección · Pendiente de revisión'} />
        <div className="m2s-par">
          <Dato etiqueta="Fecha" valor={aprobacion.fecha ?? 'Sin registrar'} />
          <Dato etiqueta="Documento" valor={aprobacion.documento ?? 'Sin adjuntar'} />
        </div>
        <div className="m2s-par">
          <Dato etiqueta="Salón propuesto" valor={aula?.codigo ?? '—'} />
          <Dato etiqueta="Aforo aprobado" valor={aula?.aforoAprobado ? String(aula.aforo) : '—'} />
        </div>
        <p className="m2s-responsable">Responsable de propuesta: Coordinación académica. Revisión: 14/10/2026 · 09:20. Aforo mostrado como dato de demostración.</p>
      </section>
    </div>

    <footer className="m2s-barra-acciones">
      <p role={error ? 'alert' : undefined} className={error ? 'm2s-bloqueo m2s-bloqueo-error' : 'm2s-bloqueo'}>
        {error ?? (esPropuesta && bloqueos.length ? 'Apertura bloqueada: faltan ' + bloqueos.map(b => b.replace(/^faltan /, '')).join(' y ') + '.'
          : esPropuesta ? 'Cumple los requisitos: ya puedes abrir la sección.' : 'La sección ya no está en revisión de apertura.')}
      </p>
      <div className="m2s-botones">
        <BotonM2 variante="secundario" onClick={() => irM2('secciones')}>Volver</BotonM2>
        <BotonM2 variante="secundario" disabled={!esPropuesta || !huboCambio} onClick={guardar}>Guardar propuesta</BotonM2>
        <BotonM2 variante="secundario" disabled={!esPropuesta} onClick={actualizar}>Actualizar solicitudes</BotonM2>
        <BotonM2 variante="secundario" disabled={!esPropuesta} onClick={aprobar}>Guardar evaluación</BotonM2>
        <BotonM2 className="m2s-abrir" disabled={!esPropuesta || bloqueos.length > 0} onClick={abrir}>Abrir sección</BotonM2>
      </div>
    </footer>
    {aviso && <div className="m2s-aviso-flotante" role="status">{aviso}</div>}
  </div>
}
