import { AccionTabla, AvisoDireccion, EncabezadoDireccion, InsigniaDireccion, TablaDireccion, TarjetaDireccion } from '../componentes'
import { INDICADORES_PANEL, pendientesDireccion, PERIODO_M3, type PendienteDireccion } from '../datos'
import { irDireccion } from '../rutas'
import logo from '../recursos/logo.png'
import './panel.css'

/** Figma: "01 · Panel principal" (Módulo 3 · Director). Ruta: #direccion */
export default function PanelPrincipal() {
  const pendientes = pendientesDireccion.usar()
  return <>
    <EncabezadoDireccion titulo="Panel principal" subtitulo={`Gestión de matrícula de secundaria · Periodo ${PERIODO_M3}`} />
    <section className="m3d-bienvenida" aria-labelledby="m3d-bienvenida-titulo">
      <h2 id="m3d-bienvenida-titulo">Bienvenido, Director</h2>
      <p>Revisa las decisiones y gestiones oficiales pendientes de matrícula.</p>
      <span className="m3d-bienvenida-periodo">Periodo lectivo {PERIODO_M3}</span>
      <img src={logo} alt="" width="52" height="52" />
    </section>
    <ul className="m3d-indicadores" aria-label="Indicadores de matrícula">
      {INDICADORES_PANEL.map(indicador => <li key={indicador.titulo}>
        <p className="m3d-indicador-titulo">{indicador.titulo}</p>
        <p className="m3d-indicador-valor">{indicador.valor}</p>
        <p className="m3d-indicador-detalle">{indicador.detalle}</p>
      </li>)}
    </ul>
    <AvisoDireccion titulo="Aforo pendiente de acreditar">
      La propuesta de 1.º C sigue en evaluación. Verifica el aula, el aforo y el mínimo antes de aprobar su apertura.
    </AvisoDireccion>
    <TarjetaDireccion titulo="Pendientes de Dirección" descripcion="Datos de demostración para el prototipo." className="m3d-pendientes">
      <TablaDireccion<PendienteDireccion> etiqueta="Pendientes de Dirección" filas={pendientes} clave={fila => fila.codigo} columnas={[
        { titulo: 'Código', ancho: 150, fuerte: true, celda: fila => fila.codigo },
        { titulo: 'Caso', ancho: 385, celda: fila => fila.caso },
        { titulo: 'Grado', ancho: 130, celda: fila => fila.grado },
        { titulo: 'Estado', ancho: 255, celda: fila => <InsigniaDireccion tono={fila.tono}>{fila.estado}</InsigniaDireccion> },
        { titulo: 'Acción', celda: fila => <AccionTabla onClick={() => irDireccion(fila.ruta, { codigo: fila.codigo })}>{fila.accion}</AccionTabla> },
      ]} />
    </TarjetaDireccion>
  </>
}
