import type { RegistroDireccion } from '../base/rutas'
import AtencionExcepcional from './AtencionExcepcional'
import ValidacionAcademica from './ValidacionAcademica'

/** Registro del entregable M3-03 · Atención excepcional y validación académica (Álvaro). */
export const registro: RegistroDireccion = {
  entregable: 'M3-03',
  rutas: {
    'atencion-excepcional': { vista: AtencionExcepcional },
    'validacion-academica': { vista: ValidacionAcademica },
  },
}
