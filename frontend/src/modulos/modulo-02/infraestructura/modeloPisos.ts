import { aulas } from '../base/datos'
import { pabellones,pisos,ubicaciones,type Piso,type EstadoFisico } from './catalogos'

export const estadosPiso:EstadoFisico[]=['Operativo','En mantenimiento','Inactivo']
export type EdicionPiso=Pick<Piso,'codigo'|'nombre'|'estado'|'descripcion'|'pabellonId'>
export type ErroresPiso=Partial<Record<keyof EdicionPiso|'registro',string>>

/** Edición de un piso existente: el pabellón y el identificador no se modifican. */
export function validarEdicionPiso(id:string,f:EdicionPiso):ErroresPiso {
 const errores:ErroresPiso={}
 const anterior=pisos.leer().find(p=>p.id===id)
 if(!anterior)return {registro:'El piso ya no está disponible.'}
 const codigo=f.codigo.trim().toUpperCase()
 if(f.pabellonId!==anterior.pabellonId||!pabellones.leer().some(p=>p.id===anterior.pabellonId))errores.pabellonId='El pabellón del piso no se puede cambiar al editar.'
 if(!codigo)errores.codigo='Ingresa el código del piso.'
 else if(pisos.leer().some(p=>p.id!==id&&p.pabellonId===anterior.pabellonId&&p.codigo.trim().toUpperCase()===codigo))errores.codigo='El código ya existe dentro de este pabellón, incluso si el piso está inactivo.'
 if(!f.nombre.trim())errores.nombre='Ingresa el número o nombre del piso.'
 if(!estadosPiso.includes(f.estado))errores.estado='Selecciona un estado válido.'
 else if(anterior.estado!==f.estado&&f.estado!=='Operativo'&&aulas.leer().some(a=>ubicaciones.leer()[a.id]===id))errores.estado='Existen aulas vinculadas; regularízalas antes de desactivar o poner en mantenimiento.'
 return errores
}
export function guardarEdicionPiso(id:string,f:EdicionPiso){
 const errores=validarEdicionPiso(id,f)
 if(Object.keys(errores).length)return {errores,registro:undefined}
 const anterior=pisos.leer().find(p=>p.id===id)!
 const registro:Piso={...anterior,codigo:f.codigo.trim().toUpperCase(),nombre:f.nombre.trim(),estado:f.estado,descripcion:f.descripcion.trim()}
 pisos.guardar(xs=>xs.map(p=>p.id===id?registro:p))
 return {errores,registro}
}
