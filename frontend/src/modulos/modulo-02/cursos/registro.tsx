import type { RegistroEntregable } from '../base/rutas'
import CatalogoCursos from './CatalogoCursos'
import FormularioCurso from './FormularioCurso'
import PlanCurricular from '../plan-curricular/PlanCurricular'

const rutaCatalogo = 'Gestión académica / Cursos / Catálogo de cursos'

export const { entregable, rutas }: RegistroEntregable = {
  entregable: 'M2-05',
  rutas: {
    cursos: { vista: CatalogoCursos, barra: { tipo: 'simple', texto: rutaCatalogo } },
    'cursos/nuevo': { vista: FormularioCurso, titulo: 'Nuevo curso', padre: 'cursos',
      barra: { tipo: 'simple', texto: rutaCatalogo + ' / Nuevo curso', avatar: true } },
    'cursos/editar': { vista: FormularioCurso, titulo: 'Editar curso', padre: 'cursos',
      barra: { tipo: 'simple', texto: rutaCatalogo + ' / Editar curso', avatar: true } },
    'plan-curricular': { vista: PlanCurricular, barra: { tipo: 'simple', texto: 'Gestión académica / Cursos / Cursos por periodo y grado' } },
  },
}
