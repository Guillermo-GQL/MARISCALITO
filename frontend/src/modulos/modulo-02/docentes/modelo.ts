import { docentes, especialidades, asignaciones, tutorias, periodos, crearAlmacen, type Docente, type TipoDocumentoDocente, type CondicionDocente } from '../base/datos'
import { leerUsuarios, type Usuario } from '../../modulo-01/usuarios/datosUsuarios'

export function consultarPersonasM1(): {personas:Usuario[];error:string} {
  try { return {personas:leerUsuarios().filter(p=>!p.eliminado&&p.rol!=='Estudiante'),error:''} }
  catch { return {personas:[],error:'No se pudo consultar el registro de personas de Módulo 1.'} }
}
export function buscarPersonaM1(dni:string) {
  return consultarPersonasM1().personas.find(p=>p.dni===dni.trim())
}
export type BorradorDocente = Omit<Docente,'id'>
export const nuevoDocente = (): BorradorDocente => ({
  tipoDocumento:'DNI',dni:'',nombres:'',apellidos:'',correo:'',celular:'',condicion:'Contratado',especialidadIds:[],estado:'Activo',
})
export const dniValido = (dni:string)=>/^\d{8}$/.test(dni.trim())
export const documentoValido=(tipo:TipoDocumentoDocente,dni:string)=>tipo==='DNI'?dniValido(dni):['Carné de extranjería','Pasaporte'].includes(tipo)&&/^[A-Z0-9]{1,12}$/i.test(dni.trim())
export const buscarDni=(dni:string,tipo:TipoDocumentoDocente='DNI')=>docentes.leer().find(d=>(d.tipoDocumento??'DNI')===tipo&&d.dni.toUpperCase()===dni.trim().toUpperCase())
export const docenteDePersona=(p:Pick<Usuario,'id'|'dni'>,lista=docentes.leer())=>lista.find(d=>d.personaId===p.id||((d.tipoDocumento??'DNI')==='DNI'&&d.dni===p.dni))
export const codigoDocente=(d:Pick<Docente,'id'>)=>/^D\d+$/.test(d.id)?'DOC-'+d.id.slice(1).padStart(3,'0'):'DOC-'+d.id.replace(/^D-/,'').slice(0,8).toUpperCase()
export function siguienteIdDocente(lista=docentes.leer()) {
  const max=Math.max(0,...lista.filter(d=>/^D\d+$/.test(d.id)).map(d=>Number(d.id.slice(1))))
  let n=max+1
  while(lista.some(d=>codigoDocente(d)===codigoDocente({id:'D'+String(n).padStart(2,'0')})))n++
  return 'D'+String(n).padStart(2,'0')
}
export const documentoOculto=(dni:string,tipo:TipoDocumentoDocente='DNI')=> (tipo==='Carné de extranjería'?'CE':tipo)+' '+(dni?'*'.repeat(Math.max(4,dni.length-4))+dni.slice(-4):'—')
export const celularOculto=(celular:string)=>{
  const digitos=celular.replace(/\D/g,'').replace(/^51(?=\d{9}$)/,'')
  return digitos.length>=3?digitos[0]+'****'+digitos.slice(-2):'Sin dato'
}
const normalizar=(s:string)=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase()
export const coincideBusqueda=(textos:string[],query:string)=>normalizar(textos.join(' ')).includes(normalizar(query))
export const historialDocente=crearAlmacen<{docenteId:string;fecha:string;antes:Docente|null;despues:Docente}[]>([])

