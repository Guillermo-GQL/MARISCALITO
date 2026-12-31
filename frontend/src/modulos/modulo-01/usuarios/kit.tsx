/* Utilidades visuales de esta carpeta (íconos y ventana modal). Los estilos están en diseno.css. */
import { useEffect, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

const ICONOS: Record<string, string> = {
  block: "<circle cx='12' cy='12' r='10'/><path d='m4.9 4.9 14.2 14.2'/>",
  check_circle: "<circle cx='12' cy='12' r='10'/><path d='m9 12 2 2 4-4'/>",
  close: "<path d='M18 6 6 18'/><path d='m6 6 12 12'/>",
  error: "<circle cx='12' cy='12' r='10'/><path d='M12 8v4'/><path d='M12 16h.01'/>",
  history: "<path d='M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8'/><path d='M3 3v5h5'/><path d='M12 7v5l4 2'/>",
  lock: "<rect width='18' height='11' x='3' y='11' rx='2'/><path d='M7 11V7a5 5 0 0 1 10 0v4'/>",
  visibility_off: "<path d='M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49'/><path d='M14.084 14.158a3 3 0 0 1-4.242-4.242'/><path d='M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143'/><path d='m2 2 20 20'/>",
  warning: "<path d='m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3'/><path d='M12 9v4'/><path d='M12 17h.01'/>",
}

/** Ícono SVG (trazos tipo Lucide, licencia ISC). El tamaño se controla con la clase de texto, p. ej. text-[18px]. */
export function Ico({ n, className = '' }: { n: string; className?: string }) {
  return <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" strokeWidth="2"
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={'inline-block shrink-0 align-middle ' + className}
    dangerouslySetInnerHTML={{ __html: ICONOS[n] ?? '' }} />
}

/** Ventana modal con fondo atenuado. Se cierra con Escape y el foco queda dentro mientras está abierta. */
export function Modal({ title, onClose, children, footer, size = 'max-w-2xl', labelledBy = 'm1d-modal-titulo' }: {
  title: string; onClose: () => void; children: ReactNode; footer?: ReactNode; size?: string; labelledBy?: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const previo = document.activeElement as HTMLElement | null
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const foco = ref.current?.querySelector<HTMLElement>('input:not([disabled]),select,textarea,button.m1d-foco')
    ;(foco ?? ref.current)?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.stopPropagation(); onClose() }
      if (e.key === 'Tab' && ref.current) {
        const f = [...ref.current.querySelectorAll<HTMLElement>('a[href],button:not([disabled]),input:not([disabled]),select,textarea,[tabindex]:not([tabindex="-1"])')]
        if (!f.length) return
        if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus() }
        else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus() }
      }
    }
    document.addEventListener('keydown', onKey)
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = overflow; previo?.focus?.() }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return createPortal(
    <div className="m1d">
      <div role="dialog" aria-modal="true" aria-labelledby={labelledBy} className="fixed inset-0 z-50 flex items-center justify-center bg-primary-deep/60 p-gutter-xl"
        onMouseDown={e => { if (e.target === e.currentTarget) onClose() }}>
        <div ref={ref} tabIndex={-1} className={'flex max-h-[90vh] w-full flex-col overflow-hidden rounded-lg border border-outline-strong/40 bg-surface-card shadow-2xl ' + size}>
          <div className="flex shrink-0 items-center justify-between gap-gutter-md border-b border-outline px-7 py-5">
            <h2 id={labelledBy} className="font-headline text-headline-lg leading-snug text-primary-deep">{title}</h2>
            <button type="button" aria-label="Cerrar" onClick={onClose} className="flex h-10 w-9 shrink-0 items-center justify-center rounded-md text-muted hover:bg-surface-subtle hover:text-primary-deep">
              <Ico n="close" className="text-[20px]" />
            </button>
          </div>
          <div className="flex flex-1 flex-col gap-5 overflow-y-auto px-7 py-6">{children}</div>
          {footer && <div className="flex shrink-0 flex-wrap items-center justify-end gap-3 border-t border-outline bg-surface px-7 py-5">{footer}</div>}
        </div>
      </div>
    </div>, document.body)
}
