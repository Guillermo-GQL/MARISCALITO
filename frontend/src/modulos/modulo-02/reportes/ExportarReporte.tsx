import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { aforoTexto, TODOS, type FilaSeccion, type Filtros } from './datos'

type Formato = 'PDF' | 'CSV'
type Contenido = 'Vista actual' | 'Periodo completo'
type Orientacion = 'Horizontal' | 'Vertical'

const COLUMNAS = ['Grado', 'Sección', 'Turno', 'Estado', 'Salón', 'Tutor', 'Aforo / reserva', 'Matriculados', 'Vacantes']
const celdas = (f: FilaSeccion, completo: boolean) => [f.grado, f.letra, f.turno, f.estado, f.salon, completo ? f.tutorCompleto : f.tutorCorto,
  aforoTexto(f), f.matriculados ?? '—', f.vacantes ?? '—'].map(String)
const escapar = (texto: string) => texto.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!)

/**
 * Figma: "M2 · Reportes · Modal · Exportar información" (1:16624).
 * Genera el archivo en el navegador con los datos de demostración: CSV se descarga; PDF abre la vista de impresión
 * ("Guardar como PDF"). Las opciones de cada campo no están en Figma: pendientes de confirmación.
 */
export function ExportarReporte({ titulo, anio, filtros, filas, completas, completo, onCerrar }: {
  titulo: string; anio: number | ''; filtros: Filtros; filas: FilaSeccion[]; completas: FilaSeccion[]; completo: boolean; onCerrar: () => void
}) {
  const [formato, setFormato] = useState<Formato>('PDF')
  const [nombre, setNombre] = useState('reporte_academico_' + anio)
  const [contenido, setContenido] = useState<Contenido>('Vista actual')
  const [orientacion, setOrientacion] = useState<Orientacion>('Horizontal')
  const [abierto, setAbierto] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const ref = useRef<HTMLDivElement>(null)
  const cerrar = useRef(onCerrar)
  cerrar.current = onCerrar

  useEffect(() => {
    const anterior = document.activeElement
    ref.current?.focus()
    const tecla = (evento: KeyboardEvent) => { if (evento.key === 'Escape') { if (abiertoRef.current) setAbierto(null); else cerrar.current() } }
    document.addEventListener('keydown', tecla)
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', tecla)
      document.body.style.overflow = overflow
      if (anterior instanceof HTMLElement && anterior.isConnected) anterior.focus()
    }
  }, [])
  const abiertoRef = useRef(abierto)
  abiertoRef.current = abierto

  const aplicados = [filtros.gradoId !== TODOS && 'Grado: ' + filtros.gradoId.replace('SEC-', '') + '.º', filtros.estado !== TODOS && 'Estado: ' + filtros.estado,
    filtros.salon !== TODOS && 'Salón: ' + filtros.salon].filter(Boolean).join(' · ') || 'Sin filtros'

  const generar = () => {
    const archivo = nombre.trim().replace(/[^\w.-]+/g, '_')
    if (!archivo) { setError('Escribe el nombre del archivo.'); return }
    const lista = contenido === 'Vista actual' ? filas : completas
    if (formato === 'CSV') {
      const lineas = [COLUMNAS, ...lista.map(f => celdas(f, completo))].map(fila => fila.map(c => '"' + c.replace(/"/g, '""') + '"').join(';'))
      const enlace = document.createElement('a')
      enlace.href = URL.createObjectURL(new Blob(['\ufeff' + lineas.join('\r\n')], { type: 'text/csv;charset=utf-8' }))
      enlace.download = archivo + '.csv'
      enlace.click()
      setTimeout(() => URL.revokeObjectURL(enlace.href), 1000)
    } else {
      const ventana = window.open('', '_blank')
      if (!ventana) { setError('El navegador bloqueó la ventana de impresión. Permite ventanas emergentes e inténtalo otra vez.'); return }
      ventana.document.write(`<!doctype html><html lang="es"><head><meta charset="utf-8"><title>${escapar(archivo)}</title><style>
        @page { size: A4 ${orientacion === 'Horizontal' ? 'landscape' : 'portrait'}; margin: 16mm }
        body { font: 12px Inter, Arial, sans-serif; color: #1e293b } h1 { font-size: 18px; margin: 0 0 4px } p { color: #64748b; margin: 0 0 12px }
        table { width: 100%; border-collapse: collapse } th { background: #ddeaf7; color: #102d8a; text-align: left } th, td { padding: 6px 8px; border-bottom: 1px solid #e2e8f0 }
      </style></head><body><h1>${escapar(titulo)} · Periodo ${anio}</h1><p>I.E. Mariscal Castilla · ${escapar(aplicados)} · Datos de demostración</p>
      <table><thead><tr>${COLUMNAS.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${lista.map(f => '<tr>' + celdas(f, completo).map(c => `<td>${escapar(c)}</td>`).join('') + '</tr>').join('')}</tbody></table>
      </body></html>`)
      ventana.document.close()
      ventana.focus()
      ventana.print()
    }
    onCerrar()
  }

  const campo = <T extends string>(id: string, etiqueta: string, valor: T, opciones: T[], cambiar: (valor: T) => void) =>
    <div className="m2r-campo">
      <span className="m2r-campo-etiqueta" id={id}>{etiqueta}</span>
      <button type="button" className="m2r-campo-caja" aria-labelledby={id} aria-haspopup="listbox" aria-expanded={abierto === id}
        onClick={() => setAbierto(abierto === id ? null : id)}>{valor}</button>
      {abierto === id && <ul className="m2r-desplegable" role="listbox" aria-labelledby={id}>
        {opciones.map(opcion => <li key={opcion}><button type="button" role="option" aria-selected={opcion === valor}
          onClick={() => { cambiar(opcion); setAbierto(null) }}>{opcion}</button></li>)}
      </ul>}
    </div>

  return createPortal(<div className="m2r-superposicion" onMouseDown={evento => { if (evento.target === evento.currentTarget) onCerrar() }}>
    <div ref={ref} role="dialog" aria-modal="true" aria-label="Exportar información" tabIndex={-1} className="m2r-modal"
      onMouseDown={evento => { if (abierto && !(evento.target instanceof Element && evento.target.closest('.m2r-campo'))) setAbierto(null) }}>
      <h2>Exportar información</h2>
      <p className="m2r-modal-sub">Genera un archivo con los filtros y datos visibles de la consulta.</p>
      <button type="button" className="m2r-modal-x" aria-label="Cerrar" onClick={onCerrar}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12" /></svg>
      </button>
      <div className="m2r-campos">
        {campo('m2r-formato', 'Formato', formato, ['PDF', 'CSV'], setFormato)}
        <div className="m2r-campo">
          <label className="m2r-campo-etiqueta" htmlFor="m2r-nombre">Nombre del archivo</label>
          <input id="m2r-nombre" className="m2r-campo-caja" value={nombre} onChange={evento => { setNombre(evento.target.value); setError(null) }} />
        </div>
        {campo('m2r-contenido', 'Contenido', contenido, ['Vista actual', 'Periodo completo'], setContenido)}
        {campo('m2r-orientacion', 'Orientación', orientacion, ['Horizontal', 'Vertical'], setOrientacion)}
      </div>
      <div className={'m2r-aviso' + (error ? ' m2r-aviso-error' : '')} role={error ? 'alert' : 'status'}>
        <span aria-hidden="true">{error ? '!' : 'i'}</span>
        <strong>{error ? 'No se pudo generar el archivo.' : 'El archivo incluirá los filtros aplicados.'}</strong>
        <small>{error ?? 'Los datos corresponden al periodo lectivo ' + anio + '.'}</small>
      </div>
      <footer className="m2r-modal-pie">
        <button type="button" className="m2r-cancelar" onClick={onCerrar}>Cancelar</button>
        <button type="button" className="m2r-generar" onClick={generar}>Exportar archivo</button>
      </footer>
    </div>
  </div>, document.body)
}
