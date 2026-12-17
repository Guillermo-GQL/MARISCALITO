import type { RegistroDireccion } from '../base/rutas'
import Planificacion from './Planificacion'

/** Registro de la pantalla de planificación (parte del entregable M3-01). */
export const registro: RegistroDireccion = {
  entregable: 'M3-01',
  rutas: {
    planificacion: { vista: Planificacion },
  },
}
