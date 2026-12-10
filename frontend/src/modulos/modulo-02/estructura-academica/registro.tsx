import type { RegistroEntregable } from '../base/rutas'
import NivelesGrados from './NivelesGrados'
import Secciones from './Secciones'
import RevisionApertura from './RevisionApertura'

/** Registro del entregable M2-03 · Estructura académica: Niveles y grados + Secciones y apertura. */
export const registro: RegistroEntregable = {
  entregable: 'M2-03',
  rutas: {
    'niveles-grados': { vista: NivelesGrados },
    secciones: { vista: Secciones },
    'secciones/revision': {
      vista: RevisionApertura, titulo: 'Revisión de apertura', padre: 'secciones',
      barra: { tipo: 'panel', ruta: 'Gestión académica / Niveles, grados y secciones / Revisión de apertura' },
    },
  },
}

export const { entregable, rutas } = registro
