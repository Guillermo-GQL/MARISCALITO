import type { RegistroEntregable } from '../../base/rutas'
import { Conflicto,Cambio,Historial } from './Programacion'
const ruta='Gestión académica / Niveles, grados y secciones / Horarios / '
export const registro:RegistroEntregable={entregable:'M2-11',rutas:{'horarios/programacion':{vista:Conflicto,padre:'horarios',barra:{tipo:'panel',ruta:ruta+'Validar bloque'}},'horarios/programacion/cambio':{vista:Cambio,padre:'horarios',titulo:'Cambio autorizado',barra:{tipo:'panel',ruta:ruta+'Cambio autorizado'}},'horarios/programacion/historial':{vista:Historial,padre:'horarios',titulo:'Historial',barra:{tipo:'panel',ruta:ruta+'Historial'}}}}
export const {entregable,rutas}=registro
