import { useState } from 'react'
import { Ico, Modal } from './kit'
import '../acceso/diseno.css'

const BTN_ORO = 'inline-flex h-10 items-center rounded bg-accent-gold px-gutter-lg font-label text-[13px] font-semibold leading-5 text-primary-deep hover:opacity-95'
const BTN_BORDE = 'inline-flex h-10 items-center rounded border border-outline bg-surface-card px-gutter-lg font-label text-[13px] leading-5 text-primary-deep hover:bg-surface-subtle'
const BTN_PRIM = 'rounded bg-primary px-gutter-md py-gutter-sm font-label text-label-md text-on-primary hover:bg-primary-hover'
const BTN_LIGERO = 'whitespace-nowrap rounded border border-outline bg-surface px-gutter-md py-gutter-xs font-label text-label-sm text-primary-deep hover:bg-surface-subtle'
const INPUT = 'h-10 w-full rounded border border-outline bg-surface-card px-gutter-md font-body text-[14px] leading-6'
const AREA = 'w-full rounded border border-outline bg-surface-card px-gutter-md py-gutter-sm font-body text-[14px] leading-6'
const ROT = 'font-label text-[12px] leading-4 text-primary-deep'
const PROTO = <span className="mr-auto font-mono text-mono-sm text-muted">Prototipo Módulo 1 · Sin persistencia</span>

const ACCIONES = ['Consultar', 'Registrar', 'Modificar', 'Desactivar'] as const
type Perm = [boolean, boolean, boolean, boolean]
interface Rol { id: string; nombre: string; alcance: string; activo: boolean; perm: Record<string, Perm>; usuarios: number }
interface Excepcion { id: string; cuenta: string; tipo: 'RESTRICCIÓN' | 'AUTORIZACIÓN'; accion: string; motivo: string; aprob: string; desde: string; hasta: string; estado: 'ACTIVA' | 'PENDIENTE_DIRECCION' | 'REVOCADA' | 'RECHAZADA' }
const MENUS = ['Identidad del sistema', 'Catálogo de módulos', 'Menús y submenús', 'Personas y cuentas', 'Roles y permisos', 'Historial de accesos y auditoría']
const todo = (): Record<string, Perm> => Object.fromEntries(MENUS.map(m => [m, m.startsWith('Historial') ? [true, false, false, false] : m === 'Identidad del sistema' ? [true, true, true, false] : [true, true, true, true]])) as Record<string, Perm>
const nada = (): Record<string, Perm> => Object.fromEntries(MENUS.map(m => [m, [false, false, false, false]])) as Record<string, Perm>
const ROLES0: Rol[] = [
  { id: 'ROL-01', nombre: 'Administrador', alcance: 'Acceso completo Módulo 1', activo: true, usuarios: 1, perm: todo() },
  { id: 'ROL-02', nombre: 'Dirección', alcance: 'Aprobación y consulta', activo: true, usuarios: 14, perm: { ...nada(), 'Personas y cuentas': [true, false, false, false], 'Historial de accesos y auditoría': [true, false, false, false] } },
  { id: 'ROL-03', nombre: 'Subdirección', alcance: 'Gestión operativa', activo: true, usuarios: 6, perm: { ...nada(), 'Personas y cuentas': [true, true, true, false] } },
  { id: 'ROL-04', nombre: 'Auditoría interna', alcance: 'Solo consulta de historial', activo: false, usuarios: 0, perm: { ...nada(), 'Historial de accesos y auditoría': [true, false, false, false] } },
]
const EXC0: Excepcion[] = [
  { id: 'EXC-017', cuenta: 'l.pariona', tipo: 'RESTRICCIÓN', accion: 'Desactivar cuentas · Gestión de accesos', motivo: 'Separación de funciones durante auditoría semestral', aprob: 'Aprobado · Dir. E. Mendoza', desde: '2026-12-14', hasta: '2026-12-31', estado: 'ACTIVA' },
  { id: 'EXC-018', cuenta: 'demo.direccion', tipo: 'AUTORIZACIÓN', accion: 'Consultar historial · Auditoría', motivo: 'Revisión temporal de incidencias de acceso', aprob: 'Aprobado · Dir. E. Mendoza', desde: '2026-12-10', hasta: '2026-12-20', estado: 'ACTIVA' },
  { id: 'EXC-019', cuenta: 'demo.operador', tipo: 'AUTORIZACIÓN', accion: 'Permitir · Modificar periodos', motivo: 'Cierre de periodo lectivo', aprob: 'Pendiente de Dirección', desde: '', hasta: '', estado: 'PENDIENTE_DIRECCION' },
]
const fmt = (d: string) => d ? d.split('-').reverse().join('/') : '—'
const copiar = (p: Record<string, Perm>) => Object.fromEntries(Object.entries(p).map(([k, v]) => [k, [...v] as Perm])) as Record<string, Perm>

type V = null | 'crear' | 'dup' | 'creado' | 'editar' | 'buscar' | 'sinres' | 'matriz' | 'heredado' | 'sensible' | 'alcance' | 'confirmar' | 'guardado' | 'ultimo' | 'reactivar' | 'historial'
  | 'exc-nueva' | 'exc-vigencia' | 'exc-motivo' | 'exc-solape' | 'exc-ok' | 'exc-revocar' | 'exc-aprobar' | 'exc-rechazar'

