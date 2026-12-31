import { useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { PantallaAcceso, CAMPO, BOTON_ORO, BOTON_BORDE } from '../acceso/Marca'
import { revisarClave } from '../acceso/sesion'
import { Ico, Modal } from './kit'
import { consumirEnlace, emitirEnlace, estadoEnlace, expirarEnlace, VIGENCIA_MS } from './enlaces'
import '../acceso/diseno.css'

const BTN_PRIMARIO = 'inline-flex items-center justify-center rounded bg-primary px-gutter-md py-gutter-sm font-label text-label-md text-on-primary hover:bg-primary-hover'
const volverAlLogin = (
  <a href="#acceso" className="inline-flex w-fit items-center gap-gutter-xs font-label text-label-sm text-primary hover:underline">
    <Ico n="arrow_back" className="text-[14px]" />Volver al inicio de sesión
  </a>
)
const mmss = (ms: number) => {
  const s = Math.max(0, Math.ceil(ms / 1000))
  return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0')
}
const CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/* ───────── 1. Solicitar enlace (#acceso/recuperar) ───────── */
export function SolicitarRecuperacion() {
  const [correo, setCorreo] = useState('')
  const [error, setError] = useState(false)
  const [ventana, setVentana] = useState<'invalido' | 'generica' | null>(null)
  const [codigo, setCodigo] = useState('')
  const [inicio, setInicio] = useState(0)
  const [ahora, setAhora] = useState(Date.now())

  useEffect(() => {
    if (!inicio) return
    const t = window.setInterval(() => setAhora(Date.now()), 1000)
    return () => window.clearInterval(t)
  }, [inicio])

  const enviar = (e: FormEvent) => {
    e.preventDefault()
    if (!CORREO.test(correo.trim())) { setError(true); setVentana('invalido'); return }
    setError(false); setCodigo(emitirEnlace()); setInicio(Date.now()); setAhora(Date.now()); setVentana('generica')
  }
  const abrirEnlace = () => { window.location.hash = 'acceso/restablecer?enlace=' + codigo }

  return (
    <PantallaAcceso ancho="max-w-[400px]">
      <div className="m1d">
        <div className="flex flex-col gap-gutter-lg">
        <header className="flex flex-col gap-gutter-xs">
          {volverAlLogin}
          <h2 className="mt-gutter-xs font-headline text-headline-md text-primary-deep">Recuperar acceso</h2>
          <p className="font-body text-body-sm text-muted text-pretty">Ingresa tu correo institucional o de recuperación registrado.</p>
        </header>
        <form onSubmit={enviar} noValidate className="flex flex-col gap-gutter-md">
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-primary-deep">Correo de recuperación</span>
            <input type="email" inputMode="email" value={correo} onChange={e => { setCorreo(e.target.value); setError(false) }}
              placeholder="correo@institucion.edu.pe" className={CAMPO} aria-invalid={error} />
            {error && <span role="alert" className="font-body text-body-sm text-error">Ingresa un correo electrónico con formato válido.</span>}
          </label>
          <button type="submit" className={BOTON_ORO + ' w-full'}>Enviar enlace de recuperación</button>
        </form>
        {inicio > 0 && ventana === null && (
          <div role="status" className="flex flex-col gap-gutter-sm rounded border border-outline bg-info-bg p-gutter-md">
            <p className="font-label text-label-md text-on-info-bg">Solicitud procesada</p>
            <p className="font-body text-body-sm text-on-info-bg text-pretty">Si el correo ingresado corresponde a una cuenta habilitada, recibirás un enlace de un solo uso válido por 1 minuto. No se informa si la cuenta existe o no.</p>
            <div className="flex items-center justify-between border-t border-outline pt-gutter-xs">
              <span className="font-label text-label-sm text-on-info-bg tabular-nums">Vigencia: {mmss(VIGENCIA_MS - (ahora - inicio))} min</span>
              <button type="button" onClick={abrirEnlace} className="font-label text-label-sm text-on-info-bg hover:underline">Abrir enlace (demo) →</button>
            </div>
          </div>
        )}
        </div>
      </div>

      {ventana === 'invalido' && (
        <Modal title="Formato de correo electrónico inválido" size="max-w-xl" onClose={() => setVentana(null)}
          footer={<><a href="#acceso" className={BOTON_BORDE + ' mr-auto'}>Volver a inicio</a><button type="button" onClick={() => setVentana(null)} className={BOTON_ORO}>Corregir correo</button></>}>
          <div className="flex items-start gap-gutter-md rounded border border-error bg-error-bg p-gutter-md text-on-error-bg">
            <Ico n="error" className="mt-0.5 text-[18px]" />
            <p className="font-body text-body-md">Verifique que el correo contenga arroba (@) y un dominio válido antes de solicitar el enlace de recuperación.</p>
          </div>
          <p className="font-body text-body-sm text-muted">Ejemplo válido: usuario@institucion.edu.pe</p>
        </Modal>
      )}
      {ventana === 'generica' && (
        <Modal title="Solicitud procesada" size="max-w-xl" onClose={() => setVentana(null)}
          footer={<><a href="#acceso" className={BOTON_BORDE + ' mr-auto'}>Volver a inicio</a>
            <button type="button" onClick={() => { expirarEnlace(codigo); setVentana(null) }} className={BOTON_BORDE}>Simular expirado</button>
            <button type="button" onClick={abrirEnlace} className={BOTON_ORO}>Abrir enlace (demo)</button></>}>
          <div className="flex items-start gap-gutter-md rounded border border-info bg-info-bg p-gutter-md text-on-info-bg">
            <Ico n="mark_email_read" className="mt-0.5 text-[18px]" />
            <div className="flex flex-col gap-gutter-xs">
              <p className="font-label text-label-md">Instrucciones enviadas si la cuenta existe</p>
              <p className="font-body text-body-md">Por seguridad, no confirmamos si el correo ingresado está registrado. Si corresponde a una cuenta activa, recibirá un enlace temporal de un solo uso, válido por 1 minuto.</p>
            </div>
          </div>
          <p className="font-body text-body-sm text-muted">Prototipo sin envío real de correo. Puede simular la apertura del enlace recibido.</p>
        </Modal>
      )}
    </PantallaAcceso>
  )
}

/* ───────── 2. Nueva contraseña (#acceso/restablecer?enlace=…) ───────── */
const leerCodigo = () => new URLSearchParams(window.location.hash.split('?')[1] ?? '').get('enlace')

export function RestablecerCuenta() {
  const [codigo, setCodigo] = useState(leerCodigo)
  const [ahora, setAhora] = useState(Date.now())
  const [nueva, setNueva] = useState('')
  const [confirma, setConfirma] = useState('')
  const [ver, setVer] = useState(false)
  const [ventana, setVentana] = useState<'confirmar' | 'listo' | 'reglas' | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    const t = window.setInterval(() => setAhora(Date.now()), 1000)
    const h = () => { setCodigo(leerCodigo()); setNueva(''); setConfirma(''); setVentana(null) }
    window.addEventListener('hashchange', h)
    return () => { window.clearInterval(t); window.removeEventListener('hashchange', h) }
  }, [])

  const { estado, expira } = useMemo(() => estadoEnlace(codigo), [codigo, ahora]) // eslint-disable-line react-hooks/exhaustive-deps
  const reglas = revisarClave(nueva).slice(0, 3)
  const coincide = nueva !== '' && nueva === confirma
  const reglasOk = reglas.slice(0, 3).every(r => r.ok)

  const guardar = (e: FormEvent) => {
    e.preventDefault()
    if (!reglasOk || !coincide) { setError('Las contraseñas deben coincidir y tener al menos 15 caracteres y no usar contraseñas comunes.'); setVentana('reglas'); return }
    setError(''); setVentana('confirmar')
  }
  const confirmar = () => { if (codigo) consumirEnlace(codigo); setNueva(''); setConfirma(''); setVentana('listo') }

  if (estado !== 'valido' && ventana !== 'listo') {
    const usado = estado === 'usado'
    return (
      <PantallaAcceso ancho="max-w-[400px]">
        <div className="m1d">
          <div className="flex flex-col gap-gutter-lg">
          <header className="flex flex-col gap-gutter-xs">
            {volverAlLogin}
            <h2 className="mt-gutter-xs font-headline text-headline-md text-primary-deep">{usado ? 'Enlace ya utilizado' : 'Enlace vencido o ya utilizado'}</h2>
          </header>
          <div className="flex items-start gap-gutter-md rounded border border-warning bg-warning-bg p-gutter-md text-on-warning-bg">
            <Ico n={usado ? 'link_off' : 'timer_off'} className="mt-0.5 text-[18px]" />
            <p className="font-body text-body-md">{usado ? 'Este enlace de un solo uso ya fue canjeado anteriormente. Por seguridad, no puede reutilizarse.' : 'Este enlace superó el límite de expiración de 1 minuto o ya fue consumido. Solicita un nuevo enlace.'}</p>
          </div>
          <a href="#acceso/recuperar" className={BOTON_ORO + ' w-full'}>Solicitar nuevo enlace</a>
          </div>
        </div>
      </PantallaAcceso>
    )
  }

  return (
    <PantallaAcceso ancho="max-w-[400px]">
      <div className="m1d">
        <div className="flex flex-col gap-gutter-lg">
        <header className="flex flex-col gap-gutter-xs">
          <h2 className="font-headline text-headline-md text-primary-deep">Establecer nueva contraseña</h2>
          <p className="font-body text-body-sm text-muted">Enlace de un solo uso verificado.</p>
        </header>
        <div className="flex items-center gap-gutter-xs font-label text-label-sm text-muted tabular-nums">
          <Ico n="timer" className="text-[14px]" /><span>{mmss(expira - ahora)}</span>
        </div>
        <form onSubmit={guardar} noValidate className="flex flex-col gap-gutter-md">
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-primary-deep">Nueva contraseña</span>
            <span className="relative block">
              <input type={ver ? 'text' : 'password'} value={nueva} onChange={e => setNueva(e.target.value)} autoComplete="new-password" className={CAMPO + ' pr-10'} />
              <button type="button" aria-label={ver ? 'Ocultar contraseña' : 'Mostrar contraseña'} onClick={() => setVer(v => !v)} className="absolute right-gutter-sm top-1/2 -translate-y-1/2 text-muted hover:text-primary-deep">
                <Ico n={ver ? 'visibility_off' : 'visibility'} className="text-[18px]" />
              </button>
            </span>
          </label>
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-primary-deep">Confirmar nueva contraseña</span>
            <input type={ver ? 'text' : 'password'} value={confirma} onChange={e => setConfirma(e.target.value)} autoComplete="new-password" className={CAMPO} />
          </label>
          <ul className="flex flex-col gap-gutter-xs">
            {[...reglas.map(r => ({ ok: r.ok, texto: r.texto })), { ok: coincide, texto: 'Coincidencia exacta confirmada' }].map(r => (
              <li key={r.texto} className={'flex items-center gap-gutter-xs font-body text-body-sm ' + (r.ok ? 'text-success' : 'text-muted')}>
                <Ico n={r.ok ? 'check_circle' : 'radio_button_unchecked'} className="text-[14px]" />{r.texto}
              </li>
            ))}
          </ul>
          <button type="submit" className={BOTON_ORO + ' w-full'}>Guardar nueva contraseña</button>
        </form>
        </div>
      </div>

      {ventana === 'reglas' && (
        <Modal title="Validación de nueva contraseña" size="max-w-xl" onClose={() => setVentana(null)}
          footer={<button type="button" onClick={() => setVentana(null)} className={BOTON_ORO}>Continuar</button>}>
          <ul className="flex flex-col gap-gutter-sm">
            {[...reglas, { ok: coincide, texto: 'Coincidencia exacta confirmada' }].map(r => (
              <li key={r.texto} className={'flex items-center gap-gutter-sm font-body text-body-md ' + (r.ok ? 'text-success' : 'text-error')}>
                <Ico n={r.ok ? 'check_circle' : 'error'} className="text-[18px]" />{r.texto}
              </li>
            ))}
          </ul>
          {error && <p role="alert" className="font-body text-body-sm text-muted">{error}</p>}
        </Modal>
      )}
      {ventana === 'confirmar' && (
        <Modal title="Confirmar guardado de nueva contraseña" size="max-w-xl" onClose={() => setVentana(null)}
          footer={<><button type="button" onClick={() => setVentana(null)} className={BOTON_BORDE}>Cancelar</button><button type="button" onClick={confirmar} className={BOTON_ORO}>Confirmar cambio</button></>}>
          <div className="flex items-start gap-gutter-md rounded border border-info bg-info-bg p-gutter-md text-on-info-bg">
            <Ico n="key" className="mt-0.5 text-[18px]" />
            <p className="font-body text-body-md">¿Confirma actualizar su contraseña institucional? El enlace temporal actual quedará invalidado.</p>
          </div>
        </Modal>
      )}
      {ventana === 'listo' && (
        <Modal title="Contraseña actualizada con éxito" size="max-w-xl" onClose={() => { window.location.hash = 'acceso' }}
          footer={<><span className="mr-auto font-mono text-mono-sm text-muted">Prototipo sin persistencia</span><button type="button" onClick={() => { window.location.hash = 'acceso' }} className={BOTON_ORO}>Continuar a login</button></>}>
          <div className="flex items-start gap-gutter-md rounded border border-success bg-success-bg p-gutter-md text-on-success-bg">
            <Ico n="check_circle" className="mt-0.5 text-[18px]" />
            <p className="font-body text-body-md">Su nueva contraseña se aplicó en este prototipo sin persistencia real. El enlace de un solo uso quedó invalidado y el cambio fue registrado en auditoría.</p>
          </div>
        </Modal>
      )}
    </PantallaAcceso>
  )
}

