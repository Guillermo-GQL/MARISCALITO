import { useEffect, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Icono, type NombreIcono } from './Iconos'
import './ventanas.css'

/**
 * Superposición de los modales de M2-02: #0f172a al 55 % con desenfoque. En Figma el modal queda centrado
 * sobre el área de contenido (a la derecha del menú), no sobre toda la pantalla.
 */
export function Superposicion({ titulo, onCerrar, className, children }: {
  titulo: string; onCerrar: () => void; className: string; children: ReactNode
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
  return createPortal(<div className="m2p-superposicion" onMouseDown={evento => { if (evento.target === evento.currentTarget) onCerrar() }}>
    <div ref={ref} role="dialog" aria-modal="true" aria-label={titulo} tabIndex={-1} className={className}>{children}</div>
  </div>, document.body)
}

/** Figma: ventanas de 520 px de Periodo lectivo (Calendario 1:10324, Opciones 1:10298). */
export function Ventana({ icono, titulo, subtitulo, onCerrar, acciones, children, className = '' }: {
  icono: NombreIcono; titulo: string; subtitulo: ReactNode; onCerrar: () => void; acciones: ReactNode; children?: ReactNode; className?: string
}) {
  return <Superposicion titulo={titulo} onCerrar={onCerrar} className={'m2p-ventana ' + className}>
    <header className="m2p-ventana-cabecera">
      <span className="m2p-ventana-identidad"><Icono nombre={icono} tam={20} grosor={1.7} color="#102d8a" /></span>
      <h2>{titulo}</h2>
      <button type="button" className="m2p-ventana-x" aria-label="Cerrar" onClick={onCerrar}><Icono nombre="cerrar" tam={18} grosor={1.5} color="#64748b" /></button>
    </header>
    <p className="m2p-ventana-sub">{subtitulo}</p>
    {children}
    <footer className="m2p-ventana-acciones">{acciones}</footer>
  </Superposicion>
}

