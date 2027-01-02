import type { RegistroEntregable } from '../base/rutas'
import CatalogoCursos from './CatalogoCursos'
import PlanCurricular from '../plan-curricular/PlanCurricular'

const rutaCatalogo = 'Gestión académica / Cursos / Catálogo de cursos'

export const { entregable, rutas }: RegistroEntregable = {
  entregable: 'M2-05',
  rutas: {
    cursos: { vista: CatalogoCursos, barra: { tipo: 'simple', texto: rutaCatalogo } },
    'cursos/nuevo': { vista: CatalogoCursos, titulo: 'Nuevo curso', padre: 'cursos',
      barra: { tipo: 'simple', texto: rutaCatalogo } },
    'cursos/editar': { vista: CatalogoCursos, titulo: 'Editar curso', padre: 'cursos',
      barra: { tipo: 'simple', texto: rutaCatalogo } },
    'plan-curricular': { vista: PlanCurricular, barra: { tipo: 'simple', texto: 'Gestión académica / Cursos / Cursos por periodo y grado' } },
  },
}

