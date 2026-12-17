/**
 * Tipos de los datos de demostración del Portal de padres y apoderados (Módulo 3 · Gestión de matrícula).
 * Todos los valores salen de los frames de Figma "Módulo 3 · Padre y apoderado". No hay backend.
 * Si un entregable necesita un campo nuevo, se agrega como opcional para no romper a los demás.
 */

/** Tonos de las etiquetas de estado de Figma (componente "Estado": azul, verde, ámbar, rojo y gris). */
export type TonoFamilia = 'info' | 'exito' | 'aviso' | 'error' | 'neutro'

export interface EstadoFamilia { texto: string; tono: TonoFamilia }

/** Cuenta familiar con la que se ingresa al portal. */
export interface Apoderado {
  nombre: string
  /** Nombre corto del saludo ("Hola, Rosa"). */
  nombreCorto: string
  iniciales: string
  vinculo: string
}

/** Proceso de matrícula 2027 que el portal muestra en "Inicio" (Matrícula 2027 · Abierto · 11 ene. al 26 feb.). */
export interface ProcesoMatricula {
  anio: number
  estado: EstadoFamilia
}

/** Acción principal de un hijo en "Inicio" y en su ficha: texto del botón y ruta del portal que abre. */
export interface AccionHijo { texto: string; ruta: string }

/** Hijo vinculado a la cuenta (Figma: "Hijos vinculados", "Inicio", "Ficha del estudiante"). */
export interface Hijo {
  id: string
  nombre: string
  /** Grado del 1 al 5. */
  grado: number
  /** "1.º de secundaria". */
  gradoTexto: string
  tramite: 'Nuevo ingreso' | 'Ratificación'
  estado: EstadoFamilia
  /** Botón de la tarjeta en "Inicio". */
  accionInicio: AccionHijo
  /** Datos de la "Ficha del estudiante". Solo se muestran los campos que trae cada ficha en Figma. */
  ficha: { etiqueta: string; valor: string }[]
  /** Botón principal de la ficha. */
  accionFicha: AccionHijo
}

/** Vinculación de un estudiante enviada por la familia y aún no validada (Figma: "Vinculación pendiente", "Corregir vinculación"). */
export interface Vinculacion {
  id: string
  nombre: string
  tipoDocumento: string
  numeroDocumento: string
  fechaNacimiento: string
  vinculo: string
  gradoSolicitado: string
  gradoValidado: string
  sustento: string
  estado: 'pendiente' | 'requiere-correccion'
}

/** Aviso de "Inicio" (ej. "Documento por corregir"). */
export interface AvisoInicio {
  titulo: string
  detalle: string
  accion: AccionHijo
  tono: TonoFamilia
}