/** Roles, matriz de permisos y excepciones de permisos del Módulo 1. */
export function RolesPermisos() {
  const [vista, setVista] = useState<'roles' | 'excepciones'>('roles')
  const [roles, setRoles] = useState<Rol[]>(ROLES0)
  const [sel, setSel] = useState('ROL-01')
  const [matriz, setMatriz] = useState<Record<string, Perm>>(copiar(ROLES0[0].perm))
  const [excs, setExcs] = useState<Excepcion[]>(EXC0)
  const [v, setV] = useState<V>(null)
  const [aviso, setAviso] = useState('')
  const [form, setForm] = useState({ codigo: 'ROL-05', nombre: '', desc: '' })
  const [err, setErr] = useState('')
  const [q, setQ] = useState('')
  const [fx, setFx] = useState({ cuenta: 'l.pariona', tipo: 'Restringir', accion: 'Personas y cuentas · Desactivar', desde: '2026-12-16', hasta: '2026-12-31', aprob: 'Memorando Dirección N° 042-2026 (Demo)', motivo: '' })
  const [excSel, setExcSel] = useState<Excepcion | null>(null)
  const [motivoRev, setMotivoRev] = useState('Término anticipado de comisión académica')
  const [fecha, setFecha] = useState({ desde: '2026-04-01', hasta: '2026-04-30' })
  const [motivoRech, setMotivoRech] = useState('')
  const [reglaDesc, setReglaDesc] = useState('')
  const cerrar = () => { setV(null); setErr('') }
  const rol = roles.find(r => r.id === sel)!
  const elegir = (r: Rol) => { setSel(r.id); setMatriz(copiar(r.perm)); setAviso('') }

  const marcar = (menu: string, k: number, val: boolean) => setMatriz(m => {
    const f = [...m[menu]] as Perm; f[k] = val
    if (k > 0 && val) f[0] = true
    if (k === 0 && !val) { f[1] = f[2] = f[3] = false }
    return { ...m, [menu]: f }
  })
  const cambiar = (menu: string, k: number, val: boolean) => { if (k === 3 && !val && menu === 'Roles y permisos' && sel === 'ROL-02') setV('sensible'); marcar(menu, k, val) }
  const cambios = () => MENUS.flatMap(m => ACCIONES.map((a, k) => matriz[m][k] !== rol.perm[m][k] ? `${matriz[m][k] ? 'Habilitado' : 'Restringido'}: ${a} · ${m}` : '')).filter(Boolean)
  const guardarMatriz = () => {
    if (sel === 'ROL-01' && (!matriz['Roles y permisos'][3] || !matriz['Personas y cuentas'][0])) return setV('ultimo')
    setV('alcance')
  }
  const aplicar = () => { setRoles(rs => rs.map(r => r.id === sel ? { ...r, perm: copiar(matriz) } : r)); setV('guardado') }
  const filas = roles.filter(r => (r.id + ' ' + r.nombre).toLowerCase().includes(q.trim().toLowerCase()))

  const crearRol = (forzarDup = false) => {
    if (form.nombre.trim().length < 3) return setErr('El nombre del rol es obligatorio (mínimo 3 caracteres).')
    if (forzarDup || roles.some(r => r.nombre.toLowerCase() === form.nombre.trim().toLowerCase())) return setV('dup')
    setRoles(rs => [...rs, { id: form.codigo, nombre: form.nombre.trim(), alcance: form.desc.trim() || 'Sin descripción', activo: true, usuarios: 0, perm: nada() }]); setV('creado')
  }
  const alternarRol = (r: Rol) => {
    if (r.activo) { if (r.id === 'ROL-01') return setV('ultimo'); setRoles(rs => rs.map(x => x.id === r.id ? { ...x, activo: false } : x)); setAviso(`Rol ${r.id} desactivado; el historial se conserva.`) } else { setSel(r.id); setV('reactivar') }
  }

  const registrarExc = () => {
    if (!fx.motivo.trim()) return setV('exc-motivo')
    if (fx.hasta < fx.desde) return setV('exc-vigencia')
    const choca = excs.find(e => e.cuenta === fx.cuenta && e.estado === 'ACTIVA' && e.accion === fx.accion && fx.desde <= e.hasta && fx.hasta >= e.desde)
    if (choca) return setV('exc-solape')
    setExcs(x => [...x, { id: 'EXC-0' + (20 + x.length), cuenta: fx.cuenta, tipo: fx.tipo === 'Restringir' ? 'RESTRICCIÓN' : 'AUTORIZACIÓN', accion: fx.accion, motivo: fx.motivo.trim(), aprob: 'Aprobado · ' + fx.aprob, desde: fx.desde, hasta: fx.hasta, estado: 'ACTIVA' }]); setV('exc-ok')
  }

  return (
    <div className="m1d">
      <div className="flex flex-col gap-gutter-lg">
        <header className="flex flex-wrap items-center justify-between gap-gutter-lg border-b border-outline pb-gutter-md">
          <div className="flex flex-col"><span className="font-label text-label-sm uppercase text-muted">Gestión de accesos</span>
            <h1 className="font-headline text-headline-lg text-primary-deep">{vista === 'roles' ? 'Roles y permisos' : 'Excepciones de permisos'}</h1></div>
          <div className="flex items-center gap-gutter-md">
            <button type="button" onClick={() => setVista(vista === 'roles' ? 'excepciones' : 'roles')} className="inline-flex items-center gap-gutter-xs rounded border border-outline bg-surface px-gutter-md py-gutter-xs font-label text-label-sm text-primary-deep hover:bg-surface-subtle"><span>{vista === 'roles' ? 'Excepciones' : 'Roles y permisos'}</span></button>
            <div className="text-right"><p className="font-label text-label-md text-primary-deep">Usuario Demo Admin</p><p className="font-body text-body-sm text-muted">Administrador TI (Demo)</p></div>
            <span className="inline-flex items-center rounded-sm bg-success-bg px-gutter-sm py-gutter-xs font-label text-label-sm text-on-success-bg">ACTIVA</span>
          </div>
        </header>

        {vista === 'roles' ? <>
          {aviso && <div role="status" className="rounded border border-success bg-success-bg px-gutter-lg py-gutter-sm font-label text-label-md text-on-success-bg">{aviso}</div>}
          <div className="grid grid-cols-1 items-start gap-gutter-lg lg:grid-cols-3">
            <section className="flex flex-col gap-gutter-md rounded-md border border-outline bg-surface-card p-gutter-lg">
              <div className="flex items-center justify-between border-b border-outline pb-gutter-sm">
                <h2 className="font-headline text-headline-sm text-primary-deep">Roles del sistema</h2>
                <div className="flex items-center gap-gutter-xs">
                  <button type="button" onClick={() => setV('buscar')} className="rounded border border-outline px-gutter-sm py-gutter-xs font-label text-label-sm text-primary-deep hover:bg-surface-subtle">Buscar</button>
                  <button type="button" onClick={() => { setForm({ codigo: rol.id && 'ROL-0' + (roles.length + 1), nombre: rol.nombre, desc: rol.alcance }); setV('editar') }} className="rounded border border-outline px-gutter-sm py-gutter-xs font-label text-label-sm text-primary-deep hover:bg-surface-subtle">Editar</button>
                  <button type="button" onClick={() => { setForm({ codigo: 'ROL-0' + (roles.length + 1), nombre: '', desc: '' }); setErr(''); setV('crear') }} className="rounded bg-primary px-gutter-sm py-gutter-xs font-label text-label-sm text-on-primary">+ Nuevo rol</button>
                </div>
              </div>
              <p className="font-body text-body-sm text-muted">Los roles no se eliminan; pueden desactivarse conservando historial.</p>
              <div className="flex flex-col gap-gutter-xs">
                {roles.map(r => (
                  <button key={r.id} type="button" onClick={() => elegir(r)} className={'flex items-center justify-between rounded border p-gutter-md text-left ' + (sel === r.id ? 'border-turquoise bg-turquoise-soft' : 'border-outline bg-surface-card hover:bg-surface-subtle')}>
                    <div><p className="font-label text-label-md text-primary-deep">{r.id} · {r.nombre}</p><p className="font-body text-body-sm text-muted">{r.alcance}</p></div>
                    <span className={'rounded-sm px-gutter-sm py-gutter-xs font-label text-label-sm ' + (r.activo ? 'bg-success-bg text-on-success-bg' : 'bg-surface-subtle text-on-surface-subtle')}>{r.activo ? 'ACTIVO' : 'INACTIVO'}</span>
                  </button>))}
              </div>
              <div className="flex flex-wrap gap-gutter-xs">
                <button type="button" onClick={() => alternarRol(rol)} className={BTN_LIGERO}>{rol.activo ? 'Desactivar rol' : 'Reactivar rol'}</button>
                <button type="button" onClick={() => setV('historial')} className={BTN_LIGERO}>Historial del rol</button>
              </div>
            </section>
            <section className="overflow-hidden rounded-md border border-outline bg-surface-card lg:col-span-2">
              <header className="flex items-center justify-between border-b border-outline px-gutter-lg py-gutter-md">
                <div><h2 className="font-headline text-headline-sm text-primary-deep">Matriz de permisos · {rol.id} {rol.nombre}</h2><p className="font-body text-body-sm text-muted">Menús permitidos y acciones por opción del Módulo 1.</p></div>
                <button type="button" onClick={guardarMatriz} disabled={!rol.activo} className={BTN_PRIM + ' disabled:opacity-50'}>Guardar matriz</button>
              </header>
              <table className="w-full border-collapse text-left">
                <thead className="border-b border-outline bg-surface-subtle"><tr>
                  <th scope="col" className="px-gutter-lg py-gutter-sm font-label text-label-md text-primary-deep">Menú del Módulo 1</th>
                  {ACCIONES.map(a => <th key={a} scope="col" className="px-gutter-md py-gutter-sm text-center font-label text-label-md text-primary-deep">{a}</th>)}</tr></thead>
                <tbody className="divide-y divide-outline">
                  {MENUS.map(m => (<tr key={m}>
                    <td className="px-gutter-lg py-gutter-sm font-body text-body-md text-primary-deep">{m}</td>
                    {ACCIONES.map((a, k) => {
                      const solo = m.startsWith('Historial') && k > 0
                      const bloq = !rol.activo || solo || (k === 0 && (matriz[m][1] || matriz[m][2] || matriz[m][3]))
                      return <td key={a} className="px-gutter-md py-gutter-sm text-center"><input type="checkbox" aria-label={`${a} · ${m}`} checked={matriz[m][k]} disabled={bloq} onChange={e => cambiar(m, k, e.target.checked)} className={'rounded-sm border-outline text-turquoise focus:ring-turquoise ' + (bloq ? 'opacity-40' : '')} /></td>
                    })}</tr>))}
                </tbody>
              </table>
              <p className="flex items-center gap-gutter-sm border-t border-outline bg-info-bg px-gutter-lg py-gutter-sm font-body text-body-sm text-on-info-bg"><Ico n="account_tree" className="text-[16px]" />Consultar se marca y bloquea al habilitar Registrar, Modificar o Desactivar. <button type="button" onClick={() => setV('heredado')} className="font-label text-label-sm underline">Ver por qué</button></p>
            </section>
          </div>
        </> : <>
          <div className="flex items-center justify-between gap-gutter-lg rounded border border-outline bg-info-bg p-gutter-md">
            <div className="flex items-center gap-gutter-sm"><Ico n="policy" className="text-[18px] text-on-info-bg" /><p className="font-body text-body-md text-on-info-bg"><strong>Prioridad de restricción sobre autorización:</strong> si una cuenta presenta simultáneamente una restricción y una autorización sobre la misma acción o menú, prevalece siempre la restricción.</p></div>
            <button type="button" onClick={() => { setFx(f => ({ ...f, motivo: '' })); setV('exc-nueva') }} className={'shrink-0 ' + BTN_PRIM}>+ Registrar excepción</button>
          </div>
          <div className="overflow-hidden rounded-md border border-outline bg-surface-card">
            <table className="w-full border-collapse text-left">
              <thead className="border-b border-outline bg-surface-subtle"><tr>{['Cuenta', 'Tipo / Prioridad', 'Acción y alcance', 'Motivo', 'Aprobación Dirección', 'Vigencia', 'Acciones'].map(h => <th key={h} scope="col" className="px-gutter-lg py-gutter-sm font-label text-label-md text-primary-deep">{h}</th>)}</tr></thead>
              <tbody className="divide-y divide-outline">
                {excs.map(e => (<tr key={e.id} className={e.estado === 'REVOCADA' || e.estado === 'RECHAZADA' ? 'opacity-60' : ''}>
                  <td className="px-gutter-lg py-gutter-md font-body text-body-sm text-primary-deep">{e.cuenta}</td>
                  <td className="px-gutter-lg py-gutter-md"><span className={'inline-flex rounded-sm px-gutter-sm py-gutter-xs font-label text-label-sm ' + (e.tipo === 'RESTRICCIÓN' ? 'bg-error-bg text-on-error-bg' : 'bg-success-bg text-on-success-bg')}>{e.tipo === 'RESTRICCIÓN' ? 'RESTRICCIÓN (PRIORIDAD)' : 'AUTORIZACIÓN'}</span>{e.estado !== 'ACTIVA' && <span className="ml-gutter-xs font-label text-label-sm text-muted">{e.estado.replace('_', ' ')}</span>}</td>
                  <td className="px-gutter-lg py-gutter-md font-body text-body-md text-on-surface-card">{e.accion}</td>
                  <td className="px-gutter-lg py-gutter-md font-body text-body-sm text-muted">{e.motivo}</td>
                  <td className="px-gutter-lg py-gutter-md font-body text-body-sm text-primary-deep">{e.aprob}</td>
                  <td className="px-gutter-lg py-gutter-md font-body text-body-sm tabular-nums text-muted">{e.desde ? `${fmt(e.desde)} – ${fmt(e.hasta)}` : '—'}</td>
                  <td className="px-gutter-lg py-gutter-md">{e.estado === 'ACTIVA' && <button type="button" onClick={() => { setExcSel(e); setV('exc-revocar') }} className={BTN_LIGERO}>Revocar</button>}
                    {e.estado === 'PENDIENTE_DIRECCION' && <button type="button" onClick={() => { setExcSel(e); setMotivoRech(''); setErr(''); setV('exc-aprobar') }} className={BTN_LIGERO}>Revisar</button>}</td>
                </tr>))}
              </tbody>
            </table>
          </div>
        </>}
        <footer className="mt-auto flex flex-wrap items-center gap-gutter-md border-t border-outline pt-gutter-md font-body text-body-sm text-muted"><span>I.E. Mariscal Castilla · Sistema de Gestión de Matrículas y Asistencias</span><span>·</span><span>Versión 1.0.0 · 2026</span></footer>
      </div>

      {v === 'crear' && (
        <Modal title="Registrar nuevo rol" size="max-w-xl" onClose={cerrar} footer={<>{PROTO}<button type="button" onClick={cerrar} className={BTN_BORDE}>Cancelar</button><button type="button" onClick={() => crearRol(true)} className="font-label text-[13px] text-primary hover:underline">Simular duplicado</button><button type="button" onClick={() => crearRol()} className={BTN_ORO}>Registrar</button></>}>
          <div className="flex flex-col gap-gutter-sm"><label htmlFor="r-cod" className={ROT}>Código</label><input id="r-cod" readOnly value={form.codigo} className={INPUT + ' bg-surface-subtle font-mono'} /></div>
          <div className="flex flex-col gap-gutter-sm"><label htmlFor="r-nom" className={ROT}>Nombre del rol *</label><input id="r-nom" value={form.nombre} onChange={e => { setForm(f => ({ ...f, nombre: e.target.value })); setErr('') }} placeholder="Ej. Coordinación administrativa" className={INPUT} /></div>
          <div className="flex flex-col gap-gutter-sm"><label htmlFor="r-des" className={ROT}>Descripción</label><textarea id="r-des" rows={3} value={form.desc} onChange={e => setForm(f => ({ ...f, desc: e.target.value }))} placeholder="Alcance del rol dentro del Módulo 1" className={AREA} /></div>
          <p className="font-body text-body-sm text-muted">Permisos por defecto: el rol se crea sin permisos; se asignan luego en la matriz (Consultar · Registrar · Modificar · Desactivar).</p>
          {err && <p role="alert" className="font-body text-body-sm text-error">{err}</p>}
        </Modal>)}
      {v === 'dup' && (
        <Modal title="Error: nombre de rol duplicado" size="max-w-xl" onClose={() => setV('crear')} footer={<><button type="button" onClick={cerrar} className={BTN_BORDE + ' mr-auto'}>Cancelar</button><button type="button" onClick={() => setV('crear')} className={BTN_ORO}>Corregir nombre</button></>}>
          <div className="flex items-start gap-gutter-md rounded border border-error bg-error-bg p-gutter-md text-on-error-bg"><Ico n="error" className="mt-0.5 text-[18px]" /><p className="font-body text-body-md">El nombre "{form.nombre.trim() || 'Coordinador académico'}" ya existe en el catálogo. Elige un nombre único para evitar ambigüedad en las asignaciones.</p></div>
        </Modal>)}
      {v === 'creado' && (
        <Modal title="Rol creado (resultado simulado)" size="max-w-xl" onClose={cerrar} footer={<>{PROTO}<button type="button" onClick={() => { setSel(form.codigo); setMatriz(nada()); cerrar() }} className={BTN_BORDE}>Asignar permisos</button><button type="button" onClick={cerrar} className={BTN_ORO}>Volver a Roles</button></>}>
          <div className="flex items-start gap-gutter-md rounded border border-success bg-success-bg p-gutter-md text-on-success-bg"><Ico n="check_circle" className="mt-0.5 text-[18px]" /><p className="font-body text-body-md">Rol {form.codigo} · {form.nombre.trim()} creado en el prototipo. Ahora puedes definir sus permisos en la matriz.</p></div>
        </Modal>)}
      {v === 'editar' && (
        <Modal title={`Editar rol · ${rol.id} ${rol.nombre}`} size="max-w-xl" onClose={cerrar} footer={<>{PROTO}<button type="button" onClick={cerrar} className={BTN_BORDE}>Cancelar</button><button type="button" onClick={() => { if (form.nombre.trim().length < 3) return setErr('El nombre del rol es obligatorio.'); if (roles.some(r => r.id !== rol.id && r.nombre.toLowerCase() === form.nombre.trim().toLowerCase())) return setV('dup'); setRoles(rs => rs.map(r => r.id === rol.id ? { ...r, nombre: form.nombre.trim(), alcance: form.desc.trim() } : r)); setAviso(`Rol ${rol.id} actualizado en pantalla.`); cerrar() }} className={BTN_ORO}>Guardar cambios</button></>}>
          <div className="flex flex-col gap-gutter-sm"><label htmlFor="e-nom" className={ROT}>Nombre del rol</label><input id="e-nom" value={form.nombre} onChange={e => setForm(f => ({ ...f, nombre: e.target.value }))} className={INPUT} /></div>
          <div className="flex flex-col gap-gutter-sm"><label htmlFor="e-des" className={ROT}>Alcance del módulo</label><textarea id="e-des" rows={3} value={form.desc} onChange={e => setForm(f => ({ ...f, desc: e.target.value }))} className={AREA} /></div>
          {err && <p role="alert" className="font-body text-body-sm text-error">{err}</p>}
        </Modal>)}
      {(v === 'buscar' || v === 'sinres') && (
        <Modal title={v === 'buscar' ? 'Buscar rol institucional' : 'Búsqueda de roles sin resultados'} size="max-w-xl" onClose={cerrar} footer={<><button type="button" onClick={cerrar} className={BTN_ORO + ' ml-auto'}>Cerrar</button></>}>
          <input aria-label="Buscar rol" value={q} onChange={e => { setQ(e.target.value); setV(roles.some(r => (r.id + ' ' + r.nombre).toLowerCase().includes(e.target.value.trim().toLowerCase())) ? 'buscar' : 'sinres') }} placeholder="Código o nombre del rol" className={INPUT} />
          {v === 'buscar' ? <>{filas.map(r => <button key={r.id} type="button" onClick={() => { elegir(r); cerrar() }} className="flex items-center justify-between rounded border border-outline p-gutter-md text-left hover:bg-surface-subtle"><span><span className="block font-label text-label-md text-primary-deep">{r.id} · {r.nombre}</span><span className="block font-body text-body-sm text-muted">Alcance: {r.alcance}</span></span><span className="font-label text-label-sm text-primary">Asignar permisos</span></button>)}<p className="font-body text-body-sm text-muted">{filas.length} coincidencia{filas.length === 1 ? '' : 's'} encontrada{filas.length === 1 ? '' : 's'}</p></>
            : <div className="flex flex-col items-center gap-gutter-sm py-gutter-md text-center"><Ico n="search_off" className="text-[32px] text-muted" /><p className="font-label text-label-md text-primary-deep">No se encontraron roles con ese criterio</p><p className="font-body text-body-sm text-muted">Verifique el código o nombre del rol, o cree un nuevo rol institucional.</p><div className="flex gap-gutter-sm"><button type="button" onClick={() => { setQ(''); setV('buscar') }} className={BTN_BORDE}>Nueva búsqueda</button><button type="button" onClick={() => { setForm({ codigo: 'ROL-0' + (roles.length + 1), nombre: q, desc: '' }); setErr(''); setV('crear') }} className={BTN_ORO}>Crear rol</button></div></div>}
        </Modal>)}
      {v === 'heredado' && (
        <Modal title="Permiso de consulta heredado automáticamente" size="max-w-xl" onClose={cerrar} footer={<><button type="button" onClick={cerrar} className={BTN_BORDE + ' mr-auto'}>Cerrar</button><button type="button" onClick={cerrar} className={BTN_ORO}>Volver a matriz</button></>}>
          <div className="flex items-start gap-gutter-md rounded border border-info bg-info-bg p-gutter-md text-on-info-bg"><Ico n="account_tree" className="mt-0.5 text-[18px]" /><div className="font-body text-body-md"><p className="font-label text-label-md">Dependencia de lectura activa</p><p>Al habilitar acciones de registro o modificación en un submenú, el permiso Consultar queda marcado automáticamente y bloqueado para evitar inconsistencias.</p></div></div>
          <div className="flex items-center justify-between rounded border border-outline p-gutter-md"><span className="font-body text-body-md">Catálogo de módulos · Consultar</span><span className="rounded-sm bg-success-bg px-gutter-sm py-gutter-xs font-label text-label-sm text-on-success-bg">HEREDADO (OBLIGATORIO)</span></div>
        </Modal>)}
      {v === 'sensible' && (
        <Modal title="Restringir acción sensible en rol" size="max-w-xl" onClose={cerrar} footer={<><button type="button" onClick={() => { setMatriz(m => ({ ...m, 'Roles y permisos': [m['Roles y permisos'][0], m['Roles y permisos'][1], m['Roles y permisos'][2], true] })); cerrar() }} className={BTN_BORDE + ' mr-auto'}>Cancelar</button><button type="button" onClick={cerrar} className={BTN_ORO}>Aplicar restricción</button></>}>
          <div className="flex items-start gap-gutter-md rounded border border-warning bg-warning-bg p-gutter-md text-on-warning-bg"><Ico n="shield_lock" className="mt-0.5 text-[18px]" /><p className="font-body text-body-md">La acción Desactivar cuentas / revocar accesos es sensible. Desmarcarla impedirá que los usuarios con este rol ejecuten bajas.</p></div>
          <div className="flex items-center justify-between rounded border border-outline p-gutter-md"><span className="font-body text-body-md">{rol.id} · Desactivar cuentas</span><span className="rounded-sm bg-error-bg px-gutter-sm py-gutter-xs font-label text-label-sm text-on-error-bg">RESTRINGIDO</span></div>
        </Modal>)}
      {v === 'alcance' && (
        <Modal title="Revisar alcance del rol antes de guardar" size="max-w-xl" onClose={cerrar} footer={<><button type="button" onClick={cerrar} className={BTN_BORDE + ' mr-auto'}>Volver a editar</button><button type="button" onClick={() => cambios().length ? setV('confirmar') : aplicar()} className={BTN_ORO}>Guardar rol</button></>}>
          <dl className="grid grid-cols-[auto_1fr] gap-x-gutter-md gap-y-gutter-xs font-body text-body-sm"><dt className="text-muted">Rol</dt><dd>{rol.id} · {rol.nombre}</dd><dt className="text-muted">Alcance</dt><dd>Módulo 1 · {rol.alcance}</dd><dt className="text-muted">Submenús autorizados</dt><dd>{MENUS.filter(m => matriz[m][0]).join(', ') || 'Ninguno'}</dd></dl>
        </Modal>)}
      {v === 'confirmar' && (
        <Modal title="Confirmar cambio de permisos del rol" size="max-w-xl" onClose={cerrar} footer={<><button type="button" onClick={cerrar} className={BTN_BORDE + ' mr-auto'}>Cancelar</button><button type="button" onClick={aplicar} className={BTN_ORO}>Confirmar cambio</button></>}>
          <p className="font-label text-label-md text-primary-deep">Resumen de cambios ({rol.id} · {rol.nombre})</p>
          <ul className="flex flex-col gap-gutter-xs font-body text-body-sm">{cambios().map(c => <li key={c}>{c}</li>)}</ul>
          <p className="font-body text-body-sm text-muted">Los cambios se reflejarán en las cuentas que heredan este rol y se registrará auditoría simulada.</p>
        </Modal>)}
      {v === 'guardado' && (
        <Modal title="Aprobado para revisión" size="max-w-xl" onClose={cerrar} footer={<>{PROTO}<button type="button" onClick={cerrar} className={BTN_ORO}>Regresar a Roles</button></>}>
          <div className="flex items-start gap-gutter-md rounded border border-success bg-success-bg p-gutter-md text-on-success-bg"><Ico n="check_circle" className="mt-0.5 text-[18px]" /><div className="font-body text-body-md"><p className="font-label text-label-md">Rol y matriz guardados en prototipo</p><p>Registro de auditoría simulado generado en vista previa. Evento simulado: AUD-ROL-2026 · Actualización de rol y permisos.</p></div></div>
        </Modal>)}
      {v === 'ultimo' && (
        <Modal title="Validación de permisos del rol" size="max-w-xl" onClose={cerrar} footer={<>{PROTO}<button type="button" onClick={cerrar} className={BTN_BORDE}>Cerrar</button><button type="button" onClick={() => { setMatriz(copiar(rol.perm)); cerrar() }} className={BTN_ORO}>Corregir selección</button></>}>
          <div className="flex items-start gap-gutter-md rounded border border-error bg-error-bg p-gutter-md text-on-error-bg"><Ico n="gpp_bad" className="mt-0.5 text-[18px]" /><div className="font-body text-body-md"><p className="font-label text-label-md">No se puede desactivar el último administrador</p><p>Regla de seguridad: debe permanecer al menos un rol ROL-01 · Administrador activo con permisos de gestión de accesos en el Módulo 1.</p></div></div>
        </Modal>)}
      {v === 'reactivar' && (
        <Modal title="Confirmar reactivación de rol" size="max-w-xl" onClose={cerrar} footer={<><button type="button" onClick={cerrar} className={BTN_BORDE + ' mr-auto'}>Cancelar</button><button type="button" onClick={() => { setRoles(rs => rs.map(r => r.id === rol.id ? { ...r, activo: true } : r)); setAviso(`Rol ${rol.id} reactivado.`); cerrar() }} className={BTN_ORO}>Reactivar rol</button></>}>
          <div className="flex items-start gap-gutter-md rounded border border-info bg-info-bg p-gutter-md text-on-info-bg"><Ico n="restart_alt" className="mt-0.5 text-[18px]" /><p className="font-body text-body-md">Al reactivar {rol.id} · {rol.nombre}, volverá a estar disponible para asignación a cuentas y quedará registrado en auditoría.</p></div>
        </Modal>)}
      {v === 'historial' && (
        <Modal title="Historial inmutable de cambios del rol" size="max-w-xl" onClose={cerrar} footer={<><button type="button" onClick={cerrar} className={BTN_ORO + ' ml-auto'}>Cerrar</button></>}>
          <p className="flex items-center gap-gutter-xs font-body text-body-sm text-muted"><Ico n="lock" className="text-[14px]" />Bitácora inmutable de {rol.id}. No se permite editar ni eliminar registros.</p>
          <table className="w-full text-left font-body text-body-sm"><thead><tr className="border-b border-outline"><th className="py-gutter-xs pr-gutter-md font-label text-label-sm">Fecha</th><th className="py-gutter-xs pr-gutter-md font-label text-label-sm">Actor</th><th className="py-gutter-xs font-label text-label-sm">Cambio</th></tr></thead>
            <tbody className="divide-y divide-outline"><tr><td className="py-gutter-xs pr-gutter-md tabular-nums">2026-03-04 10:15</td><td className="pr-gutter-md">admin.institucional</td><td>Creación de rol {rol.id}</td></tr><tr><td className="py-gutter-xs pr-gutter-md tabular-nums">2026-03-18 15:22</td><td className="pr-gutter-md">admin.institucional</td><td>Actualización de matriz de permisos</td></tr></tbody></table>
        </Modal>)}

      {v === 'exc-nueva' && (
        <Modal title="Registrar excepción de permiso" size="max-w-xl" onClose={cerrar} footer={<><button type="button" onClick={() => setFx(f => ({ ...f, hasta: '2026-12-10' }))} className="mr-auto font-label text-[13px] text-primary hover:underline">Probar error de vigencia</button><button type="button" onClick={cerrar} className={BTN_BORDE}>Cancelar</button><button type="button" onClick={registrarExc} className={BTN_ORO}>Registrar</button></>}>
          <p className="rounded bg-surface-subtle px-gutter-md py-gutter-xs font-mono text-mono-sm text-muted">Datos de demostración · Prototipo Módulo 1</p>
          <div className="flex flex-col gap-gutter-sm"><label htmlFor="x-cta" className={ROT}>Cuenta</label><select id="x-cta" value={fx.cuenta} onChange={e => setFx(f => ({ ...f, cuenta: e.target.value }))} className={INPUT}><option>l.pariona</option><option>demo.direccion</option><option>demo.auxiliar</option></select></div>
          <div className="grid grid-cols-2 gap-gutter-md"><div className="flex flex-col gap-gutter-sm"><label htmlFor="x-tip" className={ROT}>Permitir / Restringir</label><select id="x-tip" value={fx.tipo} onChange={e => setFx(f => ({ ...f, tipo: e.target.value }))} className={INPUT}><option value="Restringir">Restringir (prevalece)</option><option value="Permitir">Permitir</option></select></div>
            <div className="flex flex-col gap-gutter-sm"><label htmlFor="x-acc" className={ROT}>Menú / acción</label><select id="x-acc" value={fx.accion} onChange={e => setFx(f => ({ ...f, accion: e.target.value }))} className={INPUT}><option>Personas y cuentas · Desactivar</option><option>Auditoría · Consultar</option></select></div></div>
          <div className="grid grid-cols-2 gap-gutter-md"><div className="flex flex-col gap-gutter-sm"><label htmlFor="x-des" className={ROT}>Fecha inicio</label><input id="x-des" type="date" value={fx.desde} onChange={e => setFx(f => ({ ...f, desde: e.target.value }))} className={INPUT} /></div>
            <div className="flex flex-col gap-gutter-sm"><label htmlFor="x-has" className={ROT}>Fecha fin</label><input id="x-has" type="date" value={fx.hasta} onChange={e => setFx(f => ({ ...f, hasta: e.target.value }))} className={INPUT} /></div></div>
          <div className="flex flex-col gap-gutter-sm"><label htmlFor="x-apr" className={ROT}>Aprobación de Dirección</label><input id="x-apr" value={fx.aprob} onChange={e => setFx(f => ({ ...f, aprob: e.target.value }))} className={INPUT} /></div>
          <div className="flex flex-col gap-gutter-sm"><label htmlFor="x-mot" className={ROT}>Motivo obligatorio *</label><textarea id="x-mot" rows={2} value={fx.motivo} onChange={e => setFx(f => ({ ...f, motivo: e.target.value }))} placeholder="Separación de funciones durante cierre de año lectivo (dato de demostración)." className={AREA} /></div>
        </Modal>)}
      {v === 'exc-vigencia' && (
        <Modal title="Error de vigencia en excepción" size="max-w-xl" onClose={() => setV('exc-nueva')} footer={<>{PROTO}<button type="button" onClick={cerrar} className={BTN_BORDE}>Cancelar</button><button type="button" onClick={() => setV('exc-nueva')} className={BTN_ORO}>Corregir</button></>}>
          <div className="flex items-start gap-gutter-md rounded border border-error bg-error-bg p-gutter-md text-on-error-bg"><Ico n="error" className="mt-0.5 text-[18px]" /><p className="font-body text-body-md">La fecha de fin ({fmt(fx.hasta)}) es anterior a la fecha de inicio ({fmt(fx.desde)}). Ajusta el rango de vigencia.</p></div>
          <p className="font-body text-body-sm text-muted">Corrección sugerida: define una fecha fin igual o posterior al {fmt(fx.desde)} dentro del periodo lectivo vigente.</p>
        </Modal>)}
      {v === 'exc-motivo' && (
        <Modal title="Validación: motivo obligatorio vacío" size="max-w-xl" onClose={() => setV('exc-nueva')} footer={<><button type="button" onClick={cerrar} className={BTN_BORDE + ' mr-auto'}>Cerrar</button><button type="button" onClick={() => setV('exc-nueva')} className={BTN_ORO}>Corregir</button></>}>
          <div className="flex items-start gap-gutter-md rounded border border-error bg-error-bg p-gutter-md text-on-error-bg"><Ico n="error" className="mt-0.5 text-[18px]" /><p className="font-body text-body-md">Debe registrar una justificación institucional antes de guardar o aprobar una excepción de permisos. Este campo es obligatorio para auditoría.</p></div>
        </Modal>)}
      {v === 'exc-solape' && (
        <Modal title="Error: solapamiento de vigencias" size="max-w-xl" onClose={() => setV('exc-nueva')} footer={<><button type="button" onClick={cerrar} className={BTN_BORDE + ' mr-auto'}>Cerrar</button><button type="button" onClick={() => setV('exc-nueva')} className={BTN_ORO}>Ajustar fechas</button></>}>
          <div className="flex items-start gap-gutter-md rounded border border-warning bg-warning-bg p-gutter-md text-on-warning-bg"><Ico n="event_busy" className="mt-0.5 text-[18px]" /><div className="font-body text-body-md"><p className="font-label text-label-md">Las fechas se solapan con otra excepción activa</p><p>La cuenta ya tiene una excepción sobre el mismo menú/acción vigente del {fmt(excs.find(e => e.cuenta === fx.cuenta && e.accion === fx.accion)?.desde ?? '')} al {fmt(excs.find(e => e.cuenta === fx.cuenta && e.accion === fx.accion)?.hasta ?? '')}.</p></div></div>
        </Modal>)}
      {v === 'exc-ok' && (
        <Modal title="Excepción registrada en prototipo" size="max-w-xl" onClose={cerrar} footer={<>{PROTO}<button type="button" onClick={cerrar} className={BTN_ORO}>Volver a Excepciones</button></>}>
          <div className="flex items-start gap-gutter-md rounded border border-success bg-success-bg p-gutter-md text-on-success-bg"><Ico n="check_circle" className="mt-0.5 text-[18px]" /><div className="font-body text-body-md"><p className="font-label text-label-md">Excepción registrada en vista previa</p><p>Estado: {fx.tipo === 'Restringir' ? 'RESTRICCIÓN' : 'AUTORIZACIÓN'} · ACTIVA. Vigencia: {fmt(fx.desde)} – {fmt(fx.hasta)}. Simulación de prototipo sin persistencia real en servidor.</p></div></div>
        </Modal>)}
      {v === 'exc-revocar' && excSel && (
        <Modal title="Revocar autorización y registrar auditoría" size="max-w-xl" onClose={cerrar} footer={<><button type="button" onClick={cerrar} className={BTN_BORDE + ' mr-auto'}>Cancelar</button><button type="button" onClick={() => { if (!motivoRev.trim()) return setErr('El motivo de revocación es obligatorio.'); setExcs(xs => xs.map(e => e.id === excSel.id ? { ...e, estado: 'REVOCADA' } : e)); setAviso(`Excepción de ${excSel.cuenta} revocada. Evento REVOCACION_EXCEPCION registrado.`); cerrar() }} className={BTN_ORO}>Revocar y auditar</button></>}>
          <div className="flex items-start gap-gutter-md rounded border border-warning bg-warning-bg p-gutter-md text-on-warning-bg"><Ico n="remove_moderator" className="mt-0.5 text-[18px]" /><p className="font-body text-body-md">¿Confirmas revocar la excepción asignada a {excSel.cuenta}? Dejará de aplicarse de inmediato y el evento REVOCACION_EXCEPCION quedará guardado de forma inmutable.</p></div>
          <div className="flex flex-col gap-gutter-sm"><label htmlFor="x-rev" className={ROT}>Motivo de revocación *</label><input id="x-rev" value={motivoRev} onChange={e => { setMotivoRev(e.target.value); setErr('') }} className={INPUT} /></div>
          {err && <p role="alert" className="font-body text-body-sm text-error">{err}</p>}
        </Modal>)}
      {v === 'exc-aprobar' && excSel && (
        <Modal title="Excepción pendiente de aprobación de Dirección" size="max-w-xl" onClose={cerrar} footer={<><button type="button" onClick={() => { if (!motivoRech.trim()) return setErr('Para rechazar debes indicar el motivo de rechazo (obligatorio).'); setExcs(xs => xs.map(e => e.id === excSel.id ? { ...e, estado: 'RECHAZADA', aprob: 'Rechazada · ' + motivoRech.trim() } : e)); cerrar() }} className={BTN_BORDE + ' mr-auto'}>Rechazar</button><button type="button" onClick={() => { if (fecha.hasta < fecha.desde) return setErr('La fecha de fin es anterior a la de inicio.'); setExcs(xs => xs.map(e => e.id === excSel.id ? { ...e, estado: 'ACTIVA', desde: fecha.desde, hasta: fecha.hasta, aprob: 'Aprobado · Dir. E. Mendoza' } : e)); cerrar() }} className={BTN_ORO}>Aprobar con fecha</button></>}>
          <div className="flex items-start gap-gutter-md rounded border border-info bg-info-bg p-gutter-md text-on-info-bg"><Ico n="hourglass_top" className="mt-0.5 text-[18px]" /><p className="font-body text-body-md">La solicitud {excSel.id} permanece en estado PENDIENTE_DIRECCION y aún no surte efecto sobre la cuenta.</p></div>
          <dl className="grid grid-cols-[auto_1fr] gap-x-gutter-md gap-y-gutter-xs font-body text-body-sm"><dt className="text-muted">Cuenta</dt><dd>{excSel.cuenta}</dd><dt className="text-muted">Acción solicitada</dt><dd>{excSel.accion}</dd></dl>
          <div className="grid grid-cols-2 gap-gutter-md"><div className="flex flex-col gap-gutter-sm"><label htmlFor="a-des" className={ROT}>Fecha de inicio *</label><input id="a-des" type="date" value={fecha.desde} onChange={e => setFecha(f => ({ ...f, desde: e.target.value }))} className={INPUT} /></div><div className="flex flex-col gap-gutter-sm"><label htmlFor="a-has" className={ROT}>Fecha de fin *</label><input id="a-has" type="date" value={fecha.hasta} onChange={e => setFecha(f => ({ ...f, hasta: e.target.value }))} className={INPUT} /></div></div>
          <div className="flex flex-col gap-gutter-sm"><label htmlFor="a-rech" className={ROT}>Motivo de rechazo (solo si rechazas)</label><textarea id="a-rech" rows={2} value={motivoRech} onChange={e => { setMotivoRech(e.target.value); setErr(''); setReglaDesc('') }} placeholder="El alcance solicitado excede las funciones del periodo académico vigente." className={AREA} /></div>
          {(err || reglaDesc) && <p role="alert" className="font-body text-body-sm text-error">{err || reglaDesc}</p>}
        </Modal>)}
    </div>
  )
}
