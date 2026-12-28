import { aulas, crearAlmacen, periodos, secciones, type Seccion } from '../base/datos'

export type EstadoFisico = 'Operativo' | 'En mantenimiento' | 'Inactivo'
export interface Pabellon { id: string; codigo: string; nombre: string; estado: EstadoFisico; descripcion: string }
export interface Piso { id: string; pabellonId: string; codigo: string; nombre: string; estado: EstadoFisico; descripcion: string }
export const pabellones = crearAlmacen<Pabellon[]>([
  { id:'PAB-A', codigo:'PAB-A', nombre:'Pabellón A', estado:'Operativo', descripcion:'' },
  { id:'PAB-B', codigo:'PAB-B', nombre:'Pabellón B', estado:'Operativo', descripcion:'' },
])
export const pisos = crearAlmacen<Piso[]>([
  ...[1,2,3,4,5].map(n => ({ id:'A-P'+n, pabellonId:'PAB-A', codigo:'P'+n,nombre:'Piso '+n,estado:'Operativo' as const,descripcion:'' })),
  { id:'B-P1',pabellonId:'PAB-B',codigo:'P1',nombre:'Piso 1',estado:'Operativo',descripcion:'' },
])
export const ubicaciones = crearAlmacen<Record<string,string>>(Object.fromEntries(aulas.leer().map(a => [a.id, a.codigo.startsWith('LAB') ? 'B-P1' : 'A-P'+(a.codigo.match(/A-(\d)/)?.[1] ?? '1')])))
export function ubicacionDe(aulaId:string) {
  const piso = pisos.leer().find(p=>p.id===ubicaciones.leer()[aulaId])
  return { piso, pabellon:pabellones.leer().find(p=>p.id===piso?.pabellonId) }
}
export function ubicacionOperativa(pisoId:string) {
  const piso = pisos.leer().find(p=>p.id===pisoId)
  return !!piso && piso.estado==='Operativo' && pabellones.leer().some(p=>p.id===piso.pabellonId&&p.estado==='Operativo')
}
export const maximoDe = (s:Seccion) => s.maximoAutorizado ?? aulas.leer().find(a=>a.id===s.aulaId)?.aforo ?? 0
export const cambiosCapacidad = crearAlmacen<{seccionId:string;periodoId:string;antes:number;despues:number;motivo:string;referencia:string;responsable:string;fecha:string}[]>([])
export function ajustarCapacidad(seccionId:string, periodoId:string, maximo:number, motivo:string, referencia:string, responsable:string) {
  const s=secciones.leer().find(x=>x.id===seccionId&&x.periodoId===periodoId)
  const a=aulas.leer().find(x=>x.id===s?.aulaId)
  if(!s||!a||!a.aforoAprobado||a.estado!=='Activo'||!periodos.leer().some(p=>p.id===periodoId&&p.estado!=='Cerrado')||s.estado==='Inactiva') return 'Sección, aula o periodo no disponibles.'
  if(!Number.isInteger(maximo)||maximo<1||maximo<(s.matriculados??0)||maximo<(s.reserva??0)||maximo>a.aforo) return 'El máximo debe ser entero positivo, no menor que la matrícula o reserva ni superior al aforo acreditado.'
  if(maximo>maximoDe(s)&&![motivo,referencia,responsable].every(v=>v.trim())) return 'El aumento requiere motivo, autorización de Dirección y responsable.'
  if(maximo===maximoDe(s)) return null
  cambiosCapacidad.guardar(xs=>[...xs,{seccionId,periodoId,antes:maximoDe(s),despues:maximo,motivo,referencia,responsable,fecha:new Date().toISOString()}])
  secciones.guardar(xs=>xs.map(x=>x.id===seccionId&&x.periodoId===periodoId?{...x,maximoAutorizado:maximo}:x))
  return null
}
