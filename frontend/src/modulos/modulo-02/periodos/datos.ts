import { periodos, crearAlmacen } from '../base/datos'

/**
 * Datos propios de M2-02 que completan el periodo lectivo de base/datos (periodos):
 * organización del calendario, etapas, fuente y aprobación de cada año.
 */

export type Organizacion = 'Trimestres · 3 etapas' | 'Bimestres · 4 etapas'
export const ORGANIZACIONES: Organizacion[] = ['Trimestres · 3 etapas', 'Bimestres · 4 etapas']

export interface Etapa { nombre: string; inicio: string; fin: string } // fechas dd/mm/aaaa

export const catalogoAnios=crearAlmacen([...periodos.leer().map(p=>({anio:p.anio,denominacion:''})), {anio:Math.max(...periodos.leer().map(p=>p.anio))+1,denominacion:''}])
export interface DetallePeriodo {
  /** Adjunto local de demostración; no se sube a un backend. */
  pdfAprobacion?: File
  turnoIds?: string[]
  gradoIds?: string[]
  feriados?: {fecha:string;descripcion:string}[]
  organizacion: Organizacion
  trimestres: Etapa[]
  bimestres: Etapa[]
  entidad: 'MINEDU' | 'DRE' | 'UGEL' | 'ADECUACIÓN DEL COLEGIO'
  documento: string
  fechaDocumento: string
  aprobacion: string
  adecuaciones: string
  acta: string
  fechaAprobacion: string
}

/** Etapas de Figma (periodo 2028) llevadas a cualquier año. */
export const etapasDelAnio = (anio: number) => ({
  trimestres: [
    { nombre: 'I Trimestre', inicio: '16/03/' + anio, fin: '29/05/' + anio },
    { nombre: 'II Trimestre', inicio: '01/06/' + anio, fin: '28/08/' + anio },
    { nombre: 'III Trimestre', inicio: '01/09/' + anio, fin: '18/12/' + anio },
  ],
  bimestres: [
    { nombre: 'I Bimestre', inicio: '16/03/' + anio, fin: '15/05/' + anio },
    { nombre: 'II Bimestre', inicio: '18/05/' + anio, fin: '17/07/' + anio },
    { nombre: 'III Bimestre', inicio: '03/08/' + anio, fin: '09/10/' + anio },
    { nombre: 'IV Bimestre', inicio: '12/10/' + anio, fin: '18/12/' + anio },
  ],
})

export const detalleInicial = (anio: number): DetallePeriodo => ({
  organizacion: anio===2026?'Bimestres · 4 etapas':'Trimestres · 3 etapas',
  ...etapasDelAnio(anio),
  ...(anio===2026?{bimestres:[{nombre:'I Bimestre',inicio:'16/03/2026',fin:'15/05/2026'},{nombre:'II Bimestre',inicio:'25/05/2026',fin:'24/07/2026'},{nombre:'III Bimestre',inicio:'10/08/2026',fin:'09/10/2026'},{nombre:'IV Bimestre',inicio:'19/10/2026',fin:'18/12/2026'}],feriados:[{fecha:'2026-05-01',descripcion:'Día del Trabajo'},{fecha:'2026-07-28',descripcion:'Fiestas Patrias'},{fecha:'2026-08-30',descripcion:'Santa Rosa de Lima'},{fecha:'2026-10-08',descripcion:'Combate de Angamos'}]}:{}),
  entidad: 'UGEL',
  documento: 'CAL-EJ-' + anio + ' · Demostración',
  fechaDocumento: '10/03/' + anio,
  aprobacion: 'Aprobada por Dirección · Secundaria',
  adecuaciones: 'Adecuaciones aprobadas para secundaria',
  acta: 'ACTA-EJ-' + anio + ' · Demostración',
  fechaAprobacion: '12/03/' + anio,
})

/** Detalle de cada periodo lectivo, por id de periodo (P2025...). */
export const detallesPeriodo = crearAlmacen<Record<string, DetallePeriodo>>(
  Object.fromEntries(periodos.leer().map(p => {const d=detalleInicial(p.anio);for(const etapas of [d.trimestres,d.bimestres]){etapas[0].inicio=p.fechaInicio.split('-').reverse().join('/');etapas[etapas.length-1].fin=p.fechaFin.split('-').reverse().join('/')}return [p.id,d]})),
)

/** Periodo que se muestra al entrar en Periodo lectivo (Figma: 2028). */
export const periodoSeleccionado = crearAlmacen('P2026')

// ── Fechas dd/mm/aaaa ──
export const aFecha = (texto: string) => {
  const [d, m, a] = texto.split('/').map(Number)
  return new Date(a, m - 1, d)
}
export const deFecha = (fecha: Date) =>
  String(fecha.getDate()).padStart(2, '0') + '/' + String(fecha.getMonth() + 1).padStart(2, '0') + '/' + fecha.getFullYear()
export const deIso = (iso: string) => iso.split('-').reverse().join('/')
export const aIso = (texto: string) => texto.split('/').reverse().join('-')
/** True si el texto es una fecha dd/mm/aaaa válida. */
export const esFecha = (texto: string) => /^\d{2}\/\d{2}\/\d{4}$/.test(texto) && deFecha(aFecha(texto)) === texto
