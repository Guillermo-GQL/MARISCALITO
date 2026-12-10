import type { RegistroEntregable } from '../base/rutas'
import RegistroDocentes, { PersonaRecuperada } from './Docentes'
export const registro: RegistroEntregable = { entregable: 'M2-07', rutas: {
  docentes: { vista: RegistroDocentes, barra: { tipo: 'panel', ruta: 'Docentes / Registro de docentes' } },
  'docentes/validar-persona': { vista: PersonaRecuperada, titulo: 'Persona recuperada', padre: 'docentes', barra: { tipo: 'panel', ruta: 'Gestión académica / Docentes / Registro / Validar persona' } },
} }
export const { entregable, rutas } = registro
