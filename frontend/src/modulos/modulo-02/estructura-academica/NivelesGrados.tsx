/** Stitch: catálogo institucional de niveles y grados (RF-09). */
import { useEffect, useState } from 'react'
import { grados, niveles, nombreSeccion, periodoVigente, periodos, secciones } from '../base/datos'
import type { Grado, Nivel } from '../base/datos'
import { BotonM2 } from '../base/componentes/Boton'
import { CerrarModal, ModalM2 } from '../base/componentes/Modal'
import { denominaciones, normalizar, validarGrado, type BorradorGrado, type ErroresGrado } from './modeloGrados'
import './niveles-grados.css'

const fechaHoy = () => new Date().toLocaleDateString('es-PE', { day: 'numeric', month: 'short', year: 'numeric' }).replace(/\./g, '').replace(/ de /g, ' ')
const seccionesEnUso = (gradoId: string, periodoId: string) =>
  secciones.leer().filter(s => s.gradoId === gradoId && s.periodoId === periodoId && s.estado !== 'Inactiva')

function Modal({ titulo, sub, onCerrar, children }: { titulo: string; sub: string; onCerrar: () => void; children: React.ReactNode }) {
  return <ModalM2 titulo={titulo} onCerrar={onCerrar} className="m2n-modal m2n-modal-stitch">
    <CerrarModal onClick={onCerrar} />
    <h2 className="m2n-modal-titulo">{titulo}</h2>
    <p className="m2n-modal-sub">{sub}</p>
    {children}
  </ModalM2>
}

function Campo({ id, etiqueta, error, children }: { id: string; etiqueta: string; error?: string; children: React.ReactNode }) {
  return <div className="m2n-campo">
    <label htmlFor={id}>{etiqueta}</label>
    {children}
    {error && <p id={id + '-error'} className="m2n-error" role="alert">{error}</p>}
  </div>
}

function Aviso({ titulo, texto, error }: { titulo: string; texto: string; error?: boolean }) {
  return <div className={'m2n-aviso' + (error ? ' m2n-aviso-error' : '')} role={error ? 'alert' : undefined}>
    <i aria-hidden="true">!</i><div><strong>{titulo}</strong><span>{texto}</span></div>
  </div>
}


function Estado({ estado }: { estado: string }) {
  return <span className={'m2n-estado m2n-estado-' + estado.toLowerCase()}>{estado}</span>
}

function RegistrarGrado({ nivelId, onCerrar, onGuardado }: { nivelId: string; onCerrar: () => void; onGuardado: (mensaje: string) => void }) {
  const listaNiveles = niveles.usar()
  const [b, setB] = useState<BorradorGrado>({ nivelId, orden: '', codigo: '', denominacion: '' })
  const [errores, setErrores] = useState<ErroresGrado>({})
  const cambiar = (k: keyof BorradorGrado, valor: string) => {
    const siguiente = { ...b, [k]: valor }
    setB(siguiente)
    setErrores(prev => ({ ...prev, [k]: undefined, ...(k === 'orden' || k === 'nivelId' ? { denominacion: undefined } : {}) }))
  }
  const guardar = () => {
    const nuevos = validarGrado(b, grados.leer(), niveles.leer())
    setErrores(nuevos)
    if (Object.keys(nuevos).length) return
    const numero = Number(b.orden)
    const codigo = b.codigo.trim().toUpperCase()
    grados.guardar(actual => [...actual, { id: 'SEC-' + numero, codigo, numero, corto: numero + '.º', denominacion: denominaciones[numero - 1], nivelId: b.nivelId, estado: 'Activo' as const, actualizado: fechaHoy() }].sort((a, z) => a.numero - z.numero))
    onGuardado('Grado ' + codigo + ' registrado.')
  }
  return <Modal titulo="Registrar grado" sub="Complete los datos del nuevo grado oficial en el catálogo institucional." onCerrar={onCerrar}>
    <form className="m2n-form" noValidate onSubmit={e => { e.preventDefault(); guardar() }}>
      <div className="m2n-formulario">
        <Campo id="m2n-nivel" etiqueta="Nivel educativo *" error={errores.nivelId}><select id="m2n-nivel" value={b.nivelId} onChange={e => cambiar('nivelId', e.target.value)} aria-invalid={!!errores.nivelId} required>
          <option value="">Seleccionar nivel</option>{listaNiveles.filter(n => n.estado === 'Activo').map(n => <option key={n.id} value={n.id}>{n.nombre}</option>)}
        </select></Campo>
        <Campo id="m2n-orden" etiqueta="Orden *" error={errores.orden}><input id="m2n-orden" type="number" min={1} max={5} step={1} placeholder="Ej. 1, 2, 5" value={b.orden} onChange={e => cambiar('orden', e.target.value)} aria-invalid={!!errores.orden} required /></Campo>
        <div className="m2n-ancho"><Campo id="m2n-codigo" etiqueta="Código único *" error={errores.codigo}><input id="m2n-codigo" placeholder="Ej. SEC-01" maxLength={10} value={b.codigo} onChange={e => cambiar('codigo', e.target.value.toUpperCase())} aria-invalid={!!errores.codigo} required /></Campo></div>
        <div className="m2n-ancho"><Campo id="m2n-denominacion" etiqueta="Denominación oficial *" error={errores.denominacion}><input id="m2n-denominacion" placeholder="Ej. Primero de secundaria, Quinto de secundaria" maxLength={50} value={b.denominacion} onChange={e => cambiar('denominacion', e.target.value)} aria-invalid={!!errores.denominacion} required /></Campo></div>
      </div>
      <div className="m2n-nota"><span aria-hidden="true">⛨</span> Se valida código único institucional y unicidad de orden y denominación dentro del mismo nivel, incluyendo registros inactivos.</div>
      <div className="m2n-acciones"><BotonM2 variante="secundario" onClick={onCerrar}>Cancelar</BotonM2><BotonM2 type="submit" className="m2n-principal">▣ Registrar grado</BotonM2></div>
    </form>
  </Modal>
}

