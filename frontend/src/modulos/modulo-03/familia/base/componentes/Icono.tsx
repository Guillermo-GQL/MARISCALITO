import type { CSSProperties } from 'react'
import type { IconoFamilia } from '../rutas'

/** Íconos de Figma (componente "Íconos" del portal), exportados a SVG de 20 × 20. Toman el color del texto (currentColor). */
const ARCHIVOS = import.meta.glob<string>('../recursos/iconos/*.svg', { eager: true, query: '?url', import: 'default' })
const url = (nombre: IconoFamilia) => ARCHIVOS[`../recursos/iconos/${nombre}.svg`]

export function IconoFamilia({ nombre, tamano = 20, className = '' }: { nombre: IconoFamilia; tamano?: number; className?: string }) {
  const estilo = { '--m3f-icono': `url("${url(nombre)}")`, width: tamano, height: tamano } as CSSProperties
  return <span className={'m3f-icono' + (className ? ' ' + className : '')} style={estilo} aria-hidden="true" />
}
