import type { ComponentPropsWithRef } from 'react'
import './componentes.css'

/**
 * Figma: "C2C · Botón · Principal" (3393:1130) y "C2C · Botón · Secundario" (3393:1132), 160 × 40.
 */
export function BotonM2({ variante = 'principal', className = '', type = 'button', ...props }:
  ComponentPropsWithRef<'button'> & { variante?: 'principal' | 'secundario' }) {
  return <button {...props} type={type} className={'m2-boton m2-boton-' + variante + ' ' + className} />
}
