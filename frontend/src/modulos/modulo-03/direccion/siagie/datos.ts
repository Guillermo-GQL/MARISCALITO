import type { TonoEstado } from '../base/datos'

/**
 * Textos de "06 · Gestión SIAGIE" y sus estados. En Figma, MAT-2027-006 muestra un aviso de color
 * y MAT-105 cambia el subtítulo de la pantalla (frames "Gestión SIAGIE · MAT-105 ...").
 */
export type GestionSiagie = 'incidencia' | 'observacion' | 'resultado'

export const SUBTITULO_SIAGIE = 'Registro manual del resultado de la gestión realizada en el portal oficial'

export type MensajeSiagie = { aviso: { tono: TonoEstado; titulo: string; texto: string } } | { subtitulo: string }

export const MENSAJES_SIAGIE: Record<string, Record<GestionSiagie, MensajeSiagie>> = {
  'MAT-2027-006': {
    incidencia: { aviso: { tono: 'aviso', titulo: 'Incidencia registrada', texto: 'MAT-2027-006 continúa pendiente en SIAGIE. Se conserva la matrícula local y se avisa a Subdirección.' } },
    observacion: { aviso: { tono: 'aviso', titulo: 'Observación registrada', texto: 'MAT-2027-006 figura con observaciones; la matrícula local sigue formalizada.' } },
    resultado: { aviso: { tono: 'exito', titulo: 'Resultado SIAGIE registrado', texto: 'La matrícula MAT-2027-006 figura como verificada.' } },
  },
  'MAT-105': {
    incidencia: { subtitulo: 'MAT-105 · Incidencia registrada. El estado oficial sigue pendiente.' },
    observacion: { subtitulo: 'MAT-105 · Observación oficial registrada. La matrícula local sigue formalizada.' },
    resultado: { subtitulo: 'MAT-105 · Resultado oficial verificado y registrado por Dirección.' },
  },
}

/** Figma: en MAT-105 la acción pasa a "Ver historial" tras registrar el resultado; MAT-2027-006 conserva "Ver expediente". */
export const CAMBIA_A_HISTORIAL = ['MAT-105']

/** Figma: "Ventana · Historial de gestiones SIAGIE". */
export const HISTORIAL_GESTIONES = [
  { etiqueta: '03/02/2027 · MAT-106', detalle: 'Verificado · Dirección · Referencia SIAGIE-EJ-106.' },
  { etiqueta: '02/02/2027 · MAT-2027-006', detalle: 'Expediente remitido a Dirección · Estado oficial pendiente.' },
]

/** Figma: "Historial SIAGIE · MAT-105". MAT-106 usa su fila del historial de gestiones. */
export const HISTORIAL_POR_MATRICULA: Record<string, { etiqueta: string; detalle: string }[]> = {
  'MAT-105': [
    { etiqueta: '02/02/2027 · MAT-105', detalle: 'Formalizada en Mariscalito, con expediente remitido a Dirección.' },
    { etiqueta: '04/02/2027 · MAT-105', detalle: 'Dirección verifica en el portal oficial y conserva su resultado por separado.' },
  ],
  'MAT-106': [HISTORIAL_GESTIONES[0]],
  'MAT-2027-006': [HISTORIAL_GESTIONES[1]],
}

/** "MAT-2027-006" → "SIAGIE-EJ-006" (referencias de ejemplo de las ventanas). */
export const referenciaSiagie = (codigo: string) => 'SIAGIE-EJ-' + codigo.slice(-3)

/** Fecha de formalización local de las ventanas "Expediente oficial". */
export const FECHA_FORMALIZACION = '02/02/2027'
export const FECHA_GESTION = '04/02/2027'
export const RESPONSABLE_GESTION = 'Dirección de secundaria'
/** Enlace del botón "Abrir portal SIAGIE" (portal oficial del Minedu, fuera del prototipo). */
export const URL_PORTAL_SIAGIE = 'https://siagie.minedu.gob.pe/'
