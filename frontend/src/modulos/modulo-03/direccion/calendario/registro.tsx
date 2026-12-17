import type { RegistroDireccion } from '../base/rutas'
import { CalendarioMatricula, VacantesSecciones } from './CalendarioVacantes'

export const registro: RegistroDireccion = {
  entregable: 'M3-02',
  rutas: {
    calendario: { vista: CalendarioMatricula },
    vacantes: { vista: VacantesSecciones },
  },
}
