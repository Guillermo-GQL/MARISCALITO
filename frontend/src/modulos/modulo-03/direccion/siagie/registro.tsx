import type { RegistroDireccion } from '../base/rutas'
import GestionSiagie from './GestionSiagie'

/** Registro del entregable M3-04 · Gestión SIAGIE (Álvaro). */
export const registro: RegistroDireccion = {
  entregable: 'M3-04',
  rutas: {
    siagie: { vista: GestionSiagie },
  },
}
