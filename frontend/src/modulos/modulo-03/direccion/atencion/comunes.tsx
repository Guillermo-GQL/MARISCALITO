import type { ReactNode } from 'react'
import { InsigniaDireccion, type ColumnaDireccion } from '../base/componentes'
import type { CasoDireccion, TonoEstado } from '../base/datos'

/** Tono de la insignia según el texto del estado (colores de los frames 05 y 08 del Director). */
export function tonoEstadoAtencion(estado: string): TonoEstado {
  if (/^(Autorizad[oa]|Formalizada|Verificado)$/.test(estado)) return 'exito'
  if (estado === 'Denegado') return 'error'
  if (/^(En revisión|En seguimiento|Acceso restringido)$/.test(estado)) return 'info'
  return 'aviso'
}

/**
 * Campo de solo lectura de las ventanas, igual a `CampoModal` de la base, con fondo de color opcional.
 * Figma: "Seguridad y apoyos" en verde (Ventana · Evaluar cupo adicional).
 */
export function CampoAtencion({ etiqueta, tono, children }: { etiqueta: string; tono?: 'exito' | 'aviso'; children: ReactNode }) {
  return <div className="m3d-campo">
    <p className="m3d-campo-etiqueta">{etiqueta}</p>
    <p className={'m3d-campo-valor' + (tono ? ' m3d-ate-campo-' + tono : '')}>{children}</p>
  </div>
}

/** Columnas comunes de las bandejas (Código, Caso, Grado, Estado, Acción). Anchos tomados de los frames. */
export function columnasBandeja(tituloCaso: string, tituloGrado: string, accion: (caso: CasoDireccion) => void): ColumnaDireccion<CasoDireccion>[] {
  return [
    { titulo: 'Código', ancho: 150, fuerte: true, celda: caso => caso.codigo },
    { titulo: tituloCaso, ancho: 385, celda: caso => caso.caso },
    { titulo: tituloGrado, ancho: 130, celda: caso => caso.grado },
    { titulo: 'Estado', ancho: 255, celda: caso => <InsigniaDireccion tono={tonoEstadoAtencion(caso.estado)}>{caso.estado}</InsigniaDireccion> },
    { titulo: 'Acción', celda: caso => <button type="button" className="m3d-accion-tabla" onClick={() => accion(caso)}>{caso.accion}</button> },
  ]
}
