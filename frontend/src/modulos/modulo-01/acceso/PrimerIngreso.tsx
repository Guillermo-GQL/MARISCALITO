import { useEffect, useState, type FormEvent } from 'react'
import { Ico, Modal } from './kit'
import { BOTON_BORDE, BOTON_ORO, CAMPO, PantallaAcceso, SelectorIdioma } from './Marca'
import { irA } from './nav'
import { CLAVE_TEMPORAL_DEMO, cerrarSesion, completarPrimerIngreso, revisarClave } from './sesion'

type Aviso = 'bienvenida' | 'politica' | 'temporal' | 'no-coincide' | 'debil' | 'confirmar' | 'listo' | 'expirada' | null
const BTN_PRIMARIO = 'm1d-foco h-10 rounded bg-primary px-gutter-lg font-label text-label-lg text-on-primary hover:bg-primary-hover'
const BTN_ORO = 'm1d-foco h-10 rounded bg-accent-gold px-gutter-lg font-label text-label-lg text-primary-deep hover:opacity-95'
const BTN_SECUNDARIO = 'h-10 rounded border border-outline bg-surface-card px-gutter-lg font-label text-label-lg text-primary-deep hover:bg-surface-subtle'
const TIEMPO_MAXIMO = 10 * 60 * 1000

function Caja({ tono, icono, titulo, children }: { tono: 'warning' | 'error' | 'success' | 'info'; icono: string; titulo?: string; children: React.ReactNode }) {
  const c = { warning: 'border-warning bg-warning-bg text-on-warning-bg', error: 'border-error bg-error-bg text-on-error-bg', success: 'border-success bg-success-bg text-on-success-bg', info: 'border-info bg-info-bg text-on-info-bg' }[tono]
  return (
    <div className={'flex items-start gap-gutter-md rounded border px-gutter-md py-gutter-md ' + c}>
      <Ico n={icono} className="mt-0.5 text-[18px]" />
      <div className="flex flex-col gap-gutter-xs">{titulo && <p className="font-label text-label-lg">{titulo}</p>}<div className="font-body text-body-md">{children}</div></div>
    </div>
  )
}

