import {crearAlmacen,docentes,gradoPorId,grados,niveles,nombreDocente,nombreSeccion,periodos,secciones,tutorias} from '../base/datos'
import type {Docente,Seccion,Tutoria} from '../base/datos'
import {leerSesionM2} from '../base/sesion'

export const observaciones=crearAlmacen<Record<string,string>>({})
export const historialCambiosTutoria=crearAlmacen<{fecha:string;accion:'Asignación'|'Reemplazo'|'Edición'|'Finalización';antes:Tutoria|null;despues:Tutoria;responsable:string}[]>([])
export interface FormularioTutoria{periodoId:string;gradoId:string;seccionId:string;docenteId:string;observacion:string;desde?:string;hasta?:string}
export const FORMULARIO_VACIO:FormularioTutoria={periodoId:'',gradoId:'',seccionId:'',docenteId:'',observacion:''}
export const nombreCortoDocente=(d:Pick<Docente,'nombres'|'apellidos'>)=>d.nombres.split(' ')[0]+' '+d.apellidos.split(' ')[0]
export const inicialDocente=(d:Pick<Docente,'nombres'>)=>d.nombres.charAt(0).toUpperCase()
export const normalizar=(texto:string)=>texto.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim()
export const etiquetaEstado=(estado:Tutoria['estado'])=>estado==='Activo'?'Vigente':'Finalizada'
export const seccionesDisponibles=(periodoId:string,gradoId:string):Seccion[]=>secciones.leer().filter(s=>s.periodoId===periodoId&&s.gradoId===gradoId&&s.estado==='Abierta').sort((a,b)=>a.letra.localeCompare(b.letra))
export const tutorActivoDeSeccion=(periodoId:string,seccionId:string,excluirId?:string,lista=tutorias.leer())=>lista.find(t=>t.periodoId===periodoId&&t.seccionId===seccionId&&t.estado==='Activo'&&t.id!==excluirId)
export const gradosActivos=()=>grados.leer().filter(g=>g.estado==='Activo'&&niveles.leer().some(n=>n.id===g.nivelId&&n.estado==='Activo'))
export {gradoPorId}

/** Los registros antiguos sin fechas usan los límites del periodo, según la regla existente. */
export function rangoTutoria(t:Tutoria){
 const p=periodos.leer().find(p=>p.id===t.periodoId)
 return {desde:t.desde??p?.fechaInicio??'',hasta:t.hasta??p?.fechaFin??''}
}
export const fechaValida=(s:string|undefined):s is string=>{
 if(!s||!/^\d{4}-\d{2}-\d{2}$/.test(s))return false
 const d=new Date(s+'T00:00:00Z')
 return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===s
}
export const diaPrevio=(fecha:string)=>{const d=new Date(fecha+'T00:00:00Z');d.setUTCDate(d.getUTCDate()-1);return d.toISOString().slice(0,10)}
const superpone=(a:{desde:string;hasta:string},b:{desde:string;hasta:string})=>a.desde<=b.hasta&&b.desde<=a.hasta
const responsableActual=()=>leerSesionM2()?.nombre??'Sin responsable identificado'
const idNuevo=()=> 'T-'+crypto.randomUUID()

