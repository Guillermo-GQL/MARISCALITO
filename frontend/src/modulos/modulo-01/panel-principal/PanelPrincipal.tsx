import { useState } from 'react'
import { AvisoSesion } from '../acceso/AvisoSesion'
import { Ico, Modal } from './kit'
import '../acceso/diseno.css'

const BTN_ORO = 'inline-flex h-10 items-center rounded bg-accent-gold px-gutter-lg font-label text-[13px] font-semibold leading-5 text-primary-deep hover:opacity-95'
const BTN_BORDE = 'inline-flex h-10 items-center rounded border border-outline bg-surface-card px-gutter-lg font-label text-[13px] leading-5 text-primary-deep hover:bg-surface-subtle'
const SELECT = 'h-10 rounded border border-outline bg-surface-card px-gutter-md font-body text-[14px] leading-6'

const CUENTAS = [
  { icono: 'school', caja: 'bg-info-bg text-primary', n: 1, titulo: 'Docentes registrados', detalle: 'demo.docente · PENDIENTE' },
  { icono: 'badge', caja: 'bg-success-bg text-success', n: 3, titulo: 'Personal administrativo registrado', detalle: 'Dirección, Operador y Auditoría' },
  { icono: 'support_agent', caja: 'bg-warning-bg text-on-warning-bg', n: 1, titulo: 'Auxiliares registrados', detalle: 'demo.auxiliar · BLOQUEADA' },
  { icono: 'admin_panel_settings', caja: 'bg-surface-subtle text-primary-deep', n: 1, titulo: 'Administradores registrados', detalle: 'demo.admin · ACTIVA' },
]
const ROLES = [
  { nombre: 'Docentes', n: 1, color: 'bg-primary', stroke: 'text-primary', len: 39.8, off: 0 },
  { nombre: 'Personal administrativo', n: 3, color: 'bg-success', stroke: 'text-success', len: 119.4, off: -39.8 },
  { nombre: 'Auxiliares', n: 1, color: 'bg-accent-gold', stroke: 'text-accent-gold', len: 39.8, off: -159.2 },
  { nombre: 'Administradores', n: 1, color: 'bg-outline-strong', stroke: 'text-outline-strong', len: 39.8, off: -199 },
]
const BARRAS = [
  { h: 'h-16', c: 'bg-primary', t: '08h' }, { h: 'h-12', c: 'bg-primary/80', t: '09h' }, { h: 'h-20', c: 'bg-warning', t: '10h' },
  { h: 'h-10', c: 'bg-error', t: '11h' }, { h: 'h-8', c: 'bg-outline-strong', t: '12h' }, { h: 'h-14', c: 'bg-success', t: '14h' },
]
type Resultado = 'Éxito' | 'Pendiente' | 'Bloqueada' | 'Inactiva' | 'Suspendida'
const COLOR_RESULTADO: Record<Resultado, string> = {
  Éxito: 'bg-success-bg text-on-success-bg', Pendiente: 'bg-warning-bg text-on-warning-bg', Bloqueada: 'bg-error-bg text-on-error-bg',
  Inactiva: 'bg-surface-subtle text-muted', Suspendida: 'bg-info-bg text-on-info-bg',
}
const EVENTOS: { usuario: string; rol: string; accion: string; hora: string; resultado: Resultado; codigo: string; modulo: string }[] = [
  { usuario: 'demo.admin', rol: 'Administrador TI', accion: 'Inicio de sesión', hora: '08:15', resultado: 'Éxito', codigo: 'SESION_INICIADA', modulo: 'Acceso' },
  { usuario: 'demo.direccion', rol: 'Dirección', accion: 'Consulta de estados', hora: '08:40', resultado: 'Éxito', codigo: 'ESTADOS_CONSULTADOS', modulo: 'Estados y vigencia' },
  { usuario: 'demo.docente', rol: 'Docente', accion: 'Primer ingreso pendiente', hora: '09:05', resultado: 'Pendiente', codigo: 'PRIMER_INGRESO_PENDIENTE', modulo: 'Acceso' },
  { usuario: 'demo.auxiliar', rol: 'Auxiliar', accion: 'Bloqueo (límite definido por TI)', hora: '09:30', resultado: 'Bloqueada', codigo: 'CUENTA_BLOQUEADA', modulo: 'Estados y vigencia' },
  { usuario: 'demo.operador', rol: 'Operador', accion: 'Cuenta inactiva sin vigencia', hora: '09:50', resultado: 'Inactiva', codigo: 'CUENTA_INACTIVA', modulo: 'Estados y vigencia' },
  { usuario: 'demo.auditoria', rol: 'Auditoría', accion: 'Suspensión temporal preventiva', hora: '10:05', resultado: 'Suspendida', codigo: 'CUENTA_SUSPENDIDA', modulo: 'Estados y vigencia' },
]
const AVISOS = [
  { id: 'identidad', icono: 'apartment', texto: 'Identidad · Ficha SUNAT y padrón pendientes', titulo: 'Verificación de fuente del padrón pendiente', icon2: 'account_balance',
    detalle: 'Los datos institucionales base (razón social, RUC y escudo) pueden configurarse en modo prototipo; la consulta automática a padrón/SUNAT permanece pendiente de integración.', ir: 'identidad', irTexto: 'Ir a Identidad' },
  { id: 'catalogo', icono: 'apps', texto: 'Catálogo · Solo Módulo 1 habilitado', titulo: 'Solo el Módulo 1 está habilitado', icon2: 'extension',
    detalle: 'El módulo MOD-03 · Asistencia figura en preparación y requiere activación desde el Catálogo.', ir: 'modulos', irTexto: 'Ir a Catálogo' },
  { id: 'menus', icono: 'account_tree', texto: 'Menús y submenús · Jerarquía activa', titulo: 'Jerarquía de menús activa', icon2: 'account_tree',
    detalle: 'La jerarquía de menús del Módulo 1 está vigente y sin ciclos detectados.', ir: 'menus', irTexto: 'Ir a Menús' },
  { id: 'roles', icono: 'admin_panel_settings', texto: 'Roles y permisos · 6 roles configurados (demo)', titulo: 'Roles configurados', icon2: 'admin_panel_settings',
    detalle: 'La cuenta demo.auditoria no tiene un rol asignado y no podrá operar hasta completar su configuración.', ir: 'roles', irTexto: 'Asignar rol' },
  { id: 'seguridad', icono: 'security', texto: 'Seguridad · Límite de intentos definido por TI', titulo: 'Límite de intentos definido', icon2: 'security',
    detalle: 'El límite de intentos fallidos ya fue definido por TI. Las cuentas que lo superan pasan a BLOQUEADA.', ir: 'vigencia', irTexto: 'Ir a Estados y vigencia' },
]
const PERIODOS = ['Últimos 7 días', 'Mes actual (diciembre 2026)', 'Periodo académico 2026-II']

