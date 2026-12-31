import { aulaPorId, grados, periodos, secciones, type Aula, type Seccion } from '../base/datos'
import { maximoDe, ubicacionOperativa, ubicaciones, validarIncrementoCapacidad } from './catalogos'
import { detalleDe } from './datos'
import { guardarVinculoAula, type VinculoAula } from './modeloAulas'

/** Solo secciones existentes, vinculadas al aula y del periodo/turno consultado. */
export function seccionesParaAjuste(aula:Aula, periodoId:string) {
  return secciones.leer().filter(s => s.aulaId === aula.id && s.periodoId === periodoId &&
    s.turno === detalleDe(aula).turno && s.estado !== 'Inactiva' &&
    grados.leer().some(g => g.id === s.gradoId && g.estado === 'Activo'))
}

/** Nunca inventar una matrícula cero cuando M3 no proporciona el dato. */
export function capacidadDeDetalle(aula:Aula, seccion?:Seccion, propuesto?:number) {
  const aforo = aula.aforoAprobado ? aula.aforo : undefined
  const maximo = seccion ? maximoDe(seccion) : undefined
  const matriculados = seccion?.matriculados
  const limite = propuesto ?? maximo
  const vacantes = aforo !== undefined && limite !== undefined && matriculados !== undefined && aula.estado !== 'Inactivo'
    ? Math.max(Math.min(aforo, limite) - matriculados, 0) : undefined
  return {aforo, maximo, matriculados, vacantes, minimo:Math.max(1, matriculados ?? 0, seccion?.reserva ?? 0, detalleDe(aula).reservas)}
}

/** Ajustar no puede reasignar el aula, cambiar matrícula ni modificar el aforo físico. */
export function validarAjusteAula(aulaId:string, f:VinculoAula): string | null {
  const aula = aulaPorId(aulaId)
  if (!aula || !aula.aforoAprobado || aula.estado !== 'Activo' || !ubicacionOperativa(ubicaciones.leer()[aulaId])) return 'El aula debe estar operativa y contar con aforo acreditado.'
  if (!periodos.leer().some(p => p.id === f.periodoId && p.estado !== 'Cerrado')) return 'El periodo no está disponible para modificaciones.'
  const s = seccionesParaAjuste(aula, f.periodoId).find(s => s.id === f.seccionId)
  if (!s) return 'Seleccione una sección vinculada y disponible en el periodo y turno.'
  const c = capacidadDeDetalle(aula, s), max = Number(f.maximo)
  if (c.matriculados === undefined) return 'M3 no informa la ocupación real de esta sección. No se puede ajustar el máximo.'
  if (!f.maximo.trim() || !Number.isSafeInteger(max) || max < c.minimo || max > aula.aforo) return 'El nuevo máximo debe ser entero y estar dentro del rango válido de matrícula, reservas y aforo.'
  if (max === c.maximo) return 'Ingrese un máximo diferente al actual.'
  return validarIncrementoCapacidad(c.maximo!, max, f.motivo, f.referencia, f.responsable, f.evidencia)
}

export function guardarAjusteAula(aulaId:string, f:VinculoAula) {
  const error = validarAjusteAula(aulaId, f)
  if (error) return error
  return guardarVinculoAula(aulaId, f)
}
