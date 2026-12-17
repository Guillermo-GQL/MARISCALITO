import type { RegistroFamilia } from '../base/rutas'
import { Correccion, DatosActualizacion, ElegirSeccion, MatriculaFormalizada, Perfil, RegularizarDocumentos, SesionCerrada, VentanaCerrarSesion } from './CorreccionFormalizacion'

export const registro: RegistroFamilia = {
  entregable: 'M3-09',
  rutas: {
    'corregir-documento': { vista: Correccion },
    'corregir-documento/enviada': { vista: Correccion, titulo: 'Detalle del trámite', padre: 'tramites' },
    'elegir-seccion': { vista: ElegirSeccion, titulo: 'Elegir sección', padre: 'tramites' },
    'elegir-seccion/confirmada': { vista: ElegirSeccion, titulo: 'Detalle del trámite', padre: 'tramites' },
    'matricula-formalizada': { vista: MatriculaFormalizada, titulo: 'Matrícula formalizada', padre: 'tramites' },
    'regularizar-documentos': { vista: RegularizarDocumentos, titulo: 'Regularizar documentos', padre: 'nuevo-ingreso' },
    perfil: { vista: Perfil },
    'sesion-cerrada': { vista: SesionCerrada },
    datos: { vista: DatosActualizacion },
    'datos/actualizar': { vista: () => <DatosActualizacion vista="actualizar" />, titulo: 'Actualizar datos', padre: 'datos' },
    'datos/registrada': { vista: () => <DatosActualizacion vista="registrada" />, titulo: 'Actualización registrada', padre: 'datos' },
    'datos/contacto': { vista: () => <DatosActualizacion vista="contacto" />, titulo: 'Actualizar datos de contacto', padre: 'datos' },
  },
  ventanas: { 'cerrar-sesion': VentanaCerrarSesion },
}
