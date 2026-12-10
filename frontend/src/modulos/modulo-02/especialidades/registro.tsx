import type { RegistroEntregable } from '../base/rutas'
import Especialidades from './Especialidades'

export const { entregable, rutas }: RegistroEntregable = {
  entregable: 'M2-06',
  rutas: {
    especialidades: {
      vista: Especialidades, barra: { tipo: 'simple', texto: 'Docentes / Especialidades' },
    },
    'especialidades/relacionar': {
      vista: Especialidades, titulo: 'Relacionar curso del catálogo', padre: 'especialidades',
      barra: { tipo: 'simple', texto: 'Gestión académica / Docentes / Especialidades / Relacionar curso', avatar: true },
    },
  },
}
