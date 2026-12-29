/** Figma: "Niveles y grados" (1:8957), "Registrar grado" (1:12095, variante 32:883) y "Editar grado" (1:16814). Ruta: #academico/niveles-grados. */
import { useEffect, useState } from 'react'
import { grados, niveles, nombreSeccion, periodoVigente, periodos, secciones } from '../base/datos'
import type { Grado } from '../base/datos'
import { BotonM2 } from '../base/componentes/Boton'
import { CerrarModal, ModalM2 } from '../base/componentes/Modal'
import { irM2 } from '../base/rutas'
import './niveles-grados.css'

const ORDINALES = ['Primero', 'Segundo', 'Tercero', 'Cuarto', 'Quinto']
const NUMEROS = [1, 2, 3, 4, 5]
const fechaHoy = () => new Date().toLocaleDateString('es-PE', { day: 'numeric', month: 'short', year: 'numeric' }).replace(/\./g, '').replace(/ de /g, ' ')

/** Secciones del periodo vigente que siguen en uso en un grado (impiden desactivarlo). */
const seccionesEnUso = (gradoId: string, periodoId: string) =>
  secciones.leer().filter(s => s.gradoId === gradoId && s.periodoId === periodoId && s.estado !== 'Inactiva')

function Modal({ titulo, sub, onCerrar, children }: { titulo: string; sub: string; onCerrar: () => void; children: React.ReactNode }) {
  return <ModalM2 titulo={titulo} onCerrar={onCerrar} className="m2n-modal">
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

/* ── Vincular (registrar) grado ── */

function VincularGrado({ onCerrar, onGuardado }: { onCerrar: () => void; onGuardado: (mensaje: string) => void }) {
  const lista = grados.usar()
  const nivel = niveles.leer()[0]
  const faltantes = NUMEROS.filter(n => !lista.some(g => g.numero === n))
  const todosVinculados = faltantes.length === 0
  const [numero, setNumero] = useState<number>(faltantes[0] ?? 5)
  const [codigo, setCodigo] = useState(todosVinculados ? 'SEC-5' : 'SEC-' + faltantes[0])
  const [denominacion, setDenominacion] = useState(ORDINALES[(todosVinculados ? 5 : faltantes[0]) - 1] + ' de secundaria')
  const [estado, setEstado] = useState<Grado['estado']>('Activo')
  const [errores, setErrores] = useState<{ codigo?: string; denominacion?: string }>({})

  const elegir = (n: number) => { setNumero(n); setCodigo('SEC-' + n); setDenominacion(ORDINALES[n - 1] + ' de secundaria'); setErrores({}) }
  const guardar = () => {
    const nuevos: typeof errores = {}
    const cod = codigo.trim().toUpperCase()
    if (!cod) nuevos.codigo = 'Ingresa el código único del grado.'
    else if (grados.leer().some(g => g.codigo.toUpperCase() === cod)) nuevos.codigo = 'Ese código ya existe: no se crean vínculos duplicados.'
    else if (cod !== 'SEC-' + numero) nuevos.codigo = `El código de ${ORDINALES[numero - 1].toLowerCase()} es SEC-${numero}.`
    if (denominacion.trim().toLowerCase() !== (ORDINALES[numero-1]+' de secundaria').toLowerCase()) nuevos.denominacion='Usa la denominación oficial del grado.'
    else if(lista.some(g=>g.nivelId===nivel.id&&(g.numero===numero||g.denominacion.trim().toLowerCase()===denominacion.trim().toLowerCase()))) nuevos.denominacion='Orden o denominación duplicada en el nivel.'
    if (Object.keys(nuevos).length) { setErrores(nuevos); return }
    grados.guardar(actual => [...actual, { id: cod, codigo: cod, numero, corto: numero + '.º', denominacion: denominacion.trim(), nivelId: nivel.id, estado, actualizado: fechaHoy() }]
      .sort((a, b) => a.numero - b.numero))
    onGuardado(`Grado ${cod} vinculado al periodo.`)
  }

  return <Modal titulo="Vincular grado" sub="Vincula un grado al nivel de secundaria y al periodo seleccionado." onCerrar={onCerrar}>
    <div className="m2n-formulario">
      <Campo id="m2n-codigo" etiqueta="Código único" error={errores.codigo}>
        <input id="m2n-codigo" value={codigo} disabled={todosVinculados} onChange={e => { setCodigo(e.target.value); setErrores({}) }} aria-invalid={!!errores.codigo} />
      </Campo>
      <Campo id="m2n-denominacion" etiqueta="Denominación" error={errores.denominacion}>
        <input id="m2n-denominacion" value={denominacion} disabled={todosVinculados} onChange={e => { setDenominacion(e.target.value); setErrores({}) }} aria-invalid={!!errores.denominacion} />
      </Campo>
      <Campo id="m2n-nivel" etiqueta="Nivel"><input id="m2n-nivel" value={nivel.nombre} disabled /></Campo>
      <Campo id="m2n-estado" etiqueta="Estado">
        <select id="m2n-estado" value={estado} disabled={todosVinculados} onChange={e => setEstado(e.target.value as Grado['estado'])}>
          <option value="Activo">Activo</option><option value="Inactivo">Inactivo</option>
        </select>
      </Campo>
      {!todosVinculados && <Campo id="m2n-grado" etiqueta="Grado a vincular">
        <select id="m2n-grado" value={numero} onChange={e => elegir(Number(e.target.value))}>
          {faltantes.map(n => <option key={n} value={n}>{ORDINALES[n - 1]}</option>)}
        </select>
      </Campo>}
    </div>
    {todosVinculados
      ? <Aviso titulo="Todos los grados de Secundaria ya están vinculados al periodo 2026." texto="No se crean vínculos duplicados. Puedes cerrar sin cambios." />
      : <Aviso titulo="Código único por grado." texto="El grado se vincula al nivel de secundaria y al periodo vigente." />}
    <div className="m2n-acciones">
      <BotonM2 variante="secundario" onClick={onCerrar}>Cancelar</BotonM2>
      <BotonM2 className="m2n-principal" disabled={todosVinculados} onClick={guardar}>Vincular grado</BotonM2>
    </div>
  </Modal>
}

/* ── Editar grado ── */

function EditarGrado({ grado, onCerrar, onGuardado }: { grado: Grado; onCerrar: () => void; onGuardado: (mensaje: string) => void }) {
  const [denominacion, setDenominacion] = useState(grado.denominacion)
  const [estado, setEstado] = useState<Grado['estado']>(grado.estado)
  const [error, setError] = useState<string | null>(null)
  const periodo = periodoVigente(periodos.usar())
  const huboCambio = denominacion.trim() !== grado.denominacion || estado !== grado.estado

  const guardar = () => {
    if (denominacion.trim().toLowerCase() !== (ORDINALES[grado.numero-1]+' de secundaria').toLowerCase()) { setError('Usa la denominación oficial del grado.'); return }
    if(grados.leer().some(g=>g.id!==grado.id&&g.nivelId===grado.nivelId&&g.denominacion.toLowerCase()===denominacion.trim().toLowerCase())){setError('Denominación duplicada en el nivel.');return}
    if (estado === 'Inactivo' && grado.estado === 'Activo') {
      const enUso = seccionesEnUso(grado.id, periodo.id)
      if (enUso.length) { setError(`No se puede desactivar: ${enUso.map(nombreSeccion).join(', ')} siguen activas en el periodo ${periodo.anio}.`); return }
    }
    grados.guardar(lista => lista.map(g => g.id === grado.id ? { ...g, denominacion: denominacion.trim(), estado, actualizado: fechaHoy() } : g))
    onGuardado(`Grado ${grado.codigo} actualizado.`)
  }

  return <Modal titulo="Editar grado" sub="Actualiza el grado; cancelar o cerrar descarta el borrador." onCerrar={onCerrar}>
    <div className="m2n-formulario">
      <Campo id="m2n-e-codigo" etiqueta="Código único"><input id="m2n-e-codigo" value={grado.codigo} disabled /></Campo>
      <Campo id="m2n-e-denominacion" etiqueta="Denominación" error={error && !denominacion.trim() ? error : undefined}>
        <input id="m2n-e-denominacion" value={denominacion} onChange={e => { setDenominacion(e.target.value); setError(null) }} aria-invalid={!denominacion.trim()} />
      </Campo>
      <Campo id="m2n-e-nivel" etiqueta="Nivel"><input id="m2n-e-nivel" value="Secundaria" disabled /></Campo>
      <Campo id="m2n-e-estado" etiqueta="Estado">
        <select id="m2n-e-estado" value={estado} onChange={e => { setEstado(e.target.value as Grado['estado']); setError(null) }}>
          <option value="Activo">Activo</option><option value="Inactivo">Inactivo</option>
        </select>
      </Campo>
    </div>
    {error && denominacion.trim()
      ? <Aviso error titulo="No se pudo guardar." texto={error} />
      : <Aviso titulo="Selecciona un campo para modificarlo." texto="Código único · Nivel Secundaria · Guarda para aplicar los cambios" />}
    <div className="m2n-acciones">
      <BotonM2 variante="secundario" onClick={onCerrar}>Cancelar</BotonM2>
      <BotonM2 className="m2n-principal" disabled={!huboCambio} onClick={guardar}>Guardar cambios</BotonM2>
    </div>
  </Modal>
}

/* ── Desactivar / activar ── */

function ConfirmarEstado({ grado, onCerrar, onConfirmado }: { grado: Grado; onCerrar: () => void; onConfirmado: (mensaje: string) => void }) {
  const periodo = periodoVigente(periodos.usar())
  const activar = grado.estado === 'Inactivo'
  const enUso = activar ? [] : seccionesEnUso(grado.id, periodo.id)
  const confirmar = () => {
    grados.guardar(lista => lista.map(g => g.id === grado.id ? { ...g, estado: activar ? 'Activo' : 'Inactivo', actualizado: fechaHoy() } : g))
    onConfirmado(`Grado ${grado.codigo} ${activar ? 'activado' : 'desactivado'}.`)
  }
  return <ModalM2 titulo={(activar ? 'Activar ' : 'Desactivar ') + grado.codigo} onCerrar={onCerrar} className="m2n-modal m2n-modal-chico">
    <CerrarModal onClick={onCerrar} />
    <h2 className="m2n-modal-titulo">{activar ? 'Activar' : 'Desactivar'} {grado.codigo}</h2>
    <p className="m2n-modal-sub">{activar ? 'El grado volverá a estar disponible para nuevas secciones.' : 'El grado no se elimina: conserva su historial y puede activarse de nuevo.'}</p>
    {enUso.length > 0 && <Aviso error titulo="No se puede desactivar." texto={`${enUso.map(nombreSeccion).join(', ')} siguen activas en el periodo ${periodo.anio}.`} />}
    <div className="m2n-acciones">
      <BotonM2 variante="secundario" onClick={onCerrar}>Cancelar</BotonM2>
      <BotonM2 className="m2n-principal" disabled={enUso.length > 0} onClick={confirmar}>{activar ? 'Activar' : 'Desactivar'}</BotonM2>
    </div>
  </ModalM2>
}

/* ── Pantalla ── */

export default function NivelesGrados() {
  const lista = grados.usar()
  const nivel = niveles.usar()[0]
  const periodo = periodoVigente(periodos.usar())
  const [cargando, setCargando] = useState(true)
  const [modal, setModal] = useState<{ tipo: 'vincular' } | { tipo: 'editar' | 'estado'; id: string } | null>(null)
  const [aviso, setAviso] = useState<string | null>(null)
  useEffect(() => { const t = setTimeout(() => setCargando(false), 350); return () => clearTimeout(t) }, [])
  useEffect(() => { if (!aviso) return; const t = setTimeout(() => setAviso(null), 4000); return () => clearTimeout(t) }, [aviso])

  const ordenados = [...lista].sort((a, b) => a.numero - b.numero)
  const rango = ordenados.length ? `${ordenados[0].corto} — ${ordenados[ordenados.length - 1].corto}` : '—'
  const gradoModal = modal && modal.tipo !== 'vincular' ? lista.find(g => g.id === modal.id) : undefined
  const listo = (mensaje: string) => { setModal(null); setAviso(mensaje) }

  return <div className="m2n">
    <header className="m2n-cabecera">
      <div>
        <h1>Niveles y grados</h1>
        <p>Catálogo institucional de niveles y grados, independiente del periodo lectivo.</p>
      </div>
      <div className="m2n-botones">
        <BotonM2 variante="secundario" onClick={() => irM2('periodos')}>Ver periodo</BotonM2>
        <BotonM2 onClick={() => setModal({ tipo: 'vincular' })}>＋ Agregar grado</BotonM2>
      </div>
    </header>

    <section className="m2n-resumen" aria-label="Resumen de configuración">
      <article className="m2n-tarjeta m2n-dato"><span>Nivel educativo</span><strong>{nivel.nombre}</strong>
        <p><b className={'m2n-estado m2n-estado-' + nivel.estado.toLowerCase()}>{nivel.estado}</b>{lista.length} grados vinculados</p></article>
      <article className="m2n-tarjeta m2n-dato"><span>Grados registrados</span><strong>{rango}</strong><p>Códigos únicos por grado</p></article>
      <article className="m2n-tarjeta m2n-dato"><span>Periodo de referencia</span><strong>{periodo.anio} · {periodo.estado}</strong><p>Configuración compartida por los módulos</p></article>
    </section>

    <section className="m2n-tarjeta m2n-lista" aria-busy={cargando}>
      <h2>Grados de secundaria</h2>
      <p className="m2n-sub">Consulta, actualización y activación de los grados registrados.</p>
      <div className="m2n-tabla-contenedor">
        <table className="m2n-tabla">
          <thead><tr><th>Código</th><th>Denominación</th><th>Nivel</th><th>Estado</th><th>Última actualización</th><th className="m2n-th-acciones">Acciones</th></tr></thead>
          <tbody>
            {cargando && [0, 1, 2, 3, 4].map(i => <tr key={i} className="m2n-esqueleto" aria-hidden="true"><td colSpan={6}><span /></td></tr>)}
            {!cargando && ordenados.map(g => <tr key={g.id}>
              <td data-label="Código"><b>{g.codigo}</b></td>
              <td data-label="Denominación">{g.denominacion}</td>
              <td data-label="Nivel">{nivel.nombre}</td>
              <td data-label="Estado"><span className={'m2n-estado m2n-estado-' + g.estado.toLowerCase()}>{g.estado}</span></td>
              <td data-label="Última actualización">{g.actualizado}</td>
              <td data-label="Acciones" className="m2n-td-acciones">
                <button type="button" className="m2n-enlace" onClick={() => setModal({ tipo: 'editar', id: g.id })} aria-label={'Editar ' + g.codigo}>Editar</button>
                <button type="button" className="m2n-desactivar" onClick={() => setModal({ tipo: 'estado', id: g.id })}
                  aria-label={(g.estado === 'Activo' ? 'Desactivar ' : 'Activar ') + g.codigo}>{g.estado === 'Activo' ? 'Desactivar' : 'Activar'}</button>
              </td>
            </tr>)}
          </tbody>
        </table>
        {!cargando && ordenados.length === 0 && <div className="m2n-vacio" role="status"><strong>Aún no hay grados vinculados</strong><p>Usa «Agregar grado» para vincular el primero.</p></div>}
      </div>
      <aside className="m2n-regla"><strong>Regla de configuración</strong>
        <span>Cada grado usa un código único y puede activarse o desactivarse sin eliminar su historial.</span></aside>
    </section>

    {aviso && <div className="m2n-aviso-flotante" role="status">{aviso}</div>}
    {modal?.tipo === 'vincular' && <VincularGrado onCerrar={() => setModal(null)} onGuardado={listo} />}
    {modal?.tipo === 'editar' && gradoModal && <EditarGrado grado={gradoModal} onCerrar={() => setModal(null)} onGuardado={listo} />}
    {modal?.tipo === 'estado' && gradoModal && <ConfirmarEstado grado={gradoModal} onCerrar={() => setModal(null)} onConfirmado={listo} />}
  </div>
}