function validarContexto(f:FormularioTutoria):string|null{
 if(!f.periodoId||!f.gradoId||!f.seccionId||!f.docenteId)return 'Completa periodo, sección y docente tutor.'
 const periodo=periodos.leer().find(p=>p.id===f.periodoId)
 if(!periodo||periodo.estado==='Cerrado')return 'No se pueden asignar ni modificar tutores en un periodo cerrado o inexistente.'
 const seccion=secciones.leer().find(s=>s.id===f.seccionId&&s.periodoId===f.periodoId&&s.gradoId===f.gradoId)
 if(!seccion||!gradosActivos().some(g=>g.id===f.gradoId))return 'La sección no corresponde al periodo y grado activo elegidos.'
 if(seccion.estado!=='Abierta')return 'No se puede asignar tutor operativo a una sección no abierta.'
 if(!fechaValida(f.desde)||!fechaValida(f.hasta))return 'Ingresa fechas válidas de inicio y fin.'
 if(f.desde>f.hasta)return 'La fecha de fin no puede ser anterior al inicio.'
 if(f.desde<periodo.fechaInicio||f.hasta>periodo.fechaFin)return 'Las fechas deben estar dentro del periodo lectivo.'
 if(!docentes.leer().some(d=>d.id===f.docenteId&&d.estado==='Activo'))return 'Selecciona un docente registrado y activo.'
 return null
}
export function validarTutoria(f:FormularioTutoria,estado:Tutoria['estado']='Activo',excluirId?:string):string|null{
 const problema=validarContexto(f)
 if(problema)return problema
 if(estado!=='Activo'&&estado!=='Inactivo')return 'Estado inválido.'
 const otros=tutorias.leer().filter(t=>t.periodoId===f.periodoId&&t.seccionId===f.seccionId&&t.id!==excluirId)
 if(estado==='Activo'){
  const otro=otros.find(t=>t.estado==='Activo')
  if(otro){const d=docentes.leer().find(x=>x.id===otro.docenteId);return 'La sección ya tiene un tutor activo'+(d?' ('+nombreDocente(d)+')':'')+'. Utiliza Reemplazar.'}
 }
 if(otros.some(t=>superpone({desde:f.desde!,hasta:f.hasta!},rangoTutoria(t))))return 'Las fechas se solapan con un tramo del historial de la sección.'
 return null
}
export function validarReemplazo(id:string,f:FormularioTutoria):string|null{
 const anterior=tutorias.leer().find(t=>t.id===id)
 if(!anterior||anterior.estado!=='Activo')return 'La tutoría vigente ya no está disponible.'
 const error=validarContexto(f)
 if(error)return error
 if(anterior.periodoId!==f.periodoId||anterior.seccionId!==f.seccionId)return 'No se puede reemplazar un tutor de otra sección o periodo.'
 if(anterior.docenteId===f.docenteId)return 'Selecciona un docente distinto del tutor vigente.'
 const rango=rangoTutoria(anterior)
 if(f.desde!<=rango.desde||f.desde!>rango.hasta)return 'El reemplazo debe empezar después del inicio y dentro de la vigencia del tutor anterior.'
 return validarTutoria(f,'Activo',id)
}
export function validarEdicionTutoria(id:string,f:FormularioTutoria):string|null{
 const t=tutorias.leer().find(t=>t.id===id)
 if(!t||t.estado!=='Activo')return 'Los tramos finalizados son de solo consulta.'
 if(t.periodoId!==f.periodoId||t.seccionId!==f.seccionId||t.docenteId!==f.docenteId)return 'Para cambiar el tutor, utiliza Reemplazar; el periodo y la sección no se modifican.'
 return validarTutoria(f,'Activo',id)
}
function reflejarTutorEnSeccion(periodoId:string,seccionId:string){
 const activa=tutorActivoDeSeccion(periodoId,seccionId)
 const d=activa&&docentes.leer().find(d=>d.id===activa.docenteId)
 secciones.guardar(lista=>lista.map(s=>s.id===seccionId&&s.periodoId===periodoId?{...s,tutor:d?nombreCortoDocente(d):undefined}:s))
}
function auditar(accion:'Asignación'|'Reemplazo'|'Edición'|'Finalización',antes:Tutoria|null,despues:Tutoria){
 historialCambiosTutoria.guardar(xs=>[...xs,{fecha:new Date().toISOString(),accion,antes:antes?{...antes}:null,despues:{...despues},responsable:responsableActual()}])
}
function registrarNota(t:Tutoria){observaciones.guardar(xs=>({...xs,[t.id]:t.motivo??''}))}

