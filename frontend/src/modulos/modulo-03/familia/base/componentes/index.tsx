import { useEffect, useRef, type ComponentPropsWithRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import type { EstadoFamilia, TonoFamilia } from '../datos/tipos'
import { IconoFamilia } from './Icono'
import './componentes.css'

export { IconoFamilia } from './Icono'

/**
 * Componentes comunes del Portal de padres y apoderados (Figma "Módulo 3 · Padre y apoderado", sección Componentes).
 * Cada entregable del portal los importa desde `../base/componentes` y no los copia.
 * Todos se adaptan solos a la versión Celular (≤ 760 px).
 */

/** Título de la pantalla y subtítulo gris. */
export function EncabezadoFamilia({ titulo, subtitulo }: { titulo: string; subtitulo?: string }) {
  return <header className="m3f-encabezado">
    <h1>{titulo}</h1>
    {subtitulo && <p>{subtitulo}</p>}
  </header>
}

/** Figma: botón "Continuar" principal (#102d8a, 42 px) y secundario (blanco con borde, 46 px). En celular ocupan todo el ancho. */
export function BotonFamilia({ variante = 'principal', className = '', type = 'button', ...props }:
  ComponentPropsWithRef<'button'> & { variante?: 'principal' | 'secundario' }) {
  return <button {...props} type={type} className={'m3f-boton m3f-boton-' + variante + (className ? ' ' + className : '')} />
}

/** Igual que BotonFamilia pero como enlace (navega a otra ruta del portal). */
export function EnlaceBotonFamilia({ variante = 'principal', className = '', ...props }:
  ComponentPropsWithRef<'a'> & { variante?: 'principal' | 'secundario' }) {
  return <a {...props} className={'m3f-boton m3f-boton-' + variante + (className ? ' ' + className : '')} />
}

/** Fila de botones al pie de una pantalla (en celular se apilan a todo el ancho). */
export function AccionesFamilia({ children }: { children: ReactNode }) {
  return <div className="m3f-acciones">{children}</div>
}

/** Figma: etiqueta "Estado" (25 px, punto ● y texto de 11 px) en azul, verde, ámbar, rojo o gris. */
export function EstadoEtiqueta({ estado, tono, children }: { estado?: EstadoFamilia; tono?: TonoFamilia; children?: ReactNode }) {
  return <span className={'m3f-estado m3f-tono-' + (estado?.tono ?? tono ?? 'info')}>
    <span aria-hidden="true">●</span>{estado?.texto ?? children}
  </span>
}

/** Tarjeta blanca de radio 16 con borde #e2e8f0. */
export function TarjetaFamilia({ className = '', children, ...props }: ComponentPropsWithRef<'section'>) {
  return <section {...props} className={'m3f-tarjeta' + (className ? ' ' + className : '')}>{children}</section>
}

/** Aviso de color con título y texto (ej. "Vinculación enviada", "Revisa el vínculo declarado"). */
export function AvisoFamilia({ tono = 'aviso', titulo, children }: { tono?: TonoFamilia; titulo: string; children?: ReactNode }) {
  return <section className={'m3f-aviso m3f-tono-' + tono} role={tono === 'error' ? 'alert' : undefined}>
    <h2>{titulo}</h2>
    {children}
  </section>
}

/** Figma: "Etiqueta" + "Dato disponible" (campo de 44 px). Sin `onChange` se muestra como dato de solo lectura. */
export function CampoFamilia({ etiqueta, valor, id, onChange, tipo = 'text', requerido }: {
  etiqueta: string; valor: string; id?: string; onChange?: (valor: string) => void; tipo?: string; requerido?: boolean
}) {
  const campoId = id ?? 'm3f-campo-' + etiqueta.toLowerCase().replace(/[^a-z0-9]+/g, '-')
  return <div className="m3f-campo">
    <label htmlFor={campoId}>{etiqueta}</label>
    {onChange
      ? <input id={campoId} type={tipo} value={valor} required={requerido} onChange={evento => {
          evento.currentTarget.setCustomValidity('')
          onChange(evento.currentTarget.value)
        }} />
      : <output id={campoId}>{valor}</output>}
  </div>
}

/** Tarjeta con campos en dos columnas (una en celular). Figma: "Ficha del estudiante", "Vincular estudiante". */
export function FormularioFamilia({ children }: { children: ReactNode }) {
  return <TarjetaFamilia className="m3f-formulario">{children}</TarjetaFamilia>
}

/**
 * Ventana del portal. Figma: "Ventana · Enviar solicitud" (520 px, radio 16, botón × de 36 px).
 * Las acciones se apilan como en Figma. Escape o clic fuera la cierran.
 */
export function ModalFamilia({ titulo, onCerrar, acciones, children }: {
  titulo: string; onCerrar: () => void; acciones?: ReactNode; children?: ReactNode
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
  return createPortal(<div className="m3f-superposicion" onMouseDown={evento => { if (evento.target === evento.currentTarget) onCerrar() }}>
    <div ref={ref} role="dialog" aria-modal="true" aria-labelledby="m3f-modal-titulo" tabIndex={-1} className="m3f-modal">
      <div className="m3f-modal-cabecera">
        <h2 id="m3f-modal-titulo">{titulo}</h2>
        <button type="button" className="m3f-modal-x" aria-label="Cerrar" onClick={onCerrar}><IconoFamilia nombre="cerrar" /></button>
      </div>
      {children}
      {acciones && <div className="m3f-modal-acciones">{acciones}</div>}
    </div>
  </div>, document.body)
}

/** Pantalla temporal para las rutas del menú que aún no subió su entregable. */
export function EnConstruccionFamilia({ titulo, entregable }: { titulo: string; entregable: string }) {
  return <>
    <EncabezadoFamilia titulo={titulo} subtitulo="Pantalla en construcción" />
    <AvisoFamilia tono="info" titulo="En construcción"><p>Esta pantalla la agregará el entregable {entregable} en su rama.</p></AvisoFamilia>
  </>
}
