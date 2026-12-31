import { aulaPorId, asignaciones, bloques, grados, horarios, periodos, programaciones, secciones, TURNOS } from '../base/datos'
import type { Aula } from '../base/datos'
import { ajustarCapacidad, cambiosCapacidad, maximoDe, ubicaciones, ubicacionOperativa, validarIncrementoCapacidad, type EvidenciaCapacidad } from './catalogos'
import { detalleDe, detalles, formularioDeSalon, guardarSalon, validarSalon, type FormularioSalon } from './datos'

export interface EdicionAula extends FormularioSalon {
  fechaVerificacion: string
  accesibilidad: string
  recorridoAccesible: string
  apoyos: string
}

export function edicionDeAula(aula: Aula): EdicionAula {
  const d = detalleDe(aula)
  return {
    ...formularioDeSalon(aula), reservas: String(aula.aforoAprobado ? d.reservas : 2),
    fechaVerificacion: d.fechaVerificacion ?? '', accesibilidad: d.accesibilidad ?? '',
    recorridoAccesible: d.recorridoAccesible ?? '', apoyos: d.apoyos ?? '',
  }
}

export function guardarEdicionAula(id: string, f: EdicionAula) {
  const errores: Partial<Record<keyof EdicionAula | 'general', string>> = validarSalon(f, id)
  if (!aulaPorId(id)) errores.general = 'El aula ya no existe.'
  if (f.fechaVerificacion && (!/^\d{4}-\d{2}-\d{2}$/.test(f.fechaVerificacion) ||
    !Number.isFinite(Date.parse(f.fechaVerificacion)) ||
    new Date(f.fechaVerificacion).toISOString().slice(0, 10) !== f.fechaVerificacion)) {
    errores.fechaVerificacion = 'Ingresa una fecha de verificación válida.'
  }
  // Evitar que una modificación física inutilice un ambiente que tiene clases programadas.
  if (f.estado === 'Inactivo' && programaciones.leer().some(p => p.aulaId === id &&
    bloques.leer().some(b => b.id === p.bloqueId && horarios.leer().some(h => h.id === b.horarioId &&
      h.estado !== 'Inactivo' && periodos.leer().some(q => q.id === h.periodoId && q.estado !== 'Cerrado'))))) {
    errores.estado = 'El aula tiene horarios vigentes o en borrador. Regularízalos antes de inactivarla.'
  }
  if (Object.values(errores).some(Boolean)) return { errores, aula: undefined }
  const aula = guardarSalon(f, id)
  detalles.guardar(xs => ({ ...xs, [id]: {
    ...detalleDe(aula), fechaVerificacion: f.fechaVerificacion,
    accesibilidad: f.accesibilidad.trim(), recorridoAccesible: f.recorridoAccesible.trim(), apoyos: f.apoyos.trim(),
  } }))
  return { errores, aula }
}

export interface VinculoAula {
  periodoId: string
  seccionId: string
  maximo: string
  motivo: string
  referencia: string
  responsable: string
  evidencia?: EvidenciaCapacidad
}

/** Vincula sin duplicar una sección ni modificar su matrícula. El aumento de cupo siempre requiere autorización. */
export function guardarVinculoAula(aulaId: string, f: VinculoAula): string | null {
  const a = aulaPorId(aulaId)
  const s = secciones.leer().find(x => x.id === f.seccionId && x.periodoId === f.periodoId)
  if (!a || !a.aforoAprobado || a.estado !== 'Activo' || !ubicacionOperativa(ubicaciones.leer()[aulaId])) return 'Selecciona un aula operativa con aforo acreditado.'
  if (!s || s.estado === 'Inactiva' || !periodos.leer().some(p => p.id === f.periodoId && p.estado !== 'Cerrado') ||
    !grados.leer().some(g => g.id === s.gradoId && g.estado === 'Activo')) return 'Selecciona una sección disponible de un periodo no cerrado.'
  if (!TURNOS.includes(s.turno) || s.turno !== detalleDe(a).turno) return 'El turno de la sección debe coincidir con el del aula.'
  if (secciones.leer().some(x => x.id !== s.id && x.periodoId === s.periodoId && x.turno === s.turno && x.aulaId === a.id && x.estado !== 'Inactiva')) return 'El aula ya está vinculada a otra sección en ese periodo y turno.'
  const max = Number(f.maximo), anterior = maximoDe(s), reservas = detalleDe(a).reservas
  if (!Number.isInteger(max) || max < Math.max(1, s.matriculados ?? 0, s.reserva ?? 0, reservas) || max > a.aforo) return 'El máximo debe ser entero, no menor que matrícula o reservas ni superior al aforo acreditado.'
  if (max > anterior && s.matriculados === undefined) return 'No se conoce la matrícula de M3. Verifica el dato antes de incrementar el máximo.'
  const errorIncremento = validarIncrementoCapacidad(anterior, max, f.motivo, f.referencia, f.responsable, f.evidencia)
  if (errorIncremento) return errorIncremento
  if (s.aulaId === a.id) return ajustarCapacidad(s.id, s.periodoId, max, f.motivo, f.referencia, f.responsable, f.evidencia)
  // No mover una sección que ya tiene clases programadas sin regularizar el horario.
  if (programaciones.leer().some(p => asignaciones.leer().some(as => as.id === p.asignacionId && as.seccionId === s.id && as.periodoId === s.periodoId) ||
    bloques.leer().some(b => b.id === p.bloqueId && horarios.leer().some(h => h.id === b.horarioId && h.seccionId === s.id && h.periodoId === s.periodoId)))) {
    return 'La sección tiene bloques programados. Regulariza su horario antes de cambiar el aula.'
  }
  if (max !== anterior) cambiosCapacidad.guardar(xs => [...xs, {seccionId:s.id, periodoId:s.periodoId, antes:anterior, despues:max,
    motivo:f.motivo, referencia:f.referencia, responsable:f.responsable, fecha:new Date().toISOString(),...(f.evidencia ? {evidencia:{...f.evidencia}} : {})}])
  secciones.guardar(xs => xs.map(x => x.id === s.id && x.periodoId === s.periodoId ? {
    ...x, aulaId:a.id, maximoAutorizado:max, reserva:reservas,
  } : x))
  return null
}
