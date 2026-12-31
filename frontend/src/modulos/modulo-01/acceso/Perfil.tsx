import { useEffect, useRef, useState } from 'react'
import { Ico, Modal } from './kit'
import { CAMPO } from './Marca'
import { irA } from './nav'
import { CUENTAS_DEMO, cuentaActual, revisarClave } from './sesion'
import './diseno.css'

type Ventana = 'editar' | 'correo' | 'duplicado' | 'guardado' | 'correo-listo' | 'avatar' | 'clave' | 'clave-lista' | null
const BTN_ORO = 'm1d-foco h-10 rounded bg-accent-gold px-gutter-lg font-label text-label-lg text-primary-deep hover:opacity-95'
const BTN_PRIMARIO = 'm1d-foco h-10 rounded bg-primary px-gutter-lg font-label text-label-lg text-on-primary hover:bg-primary-hover'
const BTN_SECUNDARIO = 'h-10 rounded border border-outline bg-surface-card px-gutter-lg font-label text-label-lg text-primary-deep hover:bg-surface-subtle'
const CORREO_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const ESTADO_COLOR: Record<string, string> = { ACTIVA: 'bg-success-bg text-on-success-bg', PENDIENTE: 'bg-warning-bg text-on-warning-bg', BLOQUEADA: 'bg-error-bg text-on-error-bg', INACTIVA: 'bg-surface-subtle text-muted', SUSPENDIDA: 'bg-info-bg text-on-info-bg' }

function Dato({ etiqueta, valor, mono }: { etiqueta: string; valor: string; mono?: boolean }) {
  return <div className="flex flex-col gap-gutter-xs"><dt className="font-body text-body-sm text-muted">{etiqueta}</dt><dd className={'text-on-surface ' + (mono ? 'font-mono text-mono-sm' : 'font-body text-body-md')}>{valor}</dd></div>
}