/* ───────── 3. Bandeja de recuperación asistida (#recuperacion) ───────── */
type EstadoSol = 'PENDIENTE' | 'VERIFICADA' | 'RESTABLECIDA' | 'PRESENCIAL'
type Canal = 'REMOTO' | 'PRESENCIAL'
interface Solicitud { id: string; usuario: string; nombre: string; documento: string; correo: string; canal: Canal; estado: EstadoSol }

const INICIALES: Solicitud[] = [
  { id: 'SOL-DEMO-001', usuario: 'demo.docente', nombre: 'Usuario Demo Docente', documento: 'DEMO-003', correo: 'demo.docente@example.test', canal: 'REMOTO', estado: 'PENDIENTE' },
  { id: 'SOL-DEMO-002', usuario: 'demo.auxiliar', nombre: 'Usuario Demo Auxiliar', documento: 'DEMO-004', correo: 'demo.auxiliar@example.test', canal: 'PRESENCIAL', estado: 'VERIFICADA' },
  { id: 'SOL-DEMO-003', usuario: 'demo.operador', nombre: 'Usuario Demo Operador', documento: 'DEMO-005', correo: 'demo.operador@example.test', canal: 'REMOTO', estado: 'RESTABLECIDA' },
]
const ETIQUETA: Record<EstadoSol, { texto: string; clase: string; verif: string }> = {
  PENDIENTE: { texto: 'PENDIENTE', clase: 'bg-warning-bg text-on-warning-bg', verif: 'Pendiente verificación' },
  VERIFICADA: { texto: 'LISTA PARA ATENCIÓN', clase: 'bg-info-bg text-on-info-bg', verif: 'Verificada por Dirección' },
  RESTABLECIDA: { texto: 'RESUELTA (DEMO)', clase: 'bg-success-bg text-on-success-bg', verif: 'Verificada · DEMO Hoy' },
  PRESENCIAL: { texto: 'DERIVADA A PRESENCIAL', clase: 'bg-surface-subtle text-muted', verif: 'No verificada · presencial' },
}
const SELECT = 'rounded border border-outline bg-surface-card px-gutter-md py-gutter-sm font-body text-body-sm text-primary-deep'

