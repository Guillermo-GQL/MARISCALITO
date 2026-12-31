import { useRef, useState } from 'react'
import type { ReactNode } from 'react'
import escudo from '../acceso/imagenes/logo.png'
import { Ico, Modal } from './kit'
import '../acceso/diseno.css'

const BTN_ORO = 'inline-flex h-10 items-center rounded bg-accent-gold px-gutter-lg font-label text-[13px] font-semibold leading-5 text-primary-deep hover:opacity-95'
const BTN_BORDE = 'inline-flex h-10 items-center rounded border border-outline bg-surface-card px-gutter-lg font-label text-[13px] leading-5 text-primary-deep hover:bg-surface-subtle'
const BTN_CHICO = 'shrink-0 rounded border border-outline bg-surface-card px-gutter-sm py-gutter-xs font-label text-label-sm text-primary-deep hover:bg-surface-subtle'
const INPUT = 'w-full rounded border border-outline bg-surface-card px-gutter-md py-gutter-sm font-body text-body-md'
const INPUT_LECTURA = 'w-full rounded border border-outline bg-surface-subtle px-gutter-md py-gutter-sm font-body text-body-sm text-muted'
const SEMVER = /^\d+\.\d+\.\d+$/

type Ventana = null | 'editar' | 'version' | 'confirmar' | 'guardado' | 'descartar' | 'logo' | 'logo-error' | 'logo-ok' | 'logo-mini' | 'logo-restaurar'
  | 'escudo-retirar' | 'favicon' | 'favicon-error' | 'favicon-ok' | 'color' | 'contraste' | 'tema' | 'tema-ok' | 'padron' | 'codigo' | 'ampliada' | 'borrador'

interface Color { id: string; nombre: string; uso: string; hex: string }
const COLORES: Color[] = [
  { id: 'primary', nombre: 'Azul institucional', uso: 'Primario', hex: '#1828A5' },
  { id: 'primary-deep', nombre: 'Índigo profundo', uso: 'Titulares', hex: '#101B78' },
  { id: 'turquoise', nombre: 'Turquesa', uso: 'Selección activa', hex: '#0D9488' },
  { id: 'accent-gold', nombre: 'Oro puntual', uso: 'Acento mínimo', hex: '#E0A82E' },
]

