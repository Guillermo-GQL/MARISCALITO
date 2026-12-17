import { useState } from 'react'
import { BotonDireccion, CampoModal, EncabezadoDireccion, ModalDireccion, TablaDireccion, TarjetaDireccion } from '../base/componentes'
import { casos, PERIODO_M3, resumenPorGrado, type ResumenGrado } from '../base/datos'
import { AccionesRetiros } from './comunes'
import { CORTE_REPORTE, HISTORIAL_MATRICULA } from './datos'
import './retiros.css'

type Ventana = { tipo: 'filtrar' | 'reporte' | 'historial' } | { tipo: 'detalle'; grado: string }

/** "1.º" → 1 */
const numero = (grado: string) => grado.replace(/\D/g, '')

/**
 * Figma: "09 · Consultas y reportes" y su estado "Consultas y reportes · Resumen por grado" (filtro de 1.º).
 * Ventanas: Filtrar reporte por grado, Reporte de matrícula (y su versión "Filtro 1.º"), Historial y detalle de matrícula
 * y Reporte por grado (Detalle de matrícula · 1.º a 5.º). Ruta: #direccion/reportes
 */
export default function ConsultasReportes() {
  const resumen = resumenPorGrado.usar()
  const excepcionales = casos.usar().filter(caso => caso.bandeja === 'excepcional' && caso.estado === 'Por resolver')
  const [filtro, setFiltro] = useState<string | null>(null)
  const [elegido, setElegido] = useState(resumen[0]?.grado ?? '1.º')
  const [ventana, setVentana] = useState<Ventana | null>(null)
  const cerrar = () => setVentana(null)

  const filas = filtro ? resumen.filter(fila => fila.grado === filtro) : resumen
  const suma = (campo: 'formalizadas' | 'enEspera' | 'pendientesSiagie') => filas.reduce((total, fila) => total + fila[campo], 0)
  const totales = {
    formalizadas: suma('formalizadas'), enEspera: suma('enEspera'), pendientes: suma('pendientesSiagie'),
    excepcionales: filtro ? excepcionales.filter(caso => numero(caso.grado) === numero(filtro)).length : excepcionales.length,
  }
  const indicadores = [
    { titulo: 'Matrículas formalizadas', valor: totales.formalizadas, detalle: `Corte ${CORTE_REPORTE}` },
    { titulo: 'Matrículas en espera', valor: totales.enEspera, detalle: 'Por sección y motivo' },
    { titulo: 'Pendientes SIAGIE', valor: totales.pendientes, detalle: 'Gestión oficial' },
    { titulo: 'Casos excepcionales', valor: totales.excepcionales, detalle: 'Decisiones pendientes' },
  ]
  const detalle = ventana?.tipo === 'detalle' ? resumen.find(fila => fila.grado === ventana.grado) : undefined

  return <>
    <EncabezadoDireccion titulo="Consultas y reportes" subtitulo="Consulta de matrículas, vacantes, expedientes y gestiones oficiales" />
    <AccionesRetiros>
      {filtro
        ? <BotonDireccion variante="secundario" className="m3d-ret-boton-filtro" onClick={() => setFiltro(null)}>Quitar filtro de grado</BotonDireccion>
        : <BotonDireccion variante="secundario" className="m3d-ret-boton-filtro" aria-haspopup="dialog" onClick={() => setVentana({ tipo: 'filtrar' })}>
          Grado: todos <span className="m3d-ret-flecha" aria-hidden="true">▾</span>
        </BotonDireccion>}
      <BotonDireccion variante="secundario" onClick={() => setVentana({ tipo: 'historial' })}>Ver historial</BotonDireccion>
      <BotonDireccion className="m3d-ret-boton-reporte" onClick={() => setVentana({ tipo: 'reporte' })}>Ver reporte</BotonDireccion>
    </AccionesRetiros>
    <ul className="m3d-ret-indicadores" aria-label="Indicadores del reporte">
      {indicadores.map(indicador => <li key={indicador.titulo}>
        <p className="m3d-ret-indicador-titulo">{indicador.titulo}</p>
        <p className="m3d-ret-indicador-valor">{indicador.valor}</p>
        <p className="m3d-ret-indicador-detalle">{indicador.detalle}</p>
      </li>)}
    </ul>
    <TarjetaDireccion titulo="Resumen por grado" descripcion={`Periodo ${PERIODO_M3} · Canal presencial y en línea.`}>
      <TablaDireccion<ResumenGrado> etiqueta="Resumen por grado" filas={filas} clave={fila => fila.grado} columnas={[
        { titulo: 'Grado', ancho: 200, fuerte: true, celda: fila => fila.grado },
        { titulo: 'Formalizadas', ancho: 219, celda: fila => fila.formalizadas },
        { titulo: 'En espera', ancho: 225, celda: fila => fila.enEspera },
        { titulo: 'Pend. SIAGIE', ancho: 231, celda: fila => fila.pendientesSiagie },
        { titulo: 'Acción', celda: fila => <button type="button" className="m3d-accion-tabla" onClick={() => setVentana({ tipo: 'detalle', grado: fila.grado })}>Ver detalle</button> },
      ]} />
    </TarjetaDireccion>

    {ventana?.tipo === 'filtrar' && <ModalDireccion titulo="Filtrar reporte por grado" onCerrar={cerrar}
      descripcion={`Periodo ${PERIODO_M3} · Demostración del filtro en consultas y reportes.`}
      acciones={<>
        <BotonDireccion variante="secundario" onClick={cerrar}>Cancelar</BotonDireccion>
        <BotonDireccion onClick={() => { setFiltro(elegido); cerrar() }}>Aplicar filtro</BotonDireccion>
      </>}>
      <div className="m3d-campo">
        <label className="m3d-campo-etiqueta" htmlFor="m3d-ret-grado">Grado seleccionado</label>
        <select id="m3d-ret-grado" className="m3d-campo-valor m3d-ret-selector" value={elegido} onChange={evento => setElegido(evento.target.value)}>
          {resumen.map(fila => <option key={fila.grado} value={fila.grado}>{fila.grado} de secundaria</option>)}
        </select>
      </div>
    </ModalDireccion>}

    {ventana?.tipo === 'reporte' && <ModalDireccion titulo="Reporte de matrícula" onCerrar={cerrar}
      descripcion={filtro ? `Resultado filtrado a ${filtro} · Periodo ${PERIODO_M3} · Corte ${CORTE_REPORTE}.` : `Resumen del periodo ${PERIODO_M3} · Corte ${CORTE_REPORTE}.`}
      acciones={<BotonDireccion variante="secundario" onClick={cerrar}>Cerrar</BotonDireccion>}>
      <CampoModal etiqueta="Periodo y corte">{PERIODO_M3} · {CORTE_REPORTE}</CampoModal>
      <CampoModal etiqueta="Contenido">Formalizadas, espera por grado, vacantes por tipo, aforo y pendientes SIAGIE.</CampoModal>
      <CampoModal etiqueta="Origen">{totales.formalizadas} formalizadas · {totales.enEspera} en espera · {totales.pendientes} pendientes SIAGIE.</CampoModal>
    </ModalDireccion>}

    {ventana?.tipo === 'historial' && <ModalDireccion titulo="Historial y detalle de matrícula" onCerrar={cerrar}
      descripcion="Consulta cambios, responsables y comunicaciones registrados."
      acciones={<BotonDireccion variante="secundario" onClick={cerrar}>Cerrar</BotonDireccion>}>
      {HISTORIAL_MATRICULA.map(evento => <CampoModal key={evento.etiqueta} etiqueta={evento.etiqueta}>{evento.detalle}</CampoModal>)}
    </ModalDireccion>}

    {detalle && <ModalDireccion titulo={`Detalle de matrícula · ${detalle.grado}`} onCerrar={cerrar}
      descripcion={`Periodo ${PERIODO_M3} · Corte ${CORTE_REPORTE}.`}
      acciones={<BotonDireccion variante="secundario" onClick={cerrar}>Cerrar</BotonDireccion>}>
      <CampoModal etiqueta="Resultado por grado">{detalle.formalizadas} formalizadas · {detalle.enEspera} en espera · {detalle.pendientesSiagie} pendientes SIAGIE.</CampoModal>
      <CampoModal etiqueta="Alcance">Los totales incluyen los canales presencial y en línea.</CampoModal>
    </ModalDireccion>}
  </>
}
