import { useEffect, useId, useRef } from 'react'
import type { ReactNode } from 'react'
import { BotonFamilia, IconoFamilia } from '../base/componentes'
import { hrefFamilia } from '../base/rutas'
import './portal-ui.css'

export function Pantalla({ titulo, detalle, children, clase = '' }: {
  titulo: string; detalle: string; children?: ReactNode; clase?: string
}) {
  return <div className={'m3fc ' + clase}>
    <header className="m3fc-titulo"><h1>{titulo}</h1><p>{detalle}</p></header>
    {children}
  </div>
}

export function Caja({ children, titulo, color, className = '' }: {
  children: ReactNode; titulo?: string; color?: 'azul' | 'verde' | 'amarillo'; className?: string
}) {
  return <section className={'m3fc-caja ' + (color ? 'm3fc-' + color + ' ' : '') + className}>
    {titulo && <h2>{titulo}</h2>}{children}
  </section>
}

export function Aviso({ titulo, children, color = 'verde' }: {
  titulo: string; children: ReactNode; color?: 'azul' | 'verde' | 'amarillo'
}) {
  return <div className={'m3fc-aviso m3fc-' + color} role="status"><strong>{titulo}</strong><p>{children}</p></div>
}

export function Chip({ children, color = 'azul' }: { children: ReactNode; color?: 'azul' | 'verde' | 'amarillo' | 'gris' }) {
  return <span className={'m3fc-chip m3fc-' + color}>{children}</span>
}

export function Accion({ children, onClick, ruta, variant = 'normal', pressed }: {
  children: ReactNode; onClick?: () => void; ruta?: string; variant?: 'primaria' | 'normal' | 'banda' | 'plana'; pressed?: boolean
}) {
  const className = 'm3fc-accion m3fc-accion-' + variant
  if (ruta) return <a href={hrefFamilia(ruta)} className={className}>{children}</a>
  return <BotonFamilia variante={variant === 'primaria' ? 'principal' : 'secundario'} className={className} onClick={onClick} aria-pressed={pressed}>{children}</BotonFamilia>
}

export function Acciones({ children, pila = false }: { children: ReactNode; pila?: boolean }) {
  return <div className={'m3fc-acciones' + (pila ? ' m3fc-pila' : '')}>{children}</div>
}

export function Ficha({ datos }: { datos: [string, string][] }) {
  return <dl className="m3fc-ficha">{datos.map(([nombre, valor]) => <div key={nombre}><dt>{nombre}</dt><dd>{valor}</dd></div>)}</dl>
}

export function Documento({ titulo, detalle, estado, color, children }: {
  titulo: string; detalle: string; estado: string; color?: 'azul' | 'verde' | 'amarillo' | 'gris'; children?: ReactNode
}) {
  return <Caja className="m3fc-documento">
    <div className="m3fc-documento-linea">
      <IconoFamilia nombre="documento" />
      <div><strong>{titulo}</strong><p>{detalle}</p></div>
    </div>
    <div><Chip color={color}>{estado}</Chip></div>
    {children}
  </Caja>
}

export function Seguimiento({ estados }: { estados: [string, string, string] }) {
  const etiquetas = ['Solicitud', 'Matrícula en Mariscalito', 'Verificación oficial en SIAGIE']
  return <div className="m3fc-seguimiento">{estados.map((status, i) => <Caja key={etiquetas[i]}>
    <p>{etiquetas[i]}</p><Chip color={status === 'Pendiente' ? 'gris' : ['Aprobada', 'Formalizada', 'Verificada'].includes(status) ? 'verde' : 'azul'}>{status}</Chip>
  </Caja>)}</div>
}

export function Ventana({ titulo, asunto, detalle, children, cerrar, sesion = false }: {
  titulo: string; asunto?: string; detalle?: string; children: ReactNode; cerrar: () => void; sesion?: boolean
}) {
  const id = useId()
  const ref = useRef<HTMLDialogElement>(null)
  const cerrarRef = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    const dialog = ref.current
    const anterior = document.activeElement
    dialog?.showModal()
    cerrarRef.current?.focus()
    return () => {
      dialog?.close()
      if (anterior instanceof HTMLElement && anterior.isConnected) anterior.focus()
    }
  }, [])
  return <dialog ref={ref} className={'m3fc-ventana' + (sesion ? ' m3fc-ventana-sesion' : '')} aria-labelledby={id} aria-describedby={detalle ? id + '-detalle' : undefined}
    onCancel={event => { event.preventDefault(); cerrar() }}
    onClick={event => { if (event.target === event.currentTarget) cerrar() }}>
    <div className="m3fc-ventana-interior">
      <header>
        <h2 id={id}>{titulo}</h2>
        {!sesion && <button ref={cerrarRef} type="button" onClick={cerrar} aria-label="Cerrar ventana"><IconoFamilia nombre="cerrar" /></button>}
      </header>
      {asunto && <strong>{asunto}</strong>}
      {detalle && <p id={id + '-detalle'}>{detalle}</p>}
      {children}
    </div>
  </dialog>
}
