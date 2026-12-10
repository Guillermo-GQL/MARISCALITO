import type { RegistroEntregable } from '../base/rutas'
import { ConsultaPorDocente, HorarioPorDocente, MiCarga } from './ConsultaDocente'

export const { entregable, rutas }: RegistroEntregable = {
  entregable: 'M2-13',
  rutas: {
    'consulta-docente': {
      vista: ConsultaPorDocente,
      barra: { tipo: 'simple', texto: 'Gestión académica / Consultas y Reportes / Consulta por docente' },
    },
    'horario-docente': {
      vista: HorarioPorDocente,
      barra: { tipo: 'simple', texto: 'Gestión académica / Consultas y Reportes / Horario por docente' },
    },
    'mi-carga': {
      vista: MiCarga,
      perfiles: ['docente'],
      barra: { tipo: 'simple', texto: 'Gestión académica / Mi carga y horario' },
    },
  },
}