export function registrarTutoria(f:FormularioTutoria){
 const error=validarTutoria(f)
 if(error)return {error,tutoria:undefined}
 const t:Tutoria={id:idNuevo(),periodoId:f.periodoId,seccionId:f.seccionId,docenteId:f.docenteId,desde:f.desde,hasta:f.hasta,estado:'Activo',tipo:'Asignación',motivo:f.observacion.trim(),responsable:responsableActual()}
 tutorias.guardar(xs=>[...xs,t]);registrarNota(t);auditar('Asignación',null,t);reflejarTutorEnSeccion(t.periodoId,t.seccionId)
 return {error:null,tutoria:t}
}
/** Mantiene la API anterior; impide guardar una ficha inválida directamente. */
export function crearTutoria(f:FormularioTutoria):Tutoria{
 const r=registrarTutoria(f)
 if(!r.tutoria)throw new Error(r.error??'No se pudo registrar la tutoría.')
 return r.tutoria
}
export function reemplazarTutoria(id:string,f:FormularioTutoria,confirmado:boolean){
 if(!confirmado)return {error:'Confirma el reemplazo y el cierre del tramo anterior.',tutoria:undefined}
 const error=validarReemplazo(id,f)
 if(error)return {error,tutoria:undefined}
 const anterior=tutorias.leer().find(t=>t.id===id)!
 const cerrado:Tutoria={...anterior,desde:rangoTutoria(anterior).desde,hasta:diaPrevio(f.desde!),estado:'Inactivo'}
 const nueva:Tutoria={id:idNuevo(),periodoId:f.periodoId,seccionId:f.seccionId,docenteId:f.docenteId,desde:f.desde,hasta:f.hasta,estado:'Activo',tipo:'Reemplazo',motivo:f.observacion.trim(),responsable:responsableActual()}
 tutorias.guardar(xs=>[...xs.map(t=>t.id===id?cerrado:t),nueva])
 registrarNota(nueva);auditar('Reemplazo',anterior,cerrado);auditar('Reemplazo',null,nueva);reflejarTutorEnSeccion(nueva.periodoId,nueva.seccionId)
 return {error:null,tutoria:nueva}
}
export function editarTutoria(id:string,f:FormularioTutoria){
 const error=validarEdicionTutoria(id,f)
 if(error)return {error,tutoria:undefined}
 const anterior=tutorias.leer().find(t=>t.id===id)!
 const nueva:Tutoria={...anterior,desde:f.desde,hasta:f.hasta,motivo:f.observacion.trim(),responsable:responsableActual()}
 tutorias.guardar(xs=>xs.map(t=>t.id===id?nueva:t));registrarNota(nueva);auditar('Edición',anterior,nueva);reflejarTutorEnSeccion(nueva.periodoId,nueva.seccionId)
 return {error:null,tutoria:nueva}
}
export function finalizarTutoria(id:string,hasta:string,confirmado:boolean){
 const t=tutorias.leer().find(t=>t.id===id)
 if(!confirmado)return 'Confirma la finalización de la tutoría.'
 if(!t||t.estado!=='Activo'||!periodos.leer().some(p=>p.id===t.periodoId&&p.estado!=='Cerrado'))return 'La tutoría no está disponible para finalizar.'
 const rango=rangoTutoria(t)
 if(!fechaValida(hasta)||hasta<rango.desde||hasta>rango.hasta)return 'Elige una fecha de cierre válida, dentro de la vigencia del tramo.'
 const nueva:Tutoria={...t,desde:rango.desde,hasta,estado:'Inactivo'}
 tutorias.guardar(xs=>xs.map(x=>x.id===id?nueva:x));auditar('Finalización',t,nueva);reflejarTutorEnSeccion(t.periodoId,t.seccionId)
 return null
}
/** API anterior para integraciones que ya la consumían. */
export function actualizarTutoria(id:string,cambios:Pick<Tutoria,'docenteId'|'estado'>,fechaCambio?:string,confirmado=false){
 const t=tutorias.leer().find(t=>t.id===id)
 if(!t)return 'La tutoría ya no existe.'
 const s=secciones.leer().find(s=>s.id===t.seccionId&&s.periodoId===t.periodoId)
 if(!s)return 'La sección ya no existe.'
 const rango=rangoTutoria(t)
 if(cambios.estado==='Inactivo'&&cambios.docenteId===t.docenteId)return finalizarTutoria(id,fechaCambio??rango.hasta,confirmado)
 if(cambios.docenteId!==t.docenteId){
  if(cambios.estado!=='Activo')return 'El tutor de reemplazo debe quedar activo.'
  return reemplazarTutoria(id,{periodoId:t.periodoId,gradoId:s.gradoId,seccionId:s.id,docenteId:cambios.docenteId,desde:fechaCambio,hasta:rango.hasta,observacion:''},confirmado).error
 }
 if(t.estado!=='Activo')return 'Los tramos finalizados son de solo consulta.'
 return null
}