type Ventana = null | 'filtro' | 'rango' | 'rango-error' | 'exportar' | 'sync' | { aviso: string } | { evento: number } | 'leido'

/** Panel principal (#panel). Datos ficticios coherentes con Personas y cuentas. */
export function PanelPrincipal() {
  const [ventana, setVentana] = useState<Ventana>(null)
  const [periodo, setPeriodo] = useState(PERIODOS[0])
  const [desde, setDesde] = useState('')
  const [hasta, setHasta] = useState('')
  const [rango, setRango] = useState<string>()
  const [leidos, setLeidos] = useState<number[]>([])
  const cerrar = () => setVentana(null)
  const ir = (ruta: string) => { window.location.hash = ruta }
  const aviso = typeof ventana === 'object' && ventana && 'aviso' in ventana ? AVISOS.find(a => a.id === ventana.aviso) : undefined
  const evento = typeof ventana === 'object' && ventana && 'evento' in ventana ? EVENTOS[ventana.evento] : undefined
  const vacio = rango === 'sin-datos'

  const consultar = () => {
    if (!desde || !hasta || desde > hasta) return setVentana('rango-error')
    setRango(`${desde} al ${hasta}`); setPeriodo('Rango personalizado'); setVentana(null)
  }

  return (
    <div className="m1d">
      <AvisoSesion />
      <div className="flex flex-col gap-gutter-md">
        <header className="flex flex-wrap items-end justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <p className="font-label text-label-sm uppercase text-muted">Panel principal</p>
            <h1 className="font-headline text-headline-lg text-primary-deep">Administrar sistema</h1>
          </div>
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <button type="button" onClick={() => setVentana('filtro')} className={BTN_BORDE + ' gap-gutter-xs'}><Ico n="filter_list" className="text-[16px]" />{rango ? 'Rango: ' + rango : periodo}</button>
            <button type="button" onClick={() => setVentana('exportar')} className={BTN_BORDE + ' gap-gutter-xs'}><Ico n="download" className="text-[16px]" />Exportar reporte</button>
            <button type="button" onClick={() => setVentana('sync')} className={BTN_BORDE + ' gap-gutter-xs'}><Ico n="cloud_sync" className="text-[16px]" />Estado de conexión</button>
          </div>
        </header>

        <section aria-label="Resumen de cuentas por tipo" className="grid grid-cols-1 items-stretch gap-gutter-md md:grid-cols-2 lg:grid-cols-4">
          {CUENTAS.map(c => (
            <article key={c.titulo} className="flex h-full flex-col justify-between gap-gutter-sm rounded-md border border-outline bg-surface-card p-gutter-lg">
              <span className={'flex h-8 w-8 items-center justify-center rounded ' + c.caja}><Ico n={c.icono} className="text-[18px]" /></span>
              <div className="flex items-center gap-gutter-sm"><p className="font-headline text-headline-md text-primary-deep tabular-nums">{vacio ? '—' : c.n}</p><h2 className="font-body text-body-sm text-primary-deep">{c.titulo}</h2></div>
              <p className="font-body text-body-sm text-muted">{vacio ? 'Sin datos en el rango' : c.detalle}</p>
            </article>
          ))}
        </section>

        <section aria-label="Indicadores de actividad en tiempo real" className="grid grid-cols-1 gap-gutter-md lg:grid-cols-2">
          <article className="flex items-center justify-between gap-gutter-md rounded-md border border-outline bg-surface-card px-gutter-lg py-gutter-md">
            <div className="flex items-center gap-gutter-sm text-primary"><Ico n="group" className="text-[18px]" /><h2 className="font-body text-body-sm text-primary-deep">Usuarios conectados ahora</h2></div>
            <p className="font-headline text-headline-sm text-primary-deep tabular-nums">{vacio ? '—' : <>2 <span className="font-body text-body-sm font-normal text-muted">(demo)</span></>}</p>
          </article>
          <article className="flex items-center justify-between gap-gutter-md rounded-md border border-outline bg-surface-card px-gutter-lg py-gutter-md">
            <div className="flex items-center gap-gutter-sm text-success"><Ico n="monitoring" className="text-[18px]" /><h2 className="font-body text-body-sm text-primary-deep">Actividad registrada durante el día</h2></div>
            <p className="font-headline text-headline-sm text-primary-deep tabular-nums">{vacio ? '—' : <>6 <span className="font-body text-body-sm font-normal text-muted">eventos demo</span></>}</p>
          </article>
        </section>

        <section className="grid grid-cols-1 items-stretch gap-gutter-md lg:grid-cols-2">
          <article className="flex flex-col justify-between gap-gutter-md rounded-md border border-outline bg-surface-card p-gutter-lg">
            <header className="flex flex-col gap-gutter-xs"><h2 className="font-headline text-headline-sm text-primary-deep">Usuarios por rol</h2><span className="font-body text-body-sm text-muted">Distribución de 6 cuentas de demostración</span></header>
            <div className="flex flex-wrap items-center gap-gutter-xl py-gutter-xs">
              <div className="relative flex h-28 w-28 shrink-0 items-center justify-center">
                <svg viewBox="0 0 100 100" className="h-full w-full" role="img" aria-label="Gráfico de dona de 6 cuentas demo">
                  <circle cx="50" cy="50" r="38" fill="none" className="text-surface-subtle" stroke="currentColor" strokeWidth="14" />
                  {ROLES.map(r => <circle key={r.nombre} cx="50" cy="50" r="38" fill="none" className={r.stroke} stroke="currentColor" strokeWidth="14" strokeDasharray={`${r.len} 239`} strokeDashoffset={r.off} transform="rotate(-90 50 50)" />)}
                </svg>
                <div className="absolute flex flex-col items-center text-center"><span className="font-headline text-headline-sm text-primary-deep">6</span><span className="font-body text-body-sm text-muted">Cuentas</span></div>
              </div>
              <ul className="flex min-w-[200px] flex-1 flex-col gap-gutter-sm font-body text-body-sm text-on-surface-card">
                {ROLES.map(r => <li key={r.nombre} className="flex items-center justify-between"><span className="inline-flex items-center gap-gutter-sm"><span className={'h-2 w-2 rounded-full ' + r.color} />{r.nombre}</span><span className="font-label text-label-sm text-primary-deep tabular-nums">{r.n}</span></li>)}
              </ul>
            </div>
            <p className="border-t border-outline pt-gutter-sm font-body text-body-sm text-muted">Datos ficticios de demostración coherentes con Personas y cuentas.</p>
          </article>
          <article className="flex flex-col justify-between gap-gutter-md rounded-md border border-outline bg-surface-card p-gutter-lg">
            <header className="flex items-start justify-between gap-gutter-md">
              <div className="flex flex-col gap-gutter-xs"><h2 className="font-headline text-headline-sm text-primary-deep">Actividad del sistema</h2><span className="font-body text-body-sm text-muted">Serie temporal · Módulo 1 (DEMO)</span></div>
              <span className="inline-flex items-center gap-gutter-xs font-body text-body-sm text-muted"><span className="h-2 w-2 rounded-full bg-primary" />Accesos</span>
            </header>
            {vacio
              ? <div className="flex min-h-[140px] flex-1 flex-col items-center justify-center gap-gutter-xs border-y border-outline py-gutter-lg text-center"><p className="font-label text-label-md text-primary-deep">Sin datos</p><p className="font-body text-body-sm text-muted">Sin actividad sincronizada para este periodo.</p></div>
              : <div className="flex min-h-[140px] flex-1 items-end justify-between gap-gutter-md border-y border-outline px-gutter-sm py-gutter-md">
                  {BARRAS.map(b => <div key={b.t} className="flex flex-1 flex-col items-center gap-gutter-xs"><div className={'w-full max-w-[28px] rounded-t ' + b.h + ' ' + b.c} /><span className="font-label text-label-sm text-muted">{b.t}</span></div>)}
                </div>}
            <div className="flex items-center justify-between font-body text-body-sm text-muted"><span>{vacio ? 'Pendiente de sincronización' : 'DEMO · Hoy (6 eventos ficticios)'}</span><span>Módulo 1</span></div>
          </article>
        </section>

        <div className="grid grid-cols-1 items-start gap-gutter-md lg:grid-cols-3">
          <section className="flex flex-col gap-gutter-md overflow-x-auto rounded-md border border-outline bg-surface-card p-gutter-lg lg:col-span-2">
            <header className="flex items-center justify-between">
              <div className="flex flex-col gap-gutter-xs"><h2 className="font-headline text-headline-sm text-primary-deep">Actividad reciente del sistema</h2><p className="font-body text-body-sm text-muted">Trazabilidad de cambios y accesos en el Módulo 1 (datos de demostración)</p></div>
              <a href="#cuentas" className="font-label text-label-sm text-primary hover:underline">Ver auditoría</a>
            </header>
            <table className="w-full min-w-[640px] border-collapse text-left">
              <thead className="border-y border-outline bg-surface"><tr>{['Usuario', 'Rol', 'Acción realizada', 'Módulo', 'Fecha y hora', 'Resultado'].map(h => <th key={h} scope="col" className="px-gutter-md py-gutter-sm font-label text-label-sm text-primary-deep">{h}</th>)}</tr></thead>
              <tbody className="divide-y divide-outline">
                {vacio
                  ? <tr><td colSpan={6} className="px-gutter-lg py-gutter-xl text-center"><p className="font-label text-label-md text-primary-deep">No hay eventos en el rango consultado</p><p className="mt-gutter-xs font-body text-body-sm text-muted">Los registros aparecerán al sincronizar el Módulo 1.</p><button type="button" onClick={() => { setRango(undefined); setPeriodo(PERIODOS[0]) }} className="mt-gutter-sm font-label text-label-sm text-primary hover:underline">Cambiar filtro</button></td></tr>
                  : EVENTOS.map((e, i) => (
                    <tr key={e.usuario} onClick={() => setVentana({ evento: i })} className="cursor-pointer hover:bg-surface">
                      <td className="whitespace-nowrap px-gutter-md py-gutter-sm font-body text-body-sm text-primary-deep">{e.usuario}</td>
                      <td className="whitespace-nowrap px-gutter-md py-gutter-sm font-body text-body-sm text-on-surface-card">{e.rol}</td>
                      <td className="px-gutter-md py-gutter-sm font-body text-body-sm text-on-surface-card">{e.accion}</td>
                      <td className="whitespace-nowrap px-gutter-md py-gutter-sm font-body text-body-sm text-muted">Módulo 1</td>
                      <td className="whitespace-nowrap px-gutter-md py-gutter-sm font-body text-body-sm text-muted">DEMO · Hoy {e.hora}</td>
                      <td className="whitespace-nowrap px-gutter-md py-gutter-sm"><span className={'inline-flex rounded-sm px-gutter-sm py-0.5 font-label text-label-sm ' + COLOR_RESULTADO[e.resultado]}>{e.resultado}</span></td>
                    </tr>))}
              </tbody>
            </table>
          </section>
          <section className="flex flex-col gap-gutter-sm rounded-md border border-outline bg-surface-card p-gutter-lg">
            <div className="flex flex-col gap-gutter-xs border-b border-outline pb-gutter-xs"><h2 className="font-headline text-headline-sm text-primary-deep">Avisos del sistema</h2><p className="font-body text-body-sm text-muted">Pendientes de atención técnica</p></div>
            {AVISOS.map(a => (
              <button key={a.id} type="button" onClick={() => setVentana({ aviso: a.id })} className="flex items-center justify-between gap-gutter-sm rounded border-b border-outline px-gutter-xs py-gutter-sm text-left hover:bg-surface">
                <span className="flex min-w-0 items-center gap-gutter-sm text-primary"><Ico n={a.icono} className="text-[18px]" /><span className="truncate font-body text-body-sm text-primary-deep">{a.texto}</span></span>
                <Ico n="chevron_right" className="text-[18px] text-muted" />
              </button>))}
          </section>
        </div>
        <footer className="border-t border-outline pt-gutter-md font-body text-body-sm text-muted">I.E. Mariscal Castilla · Sistema de Gestión de Matrículas y Asistencias · Versión 1.0.0 · 2026</footer>
      </div>

      {ventana === 'filtro' && (
        <Modal title="Filtrar periodo de actividad" size="max-w-xl" onClose={cerrar}
          footer={<><button type="button" onClick={() => setVentana('rango')} className="mr-auto font-label text-[13px] leading-5 text-primary hover:underline">Rango personalizado</button>
            <button type="button" onClick={() => { setRango(undefined); cerrar() }} className={BTN_ORO}>Aplicar</button></>}>
          <div className="flex flex-col gap-gutter-sm"><label htmlFor="pp-periodo" className="font-label text-[12px] leading-4 text-primary-deep">Periodo predefinido</label>
            <select id="pp-periodo" value={periodo} onChange={e => setPeriodo(e.target.value)} className={SELECT}>{PERIODOS.map(p => <option key={p}>{p}</option>)}</select></div>
        </Modal>
      )}
      {ventana === 'rango' && (
        <Modal title="Selector de rango personalizado" size="max-w-xl" onClose={cerrar}
          footer={<><button type="button" onClick={() => { setDesde('2026-12-20'); setHasta('2026-12-01') }} className="mr-auto font-label text-[13px] leading-5 text-primary hover:underline">Simular rango inválido</button>
            <button type="button" onClick={() => { setRango('sin-datos'); cerrar() }} className={BTN_BORDE}>Ver sin datos</button>
            <button type="button" onClick={consultar} className={BTN_ORO}>Consultar</button></>}>
          <div className="grid grid-cols-1 gap-gutter-md sm:grid-cols-2">
            <div className="flex flex-col gap-gutter-sm"><label htmlFor="pp-desde" className="font-label text-[12px] leading-4 text-primary-deep">Desde *</label><input id="pp-desde" type="date" value={desde} onChange={e => setDesde(e.target.value)} className={SELECT} /></div>
            <div className="flex flex-col gap-gutter-sm"><label htmlFor="pp-hasta" className="font-label text-[12px] leading-4 text-primary-deep">Hasta *</label><input id="pp-hasta" type="date" value={hasta} onChange={e => setHasta(e.target.value)} className={SELECT} /></div>
          </div>
        </Modal>
      )}
      {ventana === 'rango-error' && (
        <Modal title="Error: rango de fechas inválido" size="max-w-xl" onClose={() => setVentana('rango')}
          footer={<><button type="button" onClick={cerrar} className={BTN_BORDE + ' mr-auto'}>Cerrar</button><button type="button" onClick={() => setVentana('rango')} className={BTN_ORO}>Corregir rango</button></>}>
          <div className="flex items-start gap-gutter-md rounded border border-error bg-error-bg p-gutter-md text-on-error-bg"><Ico n="date_range" className="mt-0.5 text-[18px]" /><p className="font-body text-body-md">La fecha "Desde" no puede ser mayor que la fecha "Hasta".</p></div>
        </Modal>
      )}
      {ventana === 'exportar' && (
        <Modal title="Exportación simulada en prototipo" size="max-w-xl" onClose={cerrar}
          footer={<><span className="mr-auto font-mono text-mono-sm text-muted">Prototipo sin persistencia</span><button type="button" onClick={cerrar} className={BTN_ORO}>Cerrar</button></>}>
          <div className="flex items-start gap-gutter-md rounded border border-info bg-info-bg p-gutter-md text-on-info-bg"><Ico n="download" className="mt-0.5 text-[18px]" /><p className="font-body text-body-md">En producción generará un archivo CSV/PDF con los eventos del periodo seleccionado. Este prototipo no genera descargas reales.</p></div>
        </Modal>
      )}
      {ventana === 'sync' && (
        <Modal title="Sincronización con servicio central" size="max-w-xl" onClose={cerrar}
          footer={<><span className="mr-auto font-mono text-mono-sm text-muted">Prototipo sin persistencia</span><button type="button" onClick={cerrar} className={BTN_ORO}>Volver al panel</button></>}>
          <div className="flex items-start gap-gutter-md rounded border border-warning bg-warning-bg p-gutter-md text-on-warning-bg"><Ico n="sync_problem" className="mt-0.5 text-[18px]" /><p className="font-body text-body-md">El entorno actual opera en modo prototipo sin enlace activo al repositorio institucional.</p></div>
          <dl className="grid grid-cols-2 gap-gutter-md"><div><dt className="font-body text-body-sm text-muted">Estado de enlace</dt><dd className="font-label text-label-md text-primary-deep">PENDIENTE</dd></div><div><dt className="font-body text-body-sm text-muted">Última verificación</dt><dd className="font-label text-label-md text-primary-deep">Sin registro</dd></div></dl>
        </Modal>
      )}
      {aviso && (
        <Modal title={aviso.titulo} size="max-w-xl" onClose={cerrar}
          footer={<><button type="button" onClick={cerrar} className={BTN_BORDE + ' mr-auto'}>Cerrar</button><button type="button" onClick={() => ir(aviso.ir)} className={BTN_ORO}>{aviso.irTexto}</button></>}>
          <div className="flex items-start gap-gutter-md rounded border border-info bg-info-bg p-gutter-md text-on-info-bg"><Ico n={aviso.icon2} className="mt-0.5 text-[18px]" /><p className="font-body text-body-md">{aviso.detalle}</p></div>
        </Modal>
      )}
      {evento && typeof ventana === 'object' && ventana && 'evento' in ventana && (
        <Modal title="Ficha de evento reciente" size="max-w-xl" onClose={cerrar}
          footer={<><button type="button" onClick={cerrar} className={BTN_BORDE + ' mr-auto'}>Cerrar</button>
            <button type="button" onClick={() => { setLeidos(l => [...l, ventana.evento]); setVentana('leido') }} className={BTN_ORO}>{leidos.includes(ventana.evento) ? 'Leído' : 'Marcar leído'}</button></>}>
          <dl className="grid grid-cols-2 gap-gutter-md">
            {([['Evento', evento.codigo], ['Actor', evento.usuario], ['Módulo', evento.modulo], ['Fecha', 'DEMO · Hoy ' + evento.hora]] as const).map(([k, v]) => <div key={k}><dt className="font-body text-body-sm text-muted">{k}</dt><dd className="font-mono text-mono-sm text-primary-deep">{v}</dd></div>)}
          </dl>
        </Modal>
      )}
      {ventana === 'leido' && (
        <Modal title="Notificación marcada como leída" size="max-w-xl" onClose={cerrar}
          footer={<><span className="mr-auto font-mono text-mono-sm text-muted">Prototipo sin persistencia</span><button type="button" onClick={cerrar} className={BTN_ORO}>Volver al panel</button></>}>
          <div className="flex items-start gap-gutter-md rounded border border-success bg-success-bg p-gutter-md text-on-success-bg"><Ico n="done_all" className="mt-0.5 text-[18px]" /><p className="font-body text-body-md">El aviso fue marcado como leído en este prototipo sin persistencia real.</p></div>
        </Modal>
      )}
    </div>
  )
}
