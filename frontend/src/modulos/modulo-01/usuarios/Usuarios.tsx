import { useEffect, useState } from 'react'
import { Ico, Modal } from './kit'
import '../acceso/diseno.css'

const BTN_ORO = 'inline-flex h-10 items-center rounded bg-accent-gold px-gutter-lg font-label text-[13px] font-semibold leading-5 text-primary-deep hover:opacity-95'
const BTN_BORDE = 'inline-flex h-10 items-center rounded border border-outline bg-surface-card px-gutter-lg font-label text-[13px] leading-5 text-primary-deep hover:bg-surface-subtle'
const BTN_FILA = 'inline-flex items-center whitespace-nowrap rounded border border-outline px-gutter-sm py-gutter-xs font-label text-label-sm text-primary-deep hover:bg-surface-subtle'
const INPUT = 'h-10 w-full rounded border border-outline bg-surface-card px-gutter-md font-body text-[14px] leading-6'
const ROT = 'font-label text-[12px] leading-4 text-primary-deep'
const PROTO = <span className="mr-auto font-mono text-mono-sm text-muted">Prototipo · Los datos no se persisten</span>

type Estado = 'ACTIVA' | 'PENDIENTE' | 'BLOQUEADA' | 'INACTIVA' | 'SUSPENDIDA'
interface Cuenta { doc: string; tipo: string; nombre: string; cargo: string; correo: string; recup: string; tel: string; usuario: string; rol: string; estado: Estado; desde: string; hasta: string }
const ROLES = ['ROL-01 · Administrador', 'ROL-02 · Dirección', 'ROL-03 · Subdirección']
const CUENTAS0: Cuenta[] = [
  { doc: 'DEMO-001', tipo: 'DNI', nombre: 'Usuario Demo Admin', cargo: 'Administrador TI', correo: 'demo.admin@example.test', recup: 'carlos.quispe.alt@ejemplo.pe', tel: '984 512 309', usuario: 'demo.admin', rol: 'Administrador TI', estado: 'ACTIVA', desde: '2026-01-05', hasta: '2027-12-31' },
  { doc: 'DEMO-002', tipo: 'DNI', nombre: 'Usuario Demo Dirección', cargo: 'Dirección', correo: 'demo.direccion@example.test', recup: 'direccion.alt@ejemplo.pe', tel: '984 000 221', usuario: 'demo.direccion', rol: 'Dirección', estado: 'ACTIVA', desde: '2026-01-05', hasta: '2027-12-31' },
  { doc: 'DEMO-003', tipo: 'DNI', nombre: 'Usuario Demo Docente', cargo: 'Docente', correo: 'demo.docente@example.test', recup: 'docente.alt@ejemplo.pe', tel: '984 000 332', usuario: 'demo.docente', rol: 'Docente', estado: 'PENDIENTE', desde: '', hasta: '' },
  { doc: 'DEMO-004', tipo: 'DNI', nombre: 'Usuario Demo Auxiliar', cargo: 'Auxiliar', correo: 'demo.auxiliar@example.test', recup: 'auxiliar.alt@ejemplo.pe', tel: '984 000 443', usuario: 'demo.auxiliar', rol: 'Secretaría', estado: 'BLOQUEADA', desde: '2026-02-01', hasta: '2026-12-31' },
  { doc: 'DEMO-005', tipo: 'DNI', nombre: 'Usuario Demo Operador', cargo: 'Operador', correo: 'demo.operador@example.test', recup: 'operador.alt@ejemplo.pe', tel: '984 000 554', usuario: 'demo.operador', rol: '—', estado: 'INACTIVA', desde: '', hasta: '' },
  { doc: 'DEMO-006', tipo: 'DNI', nombre: 'Usuario Demo Auditoría', cargo: 'Auditoría interna', correo: 'demo.auditoria@example.test', recup: 'auditoria.alt@ejemplo.pe', tel: '984 000 665', usuario: 'demo.auditoria', rol: 'Auditoría interna', estado: 'SUSPENDIDA', desde: '2026-02-01', hasta: '2026-12-31' },
]
const COLOR: Record<Estado, string> = { ACTIVA: 'bg-success-bg text-on-success-bg', PENDIENTE: 'bg-warning-bg text-on-warning-bg', BLOQUEADA: 'bg-error-bg text-on-error-bg', INACTIVA: 'bg-surface-subtle text-on-surface-subtle', SUSPENDIDA: 'bg-warning-bg text-on-warning-bg' }
const fmt = (d: string) => d ? d.split('-').reverse().join('/') : '—'
const TIPOS: Record<string, string> = { DNI: 'DNI', CE: 'Carné de extranjería', PAS: 'Pasaporte' }

