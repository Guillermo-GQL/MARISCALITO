import { useMemo, useState } from 'react'
import { Ico, Modal } from './kit'
import '../acceso/diseno.css'

const BTN_ORO = 'inline-flex h-10 items-center rounded bg-accent-gold px-gutter-lg font-label text-[13px] font-semibold leading-5 text-primary-deep hover:opacity-95'
const BTN_BORDE = 'inline-flex h-10 items-center rounded border border-outline bg-surface-card px-gutter-lg font-label text-[13px] leading-5 text-primary-deep hover:bg-surface-subtle'
const INPUT = 'h-10 w-full rounded border border-outline bg-surface-card px-gutter-md font-body text-[14px] leading-6'
const AREA = 'w-full rounded border border-outline bg-surface-card px-gutter-md py-gutter-sm font-body text-[14px] leading-6'
const ROT = 'font-label text-[12px] leading-4 text-primary-deep'
const PROTO = <span className="mr-auto font-mono text-mono-sm text-muted">Prototipo Módulo 1 · Sin persistencia</span>

type Estado = 'ACTIVO' | 'INACTIVO' | 'PREPARACIÓN'
interface Modulo { codigo: string; nombre: string; descripcion: string; principal: boolean; menus: number; estado: Estado }
interface Evento { fecha: string; codigo: string; texto: string }

const MENUS = ['Identidad del sistema', 'Identidad de la institución', 'Catálogo de módulos', 'Menús y submenús', 'Personas y cuentas', 'Roles y permisos', 'Asignación de menús', 'Recuperación de cuentas', 'Estados y vigencia', 'Historial de accesos']
const INICIAL: Modulo[] = [{ codigo: 'MOD-01', nombre: 'Administración del sistema', descripcion: 'Identidad institucional, catálogo de módulos, menús, roles, cuentas y auditoría.', principal: true, menus: 10, estado: 'ACTIVO' }]
const HISTORIAL: Evento[] = [{ fecha: '2026-03-01 08:30', codigo: 'MOD-01', texto: 'Activación inicial del módulo' }]
const COLOR: Record<Estado, string> = { ACTIVO: 'bg-success-bg text-on-success-bg', INACTIVO: 'bg-surface-subtle text-muted', 'PREPARACIÓN': 'bg-warning-bg text-on-warning-bg' }

type Ventana = null | 'crear' | 'campo' | 'duplicado' | 'alta' | 'creado' | 'editar' | 'desactivar' | 'desactivado' | 'activar' | 'activado' | 'menus' | 'historial'

const ahora = () => new Date().toISOString().slice(0, 16).replace('T', ' ')