/** Cambio obligatorio de contraseña en el primer ingreso con credencial temporal (#acceso/primer-ingreso). */
export default function PrimerIngreso() {
  const [temporal, setTemporal] = useState('')
  const [nueva, setNueva] = useState('')
  const [confirma, setConfirma] = useState('')
  const [error, setError] = useState(false)
  const [aviso, setAviso] = useState<Aviso>('bienvenida')
  const [idioma, setIdioma] = useState(false)
  const requisitos = revisarClave(nueva, temporal)

  useEffect(() => {
    document.title = 'Cambio obligatorio de contraseña — Mariscalito'
    const t = window.setTimeout(() => setAviso('expirada'), TIEMPO_MAXIMO)
    return () => window.clearTimeout(t)
  }, [])

  const enviar = (e: FormEvent) => {
    e.preventDefault()
    if (!temporal.trim() || !nueva || !confirma) return setError(true)
    setError(false)
    if (temporal !== CLAVE_TEMPORAL_DEMO) return setAviso('temporal')
    if (nueva !== confirma) return setAviso('no-coincide')
    if (requisitos.some(r => !r.ok)) return setAviso('debil')
    setAviso('confirmar')
  }
  const salir = () => { cerrarSesion(); irA('acceso') }
  const cerrar = () => setAviso(null)

  return (
    <>
      <PantallaAcceso ancho="max-w-[400px]" onIdioma={() => setIdioma(true)}>
        <header className="flex flex-col gap-gutter-xs">
          <span className="inline-flex w-fit rounded-sm bg-warning-bg px-gutter-sm py-gutter-xs font-label text-label-sm text-on-warning-bg">CAMBIO OBLIGATORIO</span>
          <h2 className="mt-gutter-xs font-headline text-headline-md text-primary-deep">Actualiza tu contraseña temporal</h2>
          <p className="font-body text-body-sm text-muted">Primer ingreso detectado. Define tu contraseña personal.</p>
        </header>
        <form onSubmit={enviar} noValidate className="flex flex-col gap-gutter-md">
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-primary-deep">Contraseña temporal recibida</span>
            <input type="password" value={temporal} onChange={e => setTemporal(e.target.value)} placeholder="Ingresa la clave temporal" autoComplete="off" className={CAMPO} />
          </label>
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-primary-deep">Nueva contraseña personal</span>
            <input type="password" value={nueva} onChange={e => setNueva(e.target.value)} placeholder="Mínimo 15 caracteres y rechazo de contraseñas comunes" autoComplete="new-password" className={CAMPO} />
          </label>
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-primary-deep">Confirmar nueva contraseña</span>
            <input type="password" value={confirma} onChange={e => setConfirma(e.target.value)} placeholder="Repite tu nueva contraseña" autoComplete="new-password" className={CAMPO} />
          </label>
          {error && <p role="alert" className="font-body text-body-sm text-error">Completa todos los campos y verifica que la nueva contraseña coincida (mínimo 15 caracteres y sin contraseñas comunes).</p>}
          <div className="flex items-center gap-gutter-sm pt-gutter-xs">
            <button type="button" onClick={salir} className={BOTON_BORDE}>Cancelar</button>
            <button type="submit" className={BOTON_ORO + ' flex-1 !py-gutter-sm !text-label-md'}>Confirmar y continuar</button>
          </div>
          <button type="button" onClick={() => setAviso('politica')} className="self-start font-label text-label-sm text-primary hover:underline">Ver política de contraseña</button>
        </form>
      </PantallaAcceso>

      {idioma && <SelectorIdioma onCerrar={() => setIdioma(false)} />}

      {aviso === 'bienvenida' && (
        <Modal title="Aviso: cambio obligatorio de contraseña" size="max-w-xl" onClose={cerrar}
          footer={<><button type="button" onClick={() => setAviso('politica')} className={BTN_SECUNDARIO + ' mr-auto'}>Ver política</button>
            <button type="button" onClick={cerrar} className={BTN_PRIMARIO}>Continuar</button></>}>
          <Caja tono="info" icono="password">Ingresó con una credencial temporal de único uso. Debe establecer una contraseña personal antes de acceder al panel.</Caja>
        </Modal>
      )}
      {aviso === 'politica' && (
        <Modal title="Política institucional de contraseña" size="max-w-xl" onClose={cerrar}
          footer={<><span className="mr-auto font-mono text-mono-sm text-muted">Estándar de seguridad</span><button type="button" onClick={cerrar} className={BTN_PRIMARIO}>Entendido</button></>}>
          <ul className="flex flex-col gap-gutter-sm font-body text-body-md text-on-surface">
            <li>• Longitud mínima de 15 caracteres y rechazo de contraseñas comunes.</li>
            <li>• Al menos una mayúscula, una minúscula, un número y un símbolo.</li>
            <li>• Distinta de la contraseña temporal entregada.</li>
          </ul>
        </Modal>
      )}
      {aviso === 'temporal' && (
        <Modal title="Contraseña temporal inválida" size="max-w-xl" onClose={cerrar}
          footer={<><button type="button" onClick={salir} className={BTN_SECUNDARIO + ' mr-auto'}>Volver al login</button><button type="button" onClick={cerrar} className={BTN_ORO}>Corregir</button></>}>
          <Caja tono="error" icono="error" titulo="La contraseña temporal no coincide o caducó">
            Verifique la credencial temporal emitida por el administrador. El límite de intentos fallidos está pendiente de definición institucional.
          </Caja>
        </Modal>
      )}
      {aviso === 'no-coincide' && (
        <Modal title="Error: las contraseñas no coinciden" size="max-w-xl" onClose={cerrar}
          footer={<><button type="button" onClick={salir} className={BTN_SECUNDARIO + ' mr-auto'}>Salir</button><button type="button" onClick={cerrar} className={BTN_ORO}>Corregir</button></>}>
          <Caja tono="error" icono="error">La confirmación no coincide con la nueva contraseña ingresada.</Caja>
        </Modal>
      )}
      {aviso === 'debil' && (
        <Modal title="Política de contraseña incumplida" size="max-w-xl" onClose={cerrar}
          footer={<><button type="button" onClick={salir} className={BTN_SECUNDARIO + ' mr-auto'}>Cancelar</button><button type="button" onClick={cerrar} className={BTN_ORO}>Corregir</button></>}>
          <Caja tono="warning" icono="policy">La nueva contraseña no cumple con todos los requisitos mínimos de seguridad institucional.</Caja>
          <ul className="flex flex-col gap-gutter-sm">
            {requisitos.map(r => (
              <li key={r.texto} className={'flex items-center gap-gutter-sm font-body text-body-md ' + (r.ok ? 'text-success' : 'text-error')}>
                <Ico n={r.ok ? 'check_circle' : 'cancel'} className="text-[16px]" />{r.texto}
              </li>
            ))}
          </ul>
        </Modal>
      )}
      {aviso === 'confirmar' && (
        <Modal title="Confirmar actualización de contraseña" size="max-w-xl" onClose={cerrar}
          footer={<><button type="button" onClick={cerrar} className={BTN_SECUNDARIO + ' mr-auto'}>Cancelar</button><button type="button" onClick={() => setAviso('listo')} className={BTN_PRIMARIO}>Confirmar</button></>}>
          <Caja tono="info" icono="verified_user">Al confirmar, se reemplazará la credencial temporal y podrá continuar al panel principal.</Caja>
        </Modal>
      )}
      {aviso === 'listo' && (
        <Modal title="Contraseña actualizada — sesión continúa" size="max-w-xl" onClose={() => { completarPrimerIngreso(); irA('panel') }}
          footer={<><span className="mr-auto font-mono text-mono-sm text-muted">Prototipo sin persistencia</span>
            <button type="button" onClick={() => { completarPrimerIngreso(); irA('panel') }} className={BTN_PRIMARIO}>Ir al Panel principal</button></>}>
          <Caja tono="success" icono="check_circle">Su contraseña temporal fue reemplazada (simulación sin persistencia). Su sesión continúa activa hacia el panel.</Caja>
        </Modal>
      )}
      {aviso === 'expirada' && (
        <Modal title="Expiró la sesión durante el primer ingreso" size="max-w-xl" onClose={salir}
          footer={<><span className="mr-auto font-mono text-mono-sm text-muted">Sesión cerrada</span><button type="button" onClick={salir} className={BTN_PRIMARIO}>Aceptar</button></>}>
          <Caja tono="warning" icono="schedule">El tiempo máximo para completar el cambio inicial expiró. Vuelva a iniciar sesión con su credencial temporal.</Caja>
        </Modal>
      )}
    </>
  )
}
