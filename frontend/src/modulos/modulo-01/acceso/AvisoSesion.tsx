import { useEffect, useRef, useState } from 'react'
import { Ico, Modal } from './kit'
import { irA } from './nav'
import { cerrarSesion } from './sesion'
import './diseno.css'

const INACTIVIDAD_MS = 8 * 60 * 1000
const CUENTA_REGRESIVA_S = 120

/**
 * Aviso de inactividad de la sesión. Se monta dentro de una pantalla con sesión (por ejemplo, el panel principal):
 * tras un tiempo sin actividad pide renovar la sesión y, si no se responde, la cierra.
 */
export function AvisoSesion() {
  const [fase, setFase] = useState<'activa' | 'aviso' | 'renovada'>('activa')
  const [restante, setRestante] = useState(CUENTA_REGRESIVA_S)
  const temporizador = useRef<number>(0)

  useEffect(() => {
    if (fase !== 'activa') return
    const armar = () => {
      window.clearTimeout(temporizador.current)
      temporizador.current = window.setTimeout(() => { setRestante(CUENTA_REGRESIVA_S); setFase('aviso') }, INACTIVIDAD_MS)
    }
    const eventos = ['pointerdown', 'keydown', 'scroll'] as const
    eventos.forEach(e => window.addEventListener(e, armar, { passive: true }))
    armar()
    return () => { window.clearTimeout(temporizador.current); eventos.forEach(e => window.removeEventListener(e, armar)) }
  }, [fase])

  useEffect(() => {
    if (fase !== 'aviso') return
    if (restante <= 0) { cerrarSesion(); irA('acceso?motivo=expirada'); return }
    const t = window.setTimeout(() => setRestante(r => r - 1), 1000)
    return () => window.clearTimeout(t)
  }, [fase, restante])

  const tiempo = `${String(Math.floor(restante / 60)).padStart(2, '0')}:${String(restante % 60).padStart(2, '0')}`
  if (fase === 'aviso') return (
    <Modal title="Aviso de inactividad" size="max-w-lg" onClose={() => setFase('renovada')}
      footer={<>
        <button type="button" onClick={() => { cerrarSesion(); irA('acceso') }} className="mr-auto h-10 rounded border border-outline bg-surface-card px-gutter-md font-label text-label-md text-primary-deep hover:bg-surface-subtle">Cerrar sesión</button>
        <button type="button" onClick={() => setFase('renovada')} className="m1d-foco h-10 rounded bg-accent-gold px-gutter-lg font-label text-label-lg text-primary-deep hover:opacity-95">Renovar sesión</button>
      </>}>
      <div className="flex items-start gap-gutter-md rounded border border-warning bg-warning-bg px-gutter-md py-gutter-md text-on-warning-bg">
        <Ico n="hourglass_top" className="mt-0.5 text-[18px]" />
        <div className="flex flex-col gap-gutter-xs">
          <p className="font-body text-body-md">Su sesión se cerrará en {tiempo} min por inactividad.</p>
          <p className="font-body text-body-md">Renueve su sesión para continuar trabajando sin perder el contexto actual.</p>
        </div>
      </div>
    </Modal>
  )
  if (fase === 'renovada') return (
    <Modal title="Sesión renovada correctamente" size="max-w-lg" onClose={() => setFase('activa')}
      footer={<><span className="mr-auto font-mono text-mono-sm text-muted">Prototipo sin persistencia</span>
        <button type="button" onClick={() => setFase('activa')} className="m1d-foco h-10 rounded bg-primary px-gutter-lg font-label text-label-lg text-on-primary hover:bg-primary-hover">Continuar en el panel</button></>}>
      <div className="flex items-start gap-gutter-md rounded border border-success bg-success-bg px-gutter-md py-gutter-md text-on-success-bg">
        <Ico n="autorenew" className="mt-0.5 text-[18px]" />
        <p className="font-body text-body-md">Su sesión institucional fue renovada en este prototipo sin persistencia real.</p>
      </div>
    </Modal>
  )
  return null
}
