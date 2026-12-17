import type { RegistroFamilia } from '../base/rutas'
import DetalleTramite from './DetalleTramite'
import HistorialTramite from './HistorialTramite'
import MisTramites from './MisTramites'

/** Registro del entregable M3-08 · Mis trámites (Álvaro). "tramites/historial" es una ruta nueva bajo "Mis trámites". */
export const registro: RegistroFamilia = {
  entregable: 'M3-08',
  rutas: {
    tramites: { vista: MisTramites },
    'tramites/detalle': { vista: DetalleTramite },
    'tramites/historial': { vista: HistorialTramite, titulo: 'Historial del trámite', padre: 'tramites' },
  },
}
