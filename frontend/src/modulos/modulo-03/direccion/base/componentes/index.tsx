import { useEffect, useRef, type ComponentPropsWithRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import type { TonoEstado } from '../datos/tipos'
import './componentes.css'

/**
 * Componentes comunes del Portal de Dirección (Figma "Módulo 3 · Director").
 * Cada entregable los importa desde `../base/componentes` y no los copia.
 */

/** Título y subtítulo de cada pantalla (28 px y 14 px). */
export function EncabezadoDireccion({ titulo, subtitulo }: { titulo: string; subtitulo: string }) {
  return <header className="m3d-encabezado">
    <h1>{titulo}</h1>
    <p>{subtitulo}</p>
  </header>
}

/** Botón de 38 px: "principal" (#102d8a) o "secundario" (blanco con borde). */
export function BotonDireccion({ variante = 'principal', className = '', type = 'button', ...props }:
  ComponentPropsWithRef<'button'> & { variante?: 'principal' | 'secundario' }) {
  return <button {...props} type={type} className={'m3d-boton m3d-boton-' + variante + (className ? ' ' + className : '')} />
}

/** Insignia de estado de las tablas (24 px de alto, 11 px). */
export function InsigniaDireccion({ tono = 'aviso', children }: { tono?: TonoEstado; children: ReactNode }) {
  return <span className={'m3d-insignia m3d-tono-' + tono}>{children}</span>
}

/** Aviso de color con título y texto (ej. "Aforo pendiente de acreditar", "Plan aprobado"). */
export function AvisoDireccion({ tono = 'aviso', titulo, children, className = '' }: {
  tono?: TonoEstado; titulo: string; children: ReactNode; className?: string
}) {
  return <section className={'m3d-aviso m3d-tono-' + tono + (className ? ' ' + className : '')} role={tono === 'exito' ? 'status' : undefined}>
    <h2>{titulo}</h2>
    <p>{children}</p>
  </section>
}

/** Tarjeta blanca con borde (radio 10). `titulo` y `descripcion` son opcionales. */
export function TarjetaDireccion({ titulo, descripcion, className = '', children }: {
  titulo?: string; descripcion?: string; className?: string; children?: ReactNode
}) {
  return <section className={'m3d-tarjeta' + (className ? ' ' + className : '')}>
    {(titulo || descripcion) && <div className="m3d-tarjeta-cabecera">
      {titulo && <h2>{titulo}</h2>}
      {descripcion && <p>{descripcion}</p>}
    </div>}
    {children}
  </section>
}

/** Fila de datos de 4 columnas: etiqueta (12 px) y valor (14 px, negrita). Figma: "Fuente y fecha de corte", "Información institucional". */
export function DatosDireccion({ datos }: { datos: { etiqueta: string; valor: ReactNode }[] }) {
  return <dl className="m3d-datos">
    {datos.map(dato => <div key={dato.etiqueta}><dt>{dato.etiqueta}</dt><dd>{dato.valor}</dd></div>)}
  </dl>
}

export interface ColumnaDireccion<T> {
  titulo: string
  /** Ancho de la columna en px tomado del frame (la última ocupa el resto). */
  ancho?: number
  celda: (fila: T) => ReactNode
  /** Texto en negrita (primera columna de varias tablas). */
  fuerte?: boolean
}

/** Tabla de Figma: cabecera de 38 px (#f8fafc) y filas de 54 px separadas por línea #e2e8f0. Se desplaza en horizontal en pantallas chicas. */
export function TablaDireccion<T>({ columnas, filas, clave, etiqueta }: {
  columnas: ColumnaDireccion<T>[]; filas: T[]; clave: (fila: T) => string; etiqueta: string
}) {
  return <div className="m3d-tabla-marco" role="region" aria-label={etiqueta} tabIndex={0}>
    <table className="m3d-tabla">
      <colgroup>{columnas.map(columna => <col key={columna.titulo} style={columna.ancho ? { width: columna.ancho } : undefined} />)}</colgroup>
      <thead><tr>{columnas.map(columna => <th key={columna.titulo} scope="col">{columna.titulo}</th>)}</tr></thead>
      <tbody>{filas.map(fila => <tr key={clave(fila)}>
        {columnas.map(columna => <td key={columna.titulo} className={columna.fuerte ? 'm3d-celda-fuerte' : undefined}>{columna.celda(fila)}</td>)}
      </tr>)}</tbody>
    </table>
  </div>
}

/** Botón de acción dentro de una fila de tabla (38 px, blanco con borde). */
export function AccionTabla(props: ComponentPropsWithRef<'button'>) {
  return <button type="button" {...props} className={'m3d-accion-tabla' + (props.className ? ' ' + props.className : '')} />
}

/**
 * Ventana de Figma ("Ventana · ..."): superposición #0f172a al 42 % y modal de 640 px con título, botón ×,
 * descripción, contenido y acciones. Escape o clic fuera la cierran.
 */
export function ModalDireccion({ titulo, descripcion, onCerrar, acciones, children, className = '' }: {
  titulo: string; descripcion?: ReactNode; onCerrar: () => void; acciones?: ReactNode; children?: ReactNode; className?: string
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
  return createPortal(<div className="m3d-superposicion" onMouseDown={evento => { if (evento.target === evento.currentTarget) onCerrar() }}>
    <div ref={ref} role="dialog" aria-modal="true" aria-labelledby="m3d-modal-titulo" tabIndex={-1} className={'m3d-modal' + (className ? ' ' + className : '')}>
      <div className="m3d-modal-cabecera">
        <h2 id="m3d-modal-titulo">{titulo}</h2>
        <button type="button" className="m3d-modal-x" aria-label="Cerrar" onClick={onCerrar}>×</button>
      </div>
      {descripcion && <p className="m3d-modal-descripcion">{descripcion}</p>}
      {children}
      {acciones && <div className="m3d-modal-acciones">{acciones}</div>}
    </div>
  </div>, document.body)
}

/** Campo de solo lectura de las ventanas: etiqueta (12 px) y caja gris de 40 px. */
export function CampoModal({ etiqueta, children }: { etiqueta: string; children: ReactNode }) {
  return <div className="m3d-campo">
    <p className="m3d-campo-etiqueta">{etiqueta}</p>
    <p className="m3d-campo-valor">{children}</p>
  </div>
}

/** Pantalla temporal para las rutas del menú que aún no subió su entregable. */
export function EnConstruccionDireccion({ titulo, entregable }: { titulo: string; entregable: string }) {
  return <>
    <EncabezadoDireccion titulo={titulo} subtitulo="Pantalla en construcción" />
    <TarjetaDireccion titulo="En construcción" descripcion={`Esta pantalla la agregará el entregable ${entregable} en su rama.`} />
  </>
}
