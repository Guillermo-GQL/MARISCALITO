import { useState } from 'react'
import { Ico, Modal } from './kit'
import '../acceso/diseno.css'

const BTN_ORO = 'inline-flex h-10 items-center rounded bg-accent-gold px-gutter-lg font-label text-[13px] font-semibold leading-5 text-primary-deep hover:opacity-95'
const BTN_BORDE = 'inline-flex h-10 items-center rounded border border-outline bg-surface-card px-gutter-lg font-label text-[13px] leading-5 text-primary-deep hover:bg-surface-subtle'
const BTN_FILA = 'rounded border border-outline bg-surface-card px-gutter-sm py-gutter-xs font-label text-label-sm text-primary-deep hover:bg-surface-subtle'
const BTN_ICONO = 'flex h-7 w-7 items-center justify-center rounded border border-outline bg-surface-card text-primary-deep hover:bg-surface-subtle'
const INPUT = 'h-10 w-full rounded border border-outline bg-surface-card px-gutter-md font-body text-[14px] leading-6'
const ROT = 'font-label text-[12px] leading-4 text-primary-deep'
const PROTO = <span className="mr-auto font-mono text-mono-sm text-muted">Prototipo sin persistencia</span>

interface Item { id: string; mod: string; name: string; parent: string | null; order: number; ruta: string; icono: string; oculto?: boolean }
const MODULOS = [['MOD-01', 'Administración del sistema'], ['MOD-02', 'Gestión de matrículas'], ['MOD-03', 'Control de asistencias']]
const ICONOS = ['badge', 'analytics', 'shield_person', 'calendar_month', 'settings', 'group']
const INICIAL: Item[] = [
  { id: 'MNU-01', mod: 'MOD-01', name: 'Panel principal', parent: null, order: 1, ruta: '/panel', icono: 'grid_view' },
  { id: 'MNU-02', mod: 'MOD-01', name: 'Configuración general', parent: null, order: 2, ruta: '/config', icono: 'settings' },
  { id: 'MNU-02-01', mod: 'MOD-01', name: 'Identidad del sistema', parent: 'MNU-02', order: 1, ruta: '/config/identidad', icono: 'badge' },
  { id: 'MNU-02-02', mod: 'MOD-01', name: 'Identidad de la institución', parent: 'MNU-02', order: 2, ruta: '/config/institucion', icono: 'apartment' },
  { id: 'MNU-02-03', mod: 'MOD-01', name: 'Catálogo de módulos', parent: 'MNU-02', order: 3, ruta: '/config/modulos', icono: 'apps' },
  { id: 'MNU-02-04', mod: 'MOD-01', name: 'Menús y submenús', parent: 'MNU-02', order: 4, ruta: '/config/menus', icono: 'account_tree' },
  { id: 'MNU-03', mod: 'MOD-01', name: 'Gestión de accesos', parent: null, order: 3, ruta: '/accesos', icono: 'admin_panel_settings' },
  { id: 'MNU-03-01', mod: 'MOD-01', name: 'Personas y cuentas', parent: 'MNU-03', order: 1, ruta: '/accesos/personas', icono: 'group' },
  { id: 'MNU-03-02', mod: 'MOD-01', name: 'Roles y permisos', parent: 'MNU-03', order: 2, ruta: '/accesos/roles', icono: 'shield_person' },
  { id: 'MNU-03-03', mod: 'MOD-01', name: 'Asignación de menús', parent: 'MNU-03', order: 3, ruta: '/accesos/asignacion', icono: 'tune' },
  { id: 'MNU-04', mod: 'MOD-01', name: 'Seguridad', parent: null, order: 4, ruta: '/seguridad', icono: 'security' },
  { id: 'MNU-04-01', mod: 'MOD-01', name: 'Recuperación de cuentas', parent: 'MNU-04', order: 1, ruta: '/seguridad/recuperacion', icono: 'lock_reset' },
  { id: 'MNU-04-02', mod: 'MOD-01', name: 'Estados y vigencias', parent: 'MNU-04', order: 2, ruta: '/seguridad/estados', icono: 'event_available' },
  { id: 'MNU-04-03', mod: 'MOD-01', name: 'Historial de accesos', parent: 'MNU-04', order: 3, ruta: '/seguridad/historial', icono: 'history' },
  { id: 'MNU-M2-01', mod: 'MOD-02', name: 'Matrículas', parent: null, order: 1, ruta: '/matriculas', icono: 'school' },
  { id: 'MNU-M3-01', mod: 'MOD-03', name: 'Asistencias', parent: null, order: 1, ruta: '/asistencias', icono: 'calendar_month' },
]
const copia = (x: Item[]) => x.map(i => ({ ...i }))
const RUTA_OK = /^\/[a-z0-9-]+(\/[a-z0-9-]+)*$/

