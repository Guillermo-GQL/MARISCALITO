/* Utilidades visuales de esta carpeta (íconos y ventana modal). Los estilos están en diseno.css. */
import { useEffect, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

const ICONOS: Record<string, string> = {
  arrow_back: "<path d='m12 19-7-7 7-7'/><path d='M19 12H5'/>",
  check_circle: "<circle cx='12' cy='12' r='10'/><path d='m9 12 2 2 4-4'/>",
  close: "<path d='M18 6 6 18'/><path d='m6 6 12 12'/>",
  error: "<circle cx='12' cy='12' r='10'/><path d='M12 8v4'/><path d='M12 16h.01'/>",
  key: "<path d='m21 2-9.6 9.6'/><circle cx='7.5' cy='15.5' r='5.5'/><path d='m15.5 7.5 3 3L22 7l-3-3'/>",
  link_off: "<path d='M9 17H7A5 5 0 0 1 7 7'/><path d='M15 7h2a5 5 0 0 1 4 8'/><line x1='8' x2='12' y1='12' y2='12'/><line x1='2' x2='22' y1='2' y2='22'/>",
  lock_reset: "<rect width='18' height='11' x='3' y='11' rx='2'/><path d='M7 11V7a5 5 0 0 1 10 0v4'/><path d='M12 15v2'/>",
  mark_email_read: "<path d='M22 13V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v12c0 1.1.9 2 2 2h8'/><path d='m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7'/><path d='m16 19 2 2 4-4'/>",
  password: "<rect width='18' height='11' x='3' y='11' rx='2'/><path d='M7 11V7a5 5 0 0 1 10 0v4'/><path d='M8 16h.01'/><path d='M12 16h.01'/><path d='M16 16h.01'/>",
  radio_button_unchecked: "<circle cx='12' cy='12' r='9'/>",
  timer: "<line x1='10' x2='14' y1='2' y2='2'/><line x1='12' x2='15' y1='14' y2='11'/><circle cx='12' cy='14' r='8'/>",
  timer_off: "<path d='M10 2h4'/><path d='M4.6 11a8 8 0 0 0 1.7 8.7 8 8 0 0 0 8.7 1.7'/><path d='M7.4 7.4a8 8 0 0 1 10.3 1 8 8 0 0 1 .9 10.2'/><path d='m2 2 20 20'/><path d='M12 12v-2'/>",
  verified_user: "<path d='M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z'/><path d='m9 12 2 2 4-4'/>",
  visibility: "<path d='M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0'/><circle cx='12' cy='12' r='3'/>",
  visibility_off: "<path d='M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49'/><path d='M14.084 14.158a3 3 0 0 1-4.242-4.242'/><path d='M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143'/><path d='m2 2 20 20'/>",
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
