import { useEffect, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import './componentes.css'

/**
 * Superposición de Figma ("Fondo · Superposición": #0f172a al 55 %, desenfoque 2 px) con el modal centrado.
 * El ancho y el alto los define cada pantalla con className. Escape o clic fuera cierran.
 */
export function ModalM2({ titulo, onCerrar, className = '', children }: {
  titulo: string; onCerrar: () => void; className?: string; children: ReactNode
}) {
  const ref = useRef<HTMLDivElement>(null)
  const cerrar = useRef(onCerrar)
  cerrar.current = onCerrar
  useEffect(() => {
    const anterior = document.activeElement
    ref.current?.focus()
    const tecla = (evento: KeyboardEvent) => { if (evento.key === 'Escape') cerrar.current() }
    document.addEventListener('keydown', tecla)
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', tecla)
      document.body.style.overflow = overflow
      if (anterior instanceof HTMLElement && anterior.isConnected) anterior.focus()
    }
  }, [])
  return createPortal(<div className="m2-superposicion" onMouseDown={evento => { if (evento.target === evento.currentTarget) onCerrar() }}>
    <div ref={ref} role="dialog" aria-modal="true" aria-label={titulo} tabIndex={-1} className={'m2-modal ' + className}>
      {children}
    </div>
  </div>, document.body)
}

/** Botón × de cierre de los modales. */
export function CerrarModal({ onClick, className = '' }: { onClick: () => void; className?: string }) {
  return <button type="button" className={'m2-modal-x ' + className} aria-label="Cerrar" onClick={onClick}>×</button>
}
