import type { RegistroFamilia } from '../base/rutas'
import { NuevoIngreso, Ratificacion, ResultadoRatificacion } from './IngresoRatificacion'

export const registro: RegistroFamilia = {
  entregable: 'M3-07',
  rutas: {
    'nuevo-ingreso': { vista: NuevoIngreso },
    'nuevo-ingreso/datos': { vista: () => <NuevoIngreso vista="datos" />, titulo: 'Datos de matrícula', padre: 'nuevo-ingreso' },
    'nuevo-ingreso/borrador': { vista: () => <NuevoIngreso vista="borrador" />, titulo: 'Borrador guardado', padre: 'nuevo-ingreso' },
    'nuevo-ingreso/documentos': { vista: () => <NuevoIngreso vista="documentos" />, titulo: 'Documentos de matrícula · 1.º', padre: 'nuevo-ingreso' },
    'nuevo-ingreso/revisar': { vista: () => <NuevoIngreso vista="revisar" />, titulo: 'Revisar solicitud', padre: 'nuevo-ingreso' },
    'nuevo-ingreso/enviada': { vista: () => <NuevoIngreso vista="enviada" />, titulo: 'Detalle del trámite', padre: 'nuevo-ingreso' },
    ratificacion: { vista: Ratificacion },
    'ratificacion/continuidad': { vista: () => <Ratificacion vista="continuidad" />, titulo: 'Confirmar continuidad', padre: 'ratificacion' },
    'ratificacion/revisar': { vista: () => <Ratificacion vista="revisar" />, titulo: 'Revisar ratificación', padre: 'ratificacion' },
    'ratificacion/contacto': { vista: () => <Ratificacion vista="contacto" />, titulo: 'Actualizar datos de contacto', padre: 'ratificacion' },
    'ratificacion/resultado': { vista: ResultadoRatificacion, titulo: 'Detalle del trámite', padre: 'ratificacion' },
  },
}
