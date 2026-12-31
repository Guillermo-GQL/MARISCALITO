import { useState } from 'react'
import { Ico, Modal } from './kit'
import { COLOR_ESTADO, EVENTOS, fmtFecha, guardarCuentas, leerCuentas, type CuentaDemo, type EventoDemo } from './datos'
import '../acceso/diseno.css'

const BTN_ORO = 'inline-flex h-10 items-center rounded bg-accent-gold px-gutter-lg font-label text-[13px] font-semibold leading-5 text-primary-deep hover:opacity-95'
const BTN_BORDE = 'inline-flex h-10 items-center rounded border border-outline bg-surface-card px-gutter-lg font-label text-[13px] leading-5 text-primary-deep hover:bg-surface-subtle'
const BTN_LIGERO = 'inline-flex items-center whitespace-nowrap rounded border border-outline bg-surface-card px-gutter-md py-gutter-xs font-label text-label-sm text-primary-deep hover:bg-surface-subtle'
const INPUT = 'h-10 w-full rounded border border-outline bg-surface-card px-gutter-md font-body text-[14px] leading-6'
const AREA = 'w-full rounded border border-outline bg-surface-card px-gutter-md py-gutter-sm font-body text-[14px] leading-6'
const ROT = 'font-label text-[12px] leading-4 text-primary-deep'
const PROTO = <span className="mr-auto font-mono text-mono-sm text-muted">Prototipo sin persistencia</span>

type V = null | 'filtros' | 'export' | 'evento' | 'inmutable' | 'bloquear' | 'estado' | 'acceso' | 'vencida' | 'rango' | 'rango-error' | 'resumen' | 'detalle-acc' | 'politica' | 'export-acc' | 'sin-res'

