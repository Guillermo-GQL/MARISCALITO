import type { RegistroEntregable } from '../base/rutas'
import Asignaciones, { ValidacionCarga } from './Asignaciones'
export const registro:RegistroEntregable={entregable:'M2-08',rutas:{
  asignaciones:{vista:Asignaciones,barra:{tipo:'panel',ruta:'Gestión académica / Docentes / Asignación de cursos'}},
  'asignaciones/validacion':{vista:ValidacionCarga,titulo:'Validación de carga docente',padre:'asignaciones',barra:{tipo:'panel',ruta:'Gestión académica / Docentes / Asignación de cursos / Validación'}},
}}
export const {entregable,rutas}=registro
