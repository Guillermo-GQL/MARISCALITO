import { useEffect, useState, type ReactNode } from 'react'
import { AvisoDireccion, BotonDireccion, CampoModal, EncabezadoDireccion, InsigniaDireccion, ModalDireccion, TablaDireccion, TarjetaDireccion } from '../base/componentes'
import { casos, type CasoDireccion, type TonoEstado } from '../base/datos'
import { parametrosDireccion } from '../base/rutas'
import {
  CAMBIA_A_HISTORIAL, FECHA_FORMALIZACION, FECHA_GESTION, HISTORIAL_GESTIONES, HISTORIAL_POR_MATRICULA, MENSAJES_SIAGIE, RESPONSABLE_GESTION,
  SUBTITULO_SIAGIE, URL_PORTAL_SIAGIE, referenciaSiagie, type GestionSiagie as Gestion, type MensajeSiagie,
} from './datos'
import './siagie.css'

type Paso = 'expediente' | 'incidencia' | 'resultado' | 'observacion' | 'historial'
type Ventana = { paso: Paso; codigo: string } | { paso: 'gestiones' }

const tono = (estado: string): TonoEstado => estado === 'Verificado' || estado === 'Formalizada' ? 'exito' : 'aviso'

/** Campo de las ventanas con fondo de color opcional (misma forma que `CampoModal`). */
function Campo({ etiqueta, color, children }: { etiqueta: string; color?: 'exito' | 'aviso'; children: ReactNode }) {
  return <div className="m3d-campo">
    <p className="m3d-campo-etiqueta">{etiqueta}</p>
    <p className={'m3d-campo-valor' + (color ? ' m3d-sia-campo-' + color : '')}>{children}</p>
  </div>
}

/**
 * Figma: "06 · Gestión SIAGIE" y sus estados: Incidencia registrada, Observación registrada, Resultado SIAGIE registrado
 * (MAT-2027-006) e Incidencia MAT-105 registrada, MAT-105 con observaciones, MAT-105 verificado.
 * Ventanas: Expediente oficial, Registrar incidencia, Registrar resultado, Registrar observación, Historial SIAGIE
 * de la matrícula e Historial de gestiones SIAGIE.
 * Ruta: #direccion/siagie (con ?codigo=MAT-2027-006 abre su expediente, como desde el panel principal).
 */