export function validarDocente(b:BorradorDocente,periodoId:string,id?:string):string[] {
  const errores:string[]=[]
  const anterior=docentes.leer().find(d=>d.id===id)
  if(id&&!anterior)errores.push('La ficha docente ya no existe.')
  if(!periodos.leer().some(p=>p.id===periodoId&&p.estado!=='Cerrado'))errores.push('Selecciona un periodo abierto.')
  const tipo=b.tipoDocumento??'DNI'
  if(!documentoValido(tipo,b.dni))errores.push('Documento inválido según el tipo elegido.')
  const persona=b.personaId?consultarPersonasM1().personas.find(p=>p.id===b.personaId):undefined
  if(!anterior){
    if(!persona||tipo!=='DNI'||persona.dni!==b.dni)errores.push('Selecciona una persona existente de Módulo 1.')
    else if(persona.nombres!==b.nombres||persona.apellidos!==b.apellidos||persona.correo!==b.correo||persona.telefono!==b.celular)errores.push('No se permite sustituir los datos recuperados de Módulo 1.')
    if(persona&&docenteDePersona(persona))errores.push('Esta persona ya tiene una ficha docente.')
  }else if(anterior.personaId!==b.personaId||anterior.dni!==b.dni.trim()||(anterior.tipoDocumento??'DNI')!==tipo||anterior.nombres!==b.nombres||anterior.apellidos!==b.apellidos||anterior.correo!==b.correo||anterior.celular!==b.celular){
    errores.push('La identidad y el contacto son de solo lectura; actualízalos en Módulo 1 según tus permisos.')
  }
  if(docentes.leer().some(d=>(d.tipoDocumento??'DNI')===tipo&&d.dni.toUpperCase()===b.dni.trim().toUpperCase()&&d.id!==id))errores.push('Este documento ya tiene una ficha docente.')
  if(!b.nombres.trim()||!b.apellidos.trim())errores.push('La persona debe tener nombres y apellidos registrados.')
  const ids=new Set(b.especialidadIds)
  if(ids.size!==b.especialidadIds.length||[...ids].some(x=>!especialidades.leer().some(e=>e.id===x&&e.estado==='Activo')&&!anterior?.especialidadIds.includes(x)))errores.push('Selecciona especialidades válidas y sin duplicados.')
  if(!['Nombrado','Contratado'].includes(b.condicion)||!['Activo','Inactivo'].includes(b.estado))errores.push('Condición o estado inválido.')
  if(anterior){
    const activas=asignaciones.leer().filter(a=>a.docenteId===id&&a.estado!=='Retirada'&&periodos.leer().some(p=>p.id===a.periodoId&&p.estado!=='Cerrado'))
    const tut=tutorias.leer().some(t=>t.docenteId===id&&t.estado==='Activo'&&periodos.leer().some(p=>p.id===t.periodoId&&p.estado!=='Cerrado'))
    if(b.estado==='Inactivo'&&anterior.estado!=='Inactivo'&&(activas.length||tut))errores.push('No se puede desactivar: existen asignaciones o tutorías activas.')
    if(anterior.especialidadIds.some(x=>!ids.has(x))&&activas.some(a=>especialidades.leer().some(e=>anterior.especialidadIds.includes(e.id)&&e.cursoIds.includes(a.cursoId))&&!especialidades.leer().some(e=>ids.has(e.id)&&e.estado==='Activo'&&e.cursoIds.includes(a.cursoId))))errores.push('No se puede retirar una especialidad requerida por una asignación vigente.')
  }
  return errores
}
export function guardarDocente(b:BorradorDocente,periodoId:string,id?:string) {
  const errores=validarDocente(b,periodoId,id)
  if(errores.length)return {errores,docente:undefined}
  const anterior=docentes.leer().find(d=>d.id===id)??null
  const docente:Docente={...b,especialidadIds:[...new Set(b.especialidadIds)],id:id??siguienteIdDocente()}
  docentes.guardar(xs=>anterior?xs.map(d=>d.id===id?docente:d):[...xs,docente])
  historialDocente.guardar(xs=>[...xs,{docenteId:docente.id,fecha:new Date().toISOString(),antes:anterior,despues:docente}])
  return {errores,docente}
}
/** Alta de vínculo académico: recupera nuevamente la fuente M1, sin crear personas ni cuentas. */
export function registrarDocenteM1(personaId:string,condicion:CondicionDocente|'',periodoId:string) {
  const {personas,error}=consultarPersonasM1()
  const p=personas.find(p=>p.id===personaId)
  if(!p)return {errores:[error||'La persona ya no está disponible en Módulo 1.'],docente:undefined}
  if(condicion!=='Nombrado'&&condicion!=='Contratado')return {errores:['Selecciona Nombrado o Contratado.'],docente:undefined}
  return guardarDocente({personaId:p.id,tipoDocumento:'DNI',dni:p.dni,nombres:p.nombres,apellidos:p.apellidos,correo:p.correo,celular:p.telefono,condicion,especialidadIds:[],estado:'Activo'},periodoId)
}
