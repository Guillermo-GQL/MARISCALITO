import { useEffect, useState } from 'react'
import { aulas, cursos, docentes, grados, periodoVigente, periodos, secciones, tutorias } from '../base/datos'
import { ExportarReporte } from './ExportarReporte'
import { TODOS, aforoTexto, aniosRegistrados, filasDelPeriodo, filtrar, totales, type FilaSeccion, type Filtros } from './datos'
import './reportes.css'

type Variante = 'secciones' | 'resumen'

const TEXTOS: Record<Variante, { titulo: string; descripcion: string }> = {
  secciones: { titulo: 'Consulta de secciones', descripcion: 'Aforo aprobado, reservas incluidas, matrícula y vacantes del periodo seleccionado.' },
  resumen: { titulo: 'Resumen académico', descripcion: 'Consolida grados, secciones, cursos, docentes y carga horaria del periodo seleccionado.' },
}

/**
 * Figma: "M2 · Coordinador · 04 · Consulta de secciones" (1:12254) y "M2 · Coordinador · 07 · Resumen académico" (1:12623).
 * Las dos pantallas comparten filtros, tabla y la ventana "Exportar información" (1:16624).
 * Rutas: #academico/reportes/secciones y #academico/reportes/resumen
 */
export function ReporteSecciones({ variante }: { variante: Variante }) {
  // Suscripción a los datos compartidos: si otra pantalla los cambia, el reporte se actualiza.
  periodos.usar(); secciones.usar(); aulas.usar(); tutorias.usar(); docentes.usar(); grados.usar(); cursos.usar()
  const inicial: Filtros = { periodoId: periodoVigente().id, gradoId: TODOS, estado: TODOS, salon: TODOS }
  const [borrador, setBorrador] = useState<Filtros>(inicial)
  const [aplicados, setAplicados] = useState<Filtros>(inicial)
  const [abierto, setAbierto] = useState<keyof Filtros | null>(null)
  const [exportar, setExportar] = useState(false)

  const anios = aniosRegistrados()
  const anioDe = (id: string) => anios.find(a => a.id === id)?.anio ?? ''
  const delPeriodo = filasDelPeriodo(aplicados.periodoId)
  const filas = filtrar(delPeriodo, aplicados)
  const t = totales(filas)
  const anio = anioDe(aplicados.periodoId)
  const salones = [...new Set(filasDelPeriodo(borrador.periodoId).map(f => f.salon))].sort()

  useEffect(() => {
    if (!abierto) return
    const fuera = (evento: MouseEvent) => { if (!(evento.target instanceof Element) || !evento.target.closest('.m2r-filtro')) setAbierto(null) }
    const tecla = (evento: KeyboardEvent) => { if (evento.key === 'Escape') setAbierto(null) }
    document.addEventListener('mousedown', fuera); document.addEventListener('keydown', tecla)
    return () => { document.removeEventListener('mousedown', fuera); document.removeEventListener('keydown', tecla) }
  }, [abierto])

  const filtro = (campo: keyof Filtros, texto: string, opciones: { valor: string; texto: string }[], ancho?: number) =>
    <div className="m2r-filtro" style={ancho ? { width: ancho } : undefined}>
      <button type="button" aria-haspopup="listbox" aria-expanded={abierto === campo} onClick={() => setAbierto(abierto === campo ? null : campo)}>{texto}</button>
      {abierto === campo && <ul role="listbox" aria-label={texto}>
        {opciones.map(opcion => <li key={opcion.valor}><button type="button" role="option" aria-selected={borrador[campo] === opcion.valor}
          onClick={() => { setBorrador(actual => ({ ...actual, [campo]: opcion.valor, ...(campo === 'periodoId' ? { salon: TODOS } : {}) })); setAbierto(null) }}>
          {opcion.texto}</button></li>)}
      </ul>}
    </div>

  const tarjetas: [string, number, string][] = variante === 'secciones'
    ? [['Grados', t.grados, '#2563eb'], ['Secciones', t.secciones, '#102d8a'], ['Matriculados', t.matriculados, '#16a34a'], ['Vacantes', t.vacantes, '#f59e0b']]
    : [['Grados', t.grados, '#2563eb'], ['Secciones', t.secciones, '#102d8a'], ['Cursos en catálogo', t.cursos, '#16a34a'], ['Docentes asignados', t.docentes, '#f59e0b']]

  // Como en Figma, se menciona el año siguiente cuando aún no tiene secciones registradas.
  const siguiente = anios.find(a => typeof anio === 'number' && a.anio === anio + 1)
  const informacion = variante === 'secciones'
    ? 'Datos de prototipo: ' + delPeriodo.length + ' secciones de ' + anio + '.' + (siguiente && filasDelPeriodo(siguiente.id).length === 0 ? ' ' + siguiente.anio + ' sin registros.' : '')
    : 'Datos de demostración. Consulta las secciones del periodo seleccionado.'
  const pie = variante === 'secciones'
    ? t.secciones + ' secciones · ' + t.matriculados + ' matriculados · ' + t.vacantes + ' vacantes'
    : 'Mostrando ' + filas.length + ' de ' + delPeriodo.length + ' secciones · ' + t.docentes + ' docentes asignados'

  return <div className={'m2r-reporte m2r-' + variante}>
    <header className="m2r-encabezado">
      <h1>{TEXTOS[variante].titulo}</h1>
      <p>{TEXTOS[variante].descripcion}</p>
      <button type="button" className="m2r-exportar" onClick={() => setExportar(true)}>Exportar reporte</button>
    </header>

    <section className="m2r-filtros" aria-label="Filtros">
      {filtro('periodoId', 'Periodo: ' + anioDe(borrador.periodoId), anios.map(a => ({ valor: a.id, texto: String(a.anio) })))}
      {filtro('gradoId', 'Grado: ' + (borrador.gradoId === TODOS ? TODOS : grados.leer().find(g => g.id === borrador.gradoId)?.corto),
        [{ valor: TODOS, texto: TODOS }, ...grados.leer().map(g => ({ valor: g.id, texto: g.corto }))])}
      {filtro('estado', 'Estado: ' + borrador.estado, [TODOS, 'Abierta', 'Propuesta', 'Inactiva'].map(e => ({ valor: e, texto: e })))}
      {filtro('salon', borrador.salon === TODOS ? 'Buscar sección o salón' : borrador.salon,
        [{ valor: TODOS, texto: TODOS }, ...salones.map(s => ({ valor: s, texto: s }))], 250)}
      <button type="button" className="m2r-consultar" onClick={() => { setAplicados(borrador); setAbierto(null) }}>Consultar</button>
    </section>

    <section className="m2r-tarjetas" aria-label="Totales">
      {tarjetas.map(([titulo, valor, color]) => <div key={titulo} className="m2r-tarjeta">
        <i style={{ background: color }} aria-hidden="true" /><span>{titulo}</span><strong>{valor}</strong>
      </div>)}
    </section>

    <section className="m2r-tabla" aria-labelledby="m2r-tabla-titulo">
      <h2 id="m2r-tabla-titulo">Grados y secciones del periodo {anio}</h2>
      <table>
        <thead><tr>{['Grado', 'Sección', 'Turno', 'Estado', 'Salón', 'Tutor', 'Aforo / reserva / máximo', 'Matriculados (M3 demo)', 'Vacantes']
          .map(columna => <th key={columna} scope="col">{columna}</th>)}</tr></thead>
        <tbody>
          {filas.map(fila => <Fila key={fila.id} fila={fila} completo={variante === 'resumen'} />)}
          {filas.length === 0 && <tr className="m2r-vacia"><td colSpan={9}>Sin secciones para los filtros consultados.</td></tr>}
        </tbody>
      </table>
      <p className="m2r-informacion">{informacion}</p>
      <p className="m2r-pie">{pie}</p>
    </section>

    {exportar && <ExportarReporte titulo={TEXTOS[variante].titulo} anio={anio} filtros={aplicados} filas={filas}
      completas={delPeriodo} completo={variante === 'resumen'} onCerrar={() => setExportar(false)} />}
  </div>
}

function Fila({ fila, completo }: { fila: FilaSeccion; completo: boolean }) {
  const guion = (valor: number | null) => valor === null ? '—' : valor
  return <tr>
    <th scope="row">{fila.grado}</th>
    <td className="m2r-letra">{fila.letra}</td>
    <td>{fila.turno}</td>
    <td><span className={'m2r-estado m2r-estado-' + fila.estado.toLowerCase()}>{fila.estado}</span></td>
    <td>{fila.salon}</td>
    <td>{completo ? fila.tutorCompleto : fila.tutorCorto}</td>
    <td>{aforoTexto(fila)}</td>
    <td>{guion(fila.matriculados)}</td>
    <td>{guion(fila.vacantes)}</td>
  </tr>
}

export const ConsultaSecciones = () => <ReporteSecciones variante="secciones" />
export const ResumenAcademico = () => <ReporteSecciones variante="resumen" />
