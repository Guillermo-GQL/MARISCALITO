import { useState } from 'react'
import { AvisoDireccion, BotonDireccion, CampoModal, DatosDireccion, EncabezadoDireccion, ModalDireccion, TablaDireccion, TarjetaDireccion } from '../base/componentes'
import { planificacion, prevision, totalesPrevision, type PrevisionGrado } from '../base/datos'
import './planificacion.css'

/**
 * Figma: "02 · Planificación de matrícula" y su estado "Planificación de matrícula · Plan aprobado".
 * Ventanas: "Ventana · Aprobar planificación" y "Ventana · Historial de planificación".
 * Ruta: #direccion/planificacion
 */
export default function Planificacion() {
  const plan = planificacion.usar()
  const filas = prevision.usar()
  const totales = totalesPrevision(filas)
  const [ventana, setVentana] = useState<'aprobar' | 'historial' | null>(null)
  const aprobado = plan.estado === 'aprobado'

  const confirmar = () => {
    planificacion.guardar(actual => ({ ...actual, estado: 'aprobado' }))
    setVentana(null)
  }

  return <>
    <EncabezadoDireccion titulo="Planificación de matrícula" subtitulo={`Periodo ${plan.periodo} · Previsión anual y oferta de vacantes`} />
    {aprobado && <AvisoDireccion tono="exito" titulo="Plan aprobado">
      Se guardó la aprobación de Dirección, el corte del padrón y la oferta aprobada.
    </AvisoDireccion>}
    <TarjetaDireccion titulo="Fuente y fecha de corte">
      <DatosDireccion datos={[
        { etiqueta: 'Padrón de referencia', valor: plan.padronReferencia },
        { etiqueta: 'Corte del padrón', valor: plan.cortePadron },
        { etiqueta: 'Responsable', valor: plan.responsable },
        { etiqueta: 'Validación de recursos', valor: plan.validacionRecursos },
      ]} />
    </TarjetaDireccion>
    <TarjetaDireccion titulo="Previsión y comparación con matrícula formalizada" className="m3d-prevision"
      descripcion="La oferta se calcula con la capacidad aprobada en M02 y la continuidad prevista. Las reservadas están dentro de la capacidad.">
      <TablaDireccion<PrevisionGrado> etiqueta="Previsión por grado" filas={filas} clave={fila => fila.id} columnas={[
        { titulo: 'Grado / secciones', ancho: 185, fuerte: true, celda: fila => fila.secciones },
        { titulo: 'Continuarán', ancho: 140, celda: fila => fila.continuaran },
        { titulo: 'Nuevos previstos', ancho: 158, celda: fila => fila.nuevosPrevistos },
        { titulo: 'Capacidad', ancho: 135, celda: fila => fila.capacidad },
        { titulo: 'V. generales', ancho: 155, celda: fila => fila.vacantesGenerales },
        { titulo: 'V. reservadas', ancho: 155, celda: fila => fila.vacantesReservadas },
        { titulo: 'Formalizadas', celda: fila => fila.formalizadas },
      ]} />
    </TarjetaDireccion>
    <AvisoDireccion tono="info" titulo="Resultado de previsión">
      {totales.previstos} estudiantes previstos y {totales.formalizadas} matrículas formalizadas. Diferencia de {totales.diferencia} estudiantes.
    </AvisoDireccion>
    <div className="m3d-planificacion-acciones">
      <BotonDireccion variante="secundario" onClick={() => setVentana('historial')}>Ver historial</BotonDireccion>
      {!aprobado && <BotonDireccion onClick={() => setVentana('aprobar')}>Aprobar planificación</BotonDireccion>}
    </div>

    {ventana === 'aprobar' && <ModalDireccion titulo="Aprobar planificación" onCerrar={() => setVentana(null)}
      descripcion="Verifica la fuente, las capacidades de M02 y las vacantes reservadas antes de confirmar."
      acciones={<>
        <BotonDireccion variante="secundario" onClick={() => setVentana(null)}>Cancelar</BotonDireccion>
        <BotonDireccion onClick={confirmar}>Confirmar aprobación</BotonDireccion>
      </>}>
      <CampoModal etiqueta="Periodo y corte">{plan.periodo} · Padrón 2026 con corte al {plan.cortePadron}</CampoModal>
      <CampoModal etiqueta="Previsión">{totales.previstos} previstos · {totales.capacidad} de capacidad aprobada · {totales.reservadas} vacantes reservadas</CampoModal>
      <CampoModal etiqueta="Registro de aprobación">{plan.registroAprobacion}</CampoModal>
    </ModalDireccion>}

    {ventana === 'historial' && <ModalDireccion titulo="Historial de planificación" onCerrar={() => setVentana(null)}
      descripcion="Aprobaciones y cambios de la previsión anual."
      acciones={<BotonDireccion variante="secundario" onClick={() => setVentana(null)}>Cerrar</BotonDireccion>}>
      {plan.historial.map(evento => <CampoModal key={evento.fecha + evento.actor} etiqueta={`${evento.fecha} · ${evento.actor}`}>{evento.detalle}</CampoModal>)}
    </ModalDireccion>}
  </>
}
