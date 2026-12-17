import { crearAlmacen } from './almacen'
import type { Apoderado, AvisoInicio, Hijo, ProcesoMatricula, Vinculacion } from './tipos'

/** Figma: barra superior ("RM") y "Hola, Rosa". */
export const apoderado = crearAlmacen<Apoderado>({ nombre: 'Rosa Mendoza', nombreCorto: 'Rosa', iniciales: 'RM', vinculo: 'Madre' })

/** Figma: tarjeta azul de "Inicio". */
export const procesoMatricula = crearAlmacen<ProcesoMatricula>({ anio: 2027, estado: { texto: 'Abierto · 11 ene. al 26 feb.', tono: 'exito' } })

/**
 * Hijos vinculados de la cuenta. Figma: "Inicio", "Hijos vinculados" y las cuatro "Ficha del estudiante".
 * Las rutas de los botones apuntan a las pantallas de otros entregables (M3-07, M3-08, M3-09).
 */
export const hijos = crearAlmacen<Hijo[]>([
  {
    id: 'lucia', nombre: 'Lucía Mendoza Rojas', grado: 1, gradoTexto: '1.º de secundaria', tramite: 'Nuevo ingreso',
    estado: { texto: 'Por iniciar', tono: 'neutro' },
    accionInicio: { texto: 'Iniciar matrícula', ruta: 'nuevo-ingreso' },
    ficha: [
      { etiqueta: 'Nombre', valor: 'Lucía Mendoza Rojas' },
      { etiqueta: 'Vínculo', valor: 'Madre' },
      { etiqueta: 'Grado solicitado', valor: '1.º de secundaria' },
      { etiqueta: 'Grado validado', valor: 'Pendiente de validación' },
    ],
    accionFicha: { texto: 'Iniciar matrícula', ruta: 'nuevo-ingreso' },
  },
  {
    id: 'mateo', nombre: 'Mateo Mendoza Rojas', grado: 3, gradoTexto: '3.º de secundaria', tramite: 'Ratificación',
    estado: { texto: 'Por ratificar', tono: 'info' },
    accionInicio: { texto: 'Ratificar', ruta: 'ratificacion' },
    ficha: [
      { etiqueta: 'Vínculo', valor: 'Madre' },
      { etiqueta: 'Grado validado', valor: '3.º de secundaria' },
    ],
    accionFicha: { texto: 'Ratificar', ruta: 'ratificacion' },
  },
  {
    id: 'valeria', nombre: 'Valeria Mendoza Rojas', grado: 5, gradoTexto: '5.º de secundaria', tramite: 'Ratificación',
    estado: { texto: 'Observada', tono: 'aviso' },
    accionInicio: { texto: 'Corregir documento', ruta: 'corregir-documento' },
    ficha: [
      { etiqueta: 'Vínculo', valor: 'Madre' },
      { etiqueta: 'Grado validado', valor: '5.º de secundaria' },
    ],
    accionFicha: { texto: 'Ver trámite', ruta: 'tramites/detalle' },
  },
  {
    id: 'santiago', nombre: 'Santiago Mendoza Rojas', grado: 4, gradoTexto: '4.º de secundaria', tramite: 'Ratificación',
    estado: { texto: 'En espera de vacante', tono: 'aviso' },
    accionInicio: { texto: 'Ver trámite', ruta: 'tramites/detalle' },
    ficha: [
      { etiqueta: 'Vínculo', valor: 'Madre' },
      { etiqueta: 'Grado validado', valor: '4.º de secundaria' },
    ],
    accionFicha: { texto: 'Ver trámite', ruta: 'tramites/detalle' },
  },
])

export const hijoPorId = (id: string | undefined) => hijos.leer().find(hijo => hijo.id === id)

/** Figma: "Vincular estudiante", "Vinculación pendiente" y "Corregir vinculación" (Camila Mendoza Rojas). */
export const vinculaciones = crearAlmacen<Vinculacion[]>([
  {
    id: 'camila', nombre: 'Camila Mendoza Rojas', tipoDocumento: 'DNI', numeroDocumento: '•••• 4082', fechaNacimiento: '08 de julio de 2013',
    vinculo: 'Madre', gradoSolicitado: '2.º de secundaria', gradoValidado: 'Pendiente de validación',
    sustento: 'No requerido en este ejemplo', estado: 'pendiente',
  },
])

export const vinculacionPorId = (id: string | undefined) => vinculaciones.leer().find(vinculacion => vinculacion.id === id)

/** Figma: aviso ámbar de "Inicio". */
export const avisosInicio = crearAlmacen<AvisoInicio[]>([
  {
    titulo: 'Documento por corregir', detalle: 'Valeria Mendoza Rojas · Hasta el 22 de enero de 2027.', tono: 'aviso',
    accion: { texto: 'Ver observación', ruta: 'tramites/detalle' },
  },
])