type V = null | 'buscar' | 'encontrada' | 'alta' | 'duplicado' | 'editar' | 'doc' | 'rol' | 'credencial' | 'creada' | 'ficha' | 'recup' | 'correo-dup' | 'pend' | 'bloq' | 'restaurar' | 'historial'

/** Personas y cuentas: verificar documento, reutilizar o registrar persona, asignar rol y vigencia, emitir credencial. */
export function Usuarios() {
  const [cuentas, setCuentas] = useState<Cuenta[]>(CUENTAS0)
  const [filtro, setFiltro] = useState('ALL')
  const [tipo, setTipo] = useState('DNI')
  const [num, setNum] = useState('')
  const [aviso, setAviso] = useState('')
  const [v, setV] = useState<V>(null)
  const [act, setAct] = useState<Cuenta | null>(null)
  const [alta, setAlta] = useState({ nombre: '', correo: '', tel: '', cargo: '' })
  const [ed, setEd] = useState({ nombre: '', tel: '', cargo: '', correo: '', recup: '' })
  const [asig, setAsig] = useState({ rol: ROLES[2], estado: 'ACTIVA', desde: '2026-12-16', hasta: '2027-12-31' })
  const [err, setErr] = useState('')

  useEffect(() => { if (location.hash === '#usuarios/nuevo') setV('buscar') }, [])
  const cerrar = () => { setV(null); setErr('') }
  const lista = cuentas.filter(c => filtro === 'ALL' || c.estado === filtro)

  const buscar = () => {
    const n = num.trim().toUpperCase()
    if (!n) return setErr('Ingresa el número de documento para verificar.')
    const c = cuentas.find(x => x.doc.toUpperCase() === n && x.tipo === tipo)
    setErr('')
    if (!c) { setAlta({ nombre: '', correo: '', tel: '', cargo: '' }); return setV('alta') }
    setAct(c); setV(c.estado === 'INACTIVA' || c.estado === 'PENDIENTE' ? 'encontrada' : 'duplicado')
  }
  const abrirEditar = (c: Cuenta) => { setAct(c); setEd({ nombre: c.nombre, tel: c.tel, cargo: c.cargo, correo: c.correo, recup: c.recup }); setErr(''); setV(c.estado === 'BLOQUEADA' ? 'bloq' : 'editar') }
  const guardarEd = () => {
    if (!act) return
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(ed.correo)) return setErr('Ingresa un correo institucional válido.')
    if (cuentas.some(c => c.doc !== act.doc && c.correo.toLowerCase() === ed.correo.toLowerCase())) return setV('correo-dup')
    setCuentas(cs => cs.map(c => c.doc === act.doc ? { ...c, ...ed } : c)); setAviso(`Datos de ${act.usuario} actualizados en pantalla.`); cerrar()
  }
  const abrirAsignar = (c: Cuenta) => { setAct(c); setAsig({ rol: ROLES[2], estado: 'ACTIVA', desde: '2026-12-16', hasta: '2027-12-31' }); setErr(''); setV('rol') }
  const emitir = () => {
    if (asig.hasta < asig.desde) return setErr('La fecha de fin de vigencia es anterior a la de inicio.')
    setErr(''); setV('credencial')
  }
  const confirmarCuenta = () => {
    if (!act) return
    setCuentas(cs => cs.map(c => c.doc === act.doc ? { ...c, rol: asig.rol.split(' · ')[1], estado: asig.estado === 'ACTIVA' ? 'ACTIVA' : asig.estado === 'SUSPENDIDA' ? 'SUSPENDIDA' : 'PENDIENTE', desde: asig.desde, hasta: asig.hasta } : c)); setV('creada')
  }
  const registrarPersona = () => {
    if (alta.nombre.trim().length < 5) return setErr('Ingresa nombres y apellidos completos.')
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(alta.correo)) return setErr('Ingresa un correo institucional válido.')
    if (cuentas.some(c => c.correo.toLowerCase() === alta.correo.toLowerCase())) return setV('correo-dup')
    const usuario = alta.correo.split('@')[0]
    const nueva: Cuenta = { doc: num.trim().toUpperCase(), tipo, nombre: alta.nombre.trim(), cargo: alta.cargo.trim() || 'Sin cargo', correo: alta.correo.trim(), recup: '', tel: alta.tel, usuario, rol: '—', estado: 'PENDIENTE', desde: '', hasta: '' }
    setCuentas(cs => [...cs, nueva]); setAct(nueva); setErr(''); abrirAsignar(nueva)
  }
  const accionFila = (c: Cuenta) => c.estado === 'PENDIENTE' ? <button type="button" onClick={() => { setAct(c); setV('pend') }} className={BTN_FILA}>Activar</button>
    : c.estado === 'INACTIVA' ? <button type="button" onClick={() => { setAct(c); setV('restaurar') }} className={BTN_FILA}>Restaurar</button>
      : <button type="button" onClick={() => abrirAsignar(c)} className={BTN_FILA + ' border-turquoise bg-success-bg/60 text-on-success-bg hover:bg-success-bg'}>Administrar accesos</button>

  return (
    <div className="m1d">
      <div className="flex flex-col gap-gutter-lg">
        <header className="flex flex-col"><span className="font-label text-label-sm uppercase text-muted">Gestión de accesos</span><h1 className="font-headline text-headline-lg text-primary-deep">Personas y cuentas</h1></header>
        <section className="flex flex-wrap items-end justify-between gap-gutter-md rounded-md border border-outline bg-surface-card p-gutter-md">
          <div className="flex flex-wrap items-end gap-gutter-md">
            <label className="flex flex-col gap-gutter-xs"><span className="font-label text-label-sm text-primary-deep">Tipo documento</span>
              <select value={tipo} onChange={e => setTipo(e.target.value)} className="rounded border border-outline px-gutter-md py-gutter-sm font-body text-body-md">{Object.entries(TIPOS).map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></label>
            <label className="flex flex-col gap-gutter-xs"><span className="font-label text-label-sm text-primary-deep">Número de documento</span>
              <input value={num} onChange={e => { setNum(e.target.value); setErr('') }} placeholder="Buscar antes de crear (ej. DEMO-001)" className="w-64 rounded border border-outline px-gutter-md py-gutter-sm font-body text-body-sm" /></label>
            <button type="button" onClick={buscar} className="rounded bg-primary px-gutter-md py-gutter-sm font-label text-label-md text-on-primary hover:bg-primary-hover">Verificar y crear / reutilizar</button>
          </div>
          <select aria-label="Filtrar por estado" value={filtro} onChange={e => setFiltro(e.target.value)} className="rounded border border-outline px-gutter-md py-gutter-sm font-body text-body-sm">
            <option value="ALL">Todos los estados</option>{(['ACTIVA', 'PENDIENTE', 'BLOQUEADA', 'INACTIVA', 'SUSPENDIDA'] as Estado[]).map(e => <option key={e}>{e}</option>)}</select>
        </section>
        {err && v === null && <div role="status" className="rounded border border-warning bg-warning-bg px-gutter-lg py-gutter-sm font-body text-body-sm text-on-warning-bg">{err}</div>}
        {aviso && <div role="status" className="rounded border border-success bg-success-bg px-gutter-lg py-gutter-sm font-label text-label-md text-on-success-bg">{aviso}</div>}
        <div className="overflow-x-auto rounded-md border border-outline bg-surface-card">
          <table className="w-full min-w-[1040px] border-collapse text-left">
            <thead className="border-b border-outline bg-surface-subtle"><tr>{['Documento', 'Persona y cargo', 'Usuario', 'Rol activo', 'Clave temporal', 'Estado'].map(h => <th key={h} scope="col" className="whitespace-nowrap px-gutter-md py-gutter-sm font-label text-label-md text-primary-deep">{h}</th>)}<th scope="col" className="whitespace-nowrap px-gutter-md py-gutter-sm text-right font-label text-label-md text-primary-deep">Acciones</th></tr></thead>
            <tbody className="divide-y divide-outline">
              {lista.map(c => (<tr key={c.doc}>
                <td className="whitespace-nowrap px-gutter-md py-gutter-md font-body text-body-sm tabular-nums text-primary-deep">{c.doc}</td>
                <td className="px-gutter-md py-gutter-md"><button type="button" onClick={() => { setAct(c); setV('ficha') }} className="text-left font-label text-label-md text-primary-deep hover:underline">{c.nombre}</button><p className="font-body text-body-sm text-muted">{c.cargo} · {c.correo}</p></td>
                <td className="whitespace-nowrap px-gutter-md py-gutter-md font-body text-body-sm text-primary-deep">{c.usuario}</td>
                <td className="whitespace-nowrap px-gutter-md py-gutter-md font-body text-body-sm text-on-surface-card">{c.rol}</td>
                <td className="whitespace-nowrap px-gutter-md py-gutter-md font-body text-body-sm text-muted">Oculta (emisión única)</td>
                <td className="whitespace-nowrap px-gutter-md py-gutter-md"><span className={'inline-flex rounded-sm px-gutter-sm py-gutter-xs font-label text-label-sm ' + COLOR[c.estado]}>{c.estado}</span></td>
                <td className="whitespace-nowrap px-gutter-md py-gutter-md text-right"><div className="inline-flex items-center justify-end gap-1.5">
                  <button type="button" onClick={() => abrirEditar(c)} className={BTN_FILA}>Editar</button>
                  <button type="button" onClick={() => { setAct(c); setV('historial') }} className={BTN_FILA}>Historial</button>
                  {accionFila(c)}</div></td>
              </tr>))}
              {!lista.length && <tr><td colSpan={7} className="px-gutter-lg py-gutter-xl text-center font-body text-body-sm text-muted">Sin resultados para este estado.</td></tr>}
            </tbody>
          </table>
        </div>
        <footer className="mt-auto flex flex-wrap items-center gap-gutter-md border-t border-outline pt-gutter-md font-body text-body-sm text-muted"><span>I.E. Mariscal Castilla · Sistema de Gestión de Matrículas y Asistencias</span><span>·</span><span>Versión 1.0.0 · 2026</span></footer>
      </div>

      {v === 'buscar' && (
        <Modal title="Verificación previa por documento" size="max-w-xl" onClose={cerrar} footer={<>{PROTO}<button type="button" onClick={cerrar} className={BTN_BORDE}>Cancelar</button><button type="button" onClick={() => { cerrar(); buscar() }} className={BTN_ORO}>Buscar</button></>}>
          <p className="font-body text-body-sm text-muted">Se valida antes de registrar para evitar duplicados en el catálogo de personas y cuentas.</p>
          <div className="flex flex-col gap-gutter-sm"><label htmlFor="b-tip" className={ROT}>Tipo de documento</label><select id="b-tip" value={tipo} onChange={e => setTipo(e.target.value)} className={INPUT}>{Object.entries(TIPOS).map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></div>
          <div className="flex flex-col gap-gutter-sm"><label htmlFor="b-num" className={ROT}>Número</label><input id="b-num" value={num} onChange={e => setNum(e.target.value)} className={INPUT} /></div>
        </Modal>)}
      {v === 'encontrada' && act && (
        <Modal title="Persona encontrada · Reutilizar registro" size="max-w-xl" onClose={cerrar} footer={<>{PROTO}<button type="button" onClick={cerrar} className={BTN_BORDE}>Cancelar</button><button type="button" onClick={() => abrirAsignar(act)} className={BTN_ORO}>Reutilizar persona</button></>}>
          <dl className="grid grid-cols-[auto_1fr] gap-x-gutter-md gap-y-gutter-xs font-body text-body-sm"><dt className="text-muted">Persona localizada:</dt><dd>{act.nombre}</dd><dt className="text-muted">Documento:</dt><dd>{act.doc}</dd><dt className="text-muted">Cargo:</dt><dd>{act.cargo}</dd><dt className="text-muted">Correo:</dt><dd>{act.correo}</dd></dl>
          <p className="flex items-center gap-gutter-xs font-body text-body-sm text-muted"><Ico n="lock" className="text-[14px]" />El tipo y número de documento no son editables en este flujo para preservar la unicidad del registro.</p>
        </Modal>)}
      {v === 'alta' && (
        <Modal title="Persona no registrada · Alta nueva" size="max-w-xl" onClose={cerrar} footer={<>{PROTO}<button type="button" onClick={cerrar} className={BTN_BORDE}>Cancelar</button><button type="button" onClick={registrarPersona} className={BTN_ORO}>Registrar persona</button></>}>
          <div className="flex flex-col gap-gutter-sm"><label className={ROT}>Documento (bloqueado tras validar)</label><input readOnly value={`${tipo} ${num.trim().toUpperCase()}`} className={INPUT + ' bg-surface-subtle'} /></div>
          <div className="flex flex-col gap-gutter-sm"><label htmlFor="a-nom" className={ROT}>Nombre completo</label><input id="a-nom" value={alta.nombre} onChange={e => setAlta(a => ({ ...a, nombre: e.target.value }))} placeholder="Nombres y apellidos" className={INPUT} /></div>
          <div className="flex flex-col gap-gutter-sm"><label htmlFor="a-cor" className={ROT}>Correo institucional</label><input id="a-cor" value={alta.correo} onChange={e => setAlta(a => ({ ...a, correo: e.target.value }))} placeholder="demo.usuario@example.test" className={INPUT} /></div>
          <div className="grid grid-cols-2 gap-gutter-md"><div className="flex flex-col gap-gutter-sm"><label htmlFor="a-tel" className={ROT}>Teléfono</label><input id="a-tel" value={alta.tel} onChange={e => setAlta(a => ({ ...a, tel: e.target.value }))} placeholder="Ej. 964 123 456" className={INPUT} /></div>
            <div className="flex flex-col gap-gutter-sm"><label htmlFor="a-car" className={ROT}>Cargo institucional</label><input id="a-car" value={alta.cargo} onChange={e => setAlta(a => ({ ...a, cargo: e.target.value }))} placeholder="Ej. Auxiliar administrativo" className={INPUT} /></div></div>
          {err && <p role="alert" className="font-body text-body-sm text-error">{err}</p>}
        </Modal>)}
      {v === 'duplicado' && act && (
        <Modal title="No se puede crear una cuenta duplicada" size="max-w-xl" onClose={cerrar} footer={<>{PROTO}<button type="button" onClick={cerrar} className={BTN_BORDE}>Volver a corregir</button><button type="button" onClick={() => abrirAsignar(act)} className={BTN_ORO}>Reutilizar cuenta</button></>}>
          <div className="flex items-start gap-gutter-md rounded border border-error bg-error-bg p-gutter-md text-on-error-bg"><Ico n="block" className="mt-0.5 text-[18px]" /><p className="font-body text-body-md">El documento consultado ya se encuentra vinculado a una persona y cuenta institucional en el sistema.</p></div>
          <dl className="grid grid-cols-[auto_1fr] gap-x-gutter-md gap-y-gutter-xs font-body text-body-sm"><dt className="text-muted">Documento</dt><dd>{act.doc}</dd><dt className="text-muted">Persona</dt><dd>{act.nombre}</dd><dt className="text-muted">Cuenta existente</dt><dd>{act.usuario}</dd><dt className="text-muted">Rol y estado</dt><dd>{act.rol} · {act.estado}</dd></dl>
        </Modal>)}
      {v === 'editar' && act && (
        <Modal title={`Editar datos de persona · ${act.usuario}`} size="max-w-xl" onClose={cerrar} footer={<>{PROTO}<button type="button" onClick={cerrar} className={BTN_BORDE}>Cancelar</button><button type="button" onClick={guardarEd} className={BTN_ORO}>Guardar</button></>}>
          <div className="grid grid-cols-2 gap-gutter-md"><div className="flex flex-col gap-gutter-sm"><label className={ROT}>Tipo de documento (bloqueado)</label><input readOnly value={act.tipo} className={INPUT + ' bg-surface-subtle'} /></div><div className="flex flex-col gap-gutter-sm"><label className={ROT}>Número de documento (bloqueado)</label><input readOnly value={act.doc} className={INPUT + ' bg-surface-subtle'} /></div></div>
          <button type="button" onClick={() => setV('doc')} className="self-start font-label text-label-sm text-primary hover:underline">¿Por qué no puedo editar el documento?</button>
          <div className="flex flex-col gap-gutter-sm"><label htmlFor="e-nom" className={ROT}>Nombres y apellidos</label><input id="e-nom" value={ed.nombre} onChange={e => setEd(x => ({ ...x, nombre: e.target.value }))} className={INPUT} /></div>
          <div className="grid grid-cols-2 gap-gutter-md"><div className="flex flex-col gap-gutter-sm"><label htmlFor="e-tel" className={ROT}>Teléfono de contacto</label><input id="e-tel" value={ed.tel} onChange={e => setEd(x => ({ ...x, tel: e.target.value }))} className={INPUT} /></div><div className="flex flex-col gap-gutter-sm"><label htmlFor="e-car" className={ROT}>Cargo institucional</label><input id="e-car" value={ed.cargo} onChange={e => setEd(x => ({ ...x, cargo: e.target.value }))} className={INPUT} /></div></div>
          <div className="flex flex-col gap-gutter-sm"><label htmlFor="e-cor" className={ROT}>Correo institucional</label><input id="e-cor" value={ed.correo} onChange={e => { setEd(x => ({ ...x, correo: e.target.value })); setErr('') }} className={INPUT} /></div>
          <div className="flex flex-col gap-gutter-sm"><label htmlFor="e-rec" className={ROT}>Correo de recuperación</label><input id="e-rec" value={ed.recup} onChange={e => setEd(x => ({ ...x, recup: e.target.value }))} className={INPUT} /></div>
          {err && <p role="alert" className="font-body text-body-sm text-error">{err}</p>}
        </Modal>)}
      {v === 'doc' && act && (
        <Modal title="Edición de documento bloqueada" size="max-w-xl" onClose={() => setV('editar')} footer={<><button type="button" onClick={cerrar} className={BTN_BORDE + ' mr-auto'}>Cerrar</button><button type="button" onClick={() => setV('editar')} className={BTN_ORO}>Editar otros datos</button></>}>
          <div className="flex items-start gap-gutter-md rounded border border-info bg-info-bg p-gutter-md text-on-info-bg"><Ico n="lock" className="mt-0.5 text-[18px]" /><p className="font-body text-body-md">El tipo y número de documento no se pueden modificar tras la validación inicial para garantizar la unicidad de persona.</p></div>
          <div className="flex flex-col gap-gutter-sm"><label className={ROT}>Documento validado (bloqueado)</label><input readOnly value={`${act.tipo} · ${act.doc}`} className={INPUT + ' bg-surface-subtle'} /></div>
        </Modal>)}
      {v === 'bloq' && act && (
        <Modal title="Cuenta bloqueada — documento no editable" size="max-w-xl" onClose={cerrar} footer={<><button type="button" onClick={cerrar} className={BTN_BORDE + ' mr-auto'}>Cerrar</button><button type="button" onClick={() => { cerrar(); location.hash = '#cuentas' }} className={BTN_ORO}>Gestionar desbloqueo</button></>}>
          <div className="flex items-start gap-gutter-md rounded border border-error bg-error-bg p-gutter-md text-on-error-bg"><Ico n="block" className="mt-0.5 text-[18px]" /><p className="font-body text-body-md">La cuenta {act.usuario} está BLOQUEADA. Puede consultar su ficha o gestionar el desbloqueo en Auditoría, pero el documento permanece inalterable.</p></div>
        </Modal>)}
      {v === 'rol' && act && (
        <Modal title="Asignar rol y vigencia de cuenta" size="max-w-xl" onClose={cerrar} footer={<>{PROTO}<button type="button" onClick={cerrar} className={BTN_BORDE}>Cancelar</button><button type="button" onClick={emitir} className={BTN_ORO}>Emitir credencial</button></>}>
          <div className="rounded border border-outline bg-surface p-gutter-md font-body text-body-sm"><p className="font-label text-label-sm text-muted">Persona y cuenta seleccionada</p><p className="font-label text-label-md text-primary-deep">{act.nombre} · {act.usuario} ({act.doc})</p></div>
          <div className="grid grid-cols-2 gap-gutter-md"><div className="flex flex-col gap-gutter-sm"><label htmlFor="s-rol" className={ROT}>Rol en Módulo 1</label><select id="s-rol" value={asig.rol} onChange={e => setAsig(a => ({ ...a, rol: e.target.value }))} className={INPUT}>{ROLES.map(r => <option key={r}>{r}</option>)}</select></div>
            <div className="flex flex-col gap-gutter-sm"><label htmlFor="s-est" className={ROT}>Estado válido de cuenta</label><select id="s-est" value={asig.estado} onChange={e => setAsig(a => ({ ...a, estado: e.target.value }))} className={INPUT}><option value="ACTIVA">ACTIVA</option><option value="PENDIENTE">PENDIENTE DE ACTIVACIÓN</option><option value="SUSPENDIDA">SUSPENDIDA</option></select></div></div>
          <div className="grid grid-cols-2 gap-gutter-md"><div className="flex flex-col gap-gutter-sm"><label htmlFor="s-des" className={ROT}>Inicio de vigencia</label><input id="s-des" type="date" value={asig.desde} onChange={e => setAsig(a => ({ ...a, desde: e.target.value }))} className={INPUT} /></div>
            <div className="flex flex-col gap-gutter-sm"><label htmlFor="s-has" className={ROT}>Fin de vigencia</label><input id="s-has" type="date" value={asig.hasta} onChange={e => { setAsig(a => ({ ...a, hasta: e.target.value })); setErr('') }} className={INPUT} /></div></div>
          <div className="rounded border border-outline p-gutter-md font-body text-body-sm"><p className="font-label text-label-md text-primary-deep">Menús heredados por {asig.rol}</p><p className="text-muted">Panel principal · Personas y cuentas (Consulta) · Historial y auditoría</p></div>
          {err && <p role="alert" className="font-body text-body-sm text-error">{err}</p>}
        </Modal>)}
      {v === 'credencial' && act && (
        <Modal title="Emitir credencial temporal (única vez)" size="max-w-xl" onClose={confirmarCuenta} footer={<>{PROTO}<button type="button" onClick={confirmarCuenta} className={BTN_BORDE}>Cerrar</button><button type="button" onClick={confirmarCuenta} className={BTN_ORO}>Copiar y continuar</button></>}>
          <div className="flex items-start gap-gutter-md rounded border border-warning bg-warning-bg p-gutter-md text-on-warning-bg"><Ico n="visibility_off" className="mt-0.5 text-[18px]" /><p className="font-body text-body-md">Se muestra una sola vez: al cerrar esta ventana, la credencial quedará oculta y no se registrará en el historial ni en auditoría. El usuario deberá cambiarla en su primer acceso.</p></div>
          <div className="rounded border border-outline bg-surface p-gutter-md"><p className="font-label text-label-sm text-muted">Credencial de demostración (prototipo sin clave real)</p><p className="font-mono text-[18px] text-primary-deep">DEMO-TMP-0000</p><p className="font-label text-label-sm text-muted">Ocultar al cerrar</p></div>
        </Modal>)}
      {v === 'creada' && act && (
        <Modal title="Cuenta registrada en prototipo" size="max-w-xl" onClose={cerrar} footer={<>{PROTO}<button type="button" onClick={cerrar} className={BTN_BORDE}>Cerrar</button><button type="button" onClick={() => { cerrar(); location.hash = '#asignacion' }} className={BTN_ORO}>Asignar acceso</button></>}>
          <div className="flex items-start gap-gutter-md rounded border border-success bg-success-bg p-gutter-md text-on-success-bg"><Ico n="check_circle" className="mt-0.5 text-[18px]" /><div className="font-body text-body-md"><p className="font-label text-label-md">Simulación completada para revisión</p><p>La cuenta fue preparada y la credencial temporal quedó oculta para consultas posteriores (prototipo sin persistencia real).</p></div></div>
          <dl className="grid grid-cols-[auto_1fr] gap-x-gutter-md gap-y-gutter-xs font-body text-body-sm"><dt className="text-muted">Cuenta</dt><dd>{act.usuario} · {act.nombre}</dd><dt className="text-muted">Rol asignado</dt><dd>{asig.rol}</dd><dt className="text-muted">Vigencia</dt><dd>{fmt(asig.desde)} – {fmt(asig.hasta)}</dd><dt className="text-muted">Estado</dt><dd>{asig.estado} · Credencial oculta</dd></dl>
        </Modal>)}
      {v === 'ficha' && act && (
        <Modal title="Ficha de contacto de persona" size="max-w-xl" onClose={cerrar} footer={<><button type="button" onClick={cerrar} className={BTN_BORDE + ' mr-auto'}>Cerrar</button><button type="button" onClick={() => { setEd({ nombre: act.nombre, tel: act.tel, cargo: act.cargo, correo: act.correo, recup: act.recup }); setV('recup') }} className={BTN_ORO}>Actualizar recuperación</button></>}>
          <dl className="grid grid-cols-[auto_1fr] gap-x-gutter-md gap-y-gutter-xs font-body text-body-sm"><dt className="text-muted">Nombre</dt><dd>{act.nombre}</dd><dt className="text-muted">Documento</dt><dd>{act.tipo} · {act.doc}</dd><dt className="text-muted">Correo institucional</dt><dd>{act.correo}</dd><dt className="text-muted">Correo recuperación</dt><dd>{act.recup || '—'}</dd><dt className="text-muted">Teléfono</dt><dd>+51 {act.tel}</dd><dt className="text-muted">Cargo</dt><dd>{act.cargo}</dd></dl>
        </Modal>)}
      {v === 'recup' && act && (
        <Modal title="Actualizar correo de recuperación" size="max-w-xl" onClose={cerrar} footer={<><button type="button" onClick={cerrar} className={BTN_BORDE + ' mr-auto'}>Cancelar</button><button type="button" onClick={() => { if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(ed.recup)) return setErr('Ingresa un correo de recuperación válido.'); setCuentas(cs => cs.map(c => c.doc === act.doc ? { ...c, recup: ed.recup } : c)); setAviso(`Correo de recuperación de ${act.usuario} actualizado.`); cerrar() }} className={BTN_ORO}>Guardar correo</button></>}>
          <div className="flex flex-col gap-gutter-sm"><label className={ROT}>Correo institucional (solo lectura)</label><input readOnly value={act.correo} className={INPUT + ' bg-surface-subtle'} /></div>
          <div className="flex flex-col gap-gutter-sm"><label htmlFor="r-rec" className={ROT}>Nuevo correo de recuperación *</label><input id="r-rec" value={ed.recup} onChange={e => { setEd(x => ({ ...x, recup: e.target.value })); setErr('') }} className={INPUT} /></div>
          {err && <p role="alert" className="font-body text-body-sm text-error">{err}</p>}
        </Modal>)}
      {v === 'correo-dup' && (
        <Modal title="Error: correo institucional duplicado" size="max-w-xl" onClose={cerrar} footer={<><button type="button" onClick={cerrar} className={BTN_BORDE + ' mr-auto'}>Cerrar</button><button type="button" onClick={() => setV(act && cuentas.some(c => c.doc === act.doc && c.estado !== 'PENDIENTE') ? 'editar' : 'alta')} className={BTN_ORO}>Corregir</button></>}>
          <div className="flex items-start gap-gutter-md rounded border border-error bg-error-bg p-gutter-md text-on-error-bg"><Ico n="error" className="mt-0.5 text-[18px]" /><p className="font-body text-body-md">El correo {ed.correo || alta.correo} ya está asignado a otra persona en el padrón.</p></div>
        </Modal>)}
      {v === 'pend' && act && (
        <Modal title="Cuenta pendiente requiere rol para activarse" size="max-w-xl" onClose={cerrar} footer={<><button type="button" onClick={cerrar} className={BTN_BORDE + ' mr-auto'}>Cerrar</button><button type="button" onClick={() => abrirAsignar(act)} className={BTN_ORO}>Asignar rol y vigencia</button></>}>
          <div className="flex items-start gap-gutter-md rounded border border-warning bg-warning-bg p-gutter-md text-on-warning-bg"><Ico n="warning" className="mt-0.5 text-[18px]" /><p className="font-body text-body-md">La cuenta {act.usuario} está en estado PENDIENTE. Debe asignar al menos un rol y vigencia válida antes de activarla.</p></div>
        </Modal>)}
      {v === 'restaurar' && act && (
        <Modal title="Restaurar cuenta a estado pendiente" size="max-w-xl" onClose={cerrar} footer={<><button type="button" onClick={cerrar} className={BTN_BORDE + ' mr-auto'}>Cancelar</button><button type="button" onClick={() => { setCuentas(cs => cs.map(c => c.doc === act.doc ? { ...c, estado: 'PENDIENTE' } : c)); setAviso(`Cuenta ${act.usuario} restaurada a PENDIENTE; se emitirá una credencial temporal de único uso.`); cerrar() }} className={BTN_ORO}>Emitir credencial</button></>}>
          <div className="flex items-start gap-gutter-md rounded border border-info bg-info-bg p-gutter-md text-on-info-bg"><Ico n="history" className="mt-0.5 text-[18px]" /><p className="font-body text-body-md">La cuenta {act.usuario} volverá a PENDIENTE hasta que se emita una nueva credencial temporal de único uso.</p></div>
        </Modal>)}
      {v === 'historial' && act && (
        <Modal title="Historial de modificaciones de persona" size="max-w-xl" onClose={cerrar} footer={<><button type="button" onClick={cerrar} className={BTN_ORO + ' ml-auto'}>Cerrar</button></>}>
          <p className="flex items-center gap-gutter-xs font-body text-body-sm text-muted"><Ico n="lock" className="text-[14px]" />Registro histórico inmutable de cambios de contacto y estado.</p>
          <table className="w-full text-left font-body text-body-sm"><thead><tr className="border-b border-outline"><th className="py-gutter-xs pr-gutter-md font-label text-label-sm">Fecha</th><th className="py-gutter-xs pr-gutter-md font-label text-label-sm">Actor</th><th className="py-gutter-xs font-label text-label-sm">Detalle</th></tr></thead>
            <tbody className="divide-y divide-outline"><tr><td className="py-gutter-xs pr-gutter-md tabular-nums">2026-03-02 09:40</td><td className="pr-gutter-md">admin.institucional</td><td>Alta de persona {act.tipo} {act.doc}</td></tr><tr><td className="py-gutter-xs pr-gutter-md tabular-nums">2026-03-10 14:18</td><td className="pr-gutter-md">{act.usuario}</td><td>Actualización de correo de recuperación</td></tr></tbody></table>
          <button type="button" onClick={() => { cerrar(); location.hash = '#cuentas' }} className="self-start font-label text-label-sm text-primary hover:underline">Ver auditoría general</button>
        </Modal>)}
    </div>
  )
}
