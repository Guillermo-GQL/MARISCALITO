import type { ReactNode } from 'react'
import type { TonoEstado } from '../base/datos'

/** Tono de las insignias de "07 · Retiros y traslados" y sus estados. */
export function tonoRetiros(estado: string): TonoEstado {
  if (/^Autorizad[oa]$/.test(estado)) return 'exito'
  if (estado === 'Gestión oficial' || estado === 'Registrado') return 'info'
  return 'aviso'
}

/** Fila de botones bajo el título o la tabla. */
export const AccionesRetiros = ({ children }: { children: ReactNode }) => <div className="m3d-ret-acciones">{children}</div>
