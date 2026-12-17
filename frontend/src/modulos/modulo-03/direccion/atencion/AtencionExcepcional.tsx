import { useEffect, useState } from 'react'
import { AvisoDireccion, BotonDireccion, CampoModal, EncabezadoDireccion, ModalDireccion, TablaDireccion, TarjetaDireccion } from '../base/componentes'
import { casos, cronograma, seccionesVacantes, type CasoDireccion } from '../base/datos'
import { irDireccion, parametrosDireccion } from '../base/rutas'
import { CampoAtencion, columnasBandeja } from './comunes'
import { AVISOS_ATENCION, HISTORIAL_DECISIONES, type AvisoAtencion } from './datos'
import './atencion.css'

type Ventana = 'EX-027' | 'EX-031' | 'EX-032' | 'EX-034' | 'historial'
const CON_VENTANA = ['EX-027', 'EX-031', 'EX-032', 'EX-034']

/**
 * Figma: "05 · Atención excepcional" y sus estados "Atención excepcional · Cupo adicional autorizado",
 * "· Cupo adicional denegado", "· Ampliación autorizada", "· Atención fuera de plazo autorizada" y "· Solicitud devuelta a revisión".
 * Ventanas: Evaluar cupo adicional (EX-027), Autorizar ampliación (EX-031), Evaluar atención fuera de plazo (EX-032),
 * Resolver solicitud sin subsanar (EX-034) e Historial de decisiones.
 * Ruta: #direccion/atencion-excepcional (con ?codigo=EX-027 abre directamente la ventana del caso, como desde el panel).
 */
