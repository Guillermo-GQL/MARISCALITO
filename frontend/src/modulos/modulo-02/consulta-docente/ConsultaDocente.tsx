import { useState, type FormEvent } from 'react'
import { BotonM2 } from '../base/componentes/Boton'
import { DIAS, nombreDocente } from '../base/datos'
import { hrefM2, parametrosRuta, useHashM2 } from '../base/rutas'
import { useSesionM2 } from '../base/sesion'
import { consultarDocente, filtrosIniciales, useDatosConsulta } from './datosConsulta'
import { SelectorConsulta } from './SelectorConsulta'
import './consulta-docente.css'

type Vista = 'consulta' | 'horario'

/** Figma: M2 · Coordinador · 05 · Consulta por docente (1:12992). */
export function ConsultaPorDocente() { return <Consulta vista="consulta" /> }

/** Figma: M2 · Coordinador · 06 · Horario por docente (1:13305). */
export function HorarioPorDocente() { return <Consulta vista="horario" /> }

export function MiCarga() {
  useHashM2()
  return <Consulta key={location.hash} vista={parametrosRuta().vista === 'horario' ? 'horario' : 'consulta'} personal />
}

function Consulta({ vista, personal = false }: { vista: Vista; personal?: boolean }) {
  useHashM2()
  const sesion = useSesionM2()
  const datos = useDatosConsulta()
  const iniciales = filtrosIniciales(datos, parametrosRuta(), personal ? sesion?.docenteId ?? '' : undefined)
  const [filtros, setFiltros] = useState(iniciales)
  const [aplicados, setAplicados] = useState(iniciales)
  const [semana, setSemana] = useState('')
  const [sinClases, setSinClases] = useState(false)
  const periodo = datos.periodos.find(p => p.id === filtros.periodoId)
  const docente = datos.docentes.find(d => d.id === filtros.docenteId)
  const resultado = consultarDocente(datos, aplicados, personal)
  const nombre = resultado.docente ? nombreDocente(resultado.docente) : ''
  const horario = vista === 'horario'
  const fechaInicio = periodo?.fechaInicio ?? ''
  const semanas = fechaInicio ? [
    { id: fechaInicio, texto: formatearSemana(fechaInicio) },
    { id: sumarDias(fechaInicio, 7), texto: formatearSemana(sumarDias(fechaInicio, 7)) },
    { id: 'sin-clases', texto: 'Sin clases' },
  ] : []
  const fechaSemana = semana || fechaInicio
  const rutaPersonal = hrefM2('mi-carga', { vista: horario ? 'consulta' : 'horario', periodo: aplicados.periodoId })
  const titulo = personal ? (horario ? 'Mi horario' : 'Mi carga y horario') : horario ? 'Horario por docente' : 'Consulta por docente'

  function aplicar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    setAplicados({ ...filtros, docenteId: personal ? sesion?.docenteId ?? '' : filtros.docenteId })
    setSinClases(horario && fechaSemana === 'sin-clases')
  }

  function exportar() {
    const filas = [
      ['Periodo', 'Docente', 'Curso', 'Especialidad', 'Grado', 'Sección', 'Horas asignadas', 'Salón'],
      ...resultado.carga.map(a => [datos.periodos.find(p => p.id === aplicados.periodoId)?.anio ?? '', nombre,
        a.curso, a.especialidad, a.grado, a.seccion, a.horasSemanales, a.salon]),
    ]
    const csv = filas.map(fila => fila.map(valor => serializarCelda(valor)).join(',')).join('\r\n')
    const url = URL.createObjectURL(new Blob(['\ufeff', csv], { type: 'text/csv;charset=utf-8;' }))
    const enlace = document.createElement('a')
    enlace.href = url
    enlace.download = 'consulta-docente.csv'
    enlace.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  return <section className="m2q-pagina">
    <div className="m2q-encabezado">
      <div><h1>{titulo}</h1><p>{horario
        ? 'Consulta los días, bloques de horas, cursos, secciones y salones asignados al docente.'
        : 'Consulta especialidades, cursos, grados, secciones y horas pedagógicas asignadas.'}</p></div>
      {personal ? <a className="m2q-enlace" href={rutaPersonal}>{horario ? 'Ver carga' : 'Ver horario'}</a>
        : !horario && <BotonM2 className="m2q-accion" disabled={!resultado.carga.length} onClick={exportar}>Exportar reporte</BotonM2>}
    </div>
    <form className="m2q-tarjeta m2q-filtros" onSubmit={aplicar}>
      <SelectorConsulta nombre="Periodo" valor={filtros.periodoId}
        opciones={datos.periodos.map(p => ({ id: p.id, texto: String(p.anio) }))}
        elegir={id => { setFiltros({ ...filtros, periodoId: id }); setSemana('') }} />
      {personal ? <div className="m2q-valor">Docente: {docente ? nombreDocente(docente) : '—'}</div>
        : <SelectorConsulta nombre="Docente" valor={filtros.docenteId}
          opciones={datos.docentes.map(d => ({ id: d.id, texto: nombreDocente(d) }))}
          elegir={id => setFiltros({ ...filtros, docenteId: id, especialidadId: '' })} />}
      {horario ? <SelectorConsulta nombre="Semana" valor={fechaSemana} opciones={semanas} elegir={setSemana} />
        : <SelectorConsulta nombre="Especialidad" valor={filtros.especialidadId}
          opciones={[{ id: '', texto: 'Todas' }, ...datos.especialidades
            .filter(e => docente?.especialidadIds.includes(e.id)).map(e => ({ id: e.id, texto: e.nombre }))]}
          elegir={id => setFiltros({ ...filtros, especialidadId: id })} />}
      <BotonM2 className="m2q-accion" type="submit">Consultar</BotonM2>
    </form>
    {horario ? <Horario resultado={resultado} nombre={nombre} sinClases={sinClases} /> : <Carga resultado={resultado} nombre={nombre} />}
  </section>
}

