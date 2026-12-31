import { useState } from 'react'
import { Ico, Modal } from './kit'
import { COLOR_ESTADO, fmtFecha, guardarCuentas, leerCuentas, type CuentaDemo, type EstadoCuenta } from '../cuentas/datos'
import '../acceso/diseno.css'

const BTN_ORO = 'inline-flex h-10 items-center rounded bg-accent-gold px-gutter-lg font-label text-[13px] font-semibold leading-5 text-primary-deep hover:opacity-95'
const BTN_BORDE = 'inline-flex h-10 items-center rounded border border-outline bg-surface-card px-gutter-lg font-label text-[13px] leading-5 text-primary-deep hover:bg-surface-subtle'
const BTN_LIGERO = 'inline-flex items-center whitespace-nowrap rounded border border-outline bg-surface-card px-gutter-md py-gutter-xs font-label text-label-sm text-primary-deep hover:bg-surface-subtle'
const INPUT = 'h-10 w-full rounded border border-outline bg-surface-card px-gutter-md font-body text-[14px] leading-6'
const AREA = 'w-full rounded border border-outline bg-surface-card px-gutter-md py-gutter-sm font-body text-[14px] leading-6'
const ROT = 'font-label text-[12px] leading-4 text-primary-deep'
const PROTO = <span className="mr-auto font-mono text-mono-sm text-muted">Prototipo sin persistencia</span>

const ROLES = ['ROL-01 · Administrador', 'ROL-02 · Dirección', 'ROL-03 · Subdirección', 'ROL-04 · Secretaría']
const HEREDADOS: Record<string, string[]> = {
  'ROL-01 · Administrador': ['Panel principal', 'Identidad del sistema', 'Catálogo de módulos', 'Menús y submenús', 'Personas y cuentas', 'Roles y permisos'],
  'ROL-02 · Dirección': ['Panel principal', 'Personas y cuentas', 'Historial de accesos'],
  'ROL-03 · Subdirección': ['Panel principal', 'Identidad del sistema'],
  'ROL-04 · Secretaría': ['Panel principal', 'Personas y cuentas'],
}
const TODOS = ['Historial de accesos', 'Identidad de la institución', 'Catálogo de módulos', 'Menús y submenús', 'Roles y permisos']
const ESTADOS: EstadoCuenta[] = ['ACTIVA', 'PENDIENTE', 'INACTIVA', 'SUSPENDIDA', 'BLOQUEADA']

type V = null | 'confirmar' | 'validar' | 'herencia' | 'adicional' | 'restriccion' | 'fecha' | 'suspender' | 'reactivar' | 'sinrol' | 'persona' | 'conflicto' | 'reemplazar' | 'revocar' | 'revocado' | 'ok'

