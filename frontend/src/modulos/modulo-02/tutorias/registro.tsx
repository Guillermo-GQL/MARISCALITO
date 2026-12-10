import type { RegistroEntregable } from '../base/rutas'
import Tutorias from './Tutorias'

/** Registro del entregable M2-09 · Tutorías asignadas. */
export const registro: RegistroEntregable = {
  entregable: 'M2-09',
  rutas: {
    tutorias: { vista: Tutorias, barra: { tipo: 'panel', ruta: 'Docentes / Tutorías asignadas' } },
  },
}

export const { entregable, rutas } = registro
