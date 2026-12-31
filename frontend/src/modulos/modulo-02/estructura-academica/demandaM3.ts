import { crearAlmacen, type Seccion } from '../base/datos'

/** Contrato de lectura para M3. Datos exclusivamente ficticios, aún sin API. */
export interface SolicitudM3 {
  id: string
  estudianteId: string
  periodoId: string
  gradoId: string
  seccionId: string
  estado: 'En espera' | 'Atendida' | 'Retirada'
}
const demo = Array.from({length:8},(_,i):SolicitudM3=>({
  id:'SOL-DEMO-'+(i+1), estudianteId:'EST-DEMO-'+(i+1), periodoId:'P2026',
  gradoId:'SEC-2', seccionId:'2B', estado:'En espera',
}))
export const demandaM3 = crearAlmacen<SolicitudM3[]>([...demo,{...demo[0],id:'SOL-DEMO-9'}])
export const demandaConsumida = crearAlmacen<Record<string,string>>({})
const clave = (r:SolicitudM3) => r.periodoId+'|'+r.estudianteId.trim().toUpperCase()

export function solicitudesPara(s:Seccion, registros=demandaM3.leer()) {
  const unicas=new Map<string,SolicitudM3>()
  for(const r of registros){
    if(!r.estudianteId.trim()||r.estado!=='En espera'||r.periodoId!==s.periodoId||r.gradoId!==s.gradoId)continue
    const k=clave(r)
    if(!demandaConsumida.leer()[k]&&!unicas.has(k))unicas.set(k,r)
  }
  return [...unicas.values()].filter(r=>r.seccionId===s.id)
}
export function reservarDemanda(s:Seccion){
  const registros=solicitudesPara(s)
  demandaConsumida.guardar(xs=>({...xs,...Object.fromEntries(registros.map(r=>[clave(r),s.id]))}))
  return registros.length
}
