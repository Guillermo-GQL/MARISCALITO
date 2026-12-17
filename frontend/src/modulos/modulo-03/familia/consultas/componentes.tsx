import type { ReactNode } from 'react'
import './consultas.css'

/*
 * Piezas propias de M3-10. Estas pantallas del Figma usan otro estilo de tarjeta que el resto del portal:
 * borde #dce5f2 y radio 14, filas celestes y botones de 36 px a todo el ancho. Prefijo CSS: m3f-con-.
 */

/** Título (#17243e) y subtítulo. `bajo` agrega los 2 px de "Calendario y ampliaciones". */
export function EncabezadoConsultas({ titulo, subtitulo, bajo = false }: { titulo: string; subtitulo: string; bajo?: boolean }) {
  return <header className={'m3f-con-encabezado' + (bajo ? ' m3f-con-encabezado-bajo' : '')}>
    <h1>{titulo}</h1>
    <p>{subtitulo}</p>
  </header>
}

/** Tarjeta blanca con título de 18 px y contenido en columna. */
export function TarjetaConsultas({ titulo, children }: { titulo: string; children?: ReactNode }) {
  return <section className="m3f-con-tarjeta">
    <h2>{titulo}</h2>
    {children}
  </section>
}

/** Fila celeste con etiqueta y dato (ej. "Tema", "Motivo"). */
export function DatoConsultas({ etiqueta, valor }: { etiqueta: string; valor: string }) {
  return <div className="m3f-con-dato">
    <p className="m3f-con-dato-etiqueta">{etiqueta}</p>
    <p className="m3f-con-dato-valor">{valor}</p>
  </div>
}

/** Recuadro celeste con título azul (ej. "Oferta de vacantes", "Pendiente de respuesta"). */
export function NotaConsultas({ titulo, children }: { titulo: string; children?: ReactNode }) {
  return <section className="m3f-con-nota">
    <h2>{titulo}</h2>
    {children}
  </section>
}

/** Botón de 36 px a todo el ancho: principal (azul) o secundario (celeste). Siempre navega a otra ruta. */
export function BotonConsultas({ href, variante = 'secundario', children }: { href: string; variante?: 'principal' | 'secundario'; children: ReactNode }) {
  return <a className={'m3f-con-boton m3f-con-boton-' + variante} href={href}>{children}</a>
}

/** Párrafo gris de las tarjetas. */
export function TextoConsultas({ children }: { children: ReactNode }) {
  return <p className="m3f-con-texto">{children}</p>
}
