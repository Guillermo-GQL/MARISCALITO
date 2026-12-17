import type { RegistroDireccion } from '../base/rutas'
import ConsultasReportes from './ConsultasReportes'
import RetirosTraslados from './RetirosTraslados'

/** Registro del entregable M3-05 · Retiros, traslados y reportes (Álvaro). */
export const registro: RegistroDireccion = {
  entregable: 'M3-05',
  rutas: {
    'retiros-traslados': { vista: RetirosTraslados },
    reportes: { vista: ConsultasReportes },
  },
}
