import type { RegistroEntregable } from '../base/rutas'
import PeriodoLectivo from './PeriodoLectivo'
import ListadoPeriodos from './ListadoPeriodos'

/** Registro del entregable M2-02 · Periodo lectivo y calendario. AppM2 lo reúne solo (ver README del módulo). */
export const registro: RegistroEntregable = {
  entregable: 'M2-02',
  rutas: {
    periodos: { vista: ListadoPeriodos, barra: { tipo: 'simple', texto: 'Gestión académica / Periodo lectivo / Periodos lectivos' } },
    'periodos/calendario': { vista: PeriodoLectivo, barra: { tipo: 'simple', texto: 'Gestión académica / Periodo lectivo / Calendario escolar' } },
  },
}

export const { entregable, rutas } = registro