function luminancia(hex: string) {
  const c = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(v => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
}
const contraste = (a: string, b: string) => {
  const [x, y] = [luminancia(a), luminancia(b)].sort((p, q) => q - p)
  return (x + 0.05) / (y + 0.05)
}

function Campo({ etiqueta, children, ancho = '' }: { etiqueta: string; children: ReactNode; ancho?: string }) {
  return <label className={'flex min-w-0 flex-col gap-gutter-xs ' + ancho}><span className="font-label text-label-md text-primary-deep">{etiqueta}</span>{children}</label>
}
function Tarjeta({ titulo, etiqueta, children }: { titulo: string; etiqueta?: ReactNode; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-gutter-md rounded-md border border-outline bg-surface-card p-gutter-lg">
      <div className="flex flex-wrap items-center justify-between gap-gutter-sm border-b border-outline pb-gutter-sm">
        <h2 className="font-headline text-headline-sm text-primary-deep">{titulo}</h2>{etiqueta}
      </div>
      {children}
    </section>
  )
}
const Etiqueta = ({ children, tono = 'bg-info-bg text-on-info-bg' }: { children: ReactNode; tono?: string }) => (
  <span className={'inline-flex shrink-0 rounded-sm px-gutter-sm py-gutter-xs font-label text-label-sm ' + tono}>{children}</span>
)
const Aviso = ({ icono, tono, children }: { icono: string; tono: string; children: ReactNode }) => (
  <div className={'flex items-start gap-gutter-md rounded border p-gutter-md ' + tono}><Ico n={icono} className="mt-0.5 text-[18px]" /><div className="font-body text-body-md">{children}</div></div>
)
const PROTO = <span className="mr-auto font-mono text-mono-sm text-muted">Prototipo sin persistencia</span>

/** Identidad del sistema (software, logotipo, favicon, paleta) e Identidad de la institución (datos oficiales). */
export function IdentidadSistema() {
  const [pestana, setPestana] = useState<'sistema' | 'institucion'>('sistema')
  const [ventana, setVentana] = useState<Ventana>(null)
  const [guardado, setGuardado] = useState({ sistema: 'Mariscalito', version: '1.0.0', ie: 'I.E. Mariscal Castilla', nivel: 'EBR Secundaria', gestion: 'Pública directa', anexo: '0', ugel: 'UGEL Tayacaja', ubicacion: 'Mariscal Cáceres / Daniel Hernández / Tayacaja / Huancavelica' })
  const [datos, setDatos] = useState(guardado)
  const [edit, setEdit] = useState({ sistema: datos.sistema, version: datos.version })
  const [colores, setColores] = useState(COLORES)
  const [coloresPub, setColoresPub] = useState(COLORES)
  const [colorSel, setColorSel] = useState(COLORES[0])
  const [escudoActual, setEscudoActual] = useState<string>(escudo)
  const [escudoPrevio, setEscudoPrevio] = useState<string>()
  const [escudoNuevo, setEscudoNuevo] = useState<{ url: string; nombre: string; peso: string }>()
  const [archivoError, setArchivoError] = useState('')
  const [favicon, setFavicon] = useState<{ url: string; nombre: string }>()
  const [faviconNuevo, setFaviconNuevo] = useState<{ url: string; nombre: string }>()
  const [borrador, setBorrador] = useState<typeof datos>()
  const archivo = useRef<HTMLInputElement>(null)
  const cerrar = () => setVentana(null)

  const sucio = JSON.stringify(datos) !== JSON.stringify(guardado) || JSON.stringify(colores) !== JSON.stringify(coloresPub)
  const cambiar = (k: keyof typeof datos, v: string) => setDatos(d => ({ ...d, [k]: v }))
  const guardar = () => { setGuardado(datos); setBorrador(undefined); setVentana('guardado') }
  const cancelar = () => { if (sucio) { setBorrador(datos); setVentana('descartar') } }
  const descartar = () => { setDatos(guardado); setColores(coloresPub); cerrar() }

  const elegirEscudo = (f?: File) => {
    if (!f) return
    const okTipo = /^image\/(png|svg\+xml|jpeg)$/.test(f.type)
    if (!okTipo || f.size > 2 * 1024 * 1024) { setArchivoError(`${f.name} (${(f.size / 1024 / 1024).toFixed(1)} MB)`); return setVentana('logo-error') }
    setEscudoNuevo({ url: URL.createObjectURL(f), nombre: f.name, peso: Math.max(1, Math.round(f.size / 1024)) + ' KB' })
  }
  const elegirFavicon = (f?: File) => {
    if (!f) return
    if (!/\.(ico|png)$/i.test(f.name) || f.size > 512 * 1024) return setVentana('favicon-error')
    setFaviconNuevo({ url: URL.createObjectURL(f), nombre: f.name })
  }
  const ratio = contraste(colorSel.hex, '#FFFFFF')
  const hexValido = /^#[0-9a-fA-F]{6}$/.test(colorSel.hex)

  return (
    <div className="m1d">
      <div className="flex flex-col gap-gutter-lg">
        <header className="flex flex-wrap items-end justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <p className="font-label text-label-sm uppercase text-muted">Configuración general</p>
            <h1 className="font-headline text-headline-lg text-primary-deep">{pestana === 'sistema' ? 'Identidad del sistema' : 'Identidad de la institución'}</h1>
          </div>
          <div role="tablist" className="inline-flex rounded border border-outline bg-surface-card p-0.5">
            {([['sistema', 'Identidad del sistema'], ['institucion', 'Identidad de la institución']] as const).map(([id, t]) => (
              <button key={id} type="button" role="tab" aria-selected={pestana === id} onClick={() => setPestana(id)}
                className={'rounded px-gutter-md py-gutter-sm font-label text-label-md ' + (pestana === id ? 'bg-primary text-on-primary' : 'text-primary-deep hover:bg-surface-subtle')}>{t}</button>))}
          </div>
        </header>

        <form onSubmit={e => { e.preventDefault(); setVentana('confirmar') }} className="grid grid-cols-1 items-start gap-gutter-lg lg:grid-cols-3">
          <div className="flex flex-col gap-gutter-lg lg:col-span-2">
            {pestana === 'sistema' ? <>
              <Tarjeta titulo="Software y versión" etiqueta={<Etiqueta>Solo datos del aplicativo</Etiqueta>}>
                <div className="grid grid-cols-1 gap-gutter-md md:grid-cols-3">
                  <Campo etiqueta="Nombre del sistema"><input value={datos.sistema} onChange={e => cambiar('sistema', e.target.value)} className={INPUT} /></Campo>
                  <Campo etiqueta="Versión"><input value={datos.version} onChange={e => cambiar('version', e.target.value)} className={INPUT + ' tabular-nums'} /></Campo>
                  <Campo etiqueta="Modo de ejecución"><input value="Prototipo sin persistencia" readOnly className={INPUT_LECTURA} /></Campo>
                </div>
                <div><button type="button" onClick={() => { setEdit({ sistema: datos.sistema, version: datos.version }); setVentana('editar') }} className={BTN_BORDE}>Editar nombre y versión</button></div>
              </Tarjeta>
              <Tarjeta titulo="Logotipo del sistema e icono de navegador">
                <div className="grid grid-cols-1 gap-gutter-md md:grid-cols-2">
                  <div className="flex items-center justify-between gap-gutter-md rounded border border-outline bg-surface p-gutter-md">
                    <div className="flex min-w-0 items-center gap-gutter-md">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded bg-primary text-on-primary"><Ico n="deployed_code" className="text-[22px]" /></div>
                      <div className="min-w-0"><p className="font-label text-label-md text-primary-deep">Logotipo del sistema</p><p className="font-body text-body-sm text-muted">Independiente del escudo institucional · PNG/SVG</p></div>
                    </div>
                    <button type="button" onClick={() => { setEscudoNuevo(undefined); setVentana('logo') }} className={BTN_CHICO}>Actualizar</button>
                  </div>
                  <div className="flex items-center justify-between gap-gutter-md rounded border border-outline bg-surface p-gutter-md">
                    <div className="flex min-w-0 items-center gap-gutter-md">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded border border-outline bg-surface-card">
                        {favicon ? <img src={favicon.url} alt="Favicon" className="h-6 w-6 object-contain" /> : <span className="inline-flex h-6 w-6 items-center justify-center rounded-sm bg-primary font-headline text-label-sm text-on-primary">M</span>}
                      </div>
                      <div className="min-w-0"><p className="font-label text-label-md text-primary-deep">Icono de navegador (Favicon)</p><p className="font-body text-body-sm text-muted">Vista en pestaña 16×16 y 32×32 px</p></div>
                    </div>
                    <button type="button" onClick={() => { setFaviconNuevo(undefined); setVentana('favicon') }} className={BTN_CHICO}>Vista previa</button>
                  </div>
                </div>
              </Tarjeta>
              <Tarjeta titulo="Tipografías y colores del sistema">
                <div className="grid grid-cols-1 gap-gutter-md md:grid-cols-3">
                  <div className="flex flex-col gap-gutter-xs rounded border border-outline bg-surface p-gutter-md"><span className="font-label text-label-sm text-muted">Titulares</span><span className="font-headline text-headline-sm text-primary-deep">Mona Sans</span><span className="font-body text-body-sm text-muted">Semibold / Bold · Encabezados</span></div>
                  <div className="flex flex-col gap-gutter-xs rounded border border-outline bg-surface p-gutter-md"><span className="font-label text-label-sm text-muted">Cuerpo y etiquetas</span><span className="font-body text-body-md font-semibold text-primary-deep">Commissioner</span><span className="font-body text-body-sm text-muted">Regular / Medium · Tablas y formularios</span></div>
                  <div className="flex flex-col gap-gutter-xs rounded border border-outline bg-surface p-gutter-md"><span className="font-label text-label-sm text-muted">Códigos y trazas</span><span className="font-mono text-body-md text-primary-deep">Source Code Pro</span><span className="font-body text-body-sm text-muted">Medium · Identificadores</span></div>
                </div>
                <div className="grid grid-cols-2 gap-gutter-md border-t border-outline pt-gutter-sm md:grid-cols-4">
                  {colores.map(c => (
                    <button key={c.id} type="button" onClick={() => { setColorSel(c); setVentana('color') }} className="flex items-center gap-gutter-sm rounded border border-outline p-gutter-sm text-left hover:bg-surface">
                      <span className="h-6 w-6 shrink-0 rounded" style={{ background: c.hex }} />
                      <span className="min-w-0"><span className="block truncate font-label text-label-sm text-primary-deep">{c.nombre}</span><span className="block font-body text-body-sm text-muted">{c.uso}</span></span>
                    </button>))}
                </div>
              </Tarjeta>
            </> : <>
              <Tarjeta titulo="Identificación oficial de la I.E." etiqueta={<Etiqueta>Según padrón oficial</Etiqueta>}>
                <div className="grid grid-cols-1 gap-gutter-md md:grid-cols-3">
                  <Campo etiqueta="Nombre oficial" ancho="md:col-span-2"><input value={datos.ie} onChange={e => cambiar('ie', e.target.value)} className={INPUT} /></Campo>
                  <Campo etiqueta="Nivel / Modalidad"><input value={datos.nivel} onChange={e => cambiar('nivel', e.target.value)} className={INPUT} /></Campo>
                  <Campo etiqueta="Gestión"><input value={datos.gestion} onChange={e => cambiar('gestion', e.target.value)} className={INPUT} /></Campo>
                  <Campo etiqueta="Código modular"><input value="1629732" readOnly onClick={() => setVentana('codigo')} className={INPUT_LECTURA + ' cursor-pointer font-mono tabular-nums'} /></Campo>
                  <Campo etiqueta="Anexo"><input value={datos.anexo} onChange={e => cambiar('anexo', e.target.value)} className={INPUT + ' font-mono tabular-nums'} /></Campo>
                  <Campo etiqueta="Código local"><input value="187074" readOnly onClick={() => setVentana('codigo')} className={INPUT_LECTURA + ' cursor-pointer font-mono tabular-nums'} /></Campo>
                  <Campo etiqueta="Ubicación" ancho="md:col-span-2"><input value={datos.ubicacion} onChange={e => cambiar('ubicacion', e.target.value)} className={INPUT} /></Campo>
                  <Campo etiqueta="UGEL"><input value={datos.ugel} onChange={e => cambiar('ugel', e.target.value)} className={INPUT} /></Campo>
                  <Campo etiqueta="DRE / GRE según padrón"><input value="Pendiente de padrón comprobado" readOnly className={INPUT_LECTURA} /></Campo>
                  <Campo etiqueta="Fuente de verificación"><span className="flex gap-gutter-xs"><input value="Pendiente de padrón comprobado" readOnly className={INPUT_LECTURA} /><button type="button" aria-label="Ayuda sobre la fuente del padrón" onClick={() => setVentana('padron')} className="text-primary"><Ico n="help" className="text-[18px]" /></button></span></Campo>
                  <Campo etiqueta="Fecha de verificación"><input value="Pendiente" readOnly className={INPUT_LECTURA} /></Campo>
                </div>
              </Tarjeta>
              <Tarjeta titulo="Escudo institucional y contacto">
                <div className="flex flex-wrap items-center justify-between gap-gutter-md border-b border-outline pb-gutter-md">
                  <div className="flex min-w-0 items-center gap-gutter-md">
                    <img src={escudoActual} alt="Escudo institucional actual" className="h-14 w-14 shrink-0 object-contain" />
                    <div className="flex min-w-0 flex-col"><p className="font-label text-label-md text-primary-deep">Logotipo / Escudo institucional</p><p className="font-body text-body-sm text-muted">Separado del logotipo del sistema. Formatos: JPG o PNG hasta 2 MB.</p></div>
                  </div>
                  <div className="flex gap-gutter-sm">
                    <button type="button" onClick={() => setVentana('escudo-retirar')} className={BTN_BORDE}>Retirar</button>
                    <button type="button" onClick={() => { setEscudoNuevo(undefined); setVentana('logo') }} className={BTN_BORDE}>Actualizar escudo</button>
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-gutter-md md:grid-cols-2">
                  <Campo etiqueta="Teléfono institucional"><input readOnly placeholder="Solo si es confirmado por Dirección" className={INPUT_LECTURA} /></Campo>
                  <Campo etiqueta="Correo institucional"><input readOnly placeholder="Solo si es confirmado por Dirección" className={INPUT_LECTURA} /></Campo>
                </div>
              </Tarjeta>
              <Tarjeta titulo="Datos tributarios (informativo · pendiente de ficha SUNAT)" etiqueta={<Etiqueta tono="bg-warning-bg text-on-warning-bg">PENDIENTE SUNAT</Etiqueta>}>
                <div className="grid grid-cols-1 gap-gutter-md md:grid-cols-3">
                  {['RUC', 'Razón social', 'Domicilio fiscal'].map(k => <div key={k} className="rounded border border-outline bg-surface-subtle p-gutter-md"><p className="font-label text-label-sm text-muted">{k}</p><p className="mt-gutter-xs font-body text-body-md text-primary-deep">Pendiente de verificación SUNAT</p></div>)}
                </div>
              </Tarjeta>
            </>}
          </div>

          <aside className="flex flex-col gap-gutter-lg rounded-md border border-outline bg-surface-card p-gutter-lg">
            <h2 className="border-b border-outline pb-gutter-sm font-headline text-headline-sm text-primary-deep">{pestana === 'sistema' ? 'Vista previa del aplicativo' : 'Ficha institucional'}</h2>
            {pestana === 'sistema' ? (
              <div className="flex flex-col gap-gutter-sm rounded border border-outline bg-surface p-gutter-md">
                <div className="flex items-center gap-gutter-sm border-b border-outline pb-gutter-xs">
                  <span className="inline-flex h-4 w-4 items-center justify-center rounded-sm bg-primary font-headline text-[10px] text-on-primary">M</span>
                  <span className="truncate font-body text-body-sm text-primary-deep">{datos.sistema} · v{datos.version}</span>
                </div>
                <button type="button" onClick={() => setVentana('ampliada')} className="flex items-center gap-gutter-md rounded bg-primary p-gutter-md text-left text-on-primary" style={{ background: colores[0].hex }}>
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded bg-on-primary/15"><Ico n="deployed_code" className="text-[22px]" /></span>
                  <span className="min-w-0"><span className="block truncate font-headline text-headline-sm text-on-primary">{datos.sistema}</span><span className="block truncate font-body text-body-sm text-sky-login">Versión {datos.version} · Módulo 1</span></span>
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-gutter-lg">
                <div className="flex items-center gap-gutter-md rounded border border-outline bg-primary p-gutter-lg text-on-primary">
                  <img src={escudoActual} alt="Escudo I.E. Mariscal Castilla" className="h-12 w-12 shrink-0 object-contain" />
                  <div className="min-w-0"><p className="truncate font-headline text-headline-sm text-on-primary">{datos.ie}</p><p className="truncate font-body text-body-sm text-sky-login">{datos.nivel} · {datos.gestion}</p><p className="mt-gutter-xs font-label text-label-sm tabular-nums text-accent-gold">CM 1629732 · Anexo {datos.anexo} · CL 187074</p></div>
                </div>
                <div className="flex flex-col gap-gutter-xs font-body text-body-sm text-muted"><p>• {datos.ugel} · DRE/GRE pendiente</p><p>• Fuente y fecha de padrón pendientes</p><p>• Datos fiscales informativos (SUNAT pendiente)</p><p>• Sin teléfonos ni correos inventados</p></div>
              </div>
            )}
            {pestana === 'sistema' && (
              <div className="flex flex-col gap-gutter-xs rounded border border-outline bg-surface-subtle p-gutter-md">
                <p className="font-label text-label-sm text-primary-deep">Datos oficiales del colegio</p>
                <p className="font-body text-body-sm text-muted">El nombre oficial, códigos modular/local, UGEL, DRE, padrón y datos SUNAT se gestionan por separado en <button type="button" onClick={() => setPestana('institucion')} className="font-medium text-primary hover:underline">Identidad de la institución</button>.</p>
              </div>
            )}
            <div className="flex items-center gap-gutter-sm border-t border-outline pt-gutter-md">
              <button type="button" onClick={cancelar} className="flex-1 rounded border border-outline bg-surface-card px-gutter-md py-gutter-sm text-center font-label text-label-md text-primary-deep hover:bg-surface-subtle">Cancelar</button>
              <button type="submit" className="flex-1 rounded bg-primary px-gutter-md py-gutter-sm text-center font-label text-label-md text-on-primary hover:bg-primary-hover">Guardar cambios</button>
            </div>
            {borrador && <button type="button" onClick={() => setVentana('borrador')} className="text-left font-label text-label-sm text-primary hover:underline">Ver borrador guardado en sesión</button>}
          </aside>
        </form>
        <footer className="mt-auto flex flex-wrap items-center gap-gutter-md border-t border-outline pt-gutter-md font-body text-body-sm text-muted"><span>I.E. Mariscal Castilla · Sistema de Gestión de Matrículas y Asistencias</span><span>·</span><span>Versión {guardado.version} · 2026</span></footer>
      </div>

      {ventana === 'editar' && (
        <Modal title="Editar nombre y versión del sistema" size="max-w-xl" onClose={cerrar}
          footer={<><button type="button" onClick={() => setEdit(e => ({ ...e, version: 'v1' }))} className="mr-auto font-label text-[13px] leading-5 text-primary hover:underline">Simular versión inválida</button>
            <button type="button" onClick={() => { if (!SEMVER.test(edit.version) || !edit.sistema.trim()) return setVentana('version'); setDatos(d => ({ ...d, sistema: edit.sistema.trim(), version: edit.version })); setVentana('confirmar') }} className={BTN_ORO}>Continuar</button></>}>
          <div className="flex flex-col gap-gutter-sm"><label htmlFor="id-nombre" className="font-label text-[12px] leading-4 text-primary-deep">Nombre institucional *</label><input id="id-nombre" value={edit.sistema} onChange={e => setEdit(s => ({ ...s, sistema: e.target.value }))} className={INPUT} /></div>
          <div className="flex flex-col gap-gutter-sm"><label htmlFor="id-version" className="font-label text-[12px] leading-4 text-primary-deep">Versión semántica *</label><input id="id-version" value={edit.version} onChange={e => setEdit(s => ({ ...s, version: e.target.value }))} className={INPUT + ' tabular-nums'} /></div>
        </Modal>
      )}
      {ventana === 'version' && (
        <Modal title="Error: formato de versión inválido" size="max-w-xl" onClose={() => setVentana('editar')}
          footer={<><button type="button" onClick={cerrar} className={BTN_BORDE + ' mr-auto'}>Cerrar</button><button type="button" onClick={() => setVentana('editar')} className={BTN_ORO}>Corregir</button></>}>
          <Aviso icono="error" tono="border-error bg-error-bg text-on-error-bg">Use el formato numérico <strong className="font-mono">MAJOR.MINOR.PATCH</strong> (ejemplo: 1.0.1).</Aviso>
        </Modal>
      )}
      {ventana === 'confirmar' && (
        <Modal title="Confirmar cambios de identidad" size="max-w-xl" onClose={cerrar}
          footer={<><button type="button" onClick={cerrar} className={BTN_BORDE}>Cancelar</button><button type="button" onClick={guardar} className={BTN_ORO}>Confirmar</button></>}>
          <Aviso icono="save" tono="border-info bg-info-bg text-on-info-bg">¿Confirma actualizar el nombre visible y versión del sistema? Se reflejará en cabecera y pie institucional.</Aviso>
        </Modal>
      )}
      {ventana === 'guardado' && (
        <Modal title="Cambio de identidad guardado (simulado)" size="max-w-xl" onClose={cerrar} footer={<>{PROTO}<button type="button" onClick={cerrar} className={BTN_ORO}>Volver a Identidad</button></>}>
          <Aviso icono="check_circle" tono="border-success bg-success-bg text-on-success-bg">Los datos de identidad se actualizaron en este prototipo sin persistencia real.</Aviso>
          <dl className="grid grid-cols-3 gap-gutter-md font-body text-body-sm"><div><dt className="text-muted">Sistema</dt><dd className="text-primary-deep">{guardado.sistema}</dd></div><div><dt className="text-muted">Versión</dt><dd className="text-primary-deep">{guardado.version}</dd></div><div><dt className="text-muted">Institución</dt><dd className="text-primary-deep">{guardado.ie}</dd></div></dl>
        </Modal>
      )}
      {ventana === 'descartar' && (
        <Modal title="Salir con cambios sin guardar" size="max-w-xl" onClose={cerrar}
          footer={<><button type="button" onClick={cerrar} className={BTN_BORDE + ' mr-auto'}>Seguir editando</button><button type="button" onClick={() => setVentana('borrador')} className={BTN_BORDE}>Ver borrador</button><button type="button" onClick={descartar} className={BTN_ORO}>Salir igualmente</button></>}>
          <Aviso icono="warning" tono="border-warning bg-warning-bg text-on-warning-bg">Tiene cambios pendientes en Identidad del sistema. Si sale ahora se guardará un borrador temporal en sesión.</Aviso>
        </Modal>
      )}
      {ventana === 'borrador' && (
        <Modal title="Recuperar borrador de identidad" size="max-w-xl" onClose={cerrar}
          footer={<><button type="button" onClick={() => { setBorrador(undefined); descartar() }} className={BTN_BORDE + ' mr-auto'}>Descartar</button><button type="button" onClick={() => { if (borrador) setDatos(borrador); cerrar() }} className={BTN_ORO}>Restaurar borrador</button></>}>
          <Aviso icono="draft" tono="border-info bg-info-bg text-on-info-bg">Se encontró un borrador local de su última edición sin publicar. ¿Desea restaurarlo?</Aviso>
        </Modal>
      )}
      {ventana === 'logo' && (
        <Modal title="Selector y vista previa del logo" size="max-w-xl" onClose={cerrar}
          footer={<><button type="button" onClick={() => { setArchivoError('archivo.bmp (4,2 MB)'); setVentana('logo-error') }} className="mr-auto font-label text-[13px] leading-5 text-primary hover:underline">Simular inválido</button>
            <button type="button" disabled={!escudoNuevo} onClick={() => { setEscudoPrevio(escudoActual); setEscudoActual(escudoNuevo!.url); setVentana('logo-ok') }} className={BTN_ORO + ' disabled:opacity-50'}>Aplicar logo</button></>}>
          <input ref={archivo} type="file" accept="image/png,image/svg+xml,image/jpeg" className="hidden" onChange={e => elegirEscudo(e.target.files?.[0])} />
          <p className="font-body text-body-sm text-muted">Se recomienda fondo transparente o azul rey institucional (#1828A5). Máximo 2 MB.</p>
          <button type="button" onClick={() => archivo.current?.click()} className="flex flex-col items-center gap-gutter-sm rounded border border-dashed border-outline-strong bg-surface px-gutter-lg py-gutter-xl hover:bg-surface-subtle">
            {escudoNuevo ? <img src={escudoNuevo.url} alt="Vista previa del logo" className="h-16 w-16 object-contain" /> : <Ico n="upload_file" className="text-[36px] text-muted" />}
            <span className="font-label text-label-md text-primary-deep">{escudoNuevo ? `${escudoNuevo.nombre} (${escudoNuevo.peso})` : 'Seleccionar archivo PNG, SVG o JPG'}</span>
          </button>
        </Modal>
      )}
      {ventana === 'logo-error' && (
        <Modal title="Archivo de logo inválido" size="max-w-xl" onClose={() => setVentana('logo')}
          footer={<><button type="button" onClick={cerrar} className={BTN_BORDE + ' mr-auto'}>Cerrar</button><button type="button" onClick={() => setVentana('logo')} className={BTN_ORO}>Reintentar</button></>}>
          <Aviso icono="broken_image" tono="border-error bg-error-bg text-on-error-bg"><p>Solo se admiten archivos PNG o SVG de hasta 2 MB.</p>{archivoError && <p className="mt-gutter-xs font-mono text-mono-sm">{archivoError}</p>}</Aviso>
        </Modal>
      )}
      {ventana === 'logo-ok' && (
        <Modal title="Reemplazo de logo confirmado" size="max-w-xl" onClose={cerrar}
          footer={<><button type="button" onClick={() => setVentana('logo-mini')} className={BTN_BORDE + ' mr-auto'}>Ver mini vista previa</button><button type="button" onClick={cerrar} className={BTN_ORO}>Aceptar</button></>}>
          <Aviso icono="check_circle" tono="border-success bg-success-bg text-on-success-bg">El nuevo escudo institucional se aplicó en modo prototipo.</Aviso>
        </Modal>
      )}
      {ventana === 'logo-mini' && (
        <Modal title="Mini vista previa aplicada en sidebar" size="max-w-xl" onClose={cerrar}
          footer={<><button type="button" onClick={() => setVentana('logo-restaurar')} className={BTN_BORDE + ' mr-auto'}>Restaurar anterior</button><button type="button" onClick={cerrar} className={BTN_ORO}>Cerrar</button></>}>
          <div className="flex items-center gap-gutter-md rounded bg-primary p-gutter-md text-on-primary"><img src={escudoActual} alt="Escudo" className="h-10 w-10 object-contain" /><span className="font-headline text-headline-sm">I.E. Mariscal Castilla</span></div>
          <p className="font-body text-body-sm text-muted">Vista previa en barra lateral</p>
        </Modal>
      )}
      {ventana === 'logo-restaurar' && (
        <Modal title="Confirmar restaurar logo anterior" size="max-w-xl" onClose={cerrar}
          footer={<><button type="button" onClick={cerrar} className={BTN_BORDE}>Cancelar</button><button type="button" onClick={() => { if (escudoPrevio) setEscudoActual(escudoPrevio); setEscudoPrevio(undefined); cerrar() }} className={BTN_ORO}>Restaurar</button></>}>
          <Aviso icono="restore" tono="border-info bg-info-bg text-on-info-bg">¿Desea revertir al escudo institucional anterior? El cambio quedará en auditoría simulada.</Aviso>
        </Modal>
      )}
      {ventana === 'escudo-retirar' && (
        <Modal title="Confirmar retiro del logo institucional" size="max-w-xl" onClose={cerrar}
          footer={<><button type="button" onClick={cerrar} className={BTN_BORDE}>Cancelar</button><button type="button" onClick={() => { setEscudoPrevio(escudoActual); setEscudoActual(escudo); cerrar() }} className={BTN_ORO}>Confirmar retiro</button></>}>
          <Aviso icono="delete_sweep" tono="border-warning bg-warning-bg text-on-warning-bg">Si retira el escudo actual, el sistema mostrará el emblema institucional neutro por defecto hasta que cargue un nuevo archivo.</Aviso>
        </Modal>
      )}
      {ventana === 'favicon' && (
        <Modal title="Definir icono de navegador (favicon)" size="max-w-xl" onClose={cerrar}
          footer={<><button type="button" onClick={() => setVentana('favicon-error')} className="mr-auto font-label text-[13px] leading-5 text-primary hover:underline">Simular inválido</button>
            <button type="button" disabled={!faviconNuevo} onClick={() => { setFavicon(faviconNuevo); setVentana('favicon-ok') }} className={BTN_ORO + ' disabled:opacity-50'}>Guardar favicon</button></>}>
          <input ref={archivo} type="file" accept=".ico,.png,image/png" className="hidden" onChange={e => elegirFavicon(e.target.files?.[0])} />
          <button type="button" onClick={() => archivo.current?.click()} className="flex items-center gap-gutter-md rounded border border-dashed border-outline-strong bg-surface p-gutter-md hover:bg-surface-subtle">
            {faviconNuevo ? <img src={faviconNuevo.url} alt="Vista previa del favicon" className="h-8 w-8 object-contain" /> : <Ico n="tab" className="text-[28px] text-muted" />}
            <span className="font-label text-label-md text-primary-deep">{faviconNuevo ? faviconNuevo.nombre : 'favicon_32x32.ico'}</span>
          </button>
          <p className="font-body text-body-sm text-muted">Formatos admitidos: .ico, .png (32×32)</p>
        </Modal>
      )}
      {ventana === 'favicon-error' && (
        <Modal title="Error: formato de favicon inválido" size="max-w-xl" onClose={() => setVentana('favicon')}
          footer={<><button type="button" onClick={cerrar} className={BTN_BORDE + ' mr-auto'}>Cerrar</button><button type="button" onClick={() => setVentana('favicon')} className={BTN_ORO}>Corregir</button></>}>
          <Aviso icono="error" tono="border-error bg-error-bg text-on-error-bg">El archivo debe ser .ico o .png cuadrado de 32×32 o 64×64 píxeles.</Aviso>
        </Modal>
      )}
      {ventana === 'favicon-ok' && (
        <Modal title="Favicon guardado (simulación)" size="max-w-xl" onClose={cerrar} footer={<>{PROTO}<button type="button" onClick={cerrar} className={BTN_ORO}>Cerrar</button></>}>
          <Aviso icono="check_circle" tono="border-success bg-success-bg text-on-success-bg">El icono de pestaña del navegador se actualizó en modo prototipo sin persistencia.</Aviso>
        </Modal>
      )}
      {ventana === 'color' && (
        <Modal title="Selector de color institucional" size="max-w-xl" onClose={cerrar}
          footer={<><button type="button" onClick={() => setColorSel(c => ({ ...c, hex: '#F2F2A0' }))} className="mr-auto font-label text-[13px] leading-5 text-primary hover:underline">Simular bajo contraste</button>
            <button type="button" onClick={() => { if (!hexValido || ratio < 4.5) return setVentana('contraste'); setColores(cs => cs.map(c => c.id === colorSel.id ? colorSel : c)); setVentana('tema') }} className={BTN_ORO}>Publicar tema</button></>}>
          <p className="font-label text-label-md text-primary-deep">Token seleccionado: {colorSel.nombre}</p>
          <div className="flex items-center gap-gutter-md">
            <input type="color" aria-label="Elegir color" value={hexValido ? colorSel.hex : '#000000'} onChange={e => setColorSel(c => ({ ...c, hex: e.target.value.toUpperCase() }))} className="h-10 w-14 cursor-pointer rounded border border-outline" />
            <input aria-label="Código hexadecimal" value={colorSel.hex} onChange={e => setColorSel(c => ({ ...c, hex: e.target.value }))} className={INPUT + ' max-w-[140px] font-mono'} />
            <span className="rounded px-gutter-md py-gutter-sm font-label text-label-md text-white" style={{ background: hexValido ? colorSel.hex : '#999' }}>Aa texto</span>
          </div>
          <p className={'font-body text-body-sm ' + (hexValido && ratio >= 4.5 ? 'text-success' : 'text-error')}>Contraste sobre blanco: {hexValido ? ratio.toFixed(1) : '—'}:1 (mínimo WCAG AA 4.5:1)</p>
        </Modal>
      )}
      {ventana === 'contraste' && (
        <Modal title="Alerta: contraste insuficiente WCAG AA" size="max-w-xl" onClose={() => setVentana('color')}
          footer={<><button type="button" onClick={cerrar} className={BTN_BORDE + ' mr-auto'}>Cancelar</button><button type="button" onClick={() => setVentana('color')} className={BTN_ORO}>Corregir color</button></>}>
          <Aviso icono="contrast" tono="border-warning bg-warning-bg text-on-warning-bg">La combinación probada no alcanza el mínimo de contraste 4.5:1 para texto institucional.</Aviso>
        </Modal>
      )}
      {ventana === 'tema' && (
        <Modal title="Confirmar publicación de tema" size="max-w-xl" onClose={cerrar}
          footer={<><button type="button" onClick={cerrar} className={BTN_BORDE}>Cancelar</button><button type="button" onClick={() => { setColoresPub(colores.map(c => c.id === colorSel.id ? colorSel : c)); setVentana('tema-ok') }} className={BTN_ORO}>Publicar</button></>}>
          <Aviso icono="palette" tono="border-info bg-info-bg text-on-info-bg">¿Confirma publicar los ajustes de paleta institucional para todas las pantallas del Módulo 1?</Aviso>
        </Modal>
      )}
      {ventana === 'tema-ok' && (
        <Modal title="Tema institucional aplicado" size="max-w-xl" onClose={cerrar} footer={<>{PROTO}<button type="button" onClick={cerrar} className={BTN_ORO}>Volver a Identidad</button></>}>
          <Aviso icono="check_circle" tono="border-success bg-success-bg text-on-success-bg">El tema institucional se aplicó en modo prototipo sin persistencia real.</Aviso>
        </Modal>
      )}
      {ventana === 'padron' && (
        <Modal title="Ayuda: verificación de fuente del padrón" size="max-w-xl" onClose={cerrar} footer={<button type="button" onClick={cerrar} className={BTN_ORO}>Cerrar</button>}>
          <Aviso icono="help" tono="border-info bg-info-bg text-on-info-bg"><p className="font-label text-label-md">Fuente del padrón institucional pendiente de integración</p><p>La validación automática de RUC / padrón oficial (SUNAT / MINEDU) se habilitará en despliegue productivo.</p></Aviso>
        </Modal>
      )}
      {ventana === 'codigo' && (
        <Modal title="Código institucional de solo lectura" size="max-w-xl" onClose={cerrar} footer={<button type="button" onClick={cerrar} className={BTN_ORO}>Entendido</button>}>
          <Aviso icono="lock" tono="border-info bg-info-bg text-on-info-bg">El código modular / institucional queda bloqueado tras la inicialización para preservar la trazabilidad en auditoría y reportes oficiales.</Aviso>
        </Modal>
      )}
      {ventana === 'ampliada' && (
        <Modal title="Vista previa ampliada de marca" size="max-w-xl" onClose={cerrar} footer={<button type="button" onClick={cerrar} className={BTN_ORO}>Cerrar</button>}>
          <div className="flex items-center gap-gutter-md rounded p-gutter-lg text-on-primary" style={{ background: colores[0].hex }}>
            <img src={escudoActual} alt="Escudo" className="h-14 w-14 object-contain" />
            <div><p className="font-headline text-headline-sm">{datos.ie}</p><p className="font-body text-body-sm">Sistema de Gestión de Matrículas y Asistencias · Versión {datos.version}</p></div>
          </div>
          <p className="font-body text-body-sm text-muted">Previsualización de contraste con azul institucional y acentos.</p>
        </Modal>
      )}
    </div>
  )
}
