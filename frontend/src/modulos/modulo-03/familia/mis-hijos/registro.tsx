import type { RegistroFamilia } from '../base/rutas'
import HijosVinculados from './HijosVinculados'
import FichaEstudiante from './FichaEstudiante'
import VincularEstudiante from './VincularEstudiante'
import VinculacionPendiente from './VinculacionPendiente'
import CorregirVinculacion from './CorregirVinculacion'

/** Registro de "Mis hijos" (entregable M3-06). */
export const registro: RegistroFamilia = {
  entregable: 'M3-06',
  rutas: {
    hijos: { vista: HijosVinculados },
    'hijos/ficha': { vista: FichaEstudiante },
    vincular: { vista: VincularEstudiante },
    'vincular/pendiente': { vista: VinculacionPendiente },
    'vincular/corregir': { vista: CorregirVinculacion },
  },
}
