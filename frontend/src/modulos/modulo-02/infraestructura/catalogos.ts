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
export interface EvidenciaCapacidad {
  fechaAutorizacion: string
  seguridad: boolean
  accesibilidad: boolean
  mobiliario: boolean
}
export const evidenciaVacia = (): EvidenciaCapacidad => ({fechaAutorizacion:'', seguridad:false, accesibilidad:false, mobiliario:false})
export function validarIncrementoCapacidad(antes:number, nuevo:number, motivo:string, referencia:string, responsable:string, evidencia?:EvidenciaCapacidad): string | null {
  if (nuevo <= antes) return null
  if (![motivo,referencia,responsable].every(v=>v.trim())) return 'El aumento requiere motivo, autorización de Dirección y responsable.'
  const fecha = evidencia?.fechaAutorizacion ?? ''
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha) || !Number.isFinite(Date.parse(fecha)) ||
      new Date(fecha).toISOString().slice(0,10) !== fecha) return 'Registra una fecha de autorización válida.'
  if (!evidencia?.seguridad || !evidencia.accesibilidad || !evidencia.mobiliario) return 'Completa las tres verificaciones obligatorias antes de incrementar el máximo.'
  return null
}
export const cambiosCapacidad = crearAlmacen<{seccionId:string;periodoId:string;antes:number;despues:number;motivo:string;referencia:string;responsable:string;fecha:string;evidencia?:EvidenciaCapacidad}[]>([])
export function ajustarCapacidad(seccionId:string, periodoId:string, maximo:number, motivo:string, referencia:string, responsable:string, evidencia?:EvidenciaCapacidad) {
  const s=secciones.leer().find(x=>x.id===seccionId&&x.periodoId===periodoId)
  const a=aulas.leer().find(x=>x.id===s?.aulaId)
  if(!s||!a||!a.aforoAprobado||a.estado!=='Activo'||!ubicacionOperativa(ubicaciones.leer()[a.id])||!periodos.leer().some(p=>p.id===periodoId&&p.estado!=='Cerrado')||s.estado==='Inactiva') return 'Sección, aula o periodo no disponibles.'
  if(!Number.isInteger(maximo)||maximo<1||maximo<(s.matriculados??0)||maximo<(s.reserva??0)||maximo>a.aforo) return 'El máximo debe ser entero positivo, no menor que la matrícula o reserva ni superior al aforo acreditado.'
  if(maximo>maximoDe(s)&&s.matriculados===undefined) return 'No se conoce la matrícula de M3. Verifica el dato antes de incrementar el máximo.'
  const error = validarIncrementoCapacidad(maximoDe(s),maximo,motivo,referencia,responsable,evidencia)
  if(error) return error
  if(maximo===maximoDe(s)) return null
  cambiosCapacidad.guardar(xs=>[...xs,{seccionId,periodoId,antes:maximoDe(s),despues:maximo,motivo,referencia,responsable,fecha:new Date().toISOString(),...(evidencia ? {evidencia:{...evidencia}} : {})}])
  secciones.guardar(xs=>xs.map(x=>x.id===seccionId&&x.periodoId===periodoId?{...x,maximoAutorizado:maximo}:x))
  return null
}

