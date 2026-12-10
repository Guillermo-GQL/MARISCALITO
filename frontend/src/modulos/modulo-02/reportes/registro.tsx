import type { RegistroEntregable } from '../base/rutas'
import { ConsultaSecciones, ResumenAcademico } from './ReporteSecciones'

/** Registro del entregable M2-12 · Consultas y reportes académicos. AppM2 lo reúne solo (ver README del módulo). */
export const registro: RegistroEntregable = {
  entregable: 'M2-12',
  rutas: {
    'reportes/secciones': { vista: ConsultaSecciones, barra: { tipo: 'simple', texto: 'Gestión académica / Consultas y Reportes / Consulta de secciones' } },
    'reportes/resumen': { vista: ResumenAcademico, barra: { tipo: 'simple', texto: 'Gestión académica / Consultas y Reportes / Resumen académico' } },
  },
}

export const { entregable, rutas } = registro
