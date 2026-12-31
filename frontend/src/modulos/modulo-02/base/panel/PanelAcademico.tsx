import { grados, secciones, usePeriodoVigente, cursosPeriodo, docentes, especialidades, horarios, bloques, programaciones } from '../datos'
import iconoCursos from '../recursos/kpi-cursos.svg'
import iconoSecciones from '../recursos/kpi-secciones.svg'
import iconoDocentes from '../recursos/kpi-docentes.svg'
import iconoBloques from '../recursos/kpi-bloques.svg'
import iconoPeriodo from '../recursos/resumen-periodo.svg'
import iconoPendientes from '../recursos/resumen-pendientes.svg'
import dona1 from '../recursos/dona-1.svg'
import dona2 from '../recursos/dona-2.svg'
import dona3 from '../recursos/dona-3.svg'
import dona4 from '../recursos/dona-4.svg'
import avisoAforo from '../recursos/aviso-aforo.svg'
import avisoAsignaciones from '../recursos/aviso-asignaciones.svg'
import avisoBloques from '../recursos/aviso-bloques.svg'
import avisoCruces from '../recursos/aviso-cruces.svg'
import avisoAperturas from '../recursos/aviso-aperturas.svg'
import './panel.css'

/* Valores de demostración que pertenecen a otras entidades (cursos, docentes, horarios). */
const CURSOS_HABILITADOS = 10
const DOCENTES_ASIGNADOS = 24
const ESPECIALIDADES = 4
const BLOQUES_PUBLICADOS = 86

const AREAS = [
  { estado: 'Configuradas', total: 3, color: '#102d8a' },
  { estado: 'Vigente', total: 1, color: '#16a34a' },
  { estado: 'Publicada', total: 1, color: '#0891b2' },
  { estado: 'En revisión', total: 1, color: '#d4af37' },
]

const ACTIVIDAD = [
  { responsable: 'Coordinación', accion: 'Periodo actualizado', fecha: '14 oct · 09:20', estado: 'Guardado' },
  { responsable: 'Coordinación', accion: 'Horario de 2.º A', fecha: '13 oct · 16:45', estado: 'Publicado' },
  { responsable: 'Coordinación', accion: 'Asignación docente', fecha: '13 oct · 11:10', estado: 'Guardado' },
]

const AVISOS = [
  { texto: 'Aforo por revisar', total: 1, icono: avisoAforo, tono: 'naranja', tam: [13.2, 13.2] },
  { texto: 'Asignaciones por validar', total: 2, icono: avisoAsignaciones, tono: 'naranja', tam: [13.2, 13.2] },
  { texto: 'Bloques por publicar', total: 1, icono: avisoBloques, tono: 'azul', tam: [13.2, 13.2] },
  { texto: 'Cruces de horario', total: 0, icono: avisoCruces, tono: 'rojo', tam: [11.87, 14.53] },
  { texto: 'Aperturas por aprobar', total: 0, icono: avisoAperturas, tono: 'rojo', tam: [14.53, 13.2] },
] as const

