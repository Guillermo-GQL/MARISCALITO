import type { RegistroFamilia } from '../base/rutas'
import Calendario from './Calendario'
import VentanaAvisos from './VentanaAvisos'
import { AvisosConsultas, ConsultaRegistrada, ConsultasSoporte, Contactos, SolicitarExcepcional, SolicitudRecibida, TrasladoIngreso, VacantesPorSeccion } from './Pantallas'

/** Registro de "Calendario, vacantes y consultas" del portal familiar (entregable M3-10). */
export const registro: RegistroFamilia = {
  entregable: 'M3-10',
  rutas: {
    calendario: { vista: Calendario },
    'calendario/traslado': { vista: TrasladoIngreso, titulo: 'Traslado de ingreso', padre: 'nuevo-ingreso' },
    'calendario/excepcional': { vista: SolicitarExcepcional, titulo: 'Solicitar atención excepcional' },
    'calendario/excepcional/recibida': { vista: SolicitudRecibida, titulo: 'Solicitud excepcional recibida' },
    vacantes: { vista: VacantesPorSeccion },
    avisos: { vista: AvisosConsultas, titulo: 'Avisos y consultas' },
    consultas: { vista: ConsultasSoporte },
    'consultas/registrada': { vista: ConsultaRegistrada, titulo: 'Consulta registrada' },
    contactos: { vista: Contactos },
  },
  ventanas: { avisos: VentanaAvisos },
}
