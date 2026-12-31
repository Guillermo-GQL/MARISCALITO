import { docentes, especialidades, asignaciones, tutorias, periodos, crearAlmacen, type Docente, type TipoDocumentoDocente } from '../base/datos'

import { leerUsuarios } from '../../modulo-01/usuarios/datosUsuarios'
export function buscarPersonaM1(dni:string) {
  try { return leerUsuarios().find(p=>!p.eliminado&&p.dni===dni.trim()&&p.rol!=='Estudiante') } catch { return undefined }
}
export type BorradorDocente = Omit<Docente, 'id'>
export const nuevoDocente = (): BorradorDocente => ({
  tipoDocumento:'DNI', dni: '', nombres: '', apellidos: '', correo: '', celular: '', condicion: 'Contratado', especialidadIds: [], estado: 'Activo',
})
export const dniValido = (dni: string) => /^\d{8}$/.test(dni.trim())
export const documentoValido=(tipo:TipoDocumentoDocente,dni:string)=>tipo==='DNI'?dniValido(dni):['Carné de extranjería','Pasaporte'].includes(tipo)&&/^[A-Z0-9]{1,12}$/i.test(dni.trim())
export const buscarDni = (dni:string,tipo:TipoDocumentoDocente='DNI') => docentes.leer().find(d => (d.tipoDocumento??'DNI')===tipo&&d.dni.toUpperCase()===dni.trim().toUpperCase())
export const historialDocente = crearAlmacen<{ docenteId: string; fecha: string; antes: Docente | null; despues: Docente }[]>([])
export function validarDocente(b: BorradorDocente, periodoId: string, id?: string): string[] {
  const errores: string[] = []
  const anterior = docentes.leer().find(d => d.id === id)
  if (id && !anterior) errores.push('La ficha docente ya no existe.')
  if (!periodos.leer().some(p => p.id === periodoId && p.estado !== 'Cerrado')) errores.push('Selecciona un periodo abierto.')
  const tipo=b.tipoDocumento??'DNI'
  if (!documentoValido(tipo,b.dni)) errores.push('Documento inválido según el tipo elegido.')
  const persona=tipo==='DNI'?buscarPersonaM1(b.dni):undefined
  if(!anterior&&persona&&(persona.nombres!==b.nombres||persona.apellidos!==b.apellidos)) errores.push('No se puede sustituir la identidad recuperada de Módulo 1.')
  if (anterior && (anterior.dni !== b.dni.trim()||(anterior.tipoDocumento??'DNI')!==tipo)) errores.push('No se permite cambiar la identidad recuperada.')
  if (docentes.leer().some(d => (d.tipoDocumento??'DNI')===tipo&&d.dni.toUpperCase()===b.dni.trim().toUpperCase() && d.id !== id)) errores.push('Este DNI ya tiene una ficha docente.')
  if (![b.nombres,b.apellidos].every(n=>/^[\p{L} ]{2,100}$/u.test(n.trim()))) errores.push('Nombres y apellidos: 2 a 100 letras o espacios.')
  if (b.correo.trim().length>150||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(b.correo.trim())) errores.push('Ingresa un correo válido.')
  if (!/^(?:\+51)?9\d{8}$/.test(b.celular.replace(/[\s-]/g, ''))) errores.push('Ingresa un celular peruano de 9 dígitos.')
  const ids = new Set(b.especialidadIds)
  if (!ids.size || ids.size !== b.especialidadIds.length || [...ids].some(x => !especialidades.leer().some(e => e.id === x && e.estado === 'Activo') && !anterior?.especialidadIds.includes(x))) errores.push('Selecciona especialidades válidas y sin duplicados.')
  if (!['Nombrado','Contratado'].includes(b.condicion) || !['Activo','Inactivo'].includes(b.estado)) errores.push('Condición o estado inválido.')
  if (anterior) {
    const activas = asignaciones.leer().filter(a => a.docenteId === id && a.estado !== 'Retirada' && periodos.leer().some(p => p.id === a.periodoId && p.estado !== 'Cerrado'))
    const tut = tutorias.leer().some(t => t.docenteId === id && t.estado === 'Activo' && periodos.leer().some(p => p.id === t.periodoId && p.estado !== 'Cerrado'))
    if (b.estado === 'Inactivo' && anterior.estado !== 'Inactivo' && (activas.length || tut)) errores.push('No se puede desactivar: existen asignaciones o tutorías activas.')
    if (anterior.especialidadIds.some(x => !ids.has(x)) && activas.some(a => especialidades.leer().some(e => anterior.especialidadIds.includes(e.id) && e.cursoIds.includes(a.cursoId)) && !especialidades.leer().some(e => ids.has(e.id) && e.estado === 'Activo' && e.cursoIds.includes(a.cursoId)))) errores.push('No se puede retirar una especialidad requerida por una asignación vigente.')
  }
  return errores
}
export function guardarDocente(b: BorradorDocente, periodoId: string, id?: string) {
  const errores = validarDocente(b, periodoId, id)
  if (errores.length) return { errores, docente: undefined }
  const anterior = docentes.leer().find(d => d.id === id) ?? null
  const docente: Docente = { ...b, dni: b.dni.trim().toUpperCase(), nombres: b.nombres.trim(), apellidos: b.apellidos.trim(), correo: b.correo.trim(), celular: b.celular.trim(), especialidadIds: [...new Set(b.especialidadIds)], id: id ?? 'D-' + crypto.randomUUID() }
  docentes.guardar(xs => anterior ? xs.map(d => d.id === id ? docente : d) : [...xs, docente])
  historialDocente.guardar(xs => [...xs, { docenteId: docente.id, fecha: new Date().toISOString(), antes: anterior, despues: docente }])
  return { errores, docente }
}
