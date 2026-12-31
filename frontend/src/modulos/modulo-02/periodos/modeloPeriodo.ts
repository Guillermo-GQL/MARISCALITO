import { periodos, grados, TURNOS, type EstadoPeriodo } from '../base/datos'
import { detallesPeriodo, ORGANIZACIONES, aIso, esFecha, type DetallePeriodo } from './datos'
import { errorFechasEscolares } from './reglasFechas'

export interface DatosPeriodo { anio: number; nombre: string; estado: EstadoPeriodo; inicio: string; fin: string; detalle: DetallePeriodo }
export type TabPeriodo = 'Datos generales'|'Calendario'|'Turnos y grados'|'Feriados'|'Aprobación'
export const ESTADOS: EstadoPeriodo[] = ['Programado','Vigente','Cerrado']
export function validarPeriodo(d: DatosPeriodo, id?: string): {tab:TabPeriodo;mensaje:string}|null {
  const fallo=(tab:TabPeriodo,mensaje:string)=>({tab,mensaje})
  const lista=periodos.leer(), anterior=lista.find(p=>p.id===id)
  if(id&&(!anterior||anterior.estado==='Cerrado'||anterior.anio!==d.anio))return fallo('Datos generales','El año no se modifica y los periodos cerrados son de solo consulta.')
  if(!Number.isInteger(d.anio)||d.anio<1000||d.anio>9999||lista.some(p=>p.id!==id&&p.anio===d.anio)||d.nombre.trim().length<5||d.nombre.trim().length>100)return fallo('Datos generales','El año debe ser único y el nombre debe tener entre 5 y 100 caracteres.')
  if(!ESTADOS.includes(d.estado)||(!id&&d.estado!=='Programado'))return fallo('Datos generales','El nuevo periodo debe iniciar en estado Programado.')
  if(d.estado==='Vigente'&&lista.some(p=>p.id!==id&&p.estado==='Vigente'))return fallo('Datos generales','Solo puede existir un periodo vigente. Cierra el anterior antes de activar otro.')
  const fechas=errorFechasEscolares(d.anio,d.inicio,d.fin)
  if(fechas)return fallo('Calendario',fechas)
  const detalle=d.detalle, etapas=detalle.organizacion.startsWith('Bimestres')?detalle.bimestres:detalle.trimestres
  if(!ORGANIZACIONES.includes(detalle.organizacion)||etapas.length!==(detalle.organizacion.startsWith('Bimestres')?4:3))return fallo('Calendario','La cantidad de etapas debe corresponder a la organización elegida.')
  let previo=''
  for(const e of etapas){const i=aIso(e.inicio),f=aIso(e.fin);if(errorFechasEscolares(d.anio,e.inicio,e.fin)||i<aIso(d.inicio)||f>aIso(d.fin)||(previo&&i<=previo))return fallo('Calendario','Las etapas deben estar dentro del periodo, sin superposición y con fecha final posterior: '+e.nombre+'.');previo=f}
  const activos=grados.leer().filter(g=>g.estado==='Activo'&&g.nivelId==='SEC')
  if(!detalle.turnoIds?.some(t=>TURNOS.some(x=>x===t))||!detalle.gradoIds?.some(id=>activos.some(g=>g.id===id)))return fallo('Turnos y grados','Selecciona al menos un turno y un grado habilitados.')
  const feriados=detalle.feriados??[]
  if(feriados.some(f=>!esFecha(f.fecha.split('-').reverse().join('/'))||!f.descripcion.trim()||f.fecha<aIso(d.inicio)||f.fecha>aIso(d.fin))||new Set(feriados.map(f=>f.fecha)).size!==feriados.length)return fallo('Feriados','Los feriados requieren fecha única dentro del periodo y descripción.')
  if(d.estado==='Vigente'||detalle.aprobacion==='Aprobada por Dirección · Secundaria'){
    if(!['MINEDU','DRE','UGEL','ADECUACIÓN DEL COLEGIO'].includes(detalle.entidad)||!detalle.documento.trim()||detalle.documento==='Sin documento'||detalle.documento.length>150||!esFecha(detalle.fechaDocumento))return fallo('Aprobación','Registra fuente, documento y fecha válidos.')
    if(detalle.aprobacion!=='Aprobada por Dirección · Secundaria'||!detalle.acta.trim()||detalle.acta==='Sin constancia'||detalle.acta.length>150||!esFecha(detalle.fechaAprobacion)||detalle.adecuaciones==='Adecuaciones pendientes de aprobación')return fallo('Aprobación','Registra la aprobación documentada de Dirección.')
  }
  return null
}
export function guardarEdicionPeriodo(id:string,d:DatosPeriodo):string|undefined {
  const error=validarPeriodo(d,id)
  if(error)return error.mensaje
  detallesPeriodo.guardar(xs=>({...xs,[id]:d.detalle}))
  periodos.guardar(xs=>xs.map(p=>p.id===id?{...p,nombre:d.nombre.trim(),estado:d.estado,fechaInicio:aIso(d.inicio),fechaFin:aIso(d.fin),actualizado:new Date().toLocaleDateString('es-PE')}:p))
}