/** Asignación de acceso por cuenta: rol heredado (solo lectura), excepciones autorizadas, vigencia y estado. */
export function AsignacionMenus() {
  const [cuentas, setCuentas] = useState<CuentaDemo[]>(leerCuentas)
  const [usuario, setUsuario] = useState('demo.direccion')
  const c = cuentas.find(x => x.usuario === usuario)!
  const [asignados, setAsignados] = useState<string[]>([])
  const [estado, setEstado] = useState<EstadoCuenta>(c.estado)
  const [fechas, setFechas] = useState({ desde: c.desde || '2026-12-14', hasta: c.hasta || '2027-12-31' })
  const [motivo, setMotivo] = useState('Habilitación de acceso para Subdirección Administrativa.')
  const [errMotivo, setErrMotivo] = useState(false)
  const [v, setV] = useState<V>(null)
  const [aviso, setAviso] = useState('')
  const [rolNuevo, setRolNuevo] = useState(ROLES[1])
  const [personaSel, setPersonaSel] = useState('')
  const [arrastre, setArrastre] = useState<string | null>(null)
  const [pendiente, setPendiente] = useState<string | null>(null)
  const [motivoRev, setMotivoRev] = useState('')
  const [errRev, setErrRev] = useState('')
  const cerrar = () => { setV(null); setErrRev('') }
  const rol = c.rol || 'Sin rol asignado'
  const heredados = HEREDADOS[c.rol] ?? []
  const disponibles = TODOS.filter(m => !asignados.includes(m) && !heredados.includes(m))
  const sinRol = cuentas.filter(x => !x.rol && x.estado !== 'INACTIVA')

  const elegir = (u: string) => { const n = cuentas.find(x => x.usuario === u)!; setUsuario(u); setAsignados([]); setEstado(n.estado); setFechas({ desde: n.desde || '2026-12-14', hasta: n.hasta || '2027-12-31' }); setAviso(''); setErrMotivo(false) }
  const guardar = () => {
    if (fechas.hasta < fechas.desde) return setV('fecha')
    if (!motivo.trim() || ((estado === 'BLOQUEADA' || fechas.hasta < '2026-12-16') && !motivo.trim())) { setErrMotivo(true); return setV('validar') }
    if (estado === 'BLOQUEADA' || fechas.hasta < '2026-12-16') { if (!motivo.trim()) return setV('validar') }
    setV('confirmar')
  }
  const aplicar = () => { const n = cuentas.map(x => x.usuario === c.usuario ? { ...x, estado, desde: fechas.desde, hasta: fechas.hasta } : x); setCuentas(n); guardarCuentas(n); setV('ok') }
  const agregar = (m: string) => setPendiente(m)
  const confirmarAgregar = () => { if (pendiente) setAsignados(a => [...a, pendiente]); setPendiente(null); setV(null) }
  const cambiarRol = (r: string, u: string) => { const n = cuentas.map(x => x.usuario === u ? { ...x, rol: r, estado: x.estado === 'PENDIENTE' ? 'ACTIVA' as EstadoCuenta : x.estado, desde: x.desde || '2026-12-16', hasta: x.hasta || '2027-12-31' } : x); setCuentas(n); guardarCuentas(n) }

  return (
    <div className="m1d">
      <div className="flex flex-col gap-gutter-lg">
        <header className="flex flex-wrap items-end justify-between gap-gutter-md">
          <div className="flex flex-col"><span className="font-label text-label-sm uppercase text-muted">Gestión de accesos</span><h1 className="font-headline text-headline-lg text-primary-deep">Asignación de acceso por cuenta</h1></div>
          <div className="flex gap-gutter-sm"><button type="button" onClick={() => setV('sinrol')} className={BTN_LIGERO}>Usuarios sin rol ({sinRol.length})</button><button type="button" onClick={() => setV('herencia')} className={BTN_LIGERO}>Ver herencia de rol</button></div>
        </header>
        {aviso && <div role="status" className="flex items-center justify-between rounded border border-success bg-success-bg px-gutter-lg py-gutter-sm font-label text-label-md text-on-success-bg"><span>{aviso}</span><button type="button" onClick={() => setAviso('')} className="underline">Deshacer</button></div>}
        <div className="grid grid-cols-1 items-start gap-gutter-lg lg:grid-cols-3">
          <div className="flex flex-col gap-gutter-lg lg:col-span-2">
            <section className="flex flex-wrap items-center justify-between gap-gutter-md rounded-md border border-outline bg-surface-card p-gutter-md">
              <label className="flex items-center gap-gutter-sm"><span className="font-label text-label-md text-primary-deep">Cuenta seleccionada:</span>
                <select aria-label="Cuenta seleccionada" value={usuario} onChange={e => elegir(e.target.value)} className="rounded border border-outline px-gutter-md py-gutter-sm font-body text-body-sm">{cuentas.map(x => <option key={x.usuario} value={x.usuario}>{x.usuario} · {x.nombre} ({x.rol || 'sin rol'})</option>)}</select></label>
              <button type="button" onClick={() => { location.hash = '#cuentas' }} className="font-label text-label-sm text-primary hover:underline">Ver historial de cuenta →</button>
            </section>
            <section className="flex flex-col gap-gutter-md rounded-md border border-outline bg-surface-card p-gutter-lg">
              <div className="flex flex-wrap items-center justify-between gap-gutter-sm"><div className="flex items-center gap-gutter-sm"><Ico n="lock" className="text-[18px] text-muted" /><h2 className="font-headline text-headline-sm text-primary-deep">Permisos heredados del rol (solo lectura)</h2><span className="rounded-sm bg-info-bg px-gutter-sm py-gutter-xs font-label text-label-sm text-on-info-bg">{rol}</span></div>
                {c.rol && <button type="button" onClick={() => { setMotivoRev(''); setV('revocar') }} className={BTN_LIGERO}>Revocar rol</button>}</div>
              <p className="font-body text-body-sm text-muted">Estos accesos provienen del rol asignado y no pueden modificarse mediante arrastre ni sin confirmación expresa en Roles y permisos.</p>
              <div className="grid grid-cols-1 gap-gutter-sm md:grid-cols-2">
                {heredados.map(m => <div key={m} className="flex items-center justify-between rounded border border-outline bg-surface p-gutter-md"><div><p className="font-label text-label-md text-primary-deep">{m}</p><p className="font-body text-body-sm text-muted">Heredado · Consultar</p></div><span className="rounded-sm bg-surface-subtle px-gutter-sm py-gutter-xs font-label text-label-sm text-muted">Solo lectura</span></div>)}
                {!heredados.length && <p className="font-body text-body-sm text-muted">La cuenta no tiene rol asignado; no hereda ningún menú.</p>}
              </div>
              {heredados.length > 0 && !asignados.length && <button type="button" onClick={() => setV('herencia')} className="self-start font-label text-label-sm text-primary hover:underline">Ver herencia completa</button>}
            </section>
            <section className="flex flex-col gap-gutter-md rounded-md border border-outline bg-surface-card p-gutter-lg">
              <div className="flex flex-wrap items-center justify-between gap-gutter-sm"><div><h2 className="font-headline text-headline-sm text-primary-deep">Excepciones autorizadas por cuenta</h2><p className="font-body text-body-sm text-muted">Usa «Agregar» / «Retirar» o arrastra de Disponibles a Asignados (con confirmación antes de guardar).</p></div>
                <button type="button" onClick={() => setV('restriccion')} className={BTN_LIGERO}>Restringir acción</button></div>
              <div className="grid grid-cols-1 gap-gutter-md md:grid-cols-2">
                <div className="rounded border border-outline"><div className="flex items-center justify-between border-b border-outline bg-surface-subtle px-gutter-md py-gutter-sm"><span className="font-label text-label-md text-primary-deep">Disponibles</span><span className="rounded-full bg-surface px-gutter-sm font-label text-label-sm">{disponibles.length}</span></div>
                  <div className="flex min-h-[96px] flex-col gap-gutter-xs p-gutter-sm">{disponibles.map(m => <div key={m} draggable onDragStart={() => setArrastre(m)} className="flex cursor-grab items-center justify-between rounded border border-outline bg-surface-card px-gutter-md py-gutter-sm font-body text-body-sm"><span>{m}</span><button type="button" onClick={() => agregar(m)} className="font-label text-label-sm text-primary hover:underline">Agregar</button></div>)}</div></div>
                <div onDragOver={e => e.preventDefault()} onDrop={() => { if (arrastre) agregar(arrastre); setArrastre(null) }} className="rounded border border-dashed border-turquoise bg-turquoise-soft/40"><div className="flex items-center justify-between border-b border-outline px-gutter-md py-gutter-sm"><span className="font-label text-label-md text-primary-deep">Asignados (excepciones)</span><span className="rounded-full bg-surface px-gutter-sm font-label text-label-sm">{asignados.length}</span></div>
                  <div className="flex min-h-[96px] flex-col gap-gutter-xs p-gutter-sm">{asignados.map(m => <div key={m} className="flex items-center justify-between rounded border border-outline bg-surface-card px-gutter-md py-gutter-sm font-body text-body-sm"><span>{m} <span className="ml-gutter-xs rounded-sm bg-success-bg px-gutter-xs font-label text-label-sm text-on-success-bg">ADICIONAL</span></span><button type="button" onClick={() => setAsignados(a => a.filter(x => x !== m))} className="font-label text-label-sm text-error hover:underline">Retirar</button></div>)}
                    {!asignados.length && <p className="p-gutter-sm font-body text-body-sm text-muted">Sin excepciones: la cuenta hereda el 100% de su rol.</p>}</div></div>
              </div>
            </section>
          </div>
          <aside className="flex flex-col gap-gutter-md rounded-md border border-outline bg-surface-card p-gutter-lg">
            <div className="flex items-center justify-between"><h2 className="font-headline text-headline-sm text-primary-deep">Vigencia y estado de cuenta</h2><button type="button" onClick={() => setV(estado === 'ACTIVA' ? 'suspender' : 'reactivar')} className="font-label text-label-sm text-primary hover:underline">{estado === 'ACTIVA' ? 'Suspender' : 'Reactivar'}</button></div>
            <label className="flex flex-col gap-gutter-sm"><span className={ROT}>Estado de la cuenta</span><select value={estado} onChange={e => setEstado(e.target.value as EstadoCuenta)} className={INPUT}>{ESTADOS.map(e => <option key={e}>{e}</option>)}</select></label>
            <span className={'self-start rounded-sm px-gutter-sm py-gutter-xs font-label text-label-sm ' + COLOR_ESTADO[estado]}>{estado}</span>
            <div className="grid grid-cols-2 gap-gutter-md"><label className="flex flex-col gap-gutter-sm"><span className={ROT}>Fecha inicio</span><input type="date" value={fechas.desde} onChange={e => setFechas(f => ({ ...f, desde: e.target.value }))} className={INPUT} /></label><label className="flex flex-col gap-gutter-sm"><span className={ROT}>Fecha fin</span><input type="date" value={fechas.hasta} onChange={e => setFechas(f => ({ ...f, hasta: e.target.value }))} className={INPUT} /></label></div>
            <label className="flex flex-col gap-gutter-sm"><span className={ROT}>Motivo obligatorio</span><textarea rows={3} value={motivo} onChange={e => { setMotivo(e.target.value); setErrMotivo(false) }} placeholder="Indica el motivo del cambio o habilitación" className={AREA} />{errMotivo && <span role="alert" className="font-body text-body-sm text-error">El motivo es obligatorio para registrar el cambio.</span>}</label>
            <div className="rounded border border-outline bg-surface p-gutter-md"><p className="font-label text-label-sm text-muted">Responsable automático</p><p className="font-body text-body-sm text-primary-deep">demo.admin · Usuario Demo Admin</p></div>
            <button type="button" onClick={guardar} className="rounded bg-primary px-gutter-md py-gutter-sm font-label text-label-md text-on-primary hover:bg-primary-hover">Guardar asignación y estado</button>
          </aside>
        </div>
        <footer className="mt-auto flex flex-wrap items-center gap-gutter-md border-t border-outline pt-gutter-md font-body text-body-sm text-muted"><span>I.E. Mariscal Castilla · Sistema de Gestión de Matrículas y Asistencias</span><span>·</span><span>Versión 1.0.0 · 2026</span></footer>
      </div>

      {pendiente && (
        <Modal title="Asignar menú adicional autorizado" size="max-w-xl" onClose={() => setPendiente(null)} footer={<><button type="button" onClick={() => setPendiente(null)} className={BTN_BORDE + ' mr-auto'}>Cancelar</button><button type="button" onClick={confirmarAgregar} className={BTN_ORO}>Revisar y guardar</button></>}>
          <p className="font-body text-body-md">Autorice un menú adicional fuera del rol base {rol} para la cuenta {c.usuario}:</p>
          <div className="flex items-center justify-between rounded border border-outline p-gutter-md"><span className="font-body text-body-md">{pendiente} (Consultar)</span><span className="rounded-sm bg-success-bg px-gutter-sm py-gutter-xs font-label text-label-sm text-on-success-bg">ADICIONAL</span></div>
        </Modal>)}
      {v === 'herencia' && (
        <Modal title="Cuenta con herencia completa del rol" size="max-w-xl" onClose={cerrar} footer={<><button type="button" onClick={cerrar} className={BTN_BORDE + ' mr-auto'}>Cerrar</button><button type="button" onClick={() => { cerrar(); if (disponibles[0]) agregar(disponibles[0]) }} className={BTN_ORO}>Agregar menú adicional</button></>}>
          <div className="flex items-start gap-gutter-md rounded border border-info bg-info-bg p-gutter-md text-on-info-bg"><Ico n="account_tree" className="mt-0.5 text-[18px]" /><p className="font-body text-body-md">La cuenta {c.usuario} hereda el 100% de permisos de {rol}{asignados.length ? ` y tiene ${asignados.length} excepción(es) adicional(es)` : ' sin excepciones activas'}.</p></div>
        </Modal>)}
      {v === 'restriccion' && (
        <Modal title="Denegar acción por restricción puntual" size="max-w-xl" onClose={cerrar} footer={<><button type="button" onClick={cerrar} className={BTN_BORDE + ' mr-auto'}>Cancelar</button><button type="button" onClick={() => { setAviso(`Restricción puntual registrada para ${c.usuario}; prevalece sobre el rol.`); cerrar() }} className={BTN_ORO}>Confirmar restricción</button></>}>
          <div className="flex items-start gap-gutter-md rounded border border-warning bg-warning-bg p-gutter-md text-on-warning-bg"><Ico n="block" className="mt-0.5 text-[18px]" /><p className="font-body text-body-md">Aunque {rol} permite modificar periodos, la restricción puntual deniega esta acción para {c.usuario}. Toda restricción prevalece sobre los permisos heredados.</p></div>
        </Modal>)}
      {v === 'fecha' && (
        <Modal title="Validar fecha de inicio de vigencia" size="max-w-xl" onClose={cerrar} footer={<><button type="button" onClick={cerrar} className={BTN_BORDE + ' mr-auto'}>Cerrar</button><button type="button" onClick={cerrar} className={BTN_ORO}>Corregir fechas</button></>}>
          <div className="flex items-start gap-gutter-md rounded border border-error bg-error-bg p-gutter-md text-on-error-bg"><Ico n="error" className="mt-0.5 text-[18px]" /><p className="font-body text-body-md">La fecha de inicio no puede ser posterior a la fecha de término de vigencia ({fmtFecha(fechas.desde)} → {fmtFecha(fechas.hasta)}).</p></div>
        </Modal>)}
      {v === 'validar' && (
        <Modal title="Validar vigencia, estado y motivo" size="max-w-xl" onClose={cerrar} footer={<><button type="button" onClick={cerrar} className={BTN_BORDE + ' mr-auto'}>Cancelar</button><button type="button" onClick={cerrar} className={BTN_ORO}>Corregir</button></>}>
          <div className="flex items-start gap-gutter-md rounded border border-error bg-error-bg p-gutter-md text-on-error-bg"><Ico n="error" className="mt-0.5 text-[18px]" /><p className="font-body text-body-md">Se detectaron observaciones: falta el motivo obligatorio. Debes registrar el motivo para habilitar o modificar una cuenta con vigencia vencida o bloqueada.</p></div>
        </Modal>)}
      {v === 'confirmar' && (
        <Modal title="Confirmar cambios de acceso" size="max-w-xl" onClose={cerrar} footer={<><button type="button" onClick={cerrar} className={BTN_BORDE + ' mr-auto'}>Volver</button><button type="button" onClick={aplicar} className={BTN_ORO}>Confirmar</button></>}>
          <dl className="grid grid-cols-[auto_1fr] gap-x-gutter-md gap-y-gutter-xs font-body text-body-sm"><dt className="text-muted">Cuenta</dt><dd>{c.usuario} · {c.nombre}</dd><dt className="text-muted">Rol base</dt><dd>{rol}</dd><dt className="text-muted">Menús habilitados</dt><dd>{[...heredados, ...asignados.map(m => m + ' (adicional)')].join(', ') || 'Ninguno'}</dd><dt className="text-muted">Vigencia</dt><dd>{fmtFecha(fechas.desde)} – {fmtFecha(fechas.hasta)}</dd><dt className="text-muted">Estado</dt><dd>{estado}</dd></dl>
        </Modal>)}
      {v === 'ok' && (
        <Modal title="Resultado simulado" size="max-w-xl" onClose={cerrar} footer={<>{PROTO}<button type="button" onClick={() => { cerrar(); location.hash = '#cuentas' }} className={BTN_BORDE}>Ver detalle en auditoría</button><button type="button" onClick={cerrar} className={BTN_ORO}>Volver a Asignación</button></>}>
          <div className="flex items-start gap-gutter-md rounded border border-success bg-success-bg p-gutter-md text-on-success-bg"><Ico n="check_circle" className="mt-0.5 text-[18px]" /><p className="font-body text-body-md">Los cambios de acceso de {c.usuario} quedaron listos para revisión visual; no se persisten datos reales en servidor.</p></div>
        </Modal>)}
      {v === 'suspender' && (
        <Modal title="Confirmar suspensión temporal de acceso" size="max-w-xl" onClose={cerrar} footer={<><button type="button" onClick={cerrar} className={BTN_BORDE + ' mr-auto'}>Cancelar</button><button type="button" onClick={() => { setEstado('SUSPENDIDA'); cerrar() }} className={BTN_ORO}>Suspender acceso</button></>}>
          <div className="flex items-start gap-gutter-md rounded border border-warning bg-warning-bg p-gutter-md text-on-warning-bg"><Ico n="pause_circle" className="mt-0.5 text-[18px]" /><p className="font-body text-body-md">La cuenta {c.usuario} pasará a estado SUSPENDIDA temporalmente sin perder su historial ni rol asignado. Guarda para aplicar el cambio.</p></div>
        </Modal>)}
      {v === 'reactivar' && (
        <Modal title="Reactivar acceso con nueva vigencia" size="max-w-xl" onClose={cerrar} footer={<><button type="button" onClick={cerrar} className={BTN_BORDE + ' mr-auto'}>Cancelar</button><button type="button" onClick={() => { if (fechas.hasta < fechas.desde) return setV('fecha'); setEstado('ACTIVA'); cerrar() }} className={BTN_ORO}>Reactivar acceso</button></>}>
          <div className="flex items-start gap-gutter-md rounded border border-info bg-info-bg p-gutter-md text-on-info-bg"><Ico n="play_circle" className="mt-0.5 text-[18px]" /><p className="font-body text-body-md">La cuenta volverá a estado ACTIVA con el rango de vigencia indicado ({fmtFecha(fechas.desde)} – {fmtFecha(fechas.hasta)}). Guarda para aplicar el cambio.</p></div>
        </Modal>)}
      {v === 'sinrol' && (
        <Modal title="Usuarios sin rol asignado" size="max-w-xl" onClose={cerrar} footer={<><button type="button" onClick={cerrar} className={BTN_ORO + ' ml-auto'}>Cerrar</button></>}>
          <p className="font-body text-body-md">{sinRol.length} cuenta(s) aún no cuentan con un rol asignado.</p>
          <ul className="divide-y divide-outline">{sinRol.map(x => <li key={x.usuario} className="flex items-center justify-between py-gutter-sm"><span className="font-body text-body-sm"><strong className="text-primary-deep">{x.usuario}</strong> · {x.nombre}</span><button type="button" onClick={() => { setPersonaSel(x.usuario); setV('persona') }} className={BTN_LIGERO}>Asignar rol</button></li>)}{!sinRol.length && <li className="py-gutter-sm font-body text-body-sm text-muted">Todas las cuentas activas tienen rol.</li>}</ul>
        </Modal>)}
      {v === 'persona' && (
        <Modal title="Seleccionar persona y rol" size="max-w-xl" onClose={cerrar} footer={<><button type="button" onClick={cerrar} className={BTN_BORDE + ' mr-auto'}>Cancelar</button><button type="button" onClick={() => { const t = cuentas.find(x => x.usuario === personaSel); if (t?.rol) return setV('conflicto'); cambiarRol(rolNuevo, personaSel); elegir(personaSel); setAviso(`Acceso asignado a ${personaSel}: menús heredados de ${rolNuevo} habilitados.`); cerrar() }} className={BTN_ORO}>Definir vigencia</button></>}>
          <div className="flex flex-col gap-gutter-sm"><label className={ROT}>Cuenta seleccionada</label><input readOnly value={personaSel} className={INPUT + ' bg-surface-subtle'} /></div>
          <div className="flex flex-col gap-gutter-sm"><label htmlFor="n-rol" className={ROT}>Rol institucional a asignar *</label><select id="n-rol" value={rolNuevo} onChange={e => setRolNuevo(e.target.value)} className={INPUT}>{ROLES.map(r => <option key={r}>{r}</option>)}</select></div>
          <button type="button" onClick={() => setV('conflicto')} className="self-start font-label text-label-sm text-primary hover:underline">Simular conflicto de asignación</button>
        </Modal>)}
      {v === 'conflicto' && (
        <Modal title="Aviso: conflicto de asignación" size="max-w-xl" onClose={cerrar} footer={<><button type="button" onClick={cerrar} className={BTN_BORDE + ' mr-auto'}>Cancelar</button><button type="button" onClick={() => setV('reemplazar')} className={BTN_ORO}>Reemplazar rol</button></>}>
          <div className="flex items-start gap-gutter-md rounded border border-warning bg-warning-bg p-gutter-md text-on-warning-bg"><Ico n="warning" className="mt-0.5 text-[18px]" /><p className="font-body text-body-md">La cuenta {personaSel || c.usuario} ya tiene un rol activo vigente. Para asignar {rolNuevo} debes reemplazar el rol actual o cancelar.</p></div>
        </Modal>)}
      {v === 'reemplazar' && (
        <Modal title="Reemplazar rol con confirmación" size="max-w-xl" onClose={cerrar} footer={<><button type="button" onClick={cerrar} className={BTN_BORDE + ' mr-auto'}>Cancelar</button><button type="button" onClick={() => { const u = personaSel || c.usuario; cambiarRol(rolNuevo, u); elegir(u); setAviso(`Rol de ${u} reemplazado por ${rolNuevo}.`); cerrar() }} className={BTN_ORO}>Confirmar reemplazo</button></>}>
          <p className="font-body text-body-md">Se sustituirá el rol de {personaSel || c.usuario}:</p>
          <dl className="grid grid-cols-[auto_1fr] gap-x-gutter-md gap-y-gutter-xs font-body text-body-sm"><dt className="text-muted">Rol anterior</dt><dd>{cuentas.find(x => x.usuario === (personaSel || c.usuario))?.rol}</dd><dt className="text-muted">Nuevo rol</dt><dd>{rolNuevo}</dd></dl>
        </Modal>)}
      {v === 'revocar' && (
        <Modal title="Revocar rol con motivo obligatorio" size="max-w-xl" onClose={cerrar} footer={<><button type="button" onClick={cerrar} className={BTN_BORDE + ' mr-auto'}>Cancelar</button><button type="button" onClick={() => { if (!motivoRev.trim()) return setErrRev('El motivo de revocación es obligatorio.'); const n = cuentas.map(x => x.usuario === c.usuario ? { ...x, rol: '' } : x); setCuentas(n); guardarCuentas(n); setAsignados([]); setV('revocado') }} className={BTN_ORO}>Revocar rol</button></>}>
          <p className="font-body text-body-md">Esta acción retirará inmediatamente todos los menús heredados de la cuenta {c.usuario}.</p>
          <div className="flex flex-col gap-gutter-sm"><label htmlFor="rv-mot" className={ROT}>Motivo de revocación *</label><textarea id="rv-mot" rows={2} value={motivoRev} onChange={e => { setMotivoRev(e.target.value); setErrRev('') }} placeholder="Cambio de área administrativa según Memorando N.º 045-2026-DIR." className={AREA} /></div>
          {errRev && <p role="alert" className="font-body text-body-sm text-error">{errRev}</p>}
        </Modal>)}
      {v === 'revocado' && (
        <Modal title="Revocación completada y auditoría" size="max-w-xl" onClose={cerrar} footer={<>{PROTO}<button type="button" onClick={cerrar} className={BTN_ORO}>Volver a Asignación</button></>}>
          <div className="flex items-start gap-gutter-md rounded border border-success bg-success-bg p-gutter-md text-on-success-bg"><Ico n="check_circle" className="mt-0.5 text-[18px]" /><div className="font-body text-body-md"><p>Rol revocado para {c.usuario} y evento registrado en auditoría.</p><p className="font-label text-label-sm">Evento #AUD-2026-884 · Registro inmutable (simulado)</p></div></div>
        </Modal>)}
    </div>
  )
}
