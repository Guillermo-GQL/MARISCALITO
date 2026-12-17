import { useEffect, useState, type ReactNode } from 'react'
import { AvisoDireccion, BotonDireccion, CampoModal, EncabezadoDireccion, ModalDireccion, TablaDireccion, TarjetaDireccion } from '../base/componentes'
import { casos, type CasoDireccion } from '../base/datos'
import { parametrosDireccion } from '../base/rutas'
import { columnasBandeja } from './comunes'
import { AVISO_ACTUACION } from './datos'
import './atencion.css'

interface VentanaValidacion { titulo: string; descripcion: string; boton: string; campos: [string, ReactNode][] }

/** Figma: "Ventana · Evaluación de ubicación", "· Validar situación académica", "· Coordinar vacante y apoyos" y "· Verificar grado y regularización". */
const VENTANAS: Record<string, VentanaValidacion> = {
  'UB-008': {
    titulo: 'Evaluación de ubicación', descripcion: 'UB-008 · Dirección o el comité designado valida la ubicación.', boton: 'Registrar grado',
    campos: [
      ['Antecedentes', 'Reincorporación · Interrupción de un año · Convalidación revisada.'],
      ['Programación e informe', '04/02/2027 · Comité designado · Informe UB-008'],
      ['Grado autorizado', '3.º de secundaria · Acta y registro oficial por tramitar.'],
    ],
  },
  'RE-042': {
    titulo: 'Validar situación académica', descripcion: 'RE-042 · Revisa el informe docente para determinar el grado de matrícula.', boton: 'Registrar validación',
    campos: [
      ['Sustento', 'Informe docente RE-042 · Resultados por competencia.'],
      ['Resultado validado', 'Promoción · 04/02/2027'],
    ],
  },
  'AP-016': {
    titulo: 'Coordinar vacante y apoyos', descripcion: 'AP-016 · Expediente de acceso restringido.', boton: 'Registrar acuerdo',
    campos: [
      ['Situación', 'Pendiente de coordinación de apoyos.'],
      ['Acuerdo institucional', 'Verificar aula accesible y vacante reservada con Subdirección.'],
      ['Seguimiento', 'Registrar respuesta institucional en el mismo expediente.'],
    ],
  },
  'DOC-012': {
    titulo: 'Verificar grado y regularización', descripcion: 'DOC-012 · Revisión de antecedentes en SIAGIE.', boton: 'Registrar verificación',
    campos: [
      ['Grado previo', '6.º de primaria · Validación manual pendiente de registro.'],
      ['Regularización', 'Declaración jurada registrada. Revisar fecha límite según expediente.'],
    ],
  },
}

/**
 * Figma: "08 · Validación académica" y su estado "Validación académica · Actuación registrada"
 * (UB-008 pasa a "En seguimiento"). Ruta: #direccion/validacion-academica (acepta ?codigo=UB-008).
 */
export default function ValidacionAcademica() {
  const filas = casos.usar().filter(caso => caso.bandeja === 'validacion')
  const [abierta, setAbierta] = useState<string | null>(null)
  const [registrada, setRegistrada] = useState(false)

  useEffect(() => {
    const codigo = parametrosDireccion().codigo
    if (codigo && VENTANAS[codigo]) setAbierta(codigo)
  }, [])

  const registrar = (codigo: string) => {
    casos.guardar(actual => actual.map(caso => caso.codigo === codigo ? { ...caso, estado: 'En seguimiento' } : caso))
    setRegistrada(true)
    setAbierta(null)
  }
  const ventana = abierta ? VENTANAS[abierta] : null

  return <>
    <EncabezadoDireccion titulo="Validación académica" subtitulo="Antecedentes, evaluación de ubicación, recuperación y apoyos" />
    {registrada && <AvisoDireccion tono="exito" titulo={AVISO_ACTUACION.titulo}>{AVISO_ACTUACION.texto}</AvisoDireccion>}
    <TarjetaDireccion titulo="Casos para decisión institucional" descripcion="Vista de Dirección con acceso a los datos necesarios para cada caso.">
      <TablaDireccion<CasoDireccion> etiqueta="Casos para decisión institucional" filas={filas} clave={caso => caso.codigo}
        columnas={columnasBandeja('Caso', 'Grado', caso => setAbierta(caso.codigo))} />
    </TarjetaDireccion>

    {abierta && ventana && <ModalDireccion titulo={ventana.titulo} descripcion={ventana.descripcion} onCerrar={() => setAbierta(null)}
      acciones={<>
        <BotonDireccion variante="secundario" onClick={() => setAbierta(null)}>Cancelar</BotonDireccion>
        <BotonDireccion onClick={() => registrar(abierta)}>{ventana.boton}</BotonDireccion>
      </>}>
      {ventana.campos.map(([etiqueta, valor]) => <CampoModal key={etiqueta} etiqueta={etiqueta}>{valor}</CampoModal>)}
    </ModalDireccion>}
  </>
}
