import { useState } from 'react'
import { Ico, Modal } from './kit'
import { COLOR_ESTADO, fmtFecha, guardarCuentas, leerCuentas, type CuentaDemo } from '../cuentas/datos'
import '../acceso/diseno.css'

const BTN_ORO = 'inline-flex h-10 items-center rounded bg-accent-gold px-gutter-lg font-label text-[13px] font-semibold leading-5 text-primary-deep hover:opacity-95'
const BTN_BORDE = 'inline-flex h-10 items-center rounded border border-outline bg-surface-card px-gutter-lg font-label text-[13px] leading-5 text-primary-deep hover:bg-surface-subtle'
const BTN_FILA = 'inline-flex items-center whitespace-nowrap rounded border border-outline px-gutter-sm py-gutter-xs font-label text-label-sm text-primary-deep hover:bg-surface-subtle'
const INPUT = 'h-10 w-full rounded border border-outline bg-surface-card px-gutter-md font-body text-[14px] leading-6'
const AREA = 'w-full rounded border border-outline bg-surface-card px-gutter-md py-gutter-sm font-body text-[14px] leading-6'
const ROT = 'font-label text-[12px] leading-4 text-primary-deep'
const PROTO = <span className="mr-auto font-mono text-mono-sm text-muted">Prototipo sin persistencia</span>
const ESTADOS = ['ACTIVA', 'INACTIVA', 'BLOQUEADA', 'PENDIENTE', 'SUSPENDIDA']

type V = null | 'bloqueo' | 'desbloquear' | 'desbloqueado' | 'vigencia' | 'vigencia-error' | 'intentos' | 'sesiones' | 'sesiones-ok' | 'politica' | 'suspender' | 'reactivar' | 'pendiente' | 'bloquear'