function EditarGrado({ grado, onCerrar, onGuardado }: { grado: Grado; onCerrar: () => void; onGuardado: (mensaje: string) => void }) {
  const [denominacion, setDenominacion] = useState(grado.denominacion)
  const [estado, setEstado] = useState<Grado['estado']>(grado.estado)
  const [error, setError] = useState<string | null>(null)
  const periodo = periodoVigente(periodos.usar())
  const huboCambio = denominacion.trim() !== grado.denominacion || estado !== grado.estado

  const guardar = () => {
    const errores = validarGrado({ nivelId: grado.nivelId, orden: String(grado.numero), codigo: grado.codigo, denominacion }, grados.leer(), niveles.leer(), grado.id)
    if (Object.keys(errores).length) { setError(Object.values(errores)[0]!); return }
    if (estado === 'Activo' && niveles.leer().find(n => n.id === grado.nivelId)?.estado !== 'Activo') { setError('Activa el nivel antes de activar el grado.'); return }
    if (estado === 'Inactivo' && grado.estado === 'Activo') {
      const enUso = seccionesEnUso(grado.id, periodo.id)
      if (enUso.length) { setError(`No se puede desactivar: ${enUso.map(nombreSeccion).join(', ')} siguen activas en el periodo ${periodo.anio}.`); return }
    }
    grados.guardar(lista => lista.map(g => g.id === grado.id ? { ...g, denominacion: denominaciones[grado.numero - 1], estado, actualizado: fechaHoy() } : g))
    onGuardado(`Grado ${grado.codigo} actualizado.`)
  }

  return <Modal titulo="Editar grado" sub="Actualiza el grado; cancelar o cerrar descarta el borrador." onCerrar={onCerrar}>
    <div className="m2n-formulario">
      <Campo id="m2n-e-codigo" etiqueta="Código único"><input id="m2n-e-codigo" value={grado.codigo} disabled /></Campo>
      <Campo id="m2n-e-denominacion" etiqueta="Denominación oficial *" error={error && !denominacion.trim() ? error : undefined}>
        <input id="m2n-e-denominacion" value={denominacion} onChange={e => { setDenominacion(e.target.value); setError(null) }} aria-invalid={!denominacion.trim()} />
      </Campo>
      <Campo id="m2n-e-nivel" etiqueta="Nivel educativo"><input id="m2n-e-nivel" value="Secundaria" disabled /></Campo>
      <Campo id="m2n-e-orden" etiqueta="Orden"><input id="m2n-e-orden" value={grado.numero} disabled /></Campo>
      <Campo id="m2n-e-estado" etiqueta="Estado">
        <select id="m2n-e-estado" value={estado} onChange={e => { setEstado(e.target.value as Grado['estado']); setError(null) }}>
          <option value="Activo">Activo</option><option value="Inactivo">Inactivo</option>
        </select>
      </Campo>
    </div>
    {error && denominacion.trim()
      ? <Aviso error titulo="No se pudo guardar." texto={error} />
      : <Aviso titulo="El catálogo conserva el historial." texto="Un grado inactivo no está disponible para nuevas asignaciones." />}
    <div className="m2n-acciones">
      <BotonM2 variante="secundario" onClick={onCerrar}>Cancelar</BotonM2>
      <BotonM2 className="m2n-principal" disabled={!huboCambio} onClick={guardar}>Guardar cambios</BotonM2>
    </div>
  </Modal>
}


