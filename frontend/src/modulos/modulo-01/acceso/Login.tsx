import { useEffect, useState, type FormEvent } from 'react'
import { Ico, Modal } from './kit'
import { BOTON_BORDE, BOTON_ORO, CAMPO, PantallaAcceso, SelectorIdioma } from './Marca'
import { irA } from './nav'
import { CLAVE_TEMPORAL_DEMO, cerrarSesion, iniciarSesion, sesionActual } from './sesion'

const MENSAJES = {
  vacio: 'Ingresa tu usuario y contraseña para continuar.',
  bloqueada: 'Tu cuenta está bloqueada por exceder el límite de intentos. Solicita el desbloqueo a Dirección o TI.',
  inactiva: 'Tu cuenta está inactiva. Comunícate con Dirección para reactivarla.',
  suspendida: 'Tu cuenta está suspendida temporalmente. Comunícate con Dirección.',
} as const

const motivoEnRuta = () => new URLSearchParams(location.hash.split('?')[1] ?? '').get('motivo')

/** Ingresar al sistema (#acceso). Si hay una sesión abierta, primero se confirma el cierre. */
export default function Login() {
  const [temporal, setTemporal] = useState(false)
  const [usuario, setUsuario] = useState('')
  const [clave, setClave] = useState('')
  const [ver, setVer] = useState(false)
  const [error, setError] = useState('')
  const [idioma, setIdioma] = useState(false)
  const [aviso, setAviso] = useState<'confirmar' | 'salida' | 'expirada' | null>(() =>
    sesionActual() ? 'confirmar' : motivoEnRuta() === 'expirada' ? 'expirada' : null)

  useEffect(() => { document.title = 'Inicio de sesión — Mariscalito' }, [])

  const alternar = (activar: boolean) => {
    setTemporal(activar); setError('')
    setUsuario(activar ? 'usuario.demo.temporal' : ''); setClave(activar ? CLAVE_TEMPORAL_DEMO : '')
  }

  const enviar = (e: FormEvent) => {
    e.preventDefault()
    if (temporal) return irA('acceso/primer-ingreso')
    const r = iniciarSesion(usuario, clave)
    if (r.ok) return irA('panel')
    if (r.motivo === 'primer-ingreso') return irA('acceso/primer-ingreso')
    setError(MENSAJES[r.motivo])
  }

  return (
    <>
      <PantallaAcceso onIdioma={() => setIdioma(true)}>
        <header className="flex flex-col gap-gutter-xs">
          {temporal && <span className="inline-flex w-fit rounded-sm bg-warning-bg px-gutter-sm py-gutter-xs font-label text-label-sm text-on-warning-bg">CUENTA TEMPORAL · PRIMER INGRESO</span>}
          <h2 className={'font-headline text-headline-md text-primary-deep' + (temporal ? ' mt-gutter-xs' : '')}>Iniciar sesión</h2>
          <p className="font-body text-body-sm text-muted">
            {temporal ? 'Ingresa con tu cuenta temporal asignada (ejemplo ficticio de prototipo).' : 'Ingresa tus credenciales para acceder al Módulo 1.'}
          </p>
        </header>
        {error && (
          <div role="alert" className="flex items-start gap-gutter-sm rounded border border-error bg-error-bg px-gutter-md py-gutter-sm">
            <Ico n="error" className="mt-px text-[16px] text-error" />
            <span className="font-body text-body-sm text-on-error-bg">{error}</span>
          </div>
        )}
        <form onSubmit={enviar} noValidate className="flex flex-col gap-gutter-md">
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-primary-deep">Usuario o código de cuenta</span>
            <input type="text" value={usuario} onChange={e => { setUsuario(e.target.value); setError('') }} placeholder="Ingresa tu usuario" autoComplete="username" className={CAMPO} />
          </label>
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-primary-deep">Contraseña</span>
            <div className="relative flex items-center">
              <input type={ver ? 'text' : 'password'} value={clave} onChange={e => { setClave(e.target.value); setError('') }} placeholder="Ingresa tu contraseña" autoComplete="current-password" className={CAMPO + ' pl-gutter-md pr-9'} />
              <button type="button" onClick={() => setVer(v => !v)} aria-label={ver ? 'Ocultar contraseña' : 'Mostrar contraseña'} className="absolute right-gutter-sm p-1 text-muted hover:text-primary-deep">
                <Ico n={ver ? 'visibility_off' : 'visibility'} className="text-[18px]" />
              </button>
            </div>
          </label>
          <div className="flex items-center justify-between gap-gutter-sm">
            <label className="inline-flex cursor-pointer items-center gap-gutter-sm">
              <input type="checkbox" className="rounded-sm border-outline" />
              <span className="font-body text-body-sm text-muted">Recordar equipo</span>
            </label>
            <a href="#acceso/recuperar" className="font-label text-label-sm text-primary hover:underline">¿Olvidaste tu contraseña?</a>
          </div>
          <button type="submit" className={BOTON_ORO + ' w-full'}>Iniciar sesión</button>
        </form>
        <div className="border-t border-outline pt-gutter-sm text-center">
          {temporal
            ? <button type="button" onClick={() => alternar(false)} className="font-label text-label-sm text-primary hover:underline">Volver al inicio de sesión normal</button>
            : <div className="flex items-center justify-between gap-gutter-sm">
                <span className="font-body text-body-sm text-muted">Acceso de prototipo:</span>
                <button type="button" onClick={() => alternar(true)} className="font-label text-label-sm text-primary hover:underline">Probar primer ingreso (demo)</button>
              </div>}
        </div>
      </PantallaAcceso>

      {idioma && <SelectorIdioma onCerrar={() => setIdioma(false)} />}

      {aviso === 'confirmar' && (
        <Modal title="Confirmar cierre de sesión" size="max-w-xl" onClose={() => irA('panel')}
          footer={<>
            <button type="button" onClick={() => irA('panel')} className={BOTON_BORDE + ' mr-auto h-10 font-label text-label-lg'}>Permanecer</button>
            <button type="button" onClick={() => { cerrarSesion(); setAviso('salida') }} className="m1d-foco h-10 rounded bg-accent-gold px-gutter-lg font-label text-label-lg text-primary-deep hover:opacity-95">Cerrar sesión</button>
          </>}>
          <div className="flex items-start gap-gutter-md rounded border border-warning bg-warning-bg px-gutter-md py-gutter-md text-on-warning-bg">
            <Ico n="logout" className="mt-0.5 text-[18px]" />
            <p className="font-body text-body-md">¿Está seguro de que desea cerrar su sesión institucional actual? Cualquier edición pendiente sin guardar se descartará.</p>
          </div>
        </Modal>
      )}
      {aviso === 'salida' && (
        <Modal title="Salida concluida correctamente" size="max-w-xl" onClose={() => setAviso(null)}
          footer={<><span className="mr-auto font-mono text-mono-sm text-muted">Prototipo sin persistencia</span>
            <button type="button" onClick={() => setAviso(null)} className="m1d-foco h-10 rounded bg-primary px-gutter-lg font-label text-label-lg text-on-primary hover:bg-primary-hover">Ir a login</button></>}>
          <div className="flex items-start gap-gutter-md rounded border border-success bg-success-bg px-gutter-md py-gutter-md text-on-success-bg">
            <Ico n="check_circle" className="mt-0.5 text-[18px]" />
            <p className="font-body text-body-md">Su sesión institucional se cerró de forma segura. Puede volver a ingresar cuando lo necesite.</p>
          </div>
        </Modal>
      )}
      {aviso === 'expirada' && (
        <Modal title="Sesión expirada por inactividad" size="max-w-xl" onClose={() => setAviso(null)}
          footer={<><span className="mr-auto font-mono text-mono-sm text-muted">Prototipo sin persistencia</span>
            <button type="button" onClick={() => setAviso(null)} className="m1d-foco h-10 rounded bg-primary px-gutter-lg font-label text-label-lg text-on-primary hover:bg-primary-hover">Volver a iniciar sesión</button></>}>
          <div className="flex items-start gap-gutter-md rounded border border-warning bg-warning-bg px-gutter-md py-gutter-md text-on-warning-bg">
            <Ico n="timer_off" className="mt-0.5 text-[18px]" />
            <div className="flex flex-col gap-gutter-xs">
              <p className="font-label text-label-lg">Su sesión institucional ha expirado</p>
              <p className="font-body text-body-md">Por seguridad, la sesión se cerró automáticamente tras un periodo de inactividad. Vuelva a autenticarse para continuar.</p>
            </div>
          </div>
        </Modal>
      )}
    </>
  )
}