/** Estados y vigencias: listado de los 5 estados de cuenta, bloqueo, vigencia, sesiones y política de intentos. */
export function EstadosVigencia() {
  const [cuentas, setCuentas] = useState<CuentaDemo[]>(leerCuentas)
  const [estado, setEstado] = useState('ALL')
  const [q, setQ] = useState('')
  const [v, setV] = useState<V>(null)
  const [act, setAct] = useState<CuentaDemo | null>(null)
  const [fecha, setFecha] = useState({ desde: '2026-12-16', hasta: '2027-12-31' })
  const [motivo, setMotivo] = useState('')
  const [err, setErr] = useState('')
  const [aviso, setAviso] = useState('')
  const [pol, setPol] = useState({ intentos: 'Definido por TI (pendiente de confirmación)', duracion: 'Definido por TI (pendiente de confirmación)' })
  const cerrar = () => { setV(null); setErr('') }
  const abrir = (c: CuentaDemo, vv: V) => { setAct(c); setMotivo(''); setErr(''); setV(vv) }
  const cambiar = (c: CuentaDemo, parche: Partial<CuentaDemo>, msg: string) => { const n = cuentas.map(x => x.id === c.id ? { ...x, ...parche } : x); setCuentas(n); guardarCuentas(n); setAviso(msg) }

  const lista = cuentas.filter(c => (estado === 'ALL' || c.estado === estado) && (c.usuario + c.id).toLowerCase().includes(q.trim().toLowerCase()))
  const acciones = (c: CuentaDemo) => {
    const b: [string, V][] = c.estado === 'ACTIVA' ? [['Sesiones', 'sesiones'], ['Suspender', 'suspender']]
      : c.estado === 'PENDIENTE' ? [['Gestionar estado', 'pendiente']]
        : c.estado === 'BLOQUEADA' ? [['Ver bloqueo', 'bloqueo'], ['Desbloquear', 'desbloquear']]
          : c.estado === 'INACTIVA' ? [['Reactivar', 'reactivar']] : [['Reactivar', 'reactivar'], ['Ajustar vigencia', 'vigencia']]
    return <div className="inline-flex items-center gap-1.5">{b.map(([t, vv]) => <button key={t} type="button" onClick={() => abrir(c, vv)} className={BTN_FILA}>{t}</button>)}
      {c.estado === 'ACTIVA' && <button type="button" onClick={() => abrir(c, 'bloquear')} className={BTN_FILA}>Bloquear</button>}
      <button type="button" onClick={() => { location.hash = '#cuentas' }} className={BTN_FILA}>Ver detalle</button></div>
  }
  const aplicarVigencia = () => {
    if (!act) return
    if (fecha.hasta < fecha.desde || fecha.hasta < '2026-12-16') return setV('vigencia-error')
    cambiar(act, { desde: fecha.desde, hasta: fecha.hasta }, `Vigencia de ${act.usuario} actualizada: ${fmtFecha(fecha.desde)} – ${fmtFecha(fecha.hasta)}.`); cerrar()
  }

  return (
    <div className="m1d">
      <div className="flex flex-col gap-gutter-lg">
        <header className="flex flex-col"><span className="font-label text-label-sm uppercase text-muted">Seguridad</span><h1 className="font-headline text-headline-lg text-primary-deep">Estados y vigencias</h1></header>
        <section className="flex flex-wrap items-end justify-between gap-gutter-md rounded-md border border-outline bg-surface-card p-gutter-md">
          <div className="flex flex-wrap items-end gap-gutter-md">
            <label className="flex flex-col gap-gutter-xs"><span className="font-label text-label-sm text-primary-deep">Filtrar por estado (RF-07)</span>
              <select value={estado} onChange={e => setEstado(e.target.value)} className="rounded border border-outline px-gutter-md py-gutter-sm font-body text-body-sm"><option value="ALL">Todos los estados ({cuentas.length} cuentas)</option>{ESTADOS.map(e => <option key={e}>{e}</option>)}</select></label>
            <label className="flex flex-col gap-gutter-xs"><span className="font-label text-label-sm text-primary-deep">Buscar cuenta</span>
              <input value={q} onChange={e => setQ(e.target.value)} placeholder="Usuario o identificador DEMO" className="w-64 rounded border border-outline px-gutter-md py-gutter-sm font-body text-body-sm" /></label>
          </div>
          <div className="flex flex-wrap items-center gap-gutter-md font-body text-body-sm text-muted">
            <span>Intentos fallidos / límite: <strong className="text-primary-deep">Definido por TI</strong></span>
            <button type="button" onClick={() => setV('politica')} className={BTN_FILA}>Políticas de intentos</button>
            <button type="button" onClick={() => setEstado('BLOQUEADA')} className={BTN_FILA}>Ver bloqueadas</button>
          </div>
        </section>
        <section className="flex flex-wrap items-center justify-between gap-gutter-sm rounded-md border border-outline bg-surface-subtle px-gutter-lg py-gutter-sm">
          <div className="flex flex-wrap items-center gap-gutter-sm"><span className="font-label text-label-sm text-muted">Estados RF-07:</span>{ESTADOS.map(e => <span key={e} className={'rounded-sm px-gutter-sm py-gutter-xs font-label text-label-sm ' + COLOR_ESTADO[e]}>{e}</span>)}</div>
          <span className="font-body text-body-sm text-muted">Todo cambio de estado o vigencia conserva motivo obligatorio y auditoría.</span>
        </section>
        {aviso && <div role="status" className="rounded border border-success bg-success-bg px-gutter-lg py-gutter-sm font-label text-label-md text-on-success-bg">{aviso}</div>}
        <section className="overflow-x-auto rounded-md border border-outline bg-surface-card">
          <table className="w-full min-w-[960px] border-collapse text-left">
            <thead className="border-b border-outline bg-surface-subtle"><tr>{['ID Demo', 'Cuenta y rol', 'Estado (RF-07)', 'Vigencia / Detalle'].map(h => <th key={h} scope="col" className="px-gutter-md py-gutter-sm font-label text-label-md text-primary-deep">{h}</th>)}<th scope="col" className="px-gutter-md py-gutter-sm text-right font-label text-label-md text-primary-deep">Acciones</th></tr></thead>
            <tbody className="divide-y divide-outline">
              {lista.map(c => <tr key={c.id}>
                <td className="whitespace-nowrap px-gutter-md py-gutter-md font-body text-body-sm tabular-nums text-primary-deep">{c.id}</td>
                <td className="px-gutter-md py-gutter-md"><p className="font-label text-label-md text-primary-deep">{c.usuario}</p><p className="font-body text-body-sm text-muted">{c.cargo} · {c.correo}</p></td>
                <td className="whitespace-nowrap px-gutter-md py-gutter-md"><span className={'inline-flex rounded-sm px-gutter-sm py-gutter-xs font-label text-label-sm ' + COLOR_ESTADO[c.estado]}>{c.estado}</span></td>
                <td className="px-gutter-md py-gutter-md font-body text-body-sm text-muted">DEMO · {c.detalle}{c.hasta ? ` · hasta ${fmtFecha(c.hasta)}` : ''}</td>
                <td className="px-gutter-md py-gutter-md text-right">{acciones(c)}</td></tr>)}
              {!lista.length && <tr><td colSpan={5} className="px-gutter-lg py-gutter-xl text-center font-body text-body-sm text-muted">No hay cuentas para los filtros elegidos.</td></tr>}
            </tbody>
          </table>
        </section>
        <footer className="mt-auto flex flex-wrap items-center gap-gutter-md border-t border-outline pt-gutter-md font-body text-body-sm text-muted"><span>I.E. Mariscal Castilla · Sistema de Gestión de Matrículas y Asistencias</span><span>·</span><span>Versión 1.0.0 · 2026</span></footer>
      </div>

      {v === 'bloqueo' && act && (
        <Modal title="Detalle de bloqueo temporal" size="max-w-xl" onClose={cerrar} footer={<><button type="button" onClick={() => abrir(act, 'vigencia')} className={BTN_BORDE + ' mr-auto'}>Ajustar vigencia</button><button type="button" onClick={() => abrir(act, 'desbloquear')} className={BTN_ORO}>Desbloquear cuenta</button></>}>
          <div className="flex items-start gap-gutter-md rounded border border-error bg-error-bg p-gutter-md text-on-error-bg"><Ico n="lock_clock" className="mt-0.5 text-[18px]" /><p className="font-body text-body-md">La cuenta {act.usuario} presenta un bloqueo temporal vigente hasta revisión administrativa.</p></div>
          <dl className="grid grid-cols-[auto_1fr] gap-x-gutter-md gap-y-gutter-xs font-body text-body-sm"><dt className="text-muted">Inicio bloqueo</dt><dd>2026-03-19 09:30</dd><dt className="text-muted">Responsable</dt><dd>admin.institucional</dd><dt className="text-muted">Motivo registrado</dt><dd>Verificación de credenciales por cambio de área.</dd></dl>
          <button type="button" onClick={() => setV('intentos')} className="self-start font-label text-label-sm text-primary hover:underline">Ver intentos fallidos</button>
        </Modal>)}
      {v === 'desbloquear' && act && (
        <Modal title="Confirmar desbloqueo de cuenta" size="max-w-xl" onClose={cerrar} footer={<><button type="button" onClick={cerrar} className={BTN_BORDE + ' mr-auto'}>Cancelar</button><button type="button" onClick={() => { if (!motivo.trim()) return setErr('El motivo es obligatorio para el registro de auditoría.'); cambiar(act, { estado: 'ACTIVA', detalle: 'Vigencia activa' }, ''); setV('desbloqueado') }} className={BTN_ORO}>Confirmar desbloqueo</button></>}>
          <div className="flex items-start gap-gutter-md rounded border border-info bg-info-bg p-gutter-md text-on-info-bg"><Ico n="lock_open" className="mt-0.5 text-[18px]" /><p className="font-body text-body-md">¿Confirma el desbloqueo de {act.usuario}? La cuenta pasará a estado ACTIVA y el evento quedará en auditoría.</p></div>
          <div className="flex flex-col gap-gutter-sm"><label htmlFor="d-mot" className={ROT}>Motivo obligatorio *</label><textarea id="d-mot" rows={2} value={motivo} onChange={e => { setMotivo(e.target.value); setErr('') }} placeholder="Verificación presencial de identidad en Dirección." className={AREA} /></div>
          {err && <p role="alert" className="font-body text-body-sm text-error">{err}</p>}
        </Modal>)}
      {v === 'desbloqueado' && act && (
        <Modal title="Desbloqueo exitoso (simulación)" size="max-w-xl" onClose={cerrar} footer={<>{PROTO}<button type="button" onClick={cerrar} className={BTN_ORO}>Volver a Seguridad</button></>}>
          <div className="flex items-start gap-gutter-md rounded border border-success bg-success-bg p-gutter-md text-on-success-bg"><Ico n="check_circle" className="mt-0.5 text-[18px]" /><div className="font-body text-body-md"><p className="font-label text-label-md">Cuenta desbloqueada en prototipo</p><p>La cuenta {act.usuario} muestra estado ACTIVA. Prototipo sin persistencia real.</p></div></div>
        </Modal>)}
      {v === 'vigencia' && act && (
        <Modal title="Confirmación de vigencia de bloqueo" size="max-w-xl" onClose={cerrar} footer={<><button type="button" onClick={() => setFecha(f => ({ ...f, hasta: '2026-03-01' }))} className="mr-auto font-label text-[13px] text-primary hover:underline">Simular fecha inválida</button><button type="button" onClick={aplicarVigencia} className={BTN_ORO}>Guardar vigencia</button></>}>
          <p className="font-body text-body-md">Defina hasta cuándo permanecerá vigente el bloqueo temporal de la cuenta {act.usuario}.</p>
          <div className="grid grid-cols-2 gap-gutter-md"><div className="flex flex-col gap-gutter-sm"><label htmlFor="v-des" className={ROT}>Inicio</label><input id="v-des" type="date" value={fecha.desde} onChange={e => setFecha(f => ({ ...f, desde: e.target.value }))} className={INPUT} /></div><div className="flex flex-col gap-gutter-sm"><label htmlFor="v-has" className={ROT}>Fin de bloqueo</label><input id="v-has" type="date" value={fecha.hasta} onChange={e => setFecha(f => ({ ...f, hasta: e.target.value }))} className={INPUT} /></div></div>
        </Modal>)}
      {v === 'vigencia-error' && (
        <Modal title="Error: fecha de vigencia de bloqueo inválida" size="max-w-xl" onClose={() => setV('vigencia')} footer={<><button type="button" onClick={cerrar} className={BTN_BORDE + ' mr-auto'}>Cerrar</button><button type="button" onClick={() => { setFecha({ desde: '2026-12-16', hasta: '2027-12-31' }); setV('vigencia') }} className={BTN_ORO}>Corregir fecha</button></>}>
          <div className="flex items-start gap-gutter-md rounded border border-error bg-error-bg p-gutter-md text-on-error-bg"><Ico n="error" className="mt-0.5 text-[18px]" /><p className="font-body text-body-md">La fecha de término de bloqueo no puede ser anterior a la fecha de inicio ni estar en el pasado.</p></div>
        </Modal>)}
      {v === 'intentos' && act && (
        <Modal title="Detalle de intentos fallidos de acceso" size="max-w-xl" onClose={cerrar} footer={<><button type="button" onClick={() => setV('politica')} className={BTN_BORDE + ' mr-auto'}>Ver política de intentos</button><button type="button" onClick={cerrar} className={BTN_ORO}>Cerrar</button></>}>
          <div className="flex items-start gap-gutter-md rounded border border-info bg-info-bg p-gutter-md text-on-info-bg"><Ico n="gpp_maybe" className="mt-0.5 text-[18px]" /><p className="font-body text-body-md">El límite máximo de intentos antes de bloqueo automático está definido por TI (pendiente de confirmación).</p></div>
          <ul className="divide-y divide-outline font-body text-body-sm"><li className="flex justify-between py-gutter-xs"><span className="tabular-nums">2026-03-19 08:51</span><span>Credencial incorrecta (web)</span></li><li className="flex justify-between py-gutter-xs"><span className="tabular-nums">2026-03-19 08:52</span><span>Credencial incorrecta (web)</span></li></ul>
        </Modal>)}
      {v === 'sesiones' && act && (
        <Modal title="Cerrar sesiones activas de la cuenta" size="max-w-xl" onClose={cerrar} footer={<><button type="button" onClick={cerrar} className={BTN_BORDE + ' mr-auto'}>Cancelar</button><button type="button" onClick={() => setV('sesiones-ok')} className={BTN_ORO}>Cerrar sesiones</button></>}>
          <div className="flex items-start gap-gutter-md rounded border border-warning bg-warning-bg p-gutter-md text-on-warning-bg"><Ico n="devices" className="mt-0.5 text-[18px]" /><p className="font-body text-body-md">Se cerrarán todas las sesiones abiertas de {act.usuario} y se obligará a iniciar sesión nuevamente.</p></div>
        </Modal>)}
      {v === 'sesiones-ok' && (
        <Modal title="Sesiones activas cerradas (simulación)" size="max-w-xl" onClose={cerrar} footer={<>{PROTO}<button type="button" onClick={cerrar} className={BTN_ORO}>Volver a Seguridad</button></>}>
          <div className="flex items-start gap-gutter-md rounded border border-success bg-success-bg p-gutter-md text-on-success-bg"><Ico n="check_circle" className="mt-0.5 text-[18px]" /><p className="font-body text-body-md">Las sesiones activas seleccionadas fueron invalidadas en este prototipo sin persistencia real.</p></div>
        </Modal>)}
      {v === 'politica' && (
        <Modal title="Políticas de intentos fallidos (editar)" size="max-w-xl" onClose={cerrar} footer={<><button type="button" onClick={cerrar} className={BTN_BORDE + ' mr-auto'}>Cancelar</button><button type="button" onClick={() => { setAviso('Política de intentos previsualizada (valor oficial pendiente de Dirección).'); cerrar() }} className={BTN_ORO}>Guardar política</button></>}>
          <div className="flex items-start gap-gutter-md rounded border border-info bg-info-bg p-gutter-md text-on-info-bg"><Ico n="tune" className="mt-0.5 text-[18px]" /><p className="font-body text-body-md">Valor oficial pendiente de definición por Dirección. Puede previsualizar el parámetro en modo prototipo.</p></div>
          <div className="flex flex-col gap-gutter-sm"><label htmlFor="p-int" className={ROT}>Intentos permitidos</label><input id="p-int" value={pol.intentos} onChange={e => setPol(p => ({ ...p, intentos: e.target.value }))} className={INPUT} /></div>
          <div className="flex flex-col gap-gutter-sm"><label htmlFor="p-dur" className={ROT}>Duración de bloqueo</label><input id="p-dur" value={pol.duracion} onChange={e => setPol(p => ({ ...p, duracion: e.target.value }))} className={INPUT} /></div>
        </Modal>)}
      {v === 'suspender' && act && (
        <Modal title="Confirmar suspensión temporal de acceso" size="max-w-xl" onClose={cerrar} footer={<><button type="button" onClick={cerrar} className={BTN_BORDE + ' mr-auto'}>Cancelar</button><button type="button" onClick={() => { if (!motivo.trim()) return setErr('El motivo es obligatorio.'); cambiar(act, { estado: 'SUSPENDIDA', detalle: 'Suspensión temporal' }, `Cuenta ${act.usuario} suspendida temporalmente; se conservan historial y rol.`); cerrar() }} className={BTN_ORO}>Suspender acceso</button></>}>
          <div className="flex items-start gap-gutter-md rounded border border-warning bg-warning-bg p-gutter-md text-on-warning-bg"><Ico n="pause_circle" className="mt-0.5 text-[18px]" /><p className="font-body text-body-md">La cuenta {act.usuario} pasará a estado SUSPENDIDA temporalmente sin perder su historial ni rol asignado.</p></div>
          <div className="flex flex-col gap-gutter-sm"><label htmlFor="s-mot" className={ROT}>Motivo obligatorio *</label><textarea id="s-mot" rows={2} value={motivo} onChange={e => { setMotivo(e.target.value); setErr('') }} className={AREA} /></div>
          {err && <p role="alert" className="font-body text-body-sm text-error">{err}</p>}
        </Modal>)}
      {v === 'reactivar' && act && (
        <Modal title="Reactivar acceso con nueva vigencia" size="max-w-xl" onClose={cerrar} footer={<><button type="button" onClick={cerrar} className={BTN_BORDE + ' mr-auto'}>Cancelar</button><button type="button" onClick={() => { if (fecha.hasta < fecha.desde) return setErr('La fecha de fin es anterior a la de inicio.'); if (!motivo.trim()) return setErr('El motivo es obligatorio.'); cambiar(act, { estado: 'ACTIVA', desde: fecha.desde, hasta: fecha.hasta, detalle: 'Vigencia activa' }, `Cuenta ${act.usuario} reactivada hasta ${fmtFecha(fecha.hasta)}.`); cerrar() }} className={BTN_ORO}>Reactivar acceso</button></>}>
          <div className="flex items-start gap-gutter-md rounded border border-info bg-info-bg p-gutter-md text-on-info-bg"><Ico n="play_circle" className="mt-0.5 text-[18px]" /><p className="font-body text-body-md">La cuenta volverá a estado ACTIVA con el nuevo rango de vigencia definido para el periodo académico.</p></div>
          <div className="grid grid-cols-2 gap-gutter-md"><div className="flex flex-col gap-gutter-sm"><label htmlFor="r-des" className={ROT}>Inicio</label><input id="r-des" type="date" value={fecha.desde} onChange={e => setFecha(f => ({ ...f, desde: e.target.value }))} className={INPUT} /></div><div className="flex flex-col gap-gutter-sm"><label htmlFor="r-has" className={ROT}>Fin</label><input id="r-has" type="date" value={fecha.hasta} onChange={e => setFecha(f => ({ ...f, hasta: e.target.value }))} className={INPUT} /></div></div>
          <div className="flex flex-col gap-gutter-sm"><label htmlFor="r-mot" className={ROT}>Motivo obligatorio *</label><textarea id="r-mot" rows={2} value={motivo} onChange={e => { setMotivo(e.target.value); setErr('') }} className={AREA} /></div>
          {err && <p role="alert" className="font-body text-body-sm text-error">{err}</p>}
        </Modal>)}
      {v === 'pendiente' && act && (
        <Modal title="Cuenta pendiente requiere rol para activarse" size="max-w-xl" onClose={cerrar} footer={<><button type="button" onClick={cerrar} className={BTN_BORDE + ' mr-auto'}>Cerrar</button><button type="button" onClick={() => { location.hash = '#asignacion' }} className={BTN_ORO}>Asignar rol y vigencia</button></>}>
          <div className="flex items-start gap-gutter-md rounded border border-warning bg-warning-bg p-gutter-md text-on-warning-bg"><Ico n="warning" className="mt-0.5 text-[18px]" /><p className="font-body text-body-md">La cuenta {act.usuario} está en estado PENDIENTE. Debe asignar al menos un rol y vigencia válida antes de activarla.</p></div>
        </Modal>)}
      {v === 'bloquear' && act && (
        <Modal title="Confirmar bloqueo de cuenta" size="max-w-xl" onClose={cerrar} footer={<>{PROTO}<button type="button" onClick={cerrar} className={BTN_BORDE}>Cancelar</button><button type="button" onClick={() => { if (!motivo.trim()) return setErr('El motivo es obligatorio.'); cambiar(act, { estado: 'BLOQUEADA', detalle: 'Bloqueo preventivo' }, `Cuenta ${act.usuario} bloqueada y registrada en auditoría inmutable.`); cerrar() }} className={BTN_ORO}>Bloquear</button></>}>
          <div className="rounded border border-outline bg-surface p-gutter-md font-body text-body-sm"><p className="font-label text-label-sm text-muted">Cuenta seleccionada</p><p className="font-label text-label-md text-primary-deep">{act.usuario} · {act.nombre}</p><p className="text-muted">Estado actual: {act.estado}</p></div>
          <p className="flex items-center gap-gutter-xs font-body text-body-sm text-muted"><Ico n="history" className="text-[14px]" />Esta acción quedará registrada de forma inmutable en el historial de auditoría.</p>
          <div className="flex flex-col gap-gutter-sm"><label htmlFor="b-mot" className={ROT}>Motivo obligatorio *</label><textarea id="b-mot" rows={2} value={motivo} onChange={e => { setMotivo(e.target.value); setErr('') }} placeholder="Bloqueo preventivo por intentos fallidos consecutivos (demostración)." className={AREA} /></div>
          {err && <p role="alert" className="font-body text-body-sm text-error">{err}</p>}
        </Modal>)}
    </div>
  )
}