function NivelModal({ nivel, onCerrar, onGuardado }: { nivel?: Nivel; onCerrar: () => void; onGuardado: (mensaje: string) => void }) {
  const [estado, setEstado] = useState<Nivel['estado']>(nivel?.estado ?? 'Activo')
  const [error, setError] = useState('')
  const guardar = () => {
    if (!nivel && niveles.leer().some(n => n.nombre === 'Secundaria')) { setError('Secundaria ya está registrada. Para actualizarla, utiliza Editar.'); return }
    if (estado === 'Inactivo' && grados.leer().some(g => g.nivelId === nivel?.id && g.estado === 'Activo')) { setError('No se puede desactivar el nivel mientras tenga grados activos.'); return }
    niveles.guardar(actual => nivel ? actual.map(n => n.id === nivel.id ? { ...n, estado } : n) : [...actual, { id: 'SEC', nombre: 'Secundaria', estado }])
    onGuardado(nivel ? 'Nivel actualizado.' : 'Nivel registrado.')
  }
  return <Modal titulo={nivel ? 'Editar nivel' : 'Registrar nivel'} sub="Catálogo institucional de niveles educativos." onCerrar={onCerrar}>
    <div className="m2n-formulario">
      <Campo id="m2n-nivel-nombre" etiqueta="Nivel educativo"><input id="m2n-nivel-nombre" value="Secundaria" disabled /></Campo>
      <Campo id="m2n-nivel-codigo" etiqueta="Código"><input id="m2n-nivel-codigo" value="NIV-SEC" disabled /></Campo>
      <Campo id="m2n-nivel-modalidad" etiqueta="Modalidad"><input id="m2n-nivel-modalidad" value="Docente por curso" disabled /></Campo>
      <Campo id="m2n-nivel-estado" etiqueta="Estado"><select id="m2n-nivel-estado" value={estado} onChange={e => { setEstado(e.target.value as Nivel['estado']); setError('') }}><option>Activo</option><option>Inactivo</option></select></Campo>
    </div>
    {error && <Aviso error titulo="No se pudo guardar." texto={error} />}
    <div className="m2n-acciones"><BotonM2 variante="secundario" onClick={onCerrar}>Cancelar</BotonM2><BotonM2 className="m2n-principal" onClick={guardar}>{nivel ? 'Guardar cambios' : 'Registrar nivel'}</BotonM2></div>
  </Modal>
}

