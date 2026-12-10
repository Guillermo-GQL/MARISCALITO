import type { RegistroEntregable } from '../base/rutas'
import Infraestructura from './Infraestructura'

/** Registro del entregable M2-04 · Infraestructura. */
export const registro: RegistroEntregable = {
  entregable: 'M2-04',
  rutas: {
    infraestructura: { vista: Infraestructura, barra: { tipo: 'panel', ruta: 'Gestión académica / Infraestructura' } },
  },
}

export const { entregable, rutas } = registro