type Resultado = ReturnType<typeof consultarDocente>

function Carga({ resultado, nombre }: { resultado: Resultado; nombre: string }) {
  const iniciales = resultado.docente ? resultado.docente.nombres.charAt(0) + resultado.docente.apellidos.charAt(0) : ''
  return <>
    {resultado.docente && <div className="m2q-tarjeta m2q-perfil">
      <span className="m2q-avatar" aria-hidden="true">{iniciales}</span>
      <div className="m2q-identidad"><h2>{nombre}</h2><p>Docente {resultado.docente.condicion.toLowerCase()} · {resultado.areas.map(e => e.nombre).join(', ') || 'Sin especialidad'}</p>
        <span className="m2q-tutoria">{resultado.tutor ? 'Tutor asignado' : 'Sin tutor'}</span></div>
      <dl className="m2q-indicadores">
        <div><dt>Cursos</dt><dd>{resultado.cursos}</dd></div>
        <div><dt>Secciones</dt><dd>{resultado.secciones}</dd></div>
        <div><dt>Horas asignadas</dt><dd>{resultado.horas}</dd></div>
      </dl>
    </div>}
    <div className="m2q-tarjeta m2q-resultados">
      <h2>Cursos, grados y secciones asignadas</h2>
      <div className="m2q-tabla-scroll">
        <table className="m2q-tabla m2q-carga">
          <thead><tr>{['Curso', 'Especialidad', 'Grado', 'Sección', 'Horas asignadas', 'Salón'].map(t => <th key={t} scope="col">{t}</th>)}</tr></thead>
          <tbody>{resultado.carga.map(a => <tr key={a.id}><th scope="row">{a.curso}</th><td>{a.especialidad}</td>
            <td>{a.grado}</td><td>{a.seccion}</td><td>{a.horasSemanales}</td><td>{a.salon}</td></tr>)}
            {!resultado.carga.length && <tr><td colSpan={6}>No hay asignaciones para la consulta seleccionada.</td></tr>}</tbody>
        </table>
      </div>
      <div className="m2q-total"><strong>Total de horas pedagógicas semanales</strong><strong>{resultado.horas} horas asignadas</strong></div>
    </div>
  </>
}

