import { useEffect, useState } from 'react'
import { AvisoDireccion, BotonDireccion, CampoModal, EncabezadoDireccion, InsigniaDireccion, ModalDireccion, TablaDireccion, TarjetaDireccion } from '../base/componentes'
import { casos, type CasoDireccion } from '../base/datos'
import { parametrosDireccion } from '../base/rutas'
import { tonoRetiros } from './comunes'
import './retiros.css'

interface VentanaRetiro {
  titulo: string; descripcion: string; boton: string; peligro?: boolean
  campos: [string, string][]
  /** Estado de la fila y aviso del frame de Figma al confirmar. */
  estado: string; aviso: { titulo: string; texto: string }
}

/** Figma: "Ventana · Traslado de ingreso · TR-018", "· Autorizar traslado de salida", "· Autorizar retiro" y "· Autorizar anulación". */
const VENTANAS: Record<string, VentanaRetiro> = {
  'TR-018': {
    titulo: 'Traslado de ingreso · TR-018', descripcion: 'Registra la resolución y el resultado de la gestión oficial.', boton: 'Guardar gestión',
    campos: [
      ['Colegio de origen y grado', 'Institución de procedencia de ejemplo · 3.º'],
      ['Resolución de Dirección', 'RD-EJ-018 · 04/02/2027'],
      ['Registro oficial', 'Resultado verificado · Referencia SIAGIE-EJ-018'],
    ],
    estado: 'Registrado',
    aviso: { titulo: 'Traslado de ingreso registrado', texto: 'Resolución y gestión oficial registradas para TR-018. Subdirección recibe el resultado.' },
  },
  'TR-021': {
    titulo: 'Autorizar traslado de salida', descripcion: 'TR-021 · Verifica el documento de la institución de destino.', boton: 'Confirmar autorización',
    campos: [
      ['Institución de destino', 'Institución de destino de ejemplo'],
      ['Referencia de sustento', 'RD-EJ-021 · Documento de destino verificado'],
      ['Vacante', 'Se libera al confirmar la baja oficial.'],
    ],
    estado: 'Autorizado',
    aviso: { titulo: 'Traslado de salida autorizado', texto: 'Se autorizó TR-021. Confirma la baja y la referencia de destino antes de liberar el cupo.' },
  },
  'RE-013': {
    titulo: 'Autorizar retiro', descripcion: 'RE-013 · Revisa la solicitud y la actuación oficial.', boton: 'Confirmar retiro',
    campos: [
      ['Motivo', 'Solicitud del apoderado asentada en expediente.'],
      ['Seguimiento', 'Registrar baja oficial, historial y aviso a la familia.'],
    ],
    estado: 'Autorizado',
    aviso: { titulo: 'Retiro autorizado', texto: 'Se autorizó RE-013. La vacante se libera al confirmar la baja; Subdirección comunica la decisión.' },
  },
  'AN-006': {
    titulo: 'Autorizar anulación', descripcion: 'AN-006 · Registra motivo y referencia antes de formalizar la baja.', boton: 'Confirmar anulación', peligro: true,
    campos: [
      ['Motivo', 'Matrícula local duplicada en el caso de demostración.'],
      ['Responsable', 'Dirección de secundaria'],
    ],
    estado: 'Autorizada',
    aviso: { titulo: 'Anulación autorizada', texto: 'Se autorizó AN-006. La vacante se libera al confirmar la baja; Subdirección comunica la decisión.' },
  },
}

/**
 * Figma: "07 · Retiros y traslados" y sus estados "Traslado de ingreso registrado", "Traslado de salida autorizado",
 * "Retiro autorizado" y "Anulación autorizada". Ruta: #direccion/retiros-traslados (acepta ?codigo=TR-018).
 */
export default function RetirosTraslados() {
  const filas = casos.usar().filter(caso => caso.bandeja === 'retiros')
  const [abierta, setAbierta] = useState<string | null>(null)
  const [aviso, setAviso] = useState<VentanaRetiro['aviso'] | null>(null)

  useEffect(() => {
    const codigo = parametrosDireccion().codigo
    if (codigo && VENTANAS[codigo]) setAbierta(codigo)
  }, [])

  const confirmar = (codigo: string) => {
    const ventana = VENTANAS[codigo]
    casos.guardar(actual => actual.map(caso => caso.codigo === codigo ? { ...caso, estado: ventana.estado } : caso))
    setAviso(ventana.aviso)
    setAbierta(null)
  }
  const ventana = abierta ? VENTANAS[abierta] : null

  return <>
    <EncabezadoDireccion titulo="Retiros y traslados" subtitulo="Autorizaciones y actuaciones oficiales derivadas a Dirección" />
    {aviso && <AvisoDireccion tono="exito" titulo={aviso.titulo}>{aviso.texto}</AvisoDireccion>}
    <TarjetaDireccion titulo="Trámites remitidos por Subdirección" descripcion="Registra la decisión y la referencia de SIAGIE o UGEL si corresponde.">
      <TablaDireccion<CasoDireccion> etiqueta="Trámites remitidos por Subdirección" filas={filas} clave={caso => caso.codigo} columnas={[
        { titulo: 'Código', ancho: 150, fuerte: true, celda: caso => caso.codigo },
        { titulo: 'Caso', ancho: 385, celda: caso => caso.caso },
        { titulo: 'Grado', ancho: 130, celda: caso => caso.grado },
        { titulo: 'Estado', ancho: 255, celda: caso => <InsigniaDireccion tono={tonoRetiros(caso.estado)}>{caso.estado}</InsigniaDireccion> },
        { titulo: 'Acción', celda: caso => <button type="button" className="m3d-accion-tabla" onClick={() => setAbierta(caso.codigo)}>{caso.accion}</button> },
      ]} />
    </TarjetaDireccion>

    {abierta && ventana && <ModalDireccion titulo={ventana.titulo} descripcion={ventana.descripcion} onCerrar={() => setAbierta(null)}
      acciones={<>
        <BotonDireccion variante="secundario" onClick={() => setAbierta(null)}>Cancelar</BotonDireccion>
        <BotonDireccion className={ventana.peligro ? 'm3d-ret-boton-peligro' : undefined} onClick={() => confirmar(abierta)}>{ventana.boton}</BotonDireccion>
      </>}>
      {ventana.campos.map(([etiqueta, valor]) => <CampoModal key={etiqueta} etiqueta={etiqueta}>{valor}</CampoModal>)}
    </ModalDireccion>}
  </>
}