/** Catálogo de módulos: no se elimina ningún módulo; el historial es de solo lectura. */
export default function CatalogoModulos() {
  const [modulos, setModulos] = useState(INICIAL)
  const [historial, setHistorial] = useState(HISTORIAL)
  const [q, setQ] = useState('')
  const [ventana, setVentana] = useState<Ventana>(null)
  const [sel, setSel] = useState<Modulo>(INICIAL[0])
  const [form, setForm] = useState({ codigo: '', nombre: '', descripcion: '' })
  const cerrar = () => setVentana(null)

  const visibles = useMemo(() => {
    const t = q.trim().toLowerCase()
    return modulos.filter(m => !t || m.codigo.toLowerCase().includes(t) || m.nombre.toLowerCase().includes(t))
  }, [modulos, q])

  const registrar = (cod: string, texto: string) => setHistorial(h => [...h, { fecha: ahora(), codigo: cod, texto }])
  const cambiarEstado = (m: Modulo, estado: Estado) => { setModulos(ms => ms.map(x => x.codigo === m.codigo ? { ...x, estado } : x)); registrar(m.codigo, estado === 'ACTIVO' ? 'Activación del módulo' : 'Desactivación del módulo'); setSel({ ...m, estado }) }
  const abrir = (m: Modulo, v: Ventana) => { setSel(m); setForm({ codigo: m.codigo, nombre: m.nombre, descripcion: m.descripcion }); setVentana(v) }

  const validarAlta = () => {
    if (!form.nombre.trim() || !form.codigo.trim()) return setVentana('campo')
    if (modulos.some(m => m.codigo.toLowerCase() === form.codigo.trim().toLowerCase())) return setVentana('duplicado')
    setVentana('alta')
  }
  const confirmarAlta = () => {
    const cod = form.codigo.trim().toUpperCase()
    setModulos(ms => [...ms, { codigo: cod, nombre: form.nombre.trim(), descripcion: form.descripcion.trim() || 'Sin descripción.', principal: false, menus: 0, estado: 'PREPARACIÓN' }])
    registrar(cod, 'Registro en catálogo (en preparación)'); setVentana('creado')
  }

  return (
    <div className="m1d">
      <div className="flex flex-col gap-gutter-lg">
        <header className="flex flex-col gap-gutter-xs">
          <p className="font-label text-label-sm uppercase text-muted">Configuración general</p>
          <h1 className="font-headline text-headline-lg text-primary-deep">Catálogo de módulos</h1>
        </header>
        <div className="flex flex-wrap items-center justify-between gap-gutter-md rounded-md border border-outline bg-surface-card p-gutter-md">
          <div className="relative flex w-full max-w-md items-center">
            <Ico n="search" className="pointer-events-none absolute left-gutter-sm text-[16px] text-muted" />
            <input type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="Buscar por código o nombre de módulo..." aria-label="Buscar módulo"
              className="w-full rounded border border-outline bg-surface-card py-gutter-sm pl-8 pr-gutter-md font-body text-body-md placeholder:text-muted" />
          </div>
          <div className="flex items-center gap-gutter-md">
            <span className="font-body text-body-sm text-muted">No se permite eliminar módulos (conserva historial)</span>
            <button type="button" onClick={() => { setForm({ codigo: '', nombre: '', descripcion: '' }); setVentana('crear') }} className="inline-flex items-center gap-gutter-sm rounded bg-primary px-gutter-md py-gutter-sm font-label text-label-md text-on-primary hover:bg-primary-hover"><Ico n="add" className="text-[18px]" /><span>Registrar módulo</span></button>
            <button type="button" onClick={() => setVentana('historial')} className={BTN_BORDE}>Ver historial</button>
          </div>
        </div>
        <div className="overflow-hidden rounded-md border border-outline bg-surface-card">
          <table className="w-full border-collapse text-left">
            <thead className="border-b border-outline bg-surface-subtle"><tr>
              {['Código', 'Nombre', 'Descripción', 'Módulo principal', 'Menús asociados', 'Estado'].map(h => <th key={h} scope="col" className="px-gutter-lg py-gutter-sm font-label text-label-md text-primary-deep">{h}</th>)}
              <th scope="col" className="px-gutter-lg py-gutter-sm text-right font-label text-label-md text-primary-deep">Acciones</th></tr></thead>
            <tbody className="divide-y divide-outline">
              {visibles.map(m => (
                <tr key={m.codigo}>
                  <td className="px-gutter-lg py-gutter-md font-label text-label-sm text-primary-deep tabular-nums">{m.codigo}</td>
                  <td className="px-gutter-lg py-gutter-md font-label text-label-md text-primary-deep">{m.nombre}</td>
                  <td className="px-gutter-lg py-gutter-md font-body text-body-sm text-muted">{m.descripcion}</td>
                  <td className="px-gutter-lg py-gutter-md font-body text-body-sm text-on-surface-card">{m.principal ? 'Módulo principal' : '—'}</td>
                  <td className="px-gutter-lg py-gutter-md"><button type="button" onClick={() => abrir(m, 'menus')} className="font-label text-label-sm tabular-nums text-primary-deep hover:underline">{m.menus} menús</button></td>
                  <td className="px-gutter-lg py-gutter-md"><span className={'inline-flex rounded-sm px-gutter-sm py-gutter-xs font-label text-label-sm ' + COLOR[m.estado]}>{m.estado}</span></td>
                  <td className="space-x-2 px-gutter-lg py-gutter-md text-right">
                    <button type="button" onClick={() => abrir(m, 'editar')} className="rounded border border-outline px-gutter-sm py-gutter-xs font-label text-label-sm text-primary-deep hover:bg-surface-subtle">Editar</button>
                    {m.estado === 'ACTIVO'
                      ? <button type="button" onClick={() => abrir(m, 'desactivar')} className="rounded border border-outline px-gutter-sm py-gutter-xs font-label text-label-sm text-warning hover:bg-warning-bg">Desactivar</button>
                      : <button type="button" onClick={() => abrir(m, 'activar')} className="rounded border border-outline px-gutter-sm py-gutter-xs font-label text-label-sm text-success hover:bg-success-bg">Activar</button>}
                  </td>
                </tr>))}
              {visibles.length === 0 && (
                <tr><td colSpan={7} className="bg-surface px-gutter-lg py-gutter-xl text-center">
                  <Ico n="search_off" className="mx-auto text-[28px] text-muted" />
                  <p className="mt-gutter-xs font-label text-label-md text-primary-deep">No se encontraron módulos para "{q}"</p>
                  <p className="mt-gutter-xs font-body text-body-sm text-muted">Verifica el código o nombre del módulo, o registra uno nuevo en el catálogo.</p>
                  <div className="mt-gutter-sm flex justify-center gap-gutter-sm"><button type="button" onClick={() => { setForm({ codigo: '', nombre: '', descripcion: '' }); setVentana('crear') }} className={BTN_BORDE}>Registrar módulo</button><button type="button" onClick={() => setQ('')} className={BTN_ORO}>Limpiar</button></div>
                </td></tr>)}
              {!q && <tr><td colSpan={7} className="bg-surface px-gutter-lg py-gutter-xl text-center"><p className="font-label text-label-md text-primary-deep">Catálogo restante pendiente de incorporación</p><p className="mt-gutter-xs font-body text-body-sm text-muted">Sin otros módulos habilitados en esta etapa. Alcance exclusivo: Módulo 1.</p></td></tr>}
            </tbody>
          </table>
        </div>
        <footer className="mt-auto flex flex-wrap items-center gap-gutter-md border-t border-outline pt-gutter-md font-body text-body-sm text-muted"><span>I.E. Mariscal Castilla · Sistema de Gestión de Matrículas y Asistencias</span><span>·</span><span>Versión 1.0.0 · 2026</span></footer>
      </div>

      {ventana === 'crear' && (
        <Modal title="Registrar nuevo módulo" size="max-w-xl" onClose={cerrar} footer={<>{PROTO}<button type="button" onClick={cerrar} className={BTN_BORDE}>Cancelar</button><button type="button" onClick={validarAlta} className={BTN_ORO}>Guardar módulo</button></>}>
          <div className="flex flex-col gap-gutter-sm"><label htmlFor="cm-cod" className={ROT}>Código de módulo *</label><input id="cm-cod" value={form.codigo} onChange={e => setForm(f => ({ ...f, codigo: e.target.value }))} placeholder="MOD-04" className={INPUT + ' font-mono'} /></div>
          <div className="flex flex-col gap-gutter-sm"><label htmlFor="cm-nom" className={ROT}>Nombre *</label><input id="cm-nom" value={form.nombre} onChange={e => setForm(f => ({ ...f, nombre: e.target.value }))} className={INPUT} /></div>
          <div className="flex flex-col gap-gutter-sm"><label htmlFor="cm-desc" className={ROT}>Descripción funcional</label><textarea id="cm-desc" rows={3} value={form.descripcion} onChange={e => setForm(f => ({ ...f, descripcion: e.target.value }))} className={AREA} /></div>
          <p className="font-body text-body-sm text-muted">Nota de prototipo: en esta etapa solo el Módulo 1 está habilitado en producción.</p>
        </Modal>
      )}
      {ventana === 'campo' && (
        <Modal title="Error: campo obligatorio faltante" size="max-w-xl" onClose={() => setVentana('crear')} footer={<><button type="button" onClick={cerrar} className={BTN_BORDE + ' mr-auto'}>Cerrar</button><button type="button" onClick={() => setVentana('crear')} className={BTN_ORO}>Corregir</button></>}>
          <div className="flex items-start gap-gutter-md rounded border border-error bg-error-bg p-gutter-md text-on-error-bg"><Ico n="error" className="mt-0.5 text-[18px]" /><p className="font-body text-body-md">El código y el nombre del módulo son obligatorios para completar el registro.</p></div>
        </Modal>
      )}
      {ventana === 'duplicado' && (
        <Modal title="Error: código de módulo duplicado" size="max-w-xl" onClose={() => setVentana('crear')} footer={<><button type="button" onClick={cerrar} className={BTN_BORDE + ' mr-auto'}>Cerrar</button><button type="button" onClick={() => setVentana('crear')} className={BTN_ORO}>Corregir código</button></>}>
          <div className="flex items-start gap-gutter-md rounded border border-error bg-error-bg p-gutter-md text-on-error-bg"><Ico n="error" className="mt-0.5 text-[18px]" /><p className="font-body text-body-md">El código <strong className="font-mono">{form.codigo.trim().toUpperCase()}</strong> ya está asignado a "{modulos.find(m => m.codigo.toLowerCase() === form.codigo.trim().toLowerCase())?.nombre}". Ingrese un identificador único.</p></div>
        </Modal>
      )}
      {ventana === 'alta' && (
        <Modal title="Confirmar alta de módulo" size="max-w-xl" onClose={() => setVentana('crear')} footer={<><button type="button" onClick={() => setVentana('crear')} className={BTN_BORDE}>Cancelar</button><button type="button" onClick={confirmarAlta} className={BTN_ORO}>Confirmar alta</button></>}>
          <div className="flex items-start gap-gutter-md rounded border border-info bg-info-bg p-gutter-md text-on-info-bg"><Ico n="add_box" className="mt-0.5 text-[18px]" /><p className="font-body text-body-md">¿Confirma registrar <strong>{form.codigo.trim().toUpperCase()} · {form.nombre.trim()}</strong> en estado PREPARACIÓN?</p></div>
        </Modal>
      )}
      {ventana === 'creado' && (
        <Modal title="Módulo creado (simulación)" size="max-w-xl" onClose={cerrar} footer={<>{PROTO}<button type="button" onClick={cerrar} className={BTN_ORO}>Volver a Catálogo</button></>}>
          <div className="flex items-start gap-gutter-md rounded border border-success bg-success-bg p-gutter-md text-on-success-bg"><Ico n="check_circle" className="mt-0.5 text-[18px]" /><p className="font-body text-body-md">El módulo {form.codigo.trim().toUpperCase()} se registró en el prototipo sin persistencia real.</p></div>
        </Modal>
      )}
      {ventana === 'editar' && (
        <Modal title={`Editar módulo ${sel.codigo}`} size="max-w-xl" onClose={cerrar} footer={<>{PROTO}<button type="button" onClick={cerrar} className={BTN_BORDE}>Cancelar</button>
          <button type="button" onClick={() => { if (!form.nombre.trim()) return; setModulos(ms => ms.map(m => m.codigo === sel.codigo ? { ...m, nombre: form.nombre.trim(), descripcion: form.descripcion.trim() } : m)); registrar(sel.codigo, 'Edición de nombre y descripción'); cerrar() }} className={BTN_ORO}>Guardar cambios</button></>}>
          <div className="flex flex-col gap-gutter-sm"><label htmlFor="ce-cod" className={ROT}>Código de módulo (solo lectura)</label><input id="ce-cod" value={sel.codigo} disabled className={INPUT + ' bg-surface-subtle font-mono text-muted'} /></div>
          <div className="flex flex-col gap-gutter-sm"><label htmlFor="ce-nom" className={ROT}>Nombre *</label><input id="ce-nom" value={form.nombre} onChange={e => setForm(f => ({ ...f, nombre: e.target.value }))} className={INPUT} /></div>
          <div className="flex flex-col gap-gutter-sm"><label htmlFor="ce-desc" className={ROT}>Descripción</label><textarea id="ce-desc" rows={3} value={form.descripcion} onChange={e => setForm(f => ({ ...f, descripcion: e.target.value }))} className={AREA} /></div>
        </Modal>
      )}
      {ventana === 'desactivar' && (
        <Modal title="Confirmar desactivación de módulo" size="max-w-xl" onClose={cerrar} footer={<>{PROTO}<button type="button" onClick={cerrar} className={BTN_BORDE}>Cancelar</button><button type="button" onClick={() => { cambiarEstado(sel, 'INACTIVO'); setVentana('desactivado') }} className={BTN_ORO}>Desactivar</button></>}>
          <p className="font-body text-body-md text-on-surface">¿Deseas desactivar temporalmente el módulo <strong>{sel.codigo} · {sel.nombre}</strong>?</p>
          <div className="flex items-start gap-gutter-md rounded border border-warning bg-warning-bg p-gutter-md text-on-warning-bg"><Ico n="warning" className="mt-0.5 text-[18px]" /><div className="font-body text-body-md"><p className="font-label text-label-md">Impacto de la desactivación:</p><p>Los {sel.menus} menús asociados y sus accesos dejarán de mostrarse en la navegación. El módulo no se elimina y conserva su historial en auditoría.</p></div></div>
        </Modal>
      )}
      {ventana === 'desactivado' && (
        <Modal title="Módulo desactivado (simulación)" size="max-w-xl" onClose={cerrar} footer={<>{PROTO}<button type="button" onClick={cerrar} className={BTN_ORO}>Volver a Catálogo</button></>}>
          <div className="flex items-start gap-gutter-md rounded border border-success bg-success-bg p-gutter-md text-on-success-bg"><Ico n="check_circle" className="mt-0.5 text-[18px]" /><p className="font-body text-body-md">El módulo {sel.codigo} fue desactivado en el prototipo sin persistencia real.</p></div>
        </Modal>
      )}
      {ventana === 'activar' && (
        <Modal title="Confirmar activación de módulo" size="max-w-xl" onClose={cerrar} footer={<>{PROTO}<button type="button" onClick={cerrar} className={BTN_BORDE}>Cancelar</button><button type="button" onClick={() => { cambiarEstado(sel, 'ACTIVO'); setVentana('activado') }} className={BTN_ORO}>Activar módulo</button></>}>
          <div className="flex items-start gap-gutter-md rounded border border-info bg-info-bg p-gutter-md text-on-info-bg"><Ico n="power_settings_new" className="mt-0.5 text-[18px]" /><p className="font-body text-body-md">Al activar <strong>{sel.codigo} · {sel.nombre}</strong>, sus menús quedarán disponibles para asignación en roles y cuentas.</p></div>
        </Modal>
      )}
      {ventana === 'activado' && (
        <Modal title="Módulo activado en prototipo" size="max-w-xl" onClose={cerrar} footer={<>{PROTO}<button type="button" onClick={cerrar} className={BTN_ORO}>Volver al catálogo</button></>}>
          <div className="flex items-start gap-gutter-md rounded border border-success bg-success-bg p-gutter-md text-on-success-bg"><Ico n="check_circle" className="mt-0.5 text-[18px]" /><div className="font-body text-body-md"><p className="font-label text-label-md">{sel.codigo} · {sel.nombre} activado</p><p>Simulación visual completada. Prototipo sin persistencia real en servidor.</p></div></div>
        </Modal>
      )}
      {ventana === 'menus' && (
        <Modal title="Detalle de menús asociados al módulo" size="max-w-xl" onClose={cerrar} footer={<><button type="button" onClick={cerrar} className={BTN_BORDE + ' mr-auto'}>Cerrar</button><button type="button" onClick={() => { window.location.hash = 'menus' }} className={BTN_ORO}>Ir a Menús</button></>}>
          <div className="flex items-center justify-between rounded border border-outline bg-surface p-gutter-md"><div><p className="font-body text-body-sm text-muted">Módulo seleccionado</p><p className="font-label text-label-md text-primary-deep">{sel.codigo} · {sel.nombre}</p></div><span className={'rounded-sm px-gutter-sm py-gutter-xs font-label text-label-sm ' + COLOR[sel.estado]}>{sel.estado}</span></div>
          <ul className="divide-y divide-outline rounded border border-outline">
            {MENUS.slice(0, sel.menus).map((m, i) => <li key={m} className="flex items-center justify-between px-gutter-md py-gutter-sm font-body text-body-sm text-primary-deep"><span>{m}</span><span className="font-mono text-mono-sm text-muted">MNU-{String(i + 1).padStart(2, '0')}</span></li>)}
            {sel.menus === 0 && <li className="px-gutter-md py-gutter-sm font-body text-body-sm text-muted">Sin menús asociados todavía.</li>}
          </ul>
        </Modal>
      )}
      {ventana === 'historial' && (
        <Modal title="Historial inmutable de cambios del catálogo" size="max-w-xl" onClose={cerrar} footer={<>{PROTO}<span className="font-label text-label-sm text-muted">Solo lectura</span><button type="button" onClick={cerrar} className={BTN_ORO}>Cerrar</button></>}>
          <div className="flex items-start gap-gutter-md rounded border border-info bg-info-bg p-gutter-md text-on-info-bg"><Ico n="lock" className="mt-0.5 text-[18px]" /><p className="font-body text-body-md">Registro de solo lectura. No existen acciones para modificar o borrar eventos históricos.</p></div>
          <table className="w-full border-collapse text-left"><thead className="border-b border-outline"><tr>{['Fecha', 'Módulo', 'Acción'].map(h => <th key={h} className="py-gutter-xs font-label text-label-sm text-primary-deep">{h}</th>)}</tr></thead>
            <tbody className="divide-y divide-outline">{[...historial].reverse().map((e, i) => <tr key={i}><td className="py-gutter-sm font-mono text-mono-sm text-muted">{e.fecha}</td><td className="py-gutter-sm font-label text-label-sm text-primary-deep">{e.codigo}</td><td className="py-gutter-sm font-body text-body-sm">{e.texto}</td></tr>)}</tbody></table>
        </Modal>
      )}
    </div>
  )
}