/** Mi perfil (#perfil). Solo se pueden editar los datos de contacto; el documento y el rol los administra Dirección. */
export default function Perfil({ abrir }: { abrir?: 'editar' | 'clave' }) {
  const cuenta = cuentaActual()
  const [telefono, setTelefono] = useState(cuenta.telefono)
  const [correo, setCorreo] = useState(cuenta.correoRecuperacion)
  const [borrador, setBorrador] = useState({ telefono: cuenta.telefono, correo: cuenta.correoRecuperacion })
  const [ventana, setVentana] = useState<Ventana>(abrir === 'editar' ? 'editar' : abrir === 'clave' ? 'clave' : null)
  const [error, setError] = useState('')
  const [avatar, setAvatar] = useState<string>()
  const [vistaAvatar, setVistaAvatar] = useState<string>()
  const archivo = useRef<HTMLInputElement>(null)
  const [claves, setClaves] = useState({ actual: '', nueva: '', confirma: '' })
  const [errorClave, setErrorClave] = useState('')

  useEffect(() => { document.title = 'Mi perfil — Mariscalito' }, [])
  useEffect(() => () => { if (avatar) URL.revokeObjectURL(avatar) }, [avatar])
  const iniciales = cuenta.nombre.split(' ').filter(p => !['Usuario', 'Demo'].includes(p)).map(p => p[0]).join('').slice(0, 2) || 'TI'

  const abrirEditar = () => { setBorrador({ telefono, correo }); setError(''); setVentana('editar') }
  const guardar = () => {
    if (!borrador.telefono.trim() || !CORREO_VALIDO.test(borrador.correo.trim())) return setError('Completa el teléfono y un correo de recuperación válido.')
    const nuevo = borrador.correo.trim().toLowerCase()
    const usado = CUENTAS_DEMO.some(c => c.usuario !== cuenta.usuario && (c.correo === nuevo || c.correoRecuperacion === nuevo))
    if (usado) return setVentana('duplicado')
    if (nuevo !== correo.toLowerCase()) return setVentana('correo')
    setTelefono(borrador.telefono.trim()); setVentana('guardado')
  }
  const aplicarCorreo = () => { setTelefono(borrador.telefono.trim()); setCorreo(borrador.correo.trim()); setVentana('correo-listo') }
  const cambiarClave = () => {
    const r = revisarClave(claves.nueva, claves.actual)
    if (!claves.actual) return setErrorClave('Ingresa tu contraseña actual.')
    if (claves.nueva !== claves.confirma) return setErrorClave('Las contraseñas no coinciden.')
    if (r.some(x => !x.ok)) return setErrorClave('La nueva contraseña no cumple la política: ' + r.filter(x => !x.ok).map(x => x.texto.toLowerCase()).join('; ') + '.')
    setClaves({ actual: '', nueva: '', confirma: '' }); setErrorClave(''); setVentana('clave-lista')
  }
  const elegirArchivo = (f?: File) => {
    if (!f) return
    if (!/^image\/(png|jpeg)$/.test(f.type) || f.size > 1024 * 1024) return setError('Selecciona una imagen PNG o JPG de hasta 1 MB.')
    setError(''); setVistaAvatar(URL.createObjectURL(f))
  }
  const cerrar = () => { setVentana(null); setError(''); setErrorClave('') }

  return (
    <div className="m1d">
      <div className="mx-auto flex max-w-4xl flex-col gap-gutter-lg">
        <header className="flex flex-col gap-gutter-xs">
          <p className="font-label text-label-sm uppercase text-muted">Cuenta</p>
          <h1 className="font-headline text-headline-lg text-primary-deep">Mi perfil institucional</h1>
        </header>
        <section className="flex flex-col gap-gutter-lg rounded-md border border-outline bg-surface-card p-gutter-xl">
          <div className="flex flex-wrap items-center gap-gutter-lg">
            {avatar
              ? <img src={avatar} alt="Avatar institucional" className="h-16 w-16 rounded-full border border-outline object-cover" />
              : <span className="flex h-16 w-16 items-center justify-center rounded-full bg-info-bg font-headline text-headline-md text-primary">{iniciales}</span>}
            <div className="flex flex-col gap-gutter-xs">
              <h2 className="font-headline text-headline-md text-primary-deep">{cuenta.nombre}</h2>
              <p className="font-mono text-mono-sm text-muted">{cuenta.usuario}</p>
            </div>
            <span className={'ml-auto rounded-sm px-gutter-sm py-gutter-xs font-label text-label-sm ' + ESTADO_COLOR[cuenta.estado]}>{cuenta.estado}</span>
          </div>
          <dl className="grid grid-cols-1 gap-gutter-lg border-t border-outline pt-gutter-lg sm:grid-cols-2">
            <Dato etiqueta="Documento (solo lectura)" valor={cuenta.documento} />
            <Dato etiqueta="Rol asignado" valor={cuenta.rol} mono />
            <Dato etiqueta="Correo institucional" valor={cuenta.correo} />
            <Dato etiqueta="Correo de recuperación" valor={correo} />
            <Dato etiqueta="Teléfono de contacto" valor={telefono} mono />
            <Dato etiqueta="Cargo" valor={cuenta.cargo} />
          </dl>
          <p className="rounded bg-surface px-gutter-md py-gutter-sm font-body text-body-sm text-muted">Solo puede actualizar sus datos de contacto. El documento y el rol son administrados por Dirección.</p>
          <div className="flex flex-wrap items-center justify-between gap-gutter-md border-t border-outline pt-gutter-lg">
            <div className="flex flex-wrap gap-gutter-md">
              <button type="button" onClick={() => { setVistaAvatar(undefined); setError(''); setVentana('avatar') }} className="font-label text-label-md text-primary hover:underline">Cambiar avatar</button>
              <button type="button" onClick={() => { setErrorClave(''); setVentana('clave') }} className="font-label text-label-md text-primary hover:underline">Cambiar contraseña</button>
            </div>
            <div className="flex gap-gutter-sm">
              <button type="button" onClick={() => irA('panel')} className={BTN_SECUNDARIO}>Volver al panel</button>
              <button type="button" onClick={abrirEditar} className={BTN_ORO}>Editar contacto</button>
            </div>
          </div>
        </section>
      </div>

      {ventana === 'editar' && (
        <Modal title="Editar datos de contacto propios" onClose={cerrar}
          footer={<><button type="button" onClick={cerrar} className={BTN_SECUNDARIO}>Cancelar</button><button type="button" onClick={guardar} className={BTN_ORO}>Guardar cambios</button></>}>
          <p className="font-body text-body-sm text-muted">Solo puede actualizar sus datos de contacto. El documento y el rol son administrados por Dirección.</p>
          <div className="flex flex-col gap-1"><label htmlFor="pf-doc" className="font-label text-[12px] leading-4 text-primary-deep">Documento (bloqueado)</label>
            <input id="pf-doc" value={cuenta.documento} disabled className={CAMPO + ' h-10 bg-surface-subtle font-mono text-muted'} /></div>
          <div className="grid grid-cols-1 gap-gutter-md sm:grid-cols-2">
            <div className="flex flex-col gap-1"><label htmlFor="pf-tel" className="font-label text-[12px] leading-4 text-primary-deep">Teléfono de contacto *</label>
              <input id="pf-tel" value={borrador.telefono} onChange={e => { setBorrador(b => ({ ...b, telefono: e.target.value })); setError('') }} className={CAMPO + ' h-10 font-mono'} /></div>
            <div className="flex flex-col gap-1"><label htmlFor="pf-correo" className="font-label text-[12px] leading-4 text-primary-deep">Correo de recuperación *</label>
              <input id="pf-correo" type="email" value={borrador.correo} onChange={e => { setBorrador(b => ({ ...b, correo: e.target.value })); setError('') }} className={CAMPO + ' h-10'} /></div>
          </div>
          {error && <p role="alert" className="font-body text-body-sm text-error">{error}</p>}
        </Modal>
      )}
      {ventana === 'correo' && (
        <Modal title="Confirmar cambio de correo de recuperación" size="max-w-xl" onClose={() => setVentana('editar')}
          footer={<><button type="button" onClick={() => setVentana('editar')} className={BTN_SECUNDARIO + ' mr-auto'}>Cancelar</button><button type="button" onClick={aplicarCorreo} className={BTN_PRIMARIO}>Confirmar</button></>}>
          <div className="flex items-start gap-gutter-md rounded border border-info bg-info-bg px-gutter-md py-gutter-md text-on-info-bg">
            <Ico n="mail" className="mt-0.5 text-[18px]" />
            <p className="font-body text-body-md">¿Confirma actualizar su correo de recuperación a <strong className="font-mono text-mono-sm">{borrador.correo.trim()}</strong>?</p>
          </div>
        </Modal>
      )}
      {ventana === 'duplicado' && (
        <Modal title="Error: correo duplicado" size="max-w-xl" onClose={() => setVentana('editar')}
          footer={<><button type="button" onClick={cerrar} className={BTN_SECUNDARIO + ' mr-auto'}>Cancelar</button><button type="button" onClick={() => setVentana('editar')} className={BTN_ORO}>Corregir</button></>}>
          <div className="flex items-start gap-gutter-md rounded border border-error bg-error-bg px-gutter-md py-gutter-md text-on-error-bg">
            <Ico n="error" className="mt-0.5 text-[18px]" /><p className="font-body text-body-md">El correo ingresado ya está registrado en otra cuenta institucional.</p>
          </div>
        </Modal>
      )}
      {(ventana === 'guardado' || ventana === 'correo-listo' || ventana === 'clave-lista') && (
        <Modal title={ventana === 'guardado' ? 'Cambios de perfil guardados' : ventana === 'correo-listo' ? 'Cambio de correo realizado' : 'Contraseña actualizada'} size="max-w-xl" onClose={cerrar}
          footer={<><span className="mr-auto font-mono text-mono-sm text-muted">Prototipo sin persistencia</span>
            <button type="button" onClick={cerrar} className={BTN_SECUNDARIO}>Ver mi perfil</button>
            <button type="button" onClick={() => irA('panel')} className={BTN_PRIMARIO}>Volver al panel</button></>}>
          <div className="flex items-start gap-gutter-md rounded border border-success bg-success-bg px-gutter-md py-gutter-md text-on-success-bg">
            <Ico n={ventana === 'correo-listo' ? 'mark_email_read' : 'check_circle'} className="mt-0.5 text-[18px]" />
            <p className="font-body text-body-md">{ventana === 'guardado' ? 'Sus datos de contacto fueron actualizados en este prototipo sin persistencia real.'
              : ventana === 'correo-listo' ? 'El nuevo correo de recuperación quedó registrado en modo prototipo sin persistencia real.'
              : 'Su contraseña fue actualizada en este prototipo sin persistencia real.'}</p>
          </div>
        </Modal>
      )}
      {ventana === 'avatar' && (
        <Modal title="Actualizar avatar institucional" size="max-w-xl" onClose={cerrar}
          footer={<><button type="button" onClick={cerrar} className={BTN_SECUNDARIO}>Cancelar</button>
            <button type="button" disabled={!vistaAvatar} onClick={() => { setAvatar(vistaAvatar); cerrar() }} className={BTN_ORO + ' disabled:opacity-50'}>Aplicar avatar</button></>}>
          <input ref={archivo} type="file" accept="image/png,image/jpeg" className="hidden" onChange={e => elegirArchivo(e.target.files?.[0])} />
          <button type="button" onClick={() => archivo.current?.click()} className="flex flex-col items-center gap-gutter-sm rounded border border-dashed border-outline-strong bg-surface px-gutter-lg py-gutter-xl hover:bg-surface-subtle">
            {vistaAvatar ? <img src={vistaAvatar} alt="Vista previa del avatar" className="h-20 w-20 rounded-full object-cover" /> : <Ico n="account_circle" className="text-[48px] text-muted" />}
            <span className="font-label text-label-md text-primary-deep">Seleccionar imagen PNG o JPG (máx. 1 MB)</span>
            <span className="font-body text-body-sm text-muted">Solo se muestra en esta sesión; no se sube ningún archivo</span>
          </button>
          {error && <p role="alert" className="font-body text-body-sm text-error">{error}</p>}
        </Modal>
      )}
      {ventana === 'clave' && (
        <Modal title="Cambiar contraseña" size="max-w-xl" onClose={cerrar}
          footer={<><button type="button" onClick={cerrar} className={BTN_SECUNDARIO}>Cancelar</button><button type="button" onClick={cambiarClave} className={BTN_ORO}>Actualizar contraseña</button></>}>
          {([['actual', 'Contraseña actual'], ['nueva', 'Nueva contraseña'], ['confirma', 'Confirmar nueva contraseña']] as const).map(([k, et]) => (
            <div key={k} className="flex flex-col gap-1"><label htmlFor={'pf-' + k} className="font-label text-[12px] leading-4 text-primary-deep">{et}</label>
              <input id={'pf-' + k} type="password" value={claves[k]} onChange={e => { setClaves(c => ({ ...c, [k]: e.target.value })); setErrorClave('') }} className={CAMPO + ' h-10'} autoComplete={k === 'actual' ? 'current-password' : 'new-password'} /></div>
          ))}
          <p className="font-body text-body-sm text-muted">Mínimo 15 caracteres, con mayúscula, minúscula, número y símbolo; distinta de la actual.</p>
          {errorClave && <p role="alert" className="font-body text-body-sm text-error">{errorClave}</p>}
        </Modal>
      )}
    </div>
  )
}