type Dialogo = { tipo: 'registrar-grado' | 'registrar-nivel' } | { tipo: 'editar-grado' | 'editar-nivel'; id: string }
export default function NivelesGrados() {
  const lista = grados.usar(), listaNiveles = niveles.usar()
  const [nivelId, setNivelId] = useState(listaNiveles[0]?.id ?? '')
  const nivel = listaNiveles.find(n => n.id === nivelId) ?? listaNiveles[0]
  const [busqueda, setBusqueda] = useState(''), [estado, setEstado] = useState('Todos')
  const [modal, setModal] = useState<Dialogo | null>(null)
  const [aviso, setAviso] = useState('')
  useEffect(() => { if (!aviso) return; const t = setTimeout(() => setAviso(''), 4000); return () => clearTimeout(t) }, [aviso])
  const delNivel = lista.filter(g => g.nivelId === nivel?.id)
  const visibles = delNivel.filter(g => (estado === 'Todos' || g.estado === estado) && normalizar(g.codigo + ' ' + g.denominacion).includes(normalizar(busqueda))).sort((a,z) => a.numero-z.numero)
  const gradoModal = modal?.tipo === 'editar-grado' ? lista.find(g => g.id === modal.id) : undefined
  const nivelModal = modal?.tipo === 'editar-nivel' ? listaNiveles.find(n => n.id === modal.id) : undefined
  const cerrar = () => setModal(null)
  const listo = (mensaje: string) => { cerrar(); setAviso(mensaje) }
  return <div className="m2n m2n-stitch">
    <header className="m2n-cabecera"><div><h1>Niveles y grados</h1><p>Catálogo institucional permanente de niveles educativos y sus grados oficiales, independiente de los periodos lectivos.</p></div></header>
    <section className="m2n-tarjeta m2n-catalogo">
      <div className="m2n-seccion-cabecera"><div><h2>Niveles educativos</h2><p className="m2n-sub">Seleccione un nivel para consultar o administrar sus grados oficiales.</p></div><BotonM2 onClick={() => setModal({ tipo: 'registrar-nivel' })}>＋ Registrar nivel</BotonM2></div>
      {listaNiveles.map(n => <div key={n.id} className={'m2n-fila-nivel' + (n.id === nivel?.id ? ' seleccionada' : '')}>
        <button className="m2n-nivel-selector" type="button" aria-pressed={n.id === nivel?.id} onClick={() => { setNivelId(n.id); setBusqueda(''); setEstado('Todos') }}>
          <span className="m2n-nivel-icono" aria-hidden="true">🎓</span><span><span className="m2n-nivel-info"><b>{n.nombre}</b><span className="m2n-codigo-nivel">NIV-SEC</span><Estado estado={n.estado} /></span><span className="m2n-nivel-detalle">Docente por curso · {lista.filter(g => g.nivelId === n.id).length} grados registrados</span></span>
        </button><button className="m2n-editar" onClick={() => setModal({ tipo: 'editar-nivel', id: n.id })}>✎ Editar</button>
      </div>)}
    </section>
    {nivel && <section className="m2n-tarjeta m2n-lista">
      <div className="m2n-seccion-cabecera"><div><div className="m2n-nivel-info"><h2>Grados de {nivel.nombre}</h2><Estado estado={nivel.estado} /></div><p className="m2n-sub">Código NIV-SEC · Modalidad: Docente por curso</p></div><BotonM2 disabled={nivel.estado !== 'Activo'} onClick={() => setModal({ tipo: 'registrar-grado' })}>＋ Registrar grado</BotonM2></div>
      <div className="m2n-filtros"><input aria-label="Buscar por código o denominación" placeholder="Buscar por código o denominación..." value={busqueda} onChange={e => setBusqueda(e.target.value)} /><select aria-label="Filtrar por estado" value={estado} onChange={e => setEstado(e.target.value)}><option value="Todos">Todos los estados</option><option>Activo</option><option>Inactivo</option></select><button className="m2n-editar" onClick={() => { setBusqueda(''); setEstado('Todos') }}>Limpiar</button><span role="status">{visibles.length} {visibles.length === 1 ? 'grado mostrado' : 'grados mostrados'}</span></div>
      <div className="m2n-tabla-contenedor"><table className="m2n-tabla"><thead><tr><th>Código</th><th>Denominación</th><th>Orden</th><th>Estado</th><th className="m2n-th-acciones">Acciones</th></tr></thead><tbody>
      {visibles.map(g => <tr key={g.id}><td data-label="Código"><b>{g.codigo}</b></td><td data-label="Denominación">{g.denominacion}</td><td data-label="Orden">{g.corto}</td><td data-label="Estado"><Estado estado={g.estado} /></td><td data-label="Acciones" className="m2n-td-acciones"><button className="m2n-editar" aria-label={'Editar ' + g.codigo} onClick={() => setModal({ tipo: 'editar-grado', id: g.id })}>✎ Editar</button></td></tr>)}
      </tbody></table>{!visibles.length && <div className="m2n-vacio" role="status">No hay grados que coincidan con la consulta.</div>}</div>
    </section>}
    {aviso && <div className="m2n-aviso-flotante" role="status">{aviso}</div>}
    {modal?.tipo === 'registrar-grado' && nivel && <RegistrarGrado nivelId={nivel.id} onCerrar={cerrar} onGuardado={listo} />}
    {gradoModal && <EditarGrado grado={gradoModal} onCerrar={cerrar} onGuardado={listo} />}
    {modal?.tipo === 'registrar-nivel' && <NivelModal onCerrar={cerrar} onGuardado={listo} />}
    {nivelModal && <NivelModal nivel={nivelModal} onCerrar={cerrar} onGuardado={listo} />}
  </div>
}
