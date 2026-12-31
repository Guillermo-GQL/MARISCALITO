import type { ReactNode } from 'react'
import { Ico, Modal } from './kit'
import './diseno.css'

const logo = new URL('./imagenes/logo.png', import.meta.url).href
const fachada = new URL('./imagenes/fachada.jpg', import.meta.url).href

/** Estructura de las pantallas de acceso: fachada del colegio a la izquierda y tarjeta a la derecha. */
export function PantallaAcceso({ children, ancho = 'max-w-[380px]', onIdioma, idioma = 'ES' }: {
  children: ReactNode; ancho?: string; onIdioma?: () => void; idioma?: string
}) {
  return (
    <div className="m1d">
      <main id="contenido" tabIndex={-1} className="grid min-h-screen grid-cols-1 bg-sky-login font-body text-on-surface lg:grid-cols-[55fr_45fr]">
        <section className="relative flex min-h-[340px] flex-col justify-between overflow-hidden bg-primary p-gutter-md text-on-primary lg:min-h-screen">
          <img src={fachada} alt="Fachada de la I.E. Mariscal Castilla" className="absolute inset-0 h-full w-full object-cover object-center" />
          <div className="absolute inset-0 bg-gradient-to-b from-primary/75 via-primary/55 to-primary/80" aria-hidden="true" />
          <header className="relative z-10 flex max-w-[260px] flex-col items-start gap-gutter-sm">
            <img src={logo} alt="Escudo I.E. Mariscal Castilla" className="h-10 w-10 shrink-0 rounded-full object-contain" />
            <div className="flex flex-col items-start gap-gutter-xs">
              <h1 className="font-headline text-headline-md leading-tight text-on-primary">Sistema de Matrícula<br />y Asistencia</h1>
              <span className="h-1 w-7 bg-accent-gold" aria-hidden="true" />
              <p className="font-label text-label-md text-on-primary">I.E. Mariscal Castilla</p>
              <p className="font-body text-body-sm leading-tight text-on-primary">Secundaria · Daniel Hernández,<br />Tayacaja – Huancavelica</p>
            </div>
          </header>
          <footer className="relative z-10 flex flex-col gap-gutter-xs border-t border-on-primary/20 pt-gutter-sm">
            <p className="font-body text-body-sm text-on-primary">Código Modular 1629732 · Código Local 187074</p>
          </footer>
        </section>
        <section className="relative flex flex-col items-center justify-center bg-sky-login p-gutter-xl">
          <div className="absolute right-gutter-xl top-gutter-lg">
            <button type="button" onClick={onIdioma} className="inline-flex items-center gap-gutter-xs rounded border border-outline bg-surface-card px-gutter-sm py-gutter-xs font-label text-label-sm text-primary-deep hover:bg-surface-subtle">
              <Ico n="language" className="text-[14px]" /><span>{idioma}</span>
            </button>
          </div>
          <div className={'flex w-full flex-col gap-gutter-lg rounded-md border border-outline bg-surface-card p-gutter-xl ' + ancho}>{children}</div>
        </section>
      </main>
    </div>
  )
}

/** Selector de idioma de la interfaz (solo español está disponible). */
export function SelectorIdioma({ onCerrar }: { onCerrar: () => void }) {
  return (
    <Modal title="Seleccionar idioma de la interfaz" onClose={onCerrar} size="max-w-xl"
      footer={<>
        <button type="button" onClick={onCerrar} className="mr-auto h-10 rounded border border-outline bg-surface-card px-gutter-lg font-label text-label-lg text-primary-deep hover:bg-surface-subtle">Cancelar</button>
        <button type="button" onClick={onCerrar} className="m1d-foco h-10 rounded bg-primary px-gutter-lg font-label text-label-lg text-on-primary hover:bg-primary-hover">Mantener Español</button>
      </>}>
      <p className="font-body text-body-md text-muted">El idioma inicial institucional es Español (Perú). Los paquetes adicionales se muestran según disponibilidad de definición.</p>
      <ul className="overflow-hidden rounded border border-outline">
        <li className="flex items-center justify-between gap-gutter-md border-b border-outline bg-turquoise-soft/40 px-gutter-lg py-gutter-md">
          <div><p className="font-label text-label-md text-primary">Español (Perú)</p><p className="font-body text-body-md text-on-surface">Idioma institucional principal</p></div>
          <span className="rounded bg-success-bg px-gutter-sm py-gutter-xs font-mono text-mono-sm text-on-success-bg">ACTIVO</span>
        </li>
        <li className="flex items-center justify-between gap-gutter-md px-gutter-lg py-gutter-md opacity-80">
          <div><p className="font-label text-label-md text-primary">English (International)</p><p className="font-body text-body-md text-muted">Traducción secundaria en preparación</p></div>
          <span className="font-mono text-mono-sm text-muted">PENDIENTE</span>
        </li>
      </ul>
    </Modal>
  )
}

export const CAMPO = 'w-full rounded border border-outline bg-surface-card px-gutter-md py-gutter-sm font-body text-body-md text-on-surface placeholder:text-muted focus:border-turquoise focus:outline-none focus:ring-1 focus:ring-turquoise'
export const BOTON_ORO = 'inline-flex items-center justify-center rounded bg-accent-gold px-gutter-lg py-gutter-sm font-label text-label-lg text-on-accent-gold transition-opacity duration-state-change hover:opacity-95'
export const BOTON_BORDE = 'inline-flex items-center justify-center rounded border border-outline bg-surface-card px-gutter-md py-gutter-sm font-label text-label-md text-primary-deep hover:bg-surface-subtle'