export default function AtencionExcepcional() {
  const filas = casos.usar().filter(caso => caso.bandeja === 'excepcional')
  const [ventana, setVentana] = useState<Ventana | null>(null)
  const [aviso, setAviso] = useState<AvisoAtencion | null>(null)

  useEffect(() => {
    const codigo = parametrosDireccion().codigo
    if (codigo && CON_VENTANA.includes(codigo)) setVentana(codigo as Ventana)
  }, [])

  const cerrar = () => setVentana(null)
  /** Guarda la decisión en el caso y muestra el aviso del estado de Figma. */
  const decidir = (codigo: string, estado: string, clave: AvisoAtencion) => {
    casos.guardar(actual => actual.map(caso => caso.codigo === codigo ? { ...caso, estado } : caso))
    setAviso(clave)
    setVentana(null)
  }
  const autorizarCupo = () => {
    // Figma "Vacantes · Cupo EX-027 autorizado": 1.º A pasa a máximo 25 con 1 vacante general disponible.
    seccionesVacantes.guardar(actual => actual.map(fila => fila.id === '1A' ? { ...fila, maximo: '25', generalesDisponibles: '1' } : fila))
    decidir('EX-027', 'Autorizado', 'cupo-autorizado')
  }
  const autorizarAmpliacion = () => {
    // Figma "Calendario de matrícula · Ampliación al 05/03/2027" (fila Ampliaciones del cronograma).
    cronograma.guardar(actual => actual.map(plazo => plazo.id === 'AMP-027'
      ? { ...plazo, inicio: '27/02/2027', cierre: '05/03/2027', proceso: 'Autorizada', aprobacion: 'EX-031' } : plazo))
    decidir('EX-031', 'Autorizada', 'ampliacion-autorizada')
  }
  const abrir = (caso: CasoDireccion) => {
    if (CON_VENTANA.includes(caso.codigo)) setVentana(caso.codigo as Ventana)
    else irDireccion('vacantes', { codigo: caso.codigo }) // EX-035 · "Ver propuesta" está en Vacantes y secciones (M3-02).
  }
  const avisoActual = aviso ? AVISOS_ATENCION[aviso] : null

  return <>
    <EncabezadoDireccion titulo="Atención excepcional" subtitulo="Solicitudes derivadas por Subdirección para decisión de Dirección" />
    {avisoActual && <AvisoDireccion tono={avisoActual.tono} titulo={avisoActual.titulo}>{avisoActual.texto}</AvisoDireccion>}
    <TarjetaDireccion titulo="Bandeja de casos excepcionales" descripcion="Consulta el expediente y deja constancia de la decisión, fecha, responsable y motivo.">
      <TablaDireccion<CasoDireccion> etiqueta="Bandeja de casos excepcionales" filas={filas} clave={caso => caso.codigo}
        columnas={columnasBandeja('Tipo de caso', 'Grado / alcance', abrir)} />
    </TarjetaDireccion>
    <div className="m3d-ate-acciones">
      <BotonDireccion variante="secundario" onClick={() => setVentana('historial')}>Historial de decisiones</BotonDireccion>
    </div>

    {ventana === 'EX-027' && <ModalDireccion titulo="Evaluar cupo adicional" onCerrar={cerrar}
      descripcion="EX-027 · Solicitud remitida por Subdirección para 1.º A."
      acciones={<>
        <BotonDireccion variante="secundario" onClick={cerrar}>Cancelar</BotonDireccion>
        <BotonDireccion className="m3d-ate-boton-peligro" onClick={() => decidir('EX-027', 'Denegado', 'cupo-denegado')}>Denegar</BotonDireccion>
        <BotonDireccion onClick={autorizarCupo}>Autorizar 1 cupo</BotonDireccion>
      </>}>
      <CampoModal etiqueta="Aforo y máximo">Aforo acreditado 25 · Máximo vigente en la oferta 24</CampoModal>
      <CampoModal etiqueta="Ocupación y reserva">21 formalizadas · 2 cupos asignados · 1 reservado</CampoModal>
      <CampoAtencion etiqueta="Seguridad y apoyos" tono="exito">Aula habilitada · 1 cupo adicional dentro del aforo.</CampoAtencion>
      <CampoModal etiqueta="Motivo de decisión">Sustento revisado en acta de ejemplo AF-001.</CampoModal>
    </ModalDireccion>}

    {ventana === 'EX-031' && <ModalDireccion titulo="Autorizar ampliación" onCerrar={cerrar}
      descripcion="EX-031 · Evalúa el cambio de fechas y su alcance."
      acciones={<>
        <BotonDireccion variante="secundario" onClick={cerrar}>Cancelar</BotonDireccion>
        <BotonDireccion onClick={autorizarAmpliacion}>Autorizar ampliación</BotonDireccion>
      </>}>
      <CampoModal etiqueta="Alcance">Secundaria · Matrícula ordinaria</CampoModal>
      <CampoModal etiqueta="Fecha anterior y nueva">Cierre anterior 26/02/2027 · Nuevo cierre 05/03/2027</CampoModal>
      <CampoModal etiqueta="Motivo">Atención de solicitudes pendientes por interrupción del servicio.</CampoModal>
    </ModalDireccion>}

    {ventana === 'EX-032' && <ModalDireccion titulo="Evaluar atención fuera de plazo" onCerrar={cerrar}
      descripcion="EX-032 · Solicitud individual de 3.º de secundaria."
      acciones={<>
        <BotonDireccion variante="secundario" onClick={cerrar}>Cancelar</BotonDireccion>
        <BotonDireccion onClick={() => decidir('EX-032', 'Autorizada', 'fuera-de-plazo')}>Autorizar revisión</BotonDireccion>
      </>}>
      <CampoModal etiqueta="Antecedentes">Expediente remitido por Subdirección.</CampoModal>
      <CampoModal etiqueta="Motivo">La familia acreditó una dificultad de acceso durante el plazo.</CampoModal>
    </ModalDireccion>}

    {ventana === 'EX-034' && <ModalDireccion titulo="Resolver solicitud sin subsanar" onCerrar={cerrar}
      descripcion="EX-034 · Decisión individual sobre observaciones y plazo."
      acciones={<>
        <BotonDireccion variante="secundario" onClick={cerrar}>Cancelar</BotonDireccion>
        <BotonDireccion onClick={() => decidir('EX-034', 'En revisión', 'devuelta-a-revision')}>Derivar a revisión</BotonDireccion>
      </>}>
      <CampoModal etiqueta="Antecedentes">Aviso registrado · Plazo agotado · Expediente incompleto.</CampoModal>
      <CampoModal etiqueta="Motivo">Validar nueva evidencia recibida por Subdirección.</CampoModal>
    </ModalDireccion>}

    {ventana === 'historial' && <ModalDireccion titulo="Historial de decisiones" onCerrar={cerrar}
      descripcion="Consulta la fecha, el alcance y el responsable de las decisiones excepcionales."
      acciones={<BotonDireccion variante="secundario" onClick={cerrar}>Cerrar</BotonDireccion>}>
      {HISTORIAL_DECISIONES.map(evento => <CampoModal key={evento.etiqueta} etiqueta={evento.etiqueta}>{evento.detalle}</CampoModal>)}
    </ModalDireccion>}
  </>
}