/** Figma: "M2 · Coordinador · NUEVO · 01 · Panel académico" (1:7544). Ruta: #academico */
export default function PanelAcademico() {
  const periodo = usePeriodoVigente()
  const listaGrados = grados.usar().filter(grado => grado.estado === 'Activo')
  // Figma cuenta las 10 secciones registradas del periodo (2 por grado).
  const abiertas = secciones.usar().filter(seccion => seccion.periodoId === periodo.id && seccion.estado==='Abierta')
  const planes=cursosPeriodo.usar(), profesores=docentes.usar(), esp=especialidades.usar(), hs=horarios.usar(), bs=bloques.usar(), progs=programaciones.usar()
  const publicados=new Set(hs.filter(h=>h.periodoId===periodo.id&&h.estado==='Publicado').map(h=>h.id))
  const porGrado = listaGrados.map(grado => ({ grado, total: abiertas.filter(seccion => seccion.gradoId === grado.id).length }))
  const maximo = Math.max(2, ...porGrado.map(item => item.total))
  const pendientes = AVISOS.reduce((suma, aviso) => suma + aviso.total, 0)
  const textoPeriodo = 'Periodo lectivo ' + periodo.anio

  const kpis = [
    { valor: new Set(planes.filter(p=>p.periodoId===periodo.id).map(p=>p.cursoId)).size, titulo: 'Cursos habilitados', detalle: 'Plan curricular', icono: iconoCursos, fondo: '#eff6ff', tam: [19.98, 14.71] },
    { valor: abiertas.length, titulo: 'Secciones abiertas', detalle: listaGrados.length + ' grados de secundaria', icono: iconoSecciones, fondo: '#f0fdfa', tam: [18.15, 18.15] },
    { valor: profesores.filter(d=>d.estado==='Activo').length, titulo: 'Docentes registrados', detalle: esp.filter(e=>e.estado==='Activo').length + ' especialidades', icono: iconoDocentes, fondo: '#fefce8', tam: [19.98, 18.15] },
    { valor: bs.filter(b=>publicados.has(b.horarioId)&&progs.some(p=>p.bloqueId===b.id)).length, titulo: 'Bloques de horarios activos', detalle: 'Distribución semanal', icono: iconoBloques, fondo: '#f1f5f9', tam: [16.32, 19.98] },
  ]

  return <div className="m2-panel">
    <header className="m2-panel-cabecera">
      <div>
        <h1>Panel académico</h1>
        <p>Organización académica del periodo {periodo.anio}</p>
      </div>
      <span className="m2-panel-insignia"><i />{periodo.anio} · Datos de ejemplo</span>
    </header>

    <section className="m2-panel-kpis" aria-label="Indicadores del periodo">
      {kpis.map(kpi => <article key={kpi.titulo} className="m2-tarjeta m2-panel-kpi">
        <span className="m2-panel-kpi-icono" style={{ background: kpi.fondo }}><img src={kpi.icono} alt="" width={kpi.tam[0]} height={kpi.tam[1]} /></span>
        <p className="m2-panel-kpi-valor"><strong>{kpi.valor}</strong><span>{kpi.titulo}</span></p>
        <p className="m2-panel-kpi-detalle">{kpi.detalle}</p>
        <p className="m2-panel-kpi-pie">{textoPeriodo}</p>
      </article>)}
    </section>

    <section className="m2-panel-resumen" aria-label="Resumen">
      <article className="m2-tarjeta m2-panel-dato">
        <img src={iconoPeriodo} alt="" width="19.98" height="18.15" /><span>Periodo lectivo vigente</span><strong>{periodo.anio}</strong>
      </article>
      <article className="m2-tarjeta m2-panel-dato">
        <img src={iconoPendientes} alt="" width="19.98" height="16.32" /><span>Pendientes de revisión</span><strong>{pendientes}</strong>
      </article>
    </section>

    <section className="m2-panel-fila m2-panel-fila-graficos">
      <article className="m2-tarjeta m2-panel-organizacion">
        <h2>Organización académica</h2>
        <p className="m2-panel-sub">Estado de las {AREAS.reduce((suma, area) => suma + area.total, 0)} áreas</p>
        <div className="m2-panel-dona" role="img" aria-label="Áreas: 3 configuradas, 1 vigente, 1 publicada, 1 en revisión">
          <img className="m2-dona-3" src={dona3} alt="" />
          <img className="m2-dona-1" src={dona1} alt="" />
          <img className="m2-dona-2" src={dona2} alt="" />
          <img className="m2-dona-4" src={dona4} alt="" />
          <strong>6</strong><span>áreas</span>
        </div>
        <ul className="m2-panel-leyenda">
          {AREAS.map(area => <li key={area.estado}><i style={{ background: area.color }} /><span>{area.estado}</span><strong>{area.total}</strong></li>)}
        </ul>
        <p className="m2-panel-nota">Resumen del periodo seleccionado</p>
      </article>

      <article className="m2-tarjeta m2-panel-barras">
        <h2>Secciones por grado</h2>
        <p className="m2-panel-sub">Distribución de secciones abiertas</p>
        <p className="m2-panel-barras-leyenda"><i />Secciones</p>
        <div className="m2-panel-grafico">
          <span className="m2-panel-guia" style={{ top: 0 }} /><span className="m2-panel-guia" style={{ top: 38 }} /><span className="m2-panel-guia" style={{ top: 76 }} />
          <span className="m2-panel-base" />
          {porGrado.map(({ grado, total }) => <div key={grado.id} className="m2-panel-barra">
            <strong>{total}</strong>
            <span style={{ height: Math.round(78 * total / maximo) }} title={grado.corto + ': ' + total + ' secciones'} />
            <small>{grado.corto}</small>
          </div>)}
        </div>
      </article>
    </section>

    <section className="m2-panel-fila m2-panel-fila-listas">
      <article className="m2-tarjeta m2-panel-actividad">
        <h2>Actividad académica reciente</h2>
        <p className="m2-panel-sub">Últimos cambios del periodo</p>
        <table>
          <thead><tr><th>Responsable</th><th>Acción</th><th>Fecha</th><th>Estado</th></tr></thead>
          <tbody>{ACTIVIDAD.map(fila => <tr key={fila.accion}><td>{fila.responsable}</td><td>{fila.accion}</td><td>{fila.fecha}</td><td>{fila.estado}</td></tr>)}</tbody>
        </table>
      </article>

      <article className="m2-tarjeta m2-panel-avisos">
        <h2>Avisos académicos</h2>
        <p className="m2-panel-sub">{pendientes} pendientes de revisión</p>
        <ul>
          {AVISOS.map(aviso => <li key={aviso.texto}>
            <span className={'m2-panel-aviso-icono m2-tono-' + aviso.tono}><img src={aviso.icono} alt="" width={aviso.tam[0]} height={aviso.tam[1]} /></span>
            <span>{aviso.texto}</span><strong>{aviso.total}</strong>
          </li>)}
        </ul>
      </article>
    </section>

    <footer className="m2-panel-pie">
      <p>I.E. Mariscal Castilla · Sistema de Gestión de Matrículas y Asistencias<br /><span>Datos de demostración · {periodo.anio}</span></p>
      <p><span>Última actualización: 14 oct {periodo.anio} · 09:20</span></p>
    </footer>
  </div>
}