export default function GestionSiagie() {
  const filas = casos.usar().filter(caso => caso.bandeja === 'siagie')
  const [ventana, setVentana] = useState<Ventana | null>(null)
  const [mensaje, setMensaje] = useState<MensajeSiagie | null>(null)

  useEffect(() => {
    const codigo = parametrosDireccion().codigo
    const caso = filas.find(fila => fila.codigo === codigo)
    if (caso) setVentana({ paso: caso.accion === 'Ver historial' ? 'historial' : 'expediente', codigo: caso.codigo })
  }, [])

  const cerrar = () => setVentana(null)
  const abrir = (caso: CasoDireccion) => setVentana({ paso: caso.accion === 'Ver historial' ? 'historial' : 'expediente', codigo: caso.codigo })
  /** Guarda la gestión: cambia el resultado SIAGIE (si corresponde) y muestra el aviso o subtítulo del estado de Figma. */
  const registrar = (codigo: string, gestion: Gestion) => {
    const estado = gestion === 'resultado' ? 'Verificado' : gestion === 'observacion' ? 'Con observaciones' : null
    if (estado) casos.guardar(actual => actual.map(caso => caso.codigo !== codigo ? caso
      : { ...caso, estado, accion: CAMBIA_A_HISTORIAL.includes(codigo) ? 'Ver historial' : caso.accion }))
    setMensaje(MENSAJES_SIAGIE[codigo]?.[gestion] ?? null)
    setVentana(null)
  }

  const subtitulo = mensaje && 'subtitulo' in mensaje ? mensaje.subtitulo : SUBTITULO_SIAGIE
  const aviso = mensaje && 'aviso' in mensaje ? mensaje.aviso : null
  const caso = ventana && 'codigo' in ventana ? filas.find(fila => fila.codigo === ventana.codigo) : undefined

  return <>
    <EncabezadoDireccion titulo="Gestión SIAGIE" subtitulo={subtitulo} />
    {aviso && <AvisoDireccion tono={aviso.tono} titulo={aviso.titulo}>{aviso.texto}</AvisoDireccion>}
    <TarjetaDireccion titulo="Matrículas locales y estado oficial" descripcion="La formalización local y el estado oficial se consultan por separado.">
      <TablaDireccion<CasoDireccion> etiqueta="Matrículas locales y estado oficial" filas={filas} clave={fila => fila.codigo} columnas={[
        { titulo: 'Matrícula', ancho: 128, fuerte: true, celda: fila => fila.codigo },
        { titulo: 'Estudiante', ancho: 237, celda: fila => fila.estudiante },
        { titulo: 'Grado / sección', ancho: 171, celda: fila => fila.grado },
        { titulo: 'Estado local', ancho: 173, celda: fila => <InsigniaDireccion tono={tono(fila.estadoLocal ?? '')}>{fila.estadoLocal}</InsigniaDireccion> },
        { titulo: 'Resultado SIAGIE', ancho: 203, celda: fila => <InsigniaDireccion tono={tono(fila.estado)}>{fila.estado}</InsigniaDireccion> },
        { titulo: 'Acción', celda: fila => <button type="button" className="m3d-accion-tabla" onClick={() => abrir(fila)}>{fila.accion}</button> },
      ]} />
    </TarjetaDireccion>
    <div className="m3d-sia-acciones">
      <a className="m3d-boton m3d-boton-secundario" href={URL_PORTAL_SIAGIE} target="_blank" rel="noreferrer">Abrir portal SIAGIE</a>
      <BotonDireccion variante="secundario" onClick={() => setVentana({ paso: 'gestiones' })}>Historial de gestiones</BotonDireccion>
    </div>

    {ventana?.paso === 'expediente' && caso && <ModalDireccion className="m3d-sia-modal" titulo={`Expediente oficial · ${caso.codigo}`} onCerrar={cerrar}
      descripcion="Comprueba los datos antes de registrar el resultado oficial en Mariscalito."
      acciones={<>
        <BotonDireccion variante="secundario" onClick={cerrar}>Cancelar</BotonDireccion>
        <BotonDireccion variante="secundario" onClick={() => setVentana({ paso: 'incidencia', codigo: caso.codigo })}>Registrar incidencia</BotonDireccion>
        <BotonDireccion onClick={() => setVentana({ paso: 'resultado', codigo: caso.codigo })}>Registrar resultado</BotonDireccion>
      </>}>
      <Campo etiqueta="Estudiante y sección">{caso.estudiante} · {caso.grado.replace(' · ', ' ')}</Campo>
      <Campo etiqueta="Matrícula local" color="exito">{caso.estadoLocal} · {FECHA_FORMALIZACION}</Campo>
      <Campo etiqueta="Gestión oficial">Verifica en el portal SIAGIE y registra el resultado o una incidencia.</Campo>
    </ModalDireccion>}

    {ventana?.paso === 'incidencia' && caso && <ModalDireccion titulo="Registrar incidencia de SIAGIE" onCerrar={cerrar}
      descripcion={`${caso.codigo} · Conserva la formalización local mientras se atiende la incidencia.`}
      acciones={<>
        <BotonDireccion variante="secundario" onClick={cerrar}>Cancelar</BotonDireccion>
        <BotonDireccion onClick={() => registrar(caso.codigo, 'incidencia')}>Guardar incidencia</BotonDireccion>
      </>}>
      <Campo etiqueta="Incidencia">Portal SIAGIE temporalmente no disponible.</Campo>
      <Campo etiqueta="Fecha y responsable">{FECHA_GESTION} · {RESPONSABLE_GESTION}</Campo>
      <Campo etiqueta="Seguimiento" color="aviso">Se informa a Subdirección. La gestión oficial sigue pendiente.</Campo>
    </ModalDireccion>}

    {ventana?.paso === 'resultado' && caso && <ModalDireccion className="m3d-sia-modal" titulo="Registrar resultado en SIAGIE" onCerrar={cerrar}
      descripcion={`${caso.codigo} · La actuación oficial se efectúa en el portal de SIAGIE.`}
      acciones={<>
        <BotonDireccion variante="secundario" onClick={cerrar}>Cancelar</BotonDireccion>
        <BotonDireccion variante="secundario" onClick={() => setVentana({ paso: 'observacion', codigo: caso.codigo })}>Con observaciones</BotonDireccion>
        <BotonDireccion onClick={() => registrar(caso.codigo, 'resultado')}>Confirmar verificado</BotonDireccion>
      </>}>
      <Campo etiqueta="Fecha y responsable">{FECHA_GESTION} · {RESPONSABLE_GESTION}</Campo>
      <Campo etiqueta="Referencia disponible">{referenciaSiagie(caso.codigo)} · Ejemplo de referencia</Campo>
      <Campo etiqueta="Resultado">Elige verificado o con observaciones mediante la acción correspondiente.</Campo>
    </ModalDireccion>}

    {ventana?.paso === 'observacion' && caso && <ModalDireccion titulo="Registrar observación de SIAGIE" onCerrar={cerrar}
      descripcion={`${caso.codigo} · Registra la observación y el responsable de seguimiento.`}
      acciones={<>
        <BotonDireccion variante="secundario" onClick={cerrar}>Cancelar</BotonDireccion>
        <BotonDireccion onClick={() => registrar(caso.codigo, 'observacion')}>Guardar observación</BotonDireccion>
      </>}>
      <Campo etiqueta="Motivo">Diferencia en el antecedente registrado. Requiere revisión de Subdirección.</Campo>
      <Campo etiqueta="Fecha y referencia">{FECHA_GESTION} · {referenciaSiagie(caso.codigo)}</Campo>
    </ModalDireccion>}

    {ventana?.paso === 'historial' && caso && <ModalDireccion titulo={`Historial SIAGIE · ${caso.codigo}`} onCerrar={cerrar}
      descripcion="Consulta las actuaciones oficiales registradas en Mariscalito."
      acciones={<BotonDireccion variante="secundario" onClick={cerrar}>Cerrar</BotonDireccion>}>
      {(HISTORIAL_POR_MATRICULA[caso.codigo] ?? []).map(evento => <CampoModal key={evento.etiqueta} etiqueta={evento.etiqueta}>{evento.detalle}</CampoModal>)}
    </ModalDireccion>}

    {ventana?.paso === 'gestiones' && <ModalDireccion titulo="Historial de gestiones SIAGIE" onCerrar={cerrar}
      descripcion="Consulta las actuaciones oficiales registradas en Mariscalito."
      acciones={<BotonDireccion variante="secundario" onClick={cerrar}>Cerrar</BotonDireccion>}>
      {HISTORIAL_GESTIONES.map(evento => <CampoModal key={evento.etiqueta} etiqueta={evento.etiqueta}>{evento.detalle}</CampoModal>)}
    </ModalDireccion>}
  </>
}