export function RecuperacionCuentas() {
  const [filas, setFilas] = useState<Solicitud[]>(INICIALES)
  const [fEstado, setFEstado] = useState('')
  const [fCanal, setFCanal] = useState('')
  const [atender, setAtender] = useState<Solicitud | 'nueva' | null>(null)
  const [cuenta, setCuenta] = useState('')
  const [canal, setCanal] = useState<Canal>('REMOTO')
  const [verificada, setVerificada] = useState(true)
  const [motivo, setMotivo] = useState('Solicitud de recuperación asistida verificada por Dirección.')
  const [error, setError] = useState(false)
  const [hecho, setHecho] = useState<Solicitud | null>(null)

  const visibles = filas.filter(f => (!fEstado || f.estado === fEstado) && (!fCanal || f.canal === fCanal))

  const abrir = (s: Solicitud | 'nueva') => {
    setAtender(s); setError(false); setVerificada(true)
    setMotivo('Solicitud de recuperación asistida verificada por Dirección.')
    setCuenta(s === 'nueva' ? 'demo.auxiliar · DEMO-004' : s.usuario + ' · ' + s.documento)
    setCanal(s === 'nueva' ? 'REMOTO' : s.canal)
  }
  const buscar = (): Solicitud | undefined => atender && atender !== 'nueva' ? atender : filas.find(f => cuenta.startsWith(f.usuario)) ?? filas[1]
  const confirmar = () => {
    if (!verificada || !motivo.trim()) { setError(true); return }
    const sol = buscar()
    if (!sol) return
    const act = { ...sol, canal, estado: 'RESTABLECIDA' as const }
    setFilas(fs => fs.map(f => f.id === sol.id ? act : f))
    setAtender(null); setHecho(act)
  }
  const derivar = () => {
    const sol = buscar()
    if (sol) setFilas(fs => fs.map(f => f.id === sol.id ? { ...f, canal: 'PRESENCIAL', estado: 'PRESENCIAL' } : f))
    setAtender(null)
  }

  return (
    <div className="m1d">
      <div className="flex flex-col gap-gutter-lg">
      <section className="flex flex-wrap items-end justify-between gap-gutter-md rounded-md border border-outline bg-surface-card p-gutter-md">
        <div className="flex flex-wrap items-end gap-gutter-md">
          <label className="flex flex-col gap-gutter-xs"><span className="font-label text-label-sm text-primary-deep">Estado</span>
            <select value={fEstado} onChange={e => setFEstado(e.target.value)} className={SELECT}>
              <option value="">Todos los estados</option><option value="PENDIENTE">Pendiente de verificación</option>
              <option value="VERIFICADA">Identidad verificada</option><option value="RESTABLECIDA">Restablecida</option><option value="PRESENCIAL">Derivada a presencial</option>
            </select></label>
          <label className="flex flex-col gap-gutter-xs"><span className="font-label text-label-sm text-primary-deep">Canal</span>
            <select value={fCanal} onChange={e => setFCanal(e.target.value)} className={SELECT}>
              <option value="">Todos los canales</option><option value="REMOTO">Remoto oficial</option><option value="PRESENCIAL">Presencial</option>
            </select></label>
        </div>
        <button type="button" onClick={() => abrir('nueva')} className={BTN_PRIMARIO + ' gap-gutter-sm whitespace-nowrap'}>
          <Ico n="lock_reset" className="text-[18px]" /><span>Iniciar restablecimiento asistido</span></button>
      </section>
      <section className="flex items-start gap-gutter-sm rounded-md border border-outline bg-info-bg px-gutter-lg py-gutter-md">
        <Ico n="verified_user" className="mt-0.5 text-[18px] text-on-info-bg" />
        <p className="font-body text-body-sm text-on-info-bg text-pretty"><strong>Flujo administrativo asistido:</strong> Dirección confirma la identidad y el contacto registrado de la persona solicitante (por canal remoto oficial o presencial). TI emite una credencial temporal de un solo uso y registra responsable y fecha en auditoría.</p>
      </section>
      <section className="overflow-x-auto rounded-md border border-outline bg-surface-card">
        <table className="w-full min-w-[820px] border-collapse text-left">
          <thead className="border-b border-outline bg-surface-subtle"><tr>
            {['Solicitud', 'Cuenta / Titular', 'Canal', 'Verificación Dirección', 'Estado'].map(h => <th key={h} scope="col" className="px-gutter-md py-gutter-sm font-label text-label-md text-primary-deep">{h}</th>)}
            <th scope="col" className="px-gutter-md py-gutter-sm text-right font-label text-label-md text-primary-deep">Acción</th></tr></thead>
          <tbody className="divide-y divide-outline">
            {visibles.length === 0 && <tr><td colSpan={6} className="px-gutter-md py-gutter-xl text-center font-body text-body-sm text-muted">No hay solicitudes con esos filtros.</td></tr>}
            {visibles.map(f => (
              <tr key={f.id}>
                <td className="whitespace-nowrap px-gutter-md py-gutter-md font-body text-body-sm text-primary-deep tabular-nums">{f.id}</td>
                <td className="px-gutter-md py-gutter-md"><p className="font-label text-label-md text-primary-deep">{f.usuario} · {f.nombre}</p><p className="font-body text-body-sm text-muted">{f.documento} · {f.correo}</p></td>
                <td className="whitespace-nowrap px-gutter-md py-gutter-md font-body text-body-sm">{f.canal === 'REMOTO' ? 'Remoto oficial' : 'Presencial'}</td>
                <td className="whitespace-nowrap px-gutter-md py-gutter-md font-body text-body-sm text-on-surface-card">{ETIQUETA[f.estado].verif}</td>
                <td className="whitespace-nowrap px-gutter-md py-gutter-md"><span className={'inline-flex rounded-sm px-gutter-sm py-gutter-xs font-label text-label-sm ' + ETIQUETA[f.estado].clase}>{ETIQUETA[f.estado].texto}</span></td>
                <td className="whitespace-nowrap px-gutter-md py-gutter-md text-right">
                  {f.estado === 'RESTABLECIDA' || f.estado === 'PRESENCIAL'
                    ? <button type="button" onClick={() => setHecho(f)} className="inline-flex items-center rounded border border-outline bg-surface-card px-gutter-sm py-gutter-xs font-label text-label-sm text-primary-deep hover:bg-surface-subtle">Ver detalle</button>
                    : <button type="button" onClick={() => abrir(f)} className={(f.estado === 'VERIFICADA' ? 'bg-primary text-on-primary hover:bg-primary-hover' : 'border border-outline bg-surface-card text-primary-deep hover:bg-surface-subtle') + ' inline-flex items-center rounded px-gutter-sm py-gutter-xs font-label text-label-sm'}>Atender</button>}
                </td>
              </tr>))}
          </tbody>
        </table>
      </section>

      {atender && (
        <Modal title="Restablecimiento asistido de acceso" onClose={() => setAtender(null)}
          footer={<><button type="button" onClick={() => setAtender(null)} className={BOTON_BORDE + ' mr-auto'}>Cancelar</button>
            {error && !verificada && <button type="button" onClick={derivar} className={BOTON_BORDE}>Derivar a presencial</button>}
            <button type="button" onClick={confirmar} className={BTN_PRIMARIO}>Confirmar restablecimiento</button></>}>
          <div className="grid grid-cols-1 gap-gutter-md md:grid-cols-2">
            <label className="flex flex-col gap-gutter-xs"><span className="font-label text-[13px] leading-5 text-primary-deep">Cuenta solicitante (demo)</span>
              <input value={cuenta} onChange={e => setCuenta(e.target.value)} placeholder="Usuario o número de documento" className={CAMPO} /></label>
            <label className="flex flex-col gap-gutter-xs"><span className="font-label text-[13px] leading-5 text-primary-deep">Canal de atención</span>
              <select value={canal} onChange={e => setCanal(e.target.value as Canal)} className={SELECT}><option value="REMOTO">Remoto oficial</option><option value="PRESENCIAL">Presencial</option></select></label>
          </div>
          <div className="flex flex-col gap-gutter-sm rounded border border-outline bg-surface-subtle p-4">
            <label className="inline-flex cursor-pointer items-start gap-gutter-sm">
              <input type="checkbox" checked={verificada} onChange={e => setVerificada(e.target.checked)} className="mt-0.5 rounded-sm border-outline" />
              <span className="font-label text-[13px] leading-5 text-primary-deep">Dirección confirmó la identidad y el contacto registrado</span></label>
            <p className="font-body text-[14px] leading-6 text-muted">No se permite restablecer la cuenta si la identidad no está verificada. Si no se logra verificar por canal remoto, indicar atención presencial.</p>
          </div>
          <label className="flex flex-col gap-gutter-xs"><span className="font-label text-[13px] leading-5 text-primary-deep">Motivo obligatorio</span>
            <textarea rows={3} value={motivo} onChange={e => setMotivo(e.target.value)} placeholder="Registra el motivo del restablecimiento asistido..." className={CAMPO} /></label>
          {error && (!verificada || !motivo.trim()) && <div role="alert" className="rounded border border-error bg-error-bg px-gutter-md py-gutter-sm font-body text-[14px] leading-6 text-on-error-bg">Para continuar, Dirección debe confirmar la identidad y el contacto registrado, e ingresar el motivo obligatorio. Si no se logra verificar, derivar a atención presencial.</div>}
        </Modal>
      )}
      {hecho && (
        <Modal title={hecho.estado === 'PRESENCIAL' ? 'Solicitud derivada a presencial' : 'Restablecimiento asistido confirmado'} size="max-w-xl" onClose={() => setHecho(null)}
          footer={<><button type="button" onClick={() => setHecho(null)} className={BOTON_BORDE + ' mr-auto'}>Volver a Recuperación de cuentas</button>
            {hecho.estado === 'RESTABLECIDA' && <a href="#acceso" className={BTN_PRIMARIO}>Ir a cambio obligatorio (demo)</a>}</>}>
          <div className="flex items-start gap-gutter-md rounded border border-success bg-success-bg p-gutter-md text-on-success-bg">
            <Ico n="check_circle" className="mt-0.5 text-[18px]" />
            <div className="flex flex-col gap-gutter-xs"><p className="font-label text-label-md">{hecho.estado === 'PRESENCIAL' ? 'Atención presencial indicada (simulado)' : 'Restablecimiento registrado en auditoría (simulado)'}</p>
              <p className="font-body text-body-sm">Cuenta: {hecho.usuario} ({hecho.documento}) · Responsable: Usuario actual · Fecha: DEMO · Hoy 10:15.</p></div>
          </div>
          {hecho.estado === 'RESTABLECIDA' && <>
            <div className="flex flex-col gap-gutter-xs rounded border border-outline bg-surface-subtle p-gutter-md">
              <span className="font-label text-label-sm text-muted">Credencial temporal (emisión única de demostración)</span>
              <span className="flex items-center gap-gutter-sm font-mono text-mono-sm text-primary-deep"><Ico n="password" className="text-[18px]" />••••••••••••</span>
              <p className="font-body text-body-sm text-muted">La credencial temporal es de emisión única de demostración al confirmar y nunca vuelve a mostrarse en consultas posteriores.</p>
            </div>
            <p className="font-body text-body-sm text-muted"><strong className="text-primary-deep">Cambio obligatorio:</strong> en el siguiente ingreso del usuario con esta credencial temporal, el sistema exigirá definir una nueva contraseña personal.</p></>}
        </Modal>
      )}
      </div>
    </div>
  )
}