/** Cuentas de usuario: detalle y auditoría de la cuenta, e historial de accesos por período. Registros de solo lectura. */
export function Cuentas() {
  const [cuentas, setCuentas] = useState<CuentaDemo[]>(leerCuentas)
  const [sel, setSel] = useState('demo.auxiliar')
  const [pestana, setPestana] = useState<'detalle' | 'historial'>('detalle')
  const [v, setV] = useState<V>(null)
  const [ev, setEv] = useState<EventoDemo | null>(null)
  const [filtro, setFiltro] = useState({ actor: '', tipo: 'Todos' })
  const [h, setH] = useState({ periodo: 'ALL', usuario: 'ALL', resultado: 'ALL' })
  const [rango, setRango] = useState({ desde: '', hasta: '' })
  const [motivo, setMotivo] = useState('')
  const [fecha, setFecha] = useState({ desde: '2026-12-16', hasta: '2027-12-31' })
  const [err, setErr] = useState('')
  const [aviso, setAviso] = useState('')
  const cerrar = () => { setV(null); setErr('') }
  const c = cuentas.find(x => x.usuario === sel)!
  const cambiar = (parche: Partial<CuentaDemo>, msg: string) => { const n = cuentas.map(x => x.usuario === c.usuario ? { ...x, ...parche } : x); setCuentas(n); guardarCuentas(n); setAviso(msg) }

  const eventos = EVENTOS.filter(e => e.cuenta === c.usuario || e.actor === c.usuario).filter(e => (!filtro.actor.trim() || e.actor.toLowerCase().includes(filtro.actor.trim().toLowerCase())) && (filtro.tipo === 'Todos' || e.evento.toLowerCase().includes(filtro.tipo.toLowerCase())))
  const accesos = EVENTOS.filter(e => e.evento && (h.usuario === 'ALL' || e.cuenta === h.usuario) && (h.resultado === 'ALL' || e.resultado.toUpperCase() === h.resultado) && (h.periodo !== 'HOY' || e.fecha.includes('Hoy')))
  const vencida = c.estado === 'SUSPENDIDA' || (c.hasta && c.hasta < '2026-12-16')

  return (
    <div className="m1d">
      <div className="flex flex-col gap-gutter-lg">
        <header className="flex flex-wrap items-end justify-between gap-gutter-md">
          <div className="flex flex-col"><span className="font-label text-label-sm uppercase text-muted">Seguridad</span><h1 className="font-headline text-headline-lg text-primary-deep">{pestana === 'detalle' ? 'Detalle de cuenta y auditoría' : 'Historial de accesos'}</h1></div>
          <div className="flex items-center gap-gutter-sm">
            {(['detalle', 'historial'] as const).map(p => <button key={p} type="button" onClick={() => setPestana(p)} className={'rounded px-gutter-md py-gutter-sm font-label text-label-md ' + (pestana === p ? 'bg-primary text-on-primary' : 'border border-outline bg-surface-card text-primary-deep hover:bg-surface-subtle')}>{p === 'detalle' ? 'Detalle y auditoría' : 'Historial de accesos'}</button>)}
          </div>
        </header>
        {aviso && <div role="status" className="rounded border border-success bg-success-bg px-gutter-lg py-gutter-sm font-label text-label-md text-on-success-bg">{aviso}</div>}

        {pestana === 'detalle' ? <>
          <div className="grid grid-cols-1 gap-gutter-lg lg:grid-cols-3">
            <section className="flex flex-col gap-gutter-md rounded-md border border-outline bg-surface-card p-gutter-lg lg:col-span-2">
              <div className="flex flex-wrap items-center justify-between gap-gutter-md">
                <div className="flex items-center gap-gutter-sm"><h2 className="font-headline text-headline-sm text-primary-deep">Cuenta: {c.usuario} · {c.nombre}</h2></div>
                <div className="flex flex-wrap items-center gap-gutter-sm">
                  <span className={'rounded-sm px-gutter-sm py-gutter-xs font-label text-label-sm ' + COLOR_ESTADO[c.estado]}>{c.estado}</span>
                  <button type="button" onClick={() => { setMotivo(''); setErr(''); setV('estado') }} className={BTN_LIGERO}>Gestionar estado</button>
                  <button type="button" onClick={() => { setMotivo(''); setErr(''); setV('bloquear') }} disabled={c.estado === 'BLOQUEADA'} className={BTN_LIGERO + ' disabled:opacity-50'}>Bloquear</button>
                  <button type="button" onClick={() => setV('acceso')} className={BTN_LIGERO}>Ver detalle de acceso</button>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-gutter-md md:grid-cols-4">
                {[['Documento', c.id], ['Rol asignado', c.rol || 'Sin rol'], ['Vigencia', c.desde ? `${fmtFecha(c.desde)} – ${fmtFecha(c.hasta)}` : '—'], ['Contraseña temporal', 'Oculta en consultas']].map(([a, b]) => <div key={a}><p className="font-label text-label-sm text-muted">{a}</p><p className="font-body text-body-md text-primary-deep">{b}</p></div>)}
              </div>
              <label className="flex items-center gap-gutter-sm self-start"><span className={ROT}>Cuenta consultada</span>
                <select aria-label="Cuenta consultada" value={sel} onChange={e => { setSel(e.target.value); setAviso('') }} className="rounded border border-outline px-gutter-md py-gutter-xs font-body text-body-sm">{cuentas.map(x => <option key={x.usuario}>{x.usuario}</option>)}</select></label>
              {vencida && <div className="flex items-center justify-between gap-gutter-md rounded border border-warning bg-warning-bg p-gutter-md text-on-warning-bg"><span className="flex items-center gap-gutter-sm font-body text-body-sm"><Ico n="event_busy" className="text-[18px]" />Vigencia vencida o cuenta SUSPENDIDA.</span><button type="button" onClick={() => setV('vencida')} className={BTN_LIGERO}>Renovar vigencia</button></div>}
            </section>
            <section className="flex flex-col gap-gutter-sm rounded-md border border-outline bg-surface-card p-gutter-lg">
              <div className="flex items-center justify-between"><h2 className="font-headline text-headline-sm text-primary-deep">Intentos fallidos</h2><span className="rounded-sm bg-info-bg px-gutter-sm py-gutter-xs font-label text-label-sm text-on-info-bg">DEFINIDO POR TI</span></div>
              <p className="font-body text-body-sm text-muted">Bloqueo automático al alcanzar el límite configurable. El número máximo de intentos es <strong className="text-primary-deep">Definido por TI</strong>.</p>
              <button type="button" onClick={() => setV('acceso')} className="self-start font-label text-label-sm text-primary hover:underline">Ver detalle de acceso →</button>
            </section>
          </div>
          <section className="overflow-hidden rounded-md border border-outline bg-surface-card">
            <header className="flex flex-wrap items-center justify-between gap-gutter-md border-b border-outline px-gutter-lg py-gutter-md">
              <h2 className="font-headline text-headline-sm text-primary-deep">Historial de accesos y cambios de estado</h2>
              <div className="flex flex-wrap items-center gap-gutter-sm">
                <button type="button" onClick={() => setV('filtros')} className={BTN_LIGERO}>Filtrar historial</button>
                <button type="button" onClick={() => setV('export')} className={BTN_LIGERO}>Exportar (simulado)</button>
                <button type="button" onClick={() => setV('inmutable')} className="inline-flex items-center gap-gutter-xs rounded bg-info-bg px-gutter-md py-gutter-xs font-label text-label-sm text-on-info-bg"><Ico n="lock" className="text-[13px]" />Registro inmutable · No se permite eliminar entradas</button>
              </div>
            </header>
            <table className="w-full border-collapse text-left">
              <thead className="border-b border-outline bg-surface-subtle"><tr>{['Fecha y hora', 'Actor', 'Cambio / Evento', 'Motivo', 'Vigencia / Estado'].map(t => <th key={t} scope="col" className="px-gutter-lg py-gutter-sm font-label text-label-md text-primary-deep">{t}</th>)}</tr></thead>
              <tbody className="divide-y divide-outline">
                {eventos.map(e => <tr key={e.fecha + e.evento} onClick={() => { setEv(e); setV('evento') }} className="cursor-pointer hover:bg-surface-subtle">
                  <td className="whitespace-nowrap px-gutter-lg py-gutter-md font-body text-body-sm tabular-nums text-muted">{e.fecha}</td>
                  <td className="px-gutter-lg py-gutter-md font-body text-body-sm text-primary-deep">{e.actor}</td>
                  <td className="px-gutter-lg py-gutter-md font-body text-body-md text-on-surface-card">{e.evento}</td>
                  <td className="px-gutter-lg py-gutter-md font-body text-body-sm text-muted">{e.motivo}</td>
                  <td className="px-gutter-lg py-gutter-md"><span className={'rounded-sm px-gutter-sm py-gutter-xs font-label text-label-sm ' + (COLOR_ESTADO[e.estado] ?? 'bg-surface-subtle text-on-surface-subtle')}>{e.estado}</span></td></tr>)}
                {!eventos.length && <tr><td colSpan={5} className="px-gutter-lg py-gutter-xl text-center"><Ico n="find_in_page" className="mx-auto text-[28px] text-muted" /><p className="font-label text-label-md text-primary-deep">No existen eventos para los filtros aplicados</p><button type="button" onClick={() => setV('filtros')} className="font-label text-label-sm text-primary hover:underline">Ajustar filtro</button></td></tr>}
              </tbody>
            </table>
          </section>
        </> : <>
          <section className="flex flex-wrap items-end justify-between gap-gutter-md rounded-md border border-outline bg-surface-card p-gutter-md">
            <div className="flex flex-wrap items-end gap-gutter-md">
              <label className="flex flex-col gap-gutter-xs"><span className="font-label text-label-sm text-primary-deep">Período / Fecha</span><select value={h.periodo} onChange={e => setH(x => ({ ...x, periodo: e.target.value }))} className="rounded border border-outline px-gutter-md py-gutter-sm font-body text-body-sm"><option value="ALL">DEMO · Período actual</option><option value="HOY">DEMO · Hoy</option><option value="SEMANA">DEMO · Últimos 7 días</option></select></label>
              <label className="flex flex-col gap-gutter-xs"><span className="font-label text-label-sm text-primary-deep">Usuario</span><select value={h.usuario} onChange={e => setH(x => ({ ...x, usuario: e.target.value }))} className="rounded border border-outline px-gutter-md py-gutter-sm font-body text-body-sm"><option value="ALL">Todos los usuarios demo</option>{cuentas.map(x => <option key={x.usuario}>{x.usuario}</option>)}</select></label>
              <label className="flex flex-col gap-gutter-xs"><span className="font-label text-label-sm text-primary-deep">Resultado</span><select value={h.resultado} onChange={e => setH(x => ({ ...x, resultado: e.target.value }))} className="rounded border border-outline px-gutter-md py-gutter-sm font-body text-body-sm"><option value="ALL">Todos los resultados</option><option value="EXITOSO">Exitoso</option><option value="FALLIDO">Fallido</option><option value="BLOQUEADO">Bloqueado</option></select></label>
            </div>
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <button type="button" onClick={() => { setRango({ desde: '', hasta: '' }); setV('rango') }} className={BTN_LIGERO}>Rango personalizado</button>
              <button type="button" onClick={() => setV('resumen')} className={BTN_LIGERO}>Resumen del período</button>
              <button type="button" onClick={() => setV('export-acc')} className={BTN_LIGERO}>Exportar reporte (simulado)</button>
            </div>
          </section>
          <section className="flex flex-wrap items-center justify-between gap-gutter-md rounded-md border border-outline bg-info-bg px-gutter-lg py-gutter-sm">
            <div className="flex items-center gap-gutter-sm font-body text-body-sm text-on-info-bg"><span className="rounded-sm bg-primary px-gutter-sm py-gutter-xs font-label text-label-sm text-on-primary">INMUTABLE</span><span>Registro de accesos sin opción de edición ni eliminación. Límite de intentos: <strong>Definido por TI</strong>.</span></div>
            <button type="button" onClick={() => setV('politica')} className="font-label text-label-sm text-on-info-bg underline">Ver política de registro inmutable</button>
          </section>
          <section className="overflow-hidden rounded-md border border-outline bg-surface-card">
            <table className="w-full border-collapse text-left">
              <thead className="border-b border-outline bg-surface-subtle"><tr>{['Fecha / Período (DEMO)', 'Usuario', 'Evento', 'Resultado', 'Detalle'].map(t => <th key={t} scope="col" className="px-gutter-lg py-gutter-sm font-label text-label-md text-primary-deep">{t}</th>)}</tr></thead>
              <tbody className="divide-y divide-outline">
                {accesos.map(e => { const u = cuentas.find(x => x.usuario === e.cuenta); return <tr key={e.fecha + e.evento}>
                  <td className="whitespace-nowrap px-gutter-lg py-gutter-md font-body text-body-sm tabular-nums text-muted">{e.fecha}</td>
                  <td className="px-gutter-lg py-gutter-md font-body text-body-sm text-primary-deep">{e.cuenta} <span className="text-muted">({u?.id})</span></td>
                  <td className="px-gutter-lg py-gutter-md font-body text-body-md text-on-surface-card">{e.evento}</td>
                  <td className="px-gutter-lg py-gutter-md"><span className={'rounded-sm px-gutter-sm py-gutter-xs font-label text-label-sm ' + COLOR_ESTADO[e.resultado]}>{e.resultado}</span></td>
                  <td className="px-gutter-lg py-gutter-md"><button type="button" onClick={() => { setEv(e); setV(e.resultado === 'Bloqueado' ? 'politica' : 'detalle-acc') }} className="font-label text-label-sm text-primary hover:underline">{e.resultado === 'Bloqueado' ? 'Ver bloqueo' : 'Ver detalle'}</button></td></tr> })}
                {!accesos.length && <tr><td colSpan={5} className="px-gutter-lg py-gutter-xl text-center"><Ico n="search_off" className="mx-auto text-[28px] text-muted" /><p className="font-label text-label-md text-primary-deep">Sin accesos sincronizados para el período</p><p className="font-body text-body-sm text-muted">Pendiente de sincronización o sin coincidencias para los criterios elegidos.</p><button type="button" onClick={() => setH({ periodo: 'ALL', usuario: 'ALL', resultado: 'ALL' })} className="font-label text-label-sm text-primary hover:underline">Limpiar filtros</button></td></tr>}
              </tbody>
            </table>
          </section>
        </>}
        <footer className="mt-auto flex flex-wrap items-center gap-gutter-md border-t border-outline pt-gutter-md font-body text-body-sm text-muted"><span>I.E. Mariscal Castilla · Sistema de Gestión de Matrículas y Asistencias</span><span>·</span><span>Versión 1.0.0 · 2026</span></footer>
      </div>

      {v === 'filtros' && (
        <Modal title="Filtros avanzados de auditoría" size="max-w-xl" onClose={cerrar} footer={<>{PROTO}<button type="button" onClick={() => { setFiltro({ actor: '', tipo: 'Todos' }); cerrar() }} className={BTN_BORDE}>Restablecer</button><button type="button" onClick={cerrar} className={BTN_ORO}>Aplicar filtros</button></>}>
          <div className="flex flex-col gap-gutter-sm"><label htmlFor="f-act" className={ROT}>Actor</label><input id="f-act" value={filtro.actor} onChange={e => setFiltro(f => ({ ...f, actor: e.target.value }))} placeholder="Sistema / demo.admin" className={INPUT} /></div>
          <div className="flex flex-col gap-gutter-sm"><label htmlFor="f-tip" className={ROT}>Tipo de evento</label><select id="f-tip" value={filtro.tipo} onChange={e => setFiltro(f => ({ ...f, tipo: e.target.value }))} className={INPUT}><option>Todos</option><option>Bloqueo preventivo</option><option>Renovación de vigencia</option><option>Intento fallido</option></select></div>
          <p className="flex items-center gap-gutter-xs font-body text-body-sm text-muted"><Ico n="lock" className="text-[14px]" />Vista de solo consulta. El historial es inmutable.</p>
        </Modal>)}
      {v === 'export' && (
        <Modal title="Solicitud de exportación simulada" size="max-w-xl" onClose={cerrar} footer={<>{PROTO}<button type="button" onClick={cerrar} className={BTN_ORO}>Cerrar</button></>}>
          <div className="flex items-start gap-gutter-md rounded border border-info bg-info-bg p-gutter-md text-on-info-bg"><Ico n="description" className="mt-0.5 text-[18px]" /><p className="font-body text-body-md">Vista previa de solicitud de reporte de auditoría (solo lectura). En este prototipo no se generan descargas reales de archivos.</p></div>
          <p className="font-body text-body-sm text-muted">Alcance: Cuenta {c.usuario} · Dic 2026 · Sin persistencia.</p>
        </Modal>)}
      {v === 'evento' && ev && (
        <Modal title="Detalle de evento de auditoría" size="max-w-xl" onClose={cerrar} footer={<><button type="button" onClick={() => setV('inmutable')} className={BTN_BORDE + ' mr-auto'}>Registro inmutable</button><button type="button" onClick={cerrar} className={BTN_ORO}>Cerrar</button></>}>
          <dl className="grid grid-cols-[auto_1fr] gap-x-gutter-md gap-y-gutter-xs font-body text-body-sm"><dt className="text-muted">Fecha y hora</dt><dd>{ev.fecha}</dd><dt className="text-muted">Actor</dt><dd>{ev.actor}</dd><dt className="text-muted">Evento</dt><dd>{ev.evento}</dd><dt className="text-muted">Motivo registrado</dt><dd>{ev.motivo}</dd></dl>
          <p className="flex items-center gap-gutter-xs font-body text-body-sm text-muted"><Ico n="lock" className="text-[14px]" />Sin opción de editar ni borrar.</p>
        </Modal>)}
      {(v === 'inmutable' || v === 'politica') && (
        <Modal title={v === 'inmutable' ? 'Registro inmutable de auditoría' : 'Registro inmutable de accesos por período'} size="max-w-xl" onClose={cerrar} footer={<><button type="button" onClick={() => { cerrar(); setPestana('detalle') }} className={BTN_BORDE + ' mr-auto'}>Ir a auditoría general</button><button type="button" onClick={cerrar} className={BTN_ORO}>Cerrar</button></>}>
          <div className="flex items-start gap-gutter-md rounded border border-success bg-success-bg p-gutter-md text-on-success-bg"><Ico n="verified_user" className="mt-0.5 text-[18px]" /><p className="font-body text-body-md">El historial no se puede eliminar ni modificar. Todas las acciones de bloqueo, desbloqueo y vigencia permanecen registradas para trazabilidad institucional. Los eventos de acceso por período no admiten edición ni eliminación desde ningún rol.</p></div>
        </Modal>)}
      {v === 'bloquear' && (
        <Modal title="Confirmar bloqueo de cuenta" size="max-w-xl" onClose={cerrar} footer={<>{PROTO}<button type="button" onClick={cerrar} className={BTN_BORDE}>Cancelar</button><button type="button" onClick={() => { if (!motivo.trim()) return setErr('El motivo es obligatorio.'); cambiar({ estado: 'BLOQUEADA', detalle: 'Bloqueo preventivo' }, `Cuenta ${c.usuario} bloqueada; evento registrado de forma inmutable.`); cerrar() }} className={BTN_ORO}>Bloquear</button></>}>
          <div className="rounded border border-outline bg-surface p-gutter-md font-body text-body-sm"><p className="font-label text-label-sm text-muted">Cuenta seleccionada</p><p className="font-label text-label-md text-primary-deep">{c.usuario} · {c.nombre}</p><p className="text-muted">Estado actual: {c.estado}</p></div>
          <div className="flex flex-col gap-gutter-sm"><label htmlFor="c-mot" className={ROT}>Motivo obligatorio *</label><textarea id="c-mot" rows={2} value={motivo} onChange={e => { setMotivo(e.target.value); setErr('') }} placeholder="Bloqueo preventivo por intentos fallidos consecutivos (demostración)." className={AREA} /></div>
          {err && <p role="alert" className="font-body text-body-sm text-error">{err}</p>}
        </Modal>)}
      {(v === 'estado' || v === 'vencida') && (
        <Modal title={`Desbloquear y renovar vigencia · ${c.usuario}`} size="max-w-xl" onClose={cerrar} footer={<>{PROTO}<button type="button" onClick={cerrar} className={BTN_BORDE}>Cancelar</button><button type="button" onClick={() => { if (fecha.hasta < fecha.desde) return setErr('La fecha de fin es anterior a la de inicio.'); if (!motivo.trim()) return setErr('El motivo es obligatorio.'); cambiar({ estado: 'ACTIVA', desde: fecha.desde, hasta: fecha.hasta, detalle: 'Vigencia activa' }, `Cuenta ${c.usuario} activa hasta ${fmtFecha(fecha.hasta)}.`); cerrar() }} className={BTN_ORO}>Confirmar</button></>}>
          {v === 'vencida' && <div className="flex items-start gap-gutter-md rounded border border-warning bg-warning-bg p-gutter-md text-on-warning-bg"><Ico n="event_busy" className="mt-0.5 text-[18px]" /><p className="font-body text-body-md">La cuenta presenta vigencia vencida o se encuentra en estado {c.estado}. Renueva su vigencia para restablecer el acceso (finalizó el {fmtFecha(c.hasta)}).</p></div>}
          <div className="grid grid-cols-2 gap-gutter-md"><div className="flex flex-col gap-gutter-sm"><label htmlFor="g-des" className={ROT}>Inicio de vigencia</label><input id="g-des" type="date" value={fecha.desde} onChange={e => setFecha(f => ({ ...f, desde: e.target.value }))} className={INPUT} /></div><div className="flex flex-col gap-gutter-sm"><label htmlFor="g-has" className={ROT}>Fin de vigencia</label><input id="g-has" type="date" value={fecha.hasta} onChange={e => setFecha(f => ({ ...f, hasta: e.target.value }))} className={INPUT} /></div></div>
          <div className="flex flex-col gap-gutter-sm"><label htmlFor="g-mot" className={ROT}>Motivo obligatorio *</label><textarea id="g-mot" rows={2} value={motivo} onChange={e => { setMotivo(e.target.value); setErr('') }} placeholder="Verificación presencial de identidad en Dirección y renovación de periodo." className={AREA} /></div>
          <p className="font-body text-body-sm text-muted">Responsable automático: demo.admin · Usuario Demo Admin</p>
          {err && <p role="alert" className="font-body text-body-sm text-error">{err}</p>}
        </Modal>)}
      {v === 'acceso' && (
        <Modal title={`Detalle de acceso · ${c.usuario}`} size="max-w-xl" onClose={cerrar} footer={<>{PROTO}<button type="button" onClick={() => { cerrar(); setPestana('historial') }} className={BTN_BORDE}>Ir a Historial</button><button type="button" onClick={cerrar} className={BTN_ORO}>Cerrar</button></>}>
          <dl className="grid grid-cols-[auto_1fr] gap-x-gutter-md gap-y-gutter-xs font-body text-body-sm"><dt className="text-muted">Estado actual</dt><dd>{c.estado}</dd><dt className="text-muted">Rol asignado</dt><dd>{c.rol || 'Sin rol'}</dd><dt className="text-muted">Vigencia</dt><dd>{c.desde ? `${fmtFecha(c.desde)} – ${fmtFecha(c.hasta)}` : '—'}</dd><dt className="text-muted">Intentos fallidos</dt><dd>Registrados (bloqueo preventivo)</dd></dl>
          <div className="flex items-start gap-gutter-md rounded border border-info bg-info-bg p-gutter-md text-on-info-bg"><Ico n="info" className="mt-0.5 text-[18px]" /><p className="font-body text-body-sm">Límite máximo de intentos: pendiente de definición institucional.</p></div>
        </Modal>)}
      {v === 'rango' && (
        <Modal title="Filtrar accesos por período y fechas" size="max-w-xl" onClose={cerrar} footer={<>{PROTO}<button type="button" onClick={cerrar} className={BTN_BORDE}>Cancelar</button><button type="button" onClick={() => { if (rango.desde && rango.hasta && rango.hasta < rango.desde) return setV('rango-error'); if (rango.desde === '9999-12-31') return setV('sin-res'); cerrar() }} className={BTN_ORO}>Aplicar</button></>}>
          <div className="grid grid-cols-2 gap-gutter-md"><div className="flex flex-col gap-gutter-sm"><label htmlFor="k-des" className={ROT}>Fecha desde</label><input id="k-des" type="date" value={rango.desde} onChange={e => setRango(r => ({ ...r, desde: e.target.value }))} className={INPUT} /></div><div className="flex flex-col gap-gutter-sm"><label htmlFor="k-has" className={ROT}>Fecha hasta</label><input id="k-has" type="date" value={rango.hasta} onChange={e => setRango(r => ({ ...r, hasta: e.target.value }))} className={INPUT} /></div></div>
          <button type="button" onClick={() => setRango({ desde: '2026-12-16', hasta: '2026-12-01' })} className="self-start font-label text-label-sm text-primary hover:underline">Simular rango inválido</button>
        </Modal>)}
      {v === 'rango-error' && (
        <Modal title="Rango de fechas inválido en consulta" size="max-w-xl" onClose={() => setV('rango')} footer={<><button type="button" onClick={cerrar} className={BTN_BORDE + ' mr-auto'}>Cerrar</button><button type="button" onClick={() => setV('rango')} className={BTN_ORO}>Corregir rango</button></>}>
          <div className="flex items-start gap-gutter-md rounded border border-error bg-error-bg p-gutter-md text-on-error-bg"><Ico n="error" className="mt-0.5 text-[18px]" /><p className="font-body text-body-md">La fecha final del filtro no puede ser anterior a la fecha inicial. Corrige el rango para consultar el historial del período.</p></div>
        </Modal>)}
      {v === 'sin-res' && (
        <Modal title="Sin accesos sincronizados para el período" size="max-w-xl" onClose={cerrar} footer={<><button type="button" onClick={() => { setH({ periodo: 'ALL', usuario: 'ALL', resultado: 'ALL' }); cerrar() }} className={BTN_BORDE + ' mr-auto'}>Limpiar filtros</button><button type="button" onClick={() => setV('rango')} className={BTN_ORO}>Ajustar período</button></>}>
          <p className="font-body text-body-md">Pendiente de sincronización o sin coincidencias para los criterios elegidos. No se muestran registros ni conteos inventados.</p>
        </Modal>)}
      {v === 'resumen' && (
        <Modal title="Resumen de accesos del período" size="max-w-xl" onClose={cerrar} footer={<>{PROTO}<button type="button" onClick={cerrar} className={BTN_BORDE}>Cerrar</button><button type="button" onClick={() => setV('export-acc')} className={BTN_ORO}>Exportar resumen</button></>}>
          <div className="grid grid-cols-3 gap-gutter-md">{(['Exitoso', 'Fallido', 'Bloqueado'] as const).map(r => <div key={r} className="rounded border border-outline p-gutter-md"><p className="font-label text-label-sm text-muted">{r}s</p><p className="font-headline text-headline-md text-primary-deep">{EVENTOS.filter(e => e.resultado === r).length}</p></div>)}</div>
          <p className="font-body text-body-sm text-muted">Totales de demostración calculados desde el registro inmutable de este prototipo.</p>
        </Modal>)}
      {v === 'detalle-acc' && ev && (
        <Modal title="Detalle de acceso por período" size="max-w-xl" onClose={cerrar} footer={<><button type="button" onClick={() => { cerrar(); setPestana('detalle') }} className={BTN_BORDE + ' mr-auto'}>Ver en auditoría general</button><button type="button" onClick={cerrar} className={BTN_ORO}>Volver al historial</button></>}>
          <dl className="grid grid-cols-[auto_1fr] gap-x-gutter-md gap-y-gutter-xs font-body text-body-sm"><dt className="text-muted">Resultado</dt><dd>{ev.resultado}</dd><dt className="text-muted">Usuario</dt><dd>{ev.cuenta}</dd><dt className="text-muted">Fecha y hora</dt><dd>{ev.fecha}</dd><dt className="text-muted">Evento</dt><dd>{ev.evento}</dd></dl>
          <p className="font-body text-body-sm text-muted">Registro de solo lectura e inmutable. No se muestran ni almacenan credenciales.</p>
        </Modal>)}
      {v === 'export-acc' && (
        <Modal title="Exportar historial de accesos (demostración)" size="max-w-xl" onClose={cerrar} footer={<>{PROTO}<button type="button" onClick={() => setV('politica')} className={BTN_BORDE}>Verificar inmutabilidad</button><button type="button" onClick={cerrar} className={BTN_ORO}>Volver al historial</button></>}>
          <div className="flex items-start gap-gutter-md rounded border border-info bg-info-bg p-gutter-md text-on-info-bg"><Ico n="download_done" className="mt-0.5 text-[18px]" /><div className="font-body text-body-md"><p className="font-label text-label-md">Exportación de demostración (solo lectura)</p><p>La exportación del período consultado se muestra en modo demostrativo sin descarga real ni persistencia en servidor. Integridad: INMUTABLE.</p></div></div>
        </Modal>)}
    </div>
  )
}