function Horario({ resultado, nombre, sinClases }: { resultado: Resultado; nombre: string; sinClases: boolean }) {
  const franjas = sinClases ? [] : resultado.franjas
  const indicadores = [
    ['Horas semanales', resultado.horas], ['Cursos', resultado.cursos],
    ['Secciones', resultado.secciones], ['Conflictos', sinClases ? 0 : resultado.conflictos],
  ] as const
  return <>
    <dl className="m2q-resumen">{indicadores.map(([titulo, cantidad]) =>
      <div className="m2q-tarjeta" key={titulo}><dt>{titulo}</dt><dd>{cantidad}</dd></div>)}</dl>
    <div className="m2q-tarjeta m2q-resultados">
      <h2>Horario semanal{nombre && ' · ' + nombre}</h2>
      <div className="m2q-tabla-scroll">
        <table className="m2q-tabla m2q-horario">
          <thead><tr><th scope="col">Hora</th>{DIAS.map(d => <th scope="col" key={d}>{d}</th>)}</tr></thead>
          <tbody>{franjas.map(({ inicio, fin }) => <tr key={inicio + fin}>
            <th scope="row">{inicio}–{fin}</th>
            {DIAS.map(dia => {
              const entradas = resultado.agenda.filter(p => p.bloque.dia === dia && p.bloque.inicio === inicio && p.bloque.fin === fin)
              return <td key={dia}>{entradas.length ? entradas.map(p => <div className="m2q-bloque" key={p.id}>
                <strong>{p.fila.curso}</strong><span>{p.fila.grado} {p.fila.seccion} · {p.salon}</span>
              </div>) : <div className="m2q-bloque m2q-libre">Libre</div>}</td>
            })}
          </tr>)}
          {!franjas.length && <tr><td colSpan={6}>No hay bloques programados para la consulta seleccionada.</td></tr>}</tbody>
        </table>
      </div>
      {!sinClases && !!resultado.agenda.length && <p className={'m2q-aviso' + (resultado.conflictos ? ' m2q-conflictos' : '')}>
        {resultado.conflictos ? `Se encontraron ${resultado.conflictos} cruces de docente o salón.` : 'Sin cruces de docente ni salón en el horario consultado.'}</p>}
    </div>
  </>
}

function sumarDias(fecha: string, dias: number) {
  const resultado = new Date(fecha + 'T12:00:00Z')
  resultado.setUTCDate(resultado.getUTCDate() + dias)
  return resultado.toISOString().slice(0, 10)
}

function formatearSemana(fecha: string) {
  const inicio = new Date(fecha + 'T12:00:00')
  const fin = new Date(inicio)
  inicio.setDate(inicio.getDate() - (inicio.getDay() + 6) % 7)
  fin.setTime(inicio.getTime())
  fin.setDate(fin.getDate() + 4)
  const formato = new Intl.DateTimeFormat('es-PE', { day: 'numeric', month: 'long' })
  return inicio.getMonth() === fin.getMonth()
    ? `${inicio.getDate()}–${fin.getDate()} ${new Intl.DateTimeFormat('es-PE', { month: 'long' }).format(inicio).toLocaleLowerCase('es-PE')}`
    : `${formato.format(inicio)} – ${formato.format(fin)}`
}

function serializarCelda(valor: string | number) {
  const texto = String(valor)
  const seguro = /^[\s]*[=+@-]/.test(texto) ? "'" + texto : texto
  return '"' + seguro.replaceAll('"', '""') + '"'
}