type Ventana = null | 'nuevo' | 'nuevo-confirmar' | 'nuevo-ok' | 'submenu' | 'ruta' | 'editar' | 'iconos' | 'editar-confirmar' | 'moverA' | 'guardar' | 'guardado'
  | 'ocultar' | 'ocultado' | 'restaurar' | 'padre-activo' | 'ciclo' | 'vista'

/** Menús y submenús del Módulo 1: jerarquía de dos niveles, sin ciclos ni cruces entre módulos. */
export default function MenusSubmenus() {
  const [items, setItems] = useState<Item[]>(copia(INICIAL))
  const [snap, setSnap] = useState<Item[] | null>(null)
  const [pend, setPend] = useState<{ nombre: string; origen: string; destino: string; texto: string } | null>(null)
  const [mod, setMod] = useState('MOD-01')
  const [error, setError] = useState('')
  const [ventana, setVentana] = useState<Ventana>(null)
  const [activo, setActivo] = useState<Item | null>(null)
  const [destino, setDestino] = useState('')
  const [errMover, setErrMover] = useState('')
  const [form, setForm] = useState({ codigo: '', nombre: '', ruta: '', icono: 'analytics', padre: 'MNU-02' })
  const [arrastrado, setArrastrado] = useState<string | null>(null)
  const [sobre, setSobre] = useState<string | null>(null)
  const cerrar = () => setVentana(null)

  const delMod = items.filter(i => i.mod === mod)
  const raices = delMod.filter(i => !i.parent).sort((a, b) => a.order - b.order)
  const hijos = (id: string) => delMod.filter(i => i.parent === id).sort((a, b) => a.order - b.order)
  const ordenados = raices.flatMap(r => [r, ...hijos(r.id)])
  const nombre = (id: string | null) => id ? items.find(i => i.id === id)?.name ?? id : 'Raíz'

  const esDescendiente = (cand: string, id: string) => { let c = items.find(i => i.id === cand); while (c?.parent) { if (c.parent === id) return true; c = items.find(i => i.id === c!.parent) } return false }
  const validar = (id: string, nuevo: string | null) => {
    const it = items.find(i => i.id === id)
    if (!it) return 'Elemento no encontrado.'
    if (id === nuevo) return 'Error de jerarquía: un menú no puede ser su propio padre.'
    if (nuevo) {
      const t = items.find(i => i.id === nuevo)
      if (!t) return 'El menú destino no existe.'
      if (t.mod !== it.mod) return 'No se permite mover elementos entre módulos distintos.'
      if (esDescendiente(nuevo, id)) return 'Error de jerarquía: la reubicación generaría un ciclo.'
    }
    return null
  }
  const preparar = () => { if (!snap) setSnap(copia(items)) }
  const mover = (id: string, nuevo: string | null, texto?: string) => {
    const err = validar(id, nuevo)
    if (err) { setError(err); return false }
    setError(''); preparar()
    const it = items.find(i => i.id === id)!
    const origen = nombre(it.parent), dest = nombre(nuevo)
    const hermanos = items.filter(i => i.mod === it.mod && i.parent === nuevo && i.id !== id).length
    setItems(xs => xs.map(i => i.id === id ? { ...i, parent: nuevo, order: hermanos + 1 } : i))
    setPend({ nombre: it.name, origen, destino: dest, texto: texto ?? `Pendiente: mover «${it.name}» de «${origen}» a «${dest}» (sin guardar).` })
    return true
  }
  const reordenar = (id: string, dir: number) => {
    const it = items.find(i => i.id === id)!
    const hs = items.filter(i => i.mod === it.mod && i.parent === it.parent).sort((a, b) => a.order - b.order)
    const k = hs.findIndex(i => i.id === id), o = hs[k + dir]
    if (!o) return
    preparar()
    setItems(xs => xs.map(i => i.id === id ? { ...i, order: o.order } : i.id === o.id ? { ...i, order: it.order } : i))
    setPend({ nombre: it.name, origen: `${nombre(it.parent)} (orden ${it.order})`, destino: `${nombre(it.parent)} (orden ${o.order})`, texto: `Pendiente: reordenar «${it.name}» en «${nombre(it.parent)}» (sin guardar).` })
  }
  const deshacer = () => { if (snap) setItems(snap); setSnap(null); setPend(null); setError('') }
  const soltar = (destinoId: string) => {
    if (!arrastrado || arrastrado === destinoId) return
    const t = items.find(i => i.id === destinoId)
    mover(arrastrado, t && !t.parent ? t.id : t?.parent ?? null)
    setArrastrado(null); setSobre(null)
  }
  const abrirMoverA = (it: Item) => { setActivo(it); setDestino(it.parent ?? ''); setErrMover(''); setVentana('moverA') }
  const aplicarMoverA = () => { if (!activo) return; const err = validar(activo.id, destino || null); if (err) return setErrMover(err); cerrar(); mover(activo.id, destino || null) }
  const ejemplo = () => { const d = items.find(i => i.id === 'MNU-04-01'); if (d) { setMod('MOD-01'); mover(d.id, 'MNU-03', 'Ejemplo didáctico: «Recuperación de cuentas» pasa de «Seguridad» a «Gestión de accesos» (sin guardar).') } }

  const nuevoCodigo = (padre: string | null) => padre ? `${padre}-${String(items.filter(i => i.parent === padre).length + 1).padStart(2, '0')}` : `MNU-${String(items.filter(i => !i.parent && i.mod === mod).length + 1).padStart(2, '0')}`
  const abrirNuevo = (tipo: 'nuevo' | 'submenu') => { setForm({ codigo: tipo === 'nuevo' ? nuevoCodigo(null) : '', nombre: '', ruta: '', icono: 'analytics', padre: raices[0]?.id ?? '' }); setError(''); setVentana(tipo) }
  const validarNuevo = (esSub: boolean) => {
    if (form.nombre.trim().length < 3 || form.nombre.trim().length > 40) return setErrMover('Nombre visible obligatorio: ingresa una denominación clara entre 3 y 40 caracteres.')
    if (!esSub && items.some(i => i.id.toLowerCase() === form.codigo.trim().toLowerCase())) return setErrMover(`El código ${form.codigo.trim().toUpperCase()} ya existe en el árbol de navegación. Ingresa un identificador único.`)
    if (!RUTA_OK.test(form.ruta.trim())) return setVentana('ruta')
    setErrMover(''); setVentana(esSub ? 'nuevo-ok' : 'nuevo-confirmar'); if (esSub) crear(true)
  }
  const crear = (esSub: boolean) => {
    const padre = esSub ? form.padre : null
    const id = esSub ? nuevoCodigo(padre) : form.codigo.trim().toUpperCase()
    const orden = items.filter(i => i.mod === mod && i.parent === padre).length + 1
    setItems(xs => [...xs, { id, mod, name: form.nombre.trim(), parent: padre, order: orden, ruta: form.ruta.trim(), icono: form.icono }])
  }
  const abrirEditar = (it: Item) => { setActivo(it); setForm({ codigo: it.id, nombre: it.name, ruta: it.ruta, icono: it.icono, padre: it.parent ?? '' }); setErrMover(''); setVentana('editar') }
  const aplicarEdicion = () => { if (!activo) return; setItems(xs => xs.map(i => i.id === activo.id ? { ...i, name: form.nombre.trim(), ruta: form.ruta.trim(), icono: form.icono } : i)); setVentana(null) }
  const alternarOculto = (it: Item, oculto: boolean) => setItems(xs => xs.map(i => i.id === it.id ? { ...i, oculto } : i))

  const filaPend = (it: Item) => pend?.nombre === it.name

  return (
    <div className="m1d">
      <div className="flex flex-col gap-gutter-md">
        <header className="flex flex-col gap-gutter-xs">
          <p className="font-label text-label-sm uppercase text-muted">Configuración general</p>
          <h1 className="font-headline text-headline-lg text-primary-deep">Menús y submenús</h1>
        </header>
        <div className="flex flex-wrap items-center justify-between gap-gutter-md rounded-md border border-outline bg-surface-card p-gutter-md">
          <div className="flex flex-wrap items-center gap-gutter-md">
            <label className="flex items-center gap-gutter-sm"><span className="font-label text-label-md text-primary-deep">Módulo:</span>
              <select value={mod} onChange={e => setMod(e.target.value)} className="rounded border border-outline bg-surface-card px-gutter-md py-gutter-sm font-body text-body-sm">
                {MODULOS.map(([c, n]) => <option key={c} value={c}>{c} · {n}</option>)}
              </select></label>
            <button type="button" onClick={ejemplo} className="inline-flex items-center gap-gutter-xs rounded border border-turquoise bg-success-bg/50 px-gutter-md py-gutter-sm font-label text-label-sm text-primary-deep hover:bg-success-bg"><Ico n="lightbulb" className="text-[16px]" /><span>Ejemplo didáctico: mover «Recuperación de cuentas»</span></button>
          </div>
          <div className="flex items-center gap-gutter-sm">
            <button type="button" onClick={() => setVentana('vista')} className={BTN_FILA}>Previsualizar navegación</button>
            <button type="button" onClick={() => abrirNuevo('nuevo')} className="inline-flex items-center gap-gutter-xs rounded bg-primary px-gutter-md py-gutter-sm font-label text-label-sm text-on-primary hover:bg-primary-hover"><Ico n="add" className="text-[16px]" /><span>Nuevo menú</span></button>
            <button type="button" onClick={() => abrirNuevo('submenu')} className="inline-flex items-center gap-gutter-xs rounded border border-outline bg-surface-card px-gutter-md py-gutter-sm font-label text-label-sm text-primary-deep hover:bg-surface-subtle"><span>+ Submenú</span></button>
          </div>
        </div>
        {pend && (
          <div className="flex flex-wrap items-center justify-between gap-gutter-md rounded-md border border-turquoise bg-success-bg px-gutter-lg py-gutter-md">
            <div className="flex min-w-0 items-center gap-gutter-sm text-on-success-bg"><Ico n="swap_vert" className="text-[18px]" /><p className="font-body text-body-sm">{pend.texto}</p></div>
            <div className="flex shrink-0 items-center gap-gutter-sm"><button type="button" onClick={deshacer} className="rounded border border-outline bg-surface-card px-gutter-md py-gutter-xs font-label text-label-sm text-primary-deep hover:bg-surface-subtle">Deshacer</button>
              <button type="button" onClick={() => setVentana('guardar')} className="rounded bg-primary px-gutter-md py-gutter-xs font-label text-label-sm text-on-primary hover:bg-primary-hover">Guardar</button></div>
          </div>)}
        {error && (
          <div role="alert" className="flex items-center justify-between gap-gutter-md rounded-md border border-error bg-error-bg px-gutter-lg py-gutter-sm">
            <div className="flex items-center gap-gutter-sm text-on-error-bg"><Ico n="error" className="text-[18px]" /><p className="font-body text-body-sm">{error}</p></div>
            <button type="button" onClick={() => setError('')} className="font-label text-label-sm text-on-error-bg hover:underline">Ocultar</button>
          </div>)}

        <div className="grid grid-cols-1 items-start gap-gutter-lg lg:grid-cols-3">
          <section className="overflow-hidden rounded-md border border-outline bg-surface-card lg:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-gutter-sm border-b border-outline bg-surface-subtle px-gutter-lg py-gutter-sm">
              <span className="font-label text-label-md text-primary-deep">Árbol de menús y submenús</span>
              <span className="font-body text-body-sm text-muted">Arrastra desde el asa o usa «Mover a…», «Subir» y «Bajar»</span>
            </div>
            <div className="divide-y divide-outline">
              {ordenados.map(it => {
                const hijo = !!it.parent
                return (
                  <div key={it.id} draggable onDragStart={e => { setArrastrado(it.id); e.dataTransfer.effectAllowed = 'move' }}
                    onDragOver={e => { e.preventDefault(); setSobre(it.id) }} onDragLeave={() => setSobre(null)} onDrop={e => { e.preventDefault(); soltar(it.id) }}
                    className={'flex flex-wrap items-center justify-between gap-gutter-sm px-gutter-lg py-gutter-sm ' + (hijo ? 'bg-surface-card pl-10' : 'bg-surface font-medium') + (filaPend(it) ? ' border-l-4 border-turquoise bg-success-bg/40' : '') + (sobre === it.id ? ' bg-success-bg/30 ring-2 ring-turquoise' : '') + (it.oculto ? ' opacity-60' : '')}>
                    <div className="flex min-w-0 items-center gap-gutter-sm">
                      <Ico n="drag_indicator" className="shrink-0 cursor-grab text-[16px] text-muted" />
                      <span className="shrink-0 font-mono text-label-sm text-muted">{it.id}</span>
                      <span className={(hijo ? 'font-body text-body-md text-on-surface-card' : 'font-label text-label-md text-primary-deep') + ' truncate'}>{hijo ? '↳ ' : ''}{it.name}</span>
                      {filaPend(it) && <span className="rounded-sm bg-warning-bg px-gutter-xs py-0.5 font-label text-label-sm text-on-warning-bg">Pendiente</span>}
                      {it.oculto && <span className="rounded-sm bg-surface-subtle px-gutter-xs py-0.5 font-label text-label-sm text-muted">Oculto</span>}
                    </div>
                    <div className="flex shrink-0 items-center gap-gutter-xs">
                      <span className="mr-gutter-xs font-label text-label-sm tabular-nums text-muted">Ord. {it.order}</span>
                      <button type="button" aria-label={`Subir ${it.name}`} onClick={() => reordenar(it.id, -1)} className={BTN_ICONO}><Ico n="arrow_upward" className="text-[14px]" /></button>
                      <button type="button" aria-label={`Bajar ${it.name}`} onClick={() => reordenar(it.id, 1)} className={BTN_ICONO}><Ico n="arrow_downward" className="text-[14px]" /></button>
                      {hijo && <button type="button" onClick={() => abrirMoverA(it)} className={BTN_FILA}>Mover a…</button>}
                      <button type="button" onClick={() => abrirEditar(it)} className={BTN_FILA + ' text-primary'}>Editar</button>
                      {it.oculto
                        ? <button type="button" onClick={() => { setActivo(it); setVentana('restaurar') }} className={BTN_FILA}>Restaurar</button>
                        : <button type="button" onClick={() => { setActivo(it); setVentana(!hijo && hijos(it.id).some(h => !h.oculto) ? 'padre-activo' : 'ocultar') }} className={BTN_FILA}>Ocultar</button>}
                    </div>
                  </div>)
              })}
            </div>
          </section>
          <aside className="flex flex-col gap-gutter-md rounded-md border border-outline bg-surface-card p-gutter-lg">
            <h2 className="border-b border-outline pb-gutter-sm font-headline text-headline-sm text-primary-deep">Vista previa de navegación</h2>
            <div className="flex flex-col gap-gutter-xs rounded bg-primary p-gutter-md font-body text-body-sm text-on-primary">
              <p className="font-label text-label-sm uppercase text-accent-gold">{mod}</p>
              {raices.filter(r => !r.oculto).map(r => (<div key={r.id} className="flex flex-col gap-gutter-xs">
                <span className="rounded bg-on-primary/10 px-gutter-sm py-gutter-xs font-label text-label-sm">{r.order}. {r.name}</span>
                {hijos(r.id).filter(k => !k.oculto).map(k => <span key={k.id} className="pl-6 text-sky-login/90">{k.order} · {k.name}</span>)}
              </div>))}
            </div>
            <div className="flex flex-col gap-gutter-xs rounded border border-outline bg-info-bg p-gutter-md">
              <p className="font-label text-label-md text-on-info-bg">Reglas de jerarquía y simulación</p>
              <p className="font-body text-body-sm text-on-info-bg">No se permiten ciclos, autoasignación como padre ni cruces entre módulos distintos. Todo cambio requiere confirmación y registro de auditoría simulado.</p>
            </div>
          </aside>
        </div>
        <footer className="mt-auto flex flex-wrap items-center gap-gutter-md border-t border-outline pt-gutter-md font-body text-body-sm text-muted"><span>I.E. Mariscal Castilla · Sistema de Gestión de Matrículas y Asistencias</span><span>·</span><span>Versión 1.0.0 · 2026</span></footer>
      </div>

      {(ventana === 'nuevo' || ventana === 'submenu') && (
        <Modal title={ventana === 'nuevo' ? 'Crear nuevo menú' : 'Agregar submenú'} size="max-w-xl" onClose={cerrar}
          footer={<>{PROTO}<button type="button" onClick={cerrar} className={BTN_BORDE}>Cancelar</button>
            {ventana === 'submenu' && <button type="button" onClick={() => setForm(f => ({ ...f, ruta: '/Ruta Mala' }))} className="font-label text-[13px] leading-5 text-primary hover:underline">Simular ruta inválida</button>}
            <button type="button" onClick={() => validarNuevo(ventana === 'submenu')} className={BTN_ORO}>{ventana === 'nuevo' ? 'Continuar' : 'Guardar submenú'}</button></>}>
          {ventana === 'nuevo'
            ? <div className="flex flex-col gap-gutter-sm"><label htmlFor="mn-cod" className={ROT}>Código único *</label><input id="mn-cod" value={form.codigo} onChange={e => setForm(f => ({ ...f, codigo: e.target.value }))} className={INPUT + ' font-mono'} /></div>
            : <div className="flex flex-col gap-gutter-sm"><label htmlFor="mn-padre" className={ROT}>Menú padre *</label><select id="mn-padre" value={form.padre} onChange={e => setForm(f => ({ ...f, padre: e.target.value }))} className={INPUT}>{raices.map(r => <option key={r.id} value={r.id}>{r.name} ({r.ruta})</option>)}</select></div>}
          <div className="flex flex-col gap-gutter-sm"><label htmlFor="mn-nom" className={ROT}>{ventana === 'nuevo' ? 'Nombre visible *' : 'Nombre del submenú *'}</label><input id="mn-nom" value={form.nombre} onChange={e => { setForm(f => ({ ...f, nombre: e.target.value })); setErrMover('') }} className={INPUT} /></div>
          <div className="flex flex-col gap-gutter-sm"><label htmlFor="mn-ruta" className={ROT}>{ventana === 'nuevo' ? 'Ruta base *' : 'Ruta relativa *'}</label><input id="mn-ruta" value={form.ruta} onChange={e => setForm(f => ({ ...f, ruta: e.target.value }))} placeholder="/accesos/reportes" className={INPUT + ' font-mono'} /></div>
          {ventana === 'nuevo' && <div className="flex items-center gap-gutter-md"><span className={ROT}>Icono Material</span><Ico n={form.icono} className="text-[20px] text-primary" /><span className="font-mono text-mono-sm text-muted">{form.icono}</span><button type="button" onClick={() => setVentana('iconos')} className="font-label text-label-sm text-primary hover:underline">Cambiar</button></div>}
          {errMover && <p role="alert" className="font-body text-body-sm text-error">{errMover}</p>}
        </Modal>
      )}
      {ventana === 'nuevo-confirmar' && (
        <Modal title="Confirmar creación de menú" size="max-w-xl" onClose={() => setVentana('nuevo')}
          footer={<>{PROTO}<button type="button" onClick={() => setVentana('nuevo')} className={BTN_BORDE}>Volver a editar</button><button type="button" onClick={() => { crear(false); setVentana('nuevo-ok') }} className={BTN_ORO}>Confirmar creación</button></>}>
          <p className="font-body text-body-md">Revisa los datos del nuevo menú raíz antes de registrarlo en la jerarquía:</p>
          <dl className="grid grid-cols-[auto_1fr] gap-x-gutter-md gap-y-gutter-xs font-body text-body-sm"><dt className="text-muted">Código:</dt><dd className="font-mono">{form.codigo.trim().toUpperCase()}</dd><dt className="text-muted">Nombre:</dt><dd>{form.nombre.trim()}</dd><dt className="text-muted">Ruta:</dt><dd className="font-mono">{form.ruta.trim()}</dd><dt className="text-muted">Módulo:</dt><dd>{mod}</dd></dl>
        </Modal>
      )}
      {ventana === 'nuevo-ok' && (
        <Modal title="Menú creado (resultado simulado)" size="max-w-xl" onClose={cerrar} footer={<><button type="button" onClick={() => abrirNuevo('submenu')} className={BTN_BORDE + ' mr-auto'}>Agregar submenú</button><button type="button" onClick={cerrar} className={BTN_ORO}>Volver a Menús</button></>}>
          <div className="flex items-start gap-gutter-md rounded border border-success bg-success-bg p-gutter-md text-on-success-bg"><Ico n="check_circle" className="mt-0.5 text-[18px]" /><div className="font-body text-body-md"><p className="font-label text-label-md">«{form.nombre.trim()}» registrado en la vista previa.</p><p>Estado inicial: Activo. Simulación de prototipo: no se modificaron registros reales.</p></div></div>
        </Modal>
      )}
      {ventana === 'ruta' && (
        <Modal title="Error: ruta inválida" size="max-w-xl" onClose={cerrar} footer={<><button type="button" onClick={cerrar} className={BTN_BORDE + ' mr-auto'}>Cancelar</button><button type="button" onClick={() => setVentana(activo && form.codigo === activo.id ? 'editar' : form.codigo ? 'nuevo' : 'submenu')} className={BTN_ORO}>Corregir ruta</button></>}>
          <div className="flex items-start gap-gutter-md rounded border border-error bg-error-bg p-gutter-md text-on-error-bg"><Ico n="link_off" className="mt-0.5 text-[18px]" /><div className="font-body text-body-md"><p className="font-label text-label-md">La ruta ingresada no cumple el formato institucional.</p><p>Debe iniciar con "/" y usar solo minúsculas, números y guiones (sin espacios).</p></div></div>
        </Modal>
      )}
      {ventana === 'iconos' && (
        <Modal title="Seleccionar icono institucional" size="max-w-xl" onClose={() => setVentana(activo ? 'editar' : 'nuevo')}
          footer={<><button type="button" onClick={() => setVentana(activo ? 'editar' : 'nuevo')} className={BTN_BORDE + ' mr-auto'}>Cancelar</button><button type="button" onClick={() => setVentana(activo ? 'editar' : 'nuevo')} className={BTN_ORO}>Usar icono {form.icono}</button></>}>
          <p className="font-body text-body-sm text-muted">Elige un icono de la biblioteca Material Symbols aprobada:</p>
          <div className="grid grid-cols-3 gap-gutter-sm">{ICONOS.map(n => <button key={n} type="button" onClick={() => setForm(f => ({ ...f, icono: n }))} className={'flex flex-col items-center gap-gutter-xs rounded border p-gutter-md ' + (form.icono === n ? 'border-turquoise bg-success-bg/40' : 'border-outline hover:bg-surface')}><Ico n={n} className="text-[22px] text-primary" /><span className="font-mono text-mono-sm">{n}</span></button>)}</div>
        </Modal>
      )}
      {ventana === 'editar' && activo && (
        <Modal title="Editar nombre, ruta e icono" size="max-w-xl" onClose={cerrar}
          footer={<><button type="button" onClick={cerrar} className={BTN_BORDE}>Cancelar</button><button type="button" onClick={() => { if (!form.nombre.trim()) return setErrMover('El nombre es obligatorio.'); if (!RUTA_OK.test(form.ruta.trim())) return setVentana('ruta'); setVentana('editar-confirmar') }} className={BTN_ORO}>Guardar cambios</button></>}>
          <div className="flex flex-col gap-gutter-sm"><label htmlFor="me-nom" className={ROT}>Nombre del menú *</label><input id="me-nom" value={form.nombre} onChange={e => setForm(f => ({ ...f, nombre: e.target.value }))} className={INPUT} /></div>
          <div className="flex flex-col gap-gutter-sm"><label htmlFor="me-ruta" className={ROT}>Ruta de navegación *</label><input id="me-ruta" value={form.ruta} onChange={e => setForm(f => ({ ...f, ruta: e.target.value }))} className={INPUT + ' font-mono'} /></div>
          <div className="flex items-center gap-gutter-md"><span className={ROT}>Icono asignado</span><Ico n={form.icono} className="text-[20px] text-primary" /><span className="font-mono text-mono-sm text-muted">{form.icono}</span><button type="button" onClick={() => setVentana('iconos')} className="font-label text-label-sm text-primary hover:underline">Elegir otro icono</button></div>
          {errMover && <p role="alert" className="font-body text-body-sm text-error">{errMover}</p>}
        </Modal>
      )}
      {ventana === 'editar-confirmar' && (
        <Modal title="Confirmar edición de menú" size="max-w-xl" onClose={() => setVentana('editar')} footer={<>{PROTO}<button type="button" onClick={() => setVentana('editar')} className={BTN_BORDE}>Volver</button><button type="button" onClick={aplicarEdicion} className={BTN_ORO}>Confirmar edición</button></>}>
          <p className="font-body text-body-md">Los cambios de nombre y ruta se reflejarán en el menú lateral para los roles con acceso asignado.</p>
          <dl className="grid grid-cols-[auto_1fr] gap-x-gutter-md gap-y-gutter-xs font-body text-body-sm"><dt className="text-muted">Nombre:</dt><dd>{form.nombre.trim()}</dd><dt className="text-muted">Ruta:</dt><dd className="font-mono">{form.ruta.trim()}</dd><dt className="text-muted">Icono:</dt><dd className="font-mono">{form.icono}</dd></dl>
        </Modal>
      )}
      {ventana === 'moverA' && activo && (
        <Modal title="Mover a…" size="max-w-xl" onClose={cerrar} footer={<><button type="button" onClick={cerrar} className={BTN_BORDE}>Cancelar</button><button type="button" onClick={aplicarMoverA} className={BTN_ORO}>Aplicar en vista previa</button></>}>
          <p className="font-body text-body-md">Selecciona el menú raíz que contendrá a <strong>{activo.name}</strong>:</p>
          <select aria-label="Menú destino" value={destino} onChange={e => { setDestino(e.target.value); setErrMover('') }} className={INPUT}>
            {items.filter(i => i.mod === activo.mod && !i.parent && i.id !== activo.id).map(r => <option key={r.id} value={r.id}>{r.id} · {r.name}</option>)}
            <option value={activo.id}>{activo.id} · Mismo menú (probar ciclo)</option>
          </select>
          {errMover && <div role="alert" className="flex items-start gap-gutter-sm rounded border border-error bg-error-bg p-gutter-md text-on-error-bg"><Ico n="block" className="mt-0.5 text-[18px]" /><div className="font-body text-body-sm"><p className="font-label text-label-md">Guardado bloqueado por referencia circular</p><p>{errMover} Un menú no puede asignarse como hijo de sí mismo ni de uno de sus propios descendientes.</p></div></div>}
        </Modal>
      )}
      {ventana === 'guardar' && pend && (
        <Modal title="Confirmar cambio de menú padre" size="max-w-xl" onClose={cerrar} footer={<>{PROTO}<button type="button" onClick={cerrar} className={BTN_BORDE}>Cancelar</button>
          <button type="button" onClick={() => { setSnap(null); setVentana('guardado') }} className={BTN_ORO}>Confirmar traslado</button></>}>
          <p className="font-body text-body-md">¿Confirmas el cambio de <strong>{pend.nombre}</strong>?</p>
          <dl className="grid grid-cols-[auto_1fr] gap-x-gutter-md gap-y-gutter-xs font-body text-body-sm"><dt className="text-muted">Padre anterior</dt><dd>{pend.origen}</dd><dt className="text-muted">Nuevo padre</dt><dd>{pend.destino}</dd></dl>
        </Modal>
      )}
      {ventana === 'guardado' && pend && (
        <Modal title="Nuevo orden guardado (simulado)" size="max-w-xl" onClose={() => { setPend(null); cerrar() }} footer={<>{PROTO}<button type="button" onClick={() => setVentana('vista')} className={BTN_BORDE}>Previsualizar menú</button><button type="button" onClick={() => { setPend(null); cerrar() }} className={BTN_ORO}>Volver a Menús</button></>}>
          <div className="flex items-start gap-gutter-md rounded border border-success bg-success-bg p-gutter-md text-on-success-bg"><Ico n="check_circle" className="mt-0.5 text-[18px]" /><div className="font-body text-body-md"><p className="font-label text-label-md">Orden jerárquico actualizado en la vista previa.</p><p>Auditoría simulada: «{pend.nombre}» reubicado de «{pend.origen}» a «{pend.destino}».</p></div></div>
        </Modal>
      )}
      {ventana === 'ocultar' && activo && (
        <Modal title="Ocultar menú con confirmación" size="max-w-xl" onClose={cerrar} footer={<><button type="button" onClick={cerrar} className={BTN_BORDE}>Cancelar</button><button type="button" onClick={() => { alternarOculto(activo, true); setVentana('ocultado') }} className={BTN_ORO}>Confirmar ocultar</button></>}>
          <div className="flex items-start gap-gutter-md rounded border border-warning bg-warning-bg p-gutter-md text-on-warning-bg"><Ico n="visibility_off" className="mt-0.5 text-[18px]" /><div className="font-body text-body-md"><p className="font-label text-label-md">¿Ocultar el menú "{activo.name}"?</p><p>Dejará de mostrarse en la barra lateral, pero conservará sus permisos asociados.</p></div></div>
        </Modal>
      )}
      {ventana === 'padre-activo' && activo && (
        <Modal title="Advertencia: menú padre con hijos activos" size="max-w-xl" onClose={cerrar} footer={<><button type="button" onClick={cerrar} className={BTN_BORDE}>Cancelar</button><button type="button" onClick={() => { alternarOculto(activo, true); setVentana('ocultado') }} className={BTN_ORO}>Desactivar padre</button></>}>
          <div className="flex items-start gap-gutter-md rounded border border-warning bg-warning-bg p-gutter-md text-on-warning-bg"><Ico n="warning" className="mt-0.5 text-[18px]" /><div className="font-body text-body-md"><p className="font-label text-label-md">Este menú padre tiene {hijos(activo.id).filter(h => !h.oculto).length} submenús activos dependientes</p><p>Si desactiva <strong>{activo.name}</strong>, sus submenús dejarán de ser visibles en la navegación lateral y el cambio quedará en auditoría.</p></div></div>
        </Modal>
      )}
      {ventana === 'ocultado' && activo && (
        <Modal title="Menú ocultado (resultado simulado)" size="max-w-xl" onClose={cerrar} footer={<>{PROTO}<button type="button" onClick={() => { alternarOculto(activo, false); cerrar() }} className={BTN_BORDE}>Restaurar menú</button><button type="button" onClick={cerrar} className={BTN_ORO}>Cerrar</button></>}>
          <div className="flex items-start gap-gutter-md rounded border border-info bg-info-bg p-gutter-md text-on-info-bg"><Ico n="info" className="mt-0.5 text-[18px]" /><div className="font-body text-body-md"><p className="font-label text-label-md">El menú "{activo.name}" ahora figura como Oculto.</p><p>Puedes restaurarlo en cualquier momento desde la lista jerárquica.</p></div></div>
        </Modal>
      )}
      {ventana === 'restaurar' && activo && (
        <Modal title="Restaurar menú oculto" size="max-w-xl" onClose={cerrar} footer={<><button type="button" onClick={cerrar} className={BTN_BORDE}>Cancelar</button><button type="button" onClick={() => { alternarOculto(activo, false); cerrar() }} className={BTN_ORO}>Restaurar visibilidad</button></>}>
          <p className="font-body text-body-md">El menú <strong>{activo.name}</strong> volverá a estar visible para los roles autorizados.</p>
          <dl className="grid grid-cols-[auto_1fr] gap-x-gutter-md gap-y-gutter-xs font-body text-body-sm"><dt className="text-muted">Estado actual:</dt><dd>Oculto</dd><dt className="text-muted">Nuevo estado:</dt><dd>Visible</dd></dl>
        </Modal>
      )}
      {ventana === 'vista' && (
        <Modal title="Previsualizar navegación del menú" size="max-w-xl" onClose={cerrar} footer={<><button type="button" onClick={cerrar} className={BTN_ORO + ' ml-auto'}>Cerrar vista previa</button></>}>
          <p className="font-body text-body-sm text-muted">Simulación de la barra lateral tal como la verá el rol Administrador:</p>
          <div className="flex flex-col gap-gutter-sm rounded bg-primary p-gutter-md text-on-primary">
            {raices.filter(r => !r.oculto).map(r => <div key={r.id}><p className="flex items-center gap-gutter-sm font-label text-label-md"><Ico n={r.icono} className="text-[18px]" />{r.name}</p>{hijos(r.id).filter(k => !k.oculto).map(k => <p key={k.id} className="pl-8 font-body text-body-sm text-sky-login">• {k.name}</p>)}</div>)}
          </div>
        </Modal>
      )}
    </div>
  )
}
