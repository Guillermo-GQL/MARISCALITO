import type { RegistroEntregable } from '../base/rutas'
import Infraestructura from './Infraestructura'
import { DetalleAula } from './DetalleAula'
import { Pabellones, Pisos } from './CatalogosFisicos'

/** Registro del entregable M2-04 · Infraestructura. */
export const registro: RegistroEntregable = {
  entregable: 'M2-04',
  rutas: {
    'infraestructura/pabellones': {vista:Pabellones, barra:{tipo:'panel',ruta:'Gestión académica / Infraestructura / Pabellones'}},
    'infraestructura/pisos': {vista:Pisos, barra:{tipo:'panel',ruta:'Gestión académica / Infraestructura / Pisos'}},
    'infraestructura/detalle': {vista:DetalleAula, padre:'infraestructura', titulo:'Detalle de aula', barra:{tipo:'simple',texto:'Gestión académica / Infraestructura / Aulas / Detalle'}},
    infraestructura: { vista: Infraestructura, barra: { tipo: 'panel', ruta: 'Gestión académica / Infraestructura' } },
  },
}

export const { entregable, rutas } = registro

