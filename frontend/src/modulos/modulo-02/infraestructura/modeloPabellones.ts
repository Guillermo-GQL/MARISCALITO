import { pabellones, pisos, type EstadoFisico, type Pabellon } from './catalogos'

export const estadosPabellon: EstadoFisico[] = ['Operativo','En mantenimiento','Inactivo']
export type FormularioPabellon = Pick<Pabellon,'codigo'|'nombre'|'estado'|'descripcion'>
export type ErroresPabellon = Partial<Record<keyof FormularioPabellon|'registro',string>>

/** La clave visible es única incluso para registros inactivos. El ID interno no cambia al editar. */
export function validarPabellon(f:FormularioPabellon,id?:string):ErroresPabellon {
 const errores:ErroresPabellon={}
 const codigo=f.codigo.trim().toUpperCase(),nombre=f.nombre.trim()
 const anterior=pabellones.leer().find(p=>p.id===id)
 if(id&&!anterior)errores.registro='El pabellón ya no está disponible.'
 if(!codigo)errores.codigo='Ingresa el código único.'
 else if(pabellones.leer().some(p=>p.id!==id&&p.codigo.trim().toUpperCase()===codigo))errores.codigo='El código ya está registrado, incluso si el pabellón está inactivo.'
 if(!nombre)errores.nombre='Ingresa el nombre del pabellón.'
 if(!estadosPabellon.includes(f.estado))errores.estado='Selecciona un estado válido.'
 else if(anterior&&anterior.estado!==f.estado&&f.estado!=='Operativo'&&pisos.leer().some(p=>p.pabellonId===id))errores.estado='Existen pisos vinculados; regularízalos antes de desactivar o poner en mantenimiento.'
 return errores
}

export function guardarPabellon(f:FormularioPabellon,id?:string) {
 const errores=validarPabellon(f,id)
 if(Object.keys(errores).length)return {errores,registro:undefined}
 const registro:Pabellon={id:id??crypto.randomUUID(),codigo:f.codigo.trim().toUpperCase(),nombre:f.nombre.trim(),estado:f.estado,descripcion:f.descripcion.trim()}
 pabellones.guardar(xs=>id?xs.map(x=>x.id===id?registro:x):[...xs,registro])
 return {errores,registro}
}
