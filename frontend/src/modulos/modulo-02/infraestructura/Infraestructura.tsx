/** Figma: "Infraestructura" (1:10451). Ruta: #academico/infraestructura. Modales en ModalesSalon.tsx. */
import { useEffect, useMemo, useState } from 'react'
import { aulas, nombreSeccion, TURNOS } from '../base/datos'
import { BotonM2 } from '../base/componentes/Boton'
import { detalleDe, detalles, estadoVisible, ocupacionDeAula, resumenInfraestructura, seccionDeAula, vacantesDeAula } from './datos'
import { ubicacionDe, ubicaciones, pisos, pabellones, maximoDe } from './catalogos'
import { DetalleSalon, RegistrarSalon } from './ModalesSalon'
import { EditarAula, VincularAula } from './AccionesAula'
import './acciones-aula.css'
import { secciones } from '../base/datos'
import './infraestructura.css'

const POR_PAGINA = 6
const sinNumero = '—'
const normalizar = (t: string) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim()

export default function Infraestructura() {
  const lista = aulas.usar()
  const det=detalles.usar(), secs=secciones.usar(), u=ubicaciones.usar(), ps=pisos.usar(), pb=pabellones.usar() // la ocupación y el turno se recalculan cuando cambian
  const [cargando, setCargando] = useState(true)
  const [busqueda, setBusqueda] = useState('')
  const [pisoFiltro,setPisoFiltro]=useState(''),[pabFiltro,setPabFiltro]=useState('')
  const [turno, setTurno] = useState('')
  const [estado, setEstado] = useState('')
  const [aplicado, setAplicado] = useState({ busqueda: '', turno: '', estado: '' })
  const [pagina, setPagina] = useState(1)
  const [modal, setModal] = useState<{ tipo: 'registrar' } | { tipo: 'editar' | 'detalle' | 'vincular'; id: string } | null>(null)
  const [aviso, setAviso] = useState<string | null>(null)
  useEffect(() => { const t = setTimeout(() => setCargando(false), 350); return () => clearTimeout(t) }, [])
  useEffect(() => { if (!aviso) return; const t = setTimeout(() => setAviso(null), 4000); return () => clearTimeout(t) }, [aviso])

  const resumen = resumenInfraestructura(lista)
  const filas = useMemo(() => lista.map(aula => ({ aula, estado: estadoVisible(aula), detalle: detalleDe(aula), seccion: seccionDeAula(aula.id) })).filter(f => {
    const q = normalizar(aplicado.busqueda)
    const lugar=ubicacionDe(f.aula.id)
    if(pisoFiltro&&lugar.piso?.id!==pisoFiltro||pabFiltro&&lugar.pabellon?.id!==pabFiltro)return false
    if (aplicado.turno && f.detalle.turno !== aplicado.turno) return false
    if (aplicado.estado && f.estado !== aplicado.estado) return false
    return !q || [f.aula.codigo, f.aula.nombre, f.seccion ? nombreSeccion(f.seccion) : ''].some(x => normalizar(x).includes(q))
  }), [lista, aplicado, det, secs, u, ps, pb, pisoFiltro, pabFiltro])

  const paginas = Math.max(Math.ceil(filas.length / POR_PAGINA), 1)
  const actual = Math.min(pagina, paginas)
  const visibles = filas.slice((actual - 1) * POR_PAGINA, actual * POR_PAGINA)
  const aulaModal = modal && modal.tipo !== 'registrar' ? lista.find(a => a.id === modal.id) : undefined
  const sinAforo = resumen.pendientes.map(a => a.codigo)

  const aplicar = () => { setAplicado({ busqueda, turno, estado }); setPagina(1) }
  const exportar = () => {
    const encabezado = ['Código', 'Salón', 'Sección', 'Turno', 'Estado', 'Aforo aprobado', 'Generales', 'Reserva PCD', 'Ocupados', 'Disponibles']
    const filasCsv = filas.map(({ aula, estado: est, detalle, seccion }) => [aula.codigo, aula.nombre, seccion ? nombreSeccion(seccion) : '', detalle.turno, est,
      aula.aforoAprobado ? aula.aforo : '', aula.aforoAprobado ? detalle.generales : '', aula.aforoAprobado ? detalle.reservas : '', ocupacionDeAula(aula.id),
      aula.aforoAprobado ? vacantesDeAula(aula.id) : ''])
    const csv = [encabezado, ...filasCsv].map(fila => fila.map(c => '"' + String(c).replace(/"/g, '""') + '"').join(',')).join('\n')
    const enlace = document.createElement('a')
    enlace.href = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' }))
    enlace.download = 'infraestructura_salones.csv'
    enlace.click()
    URL.revokeObjectURL(enlace.href)
    setAviso('Exportación generada con ' + filas.length + ' salones.')
  }

  return <div className="m2i">
    <header className="m2i-cabecera">
      <div>
        <h1>Aulas</h1>
        <p>Gestiona los salones registrados, el aforo aprobado por entidad verificadora y las vacantes disponibles por sección.</p>
      </div>
      <BotonM2 className="m2i-registrar" onClick={() => setModal({ tipo: 'registrar' })}>＋ Registrar salón</BotonM2>
    </header>

    <section className="m2i-kpis" aria-label="Resumen de infraestructura">
      <article className="m2i-kpi m2i-kpi-1"><span>Salones registrados</span><strong>{resumen.salones}</strong><small>{resumen.activos} activos</small></article>
      <article className="m2i-kpi m2i-kpi-2"><span>Aforo total aprobado</span><strong>{resumen.aforoTotal}</strong><small>{resumen.conAforo} aforos aprobados</small></article>
      <article className="m2i-kpi m2i-kpi-3"><span>Ocupación actual</span><strong>{resumen.ocupados}</strong><small>{resumen.ocupados} ocupados / {resumen.aforoTotal} cupos aprobados</small></article>
      <article className="m2i-kpi m2i-kpi-4"><span>Vacantes disponibles</span><strong>{resumen.vacantes}</strong><small>Reservas dentro del aforo</small></article>
    </section>

    <section className="m2i-tarjeta m2i-lista" aria-busy={cargando}>
      <h2>Salones y capacidad</h2>
      <p className="m2i-sub">Consulta el salón vinculado, el aforo aprobado con sustento, la ocupación y las vacantes disponibles dentro del aforo.</p>
      <form className="m2i-filtros" onSubmit={ev => { ev.preventDefault(); aplicar() }}>
        <input type="search" aria-label="Buscar por código, salón o sección" placeholder="Buscar por código, salón o sección" value={busqueda} onChange={ev => setBusqueda(ev.target.value)} />
        <select aria-label="Pabellón" value={pabFiltro} onChange={e=>{setPabFiltro(e.target.value);setPisoFiltro('');setPagina(1)}}><option value="">Todos los pabellones</option>{pb.map(p=><option key={p.id} value={p.id}>{p.nombre}</option>)}</select>
        <select aria-label="Piso" value={pisoFiltro} onChange={e=>{setPisoFiltro(e.target.value);setPagina(1)}}><option value="">Todos los pisos</option>{ps.filter(p=>!pabFiltro||p.pabellonId===pabFiltro).map(p=><option key={p.id} value={p.id}>{p.nombre} · {pb.find(b=>b.id===p.pabellonId)?.nombre}</option>)}</select>
        <select aria-label="Turno" value={turno} onChange={ev => setTurno(ev.target.value)}>
          <option value="">Turno: Todos</option>
          {TURNOS.map(t => <option key={t} value={t}>Turno: {t}</option>)}
        </select>
        <select aria-label="Estado" value={estado} onChange={ev => setEstado(ev.target.value)}>
          <option value="">Estado: Todos</option>
          <option value="Activo">Estado: Activo</option>
          <option value="Sobreaforo">Estado: Sobreaforo</option>
          <option value="Inactivo">Estado: Inactivo</option>
        </select>
        <BotonM2 type="submit" className="m2i-aplicar">Aplicar filtros</BotonM2>
        <BotonM2 variante="secundario" className="m2i-exportar" onClick={exportar} disabled={!filas.length}>Exportar</BotonM2>
      </form>

      <div className="m2i-tabla-contenedor">
        <table className="m2i-tabla">
          <thead><tr><th>Código</th><th>Salón</th><th>Sección</th><th>Turno</th><th>Estado</th><th>Aforo aprobado</th><th>Generales</th><th>Reserva PCD</th><th>Ocupados</th><th>Disponibles</th><th>Acciones</th></tr></thead>
          <tbody>
            {cargando && [0, 1, 2, 3, 4, 5].map(i => <tr key={i} className="m2i-esqueleto" aria-hidden="true"><td colSpan={11}><span /></td></tr>)}
            {!cargando && visibles.map(({ aula, estado: est, detalle, seccion }) => {
              const aprobado = aula.aforoAprobado
              return <tr key={aula.id}>
                <td data-label="Código">{aula.codigo}</td>
                <td data-label="Salón">{aula.nombre}<br/><small>{ubicacionDe(aula.id).pabellon?.nombre} · {ubicacionDe(aula.id).piso?.nombre}</small></td>
                <td data-label="Sección">{seccion ? nombreSeccion(seccion).replace('.º', '.°') + ' · Máx. '+maximoDe(seccion) : sinNumero}</td>
                <td data-label="Turno">{detalle.turno}</td>
                <td data-label="Estado"><span className={'m2i-estado m2i-estado-' + est.toLowerCase()}>{est}</span></td>
                <td data-label="Aforo aprobado">{aprobado ? aula.aforo : sinNumero}</td>
                <td data-label="Generales">{aprobado ? detalle.generales : sinNumero}</td>
                <td data-label="Reserva PCD">{aprobado ? detalle.reservas : sinNumero}</td>
                <td data-label="Ocupados">{ocupacionDeAula(aula.id)}</td>
                <td data-label="Disponibles">{aprobado && est !== 'Inactivo' ? vacantesDeAula(aula.id) : sinNumero}</td>
                <td data-label="Acciones"><div className="m2i-acciones-aula">
                  <button type="button" className="m2i-accion" onClick={() => setModal({ tipo: 'detalle', id: aula.id })} aria-label={'Detalle ' + aula.codigo}>Detalle</button>
                  <button type="button" className="m2i-accion" onClick={() => setModal({ tipo: 'vincular', id: aula.id })} aria-label={'Vincular ' + aula.codigo}>Vincular</button>
                  <button type="button" className="m2i-accion" onClick={() => setModal({ tipo: 'editar', id: aula.id })} aria-label={'Editar ' + aula.codigo}>Editar</button>
                </div></td>
              </tr>
            })}
          </tbody>
        </table>
        {!cargando && filas.length === 0 && <div className="m2i-vacio" role="status">
          <strong>Sin resultados</strong><p>Ningún salón coincide con los filtros elegidos.</p>
          <button type="button" className="m2i-enlace" onClick={() => { setBusqueda(''); setTurno(''); setEstado(''); setAplicado({ busqueda: '', turno: '', estado: '' }) }}>Limpiar filtros</button>
        </div>}
      </div>

      <p className="m2i-regla">Vacantes reservadas dentro del aforo aprobado: generales + reservas ≤ aforo. No son cupos adicionales.</p>
      <div className="m2i-pie">
        <p className="m2i-pie-nota">{sinAforo.length
          ? `${sinAforo.join(', ')}: sin aforo validado. No permite ofertar vacantes hasta registrar aprobación.`
          : 'Todos los salones tienen aforo aprobado.'}</p>
        <span className="m2i-pie-conteo">Mostrando {visibles.length} de {filas.length} salones</span>
        <div className="m2i-paginador">
          <button type="button" aria-label="Página anterior" disabled={actual <= 1} onClick={() => setPagina(actual - 1)}>‹</button>
          <button type="button" aria-label="Página siguiente" disabled={actual >= paginas} onClick={() => setPagina(actual + 1)}>›</button>
        </div>
      </div>
    </section>

    <div className="m2i-resumen">
      <section className="m2i-tarjeta m2i-info">
        <h2>Capacidad y sustento</h2>
        <p>El aforo aprobado de cada salón es certificado por entidad verificadora. Las vacantes reservadas para PCD son parte del aforo total aprobado, no un adicional.</p>
        <div className="m2i-insignias"><span className="m2i-insignia m2i-insignia-azul">{resumen.conSustento} con sustento</span>
          <span className="m2i-insignia">{resumen.pendientes.length} pendientes</span></div>
      </section>
      <section className="m2i-tarjeta m2i-info">
        <h2>Alertas de capacidad</h2>
        <p>
          {resumen.sobreaforo.map(a => `${a.codigo}: ${ocupacionDeAula(a.id)} matriculados / aforo ${a.aforo}. Exceso: ${ocupacionDeAula(a.id) - a.aforo}; nuevas asignaciones bloqueadas. `)}
          {sinAforo.length > 0 && `${sinAforo.join(', ')}: sin aforo aprobado.`}
          {!resumen.sobreaforo.length && !sinAforo.length && 'Sin alertas de capacidad.'}
        </p>
        <div className="m2i-insignias"><span className="m2i-insignia m2i-insignia-azul">{resumen.sobreaforo.length} sobreaforo</span>
          <span className="m2i-insignia">{resumen.pendientes.length} pendientes</span></div>
      </section>
    </div>

    {aviso && <div className="m2i-aviso-flotante" role="status">{aviso}</div>}
    {modal?.tipo === 'registrar' && <RegistrarSalon onCerrar={() => setModal(null)} onGuardado={m => { setModal(null); setAviso(m) }} />}
    {modal?.tipo === 'editar' && aulaModal && <EditarAula aula={aulaModal} onCerrar={() => setModal(null)} onGuardado={m => { setModal(null); setAviso(m) }} />}
    {modal?.tipo === 'vincular' && aulaModal && <VincularAula aula={aulaModal} onCerrar={() => setModal(null)} onGuardado={m => { setModal(null); setAviso(m) }} />}
    {modal?.tipo === 'detalle' && aulaModal && <DetalleSalon aula={aulaModal} onCerrar={() => setModal(null)} onEditar={() => setModal({ tipo: 'editar', id: aulaModal.id })} />}
  </div>
}

