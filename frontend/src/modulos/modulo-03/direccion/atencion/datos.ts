import type { TonoEstado } from '../base/datos'

/** Avisos que muestran los estados de Figma de "05 · Atención excepcional" y "08 · Validación académica". */
export type AvisoAtencion = 'cupo-autorizado' | 'cupo-denegado' | 'ampliacion-autorizada' | 'fuera-de-plazo' | 'devuelta-a-revision'

export const AVISOS_ATENCION: Record<AvisoAtencion, { tono: TonoEstado; titulo: string; texto: string }> = {
  'cupo-autorizado': { tono: 'exito', titulo: 'Cupo adicional autorizado', texto: 'La oferta se actualiza dentro del aforo acreditado. Subdirección registra la asignación y comunica la decisión.' },
  'cupo-denegado': { tono: 'aviso', titulo: 'Cupo adicional denegado', texto: 'La solicitud sigue en espera. Subdirección comunica la decisión y las alternativas.' },
  'ampliacion-autorizada': { tono: 'exito', titulo: 'Ampliación autorizada', texto: 'Las fechas autorizadas se registraron en el calendario de matrícula. Subdirección comunicará el cambio.' },
  'fuera-de-plazo': { tono: 'exito', titulo: 'Atención fuera de plazo autorizada', texto: 'La solicitud vuelve a revisión con su plazo y antecedentes registrados.' },
  'devuelta-a-revision': { tono: 'exito', titulo: 'Solicitud devuelta a revisión', texto: 'La decisión individual quedó registrada con motivo y responsable.' },
}

/** Figma: "Ventana · Historial de decisiones". */
export const HISTORIAL_DECISIONES = [
  { etiqueta: '04/02/2027 · EX-027', detalle: 'Solicitud de cupo adicional remitida a Dirección.' },
  { etiqueta: '04/02/2027 · EX-031', detalle: 'Solicitud de ampliación recibida.' },
]

/** Figma: aviso de "Validación académica · Actuación registrada". */
export const AVISO_ACTUACION = {
  titulo: 'Actuación registrada',
  texto: 'La actuación del expediente conserva su historial y pasa al seguimiento de Subdirección.',
}
