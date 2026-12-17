import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { EstadoEtiqueta, IconoFamilia } from '../base/componentes'
import { hrefFamilia } from '../base/rutas'
import { avisosMatricula } from './datos'
import './consultas.css'

/**
 * Figma: "Avisos" (ventana de la campana). Se abre bajo la barra superior, pegada a la derecha
 * (376 px en escritorio, ancho completo menos 16 px por lado en celular). Escape o clic fuera la cierran.
 */
export default function VentanaAvisos({ onCerrar }: { onCerrar: () => void }) {
  const ref = useRef<HTMLDivElement>(null)
  const cerrar = useRef(onCerrar)
  cerrar.current = onCerrar
  useEffect(() => {
    const anterior = document.activeElement
    ref.current?.focus()
    const tecla = (evento: KeyboardEvent) => { if (evento.key === 'Escape') cerrar.current() }
    document.addEventListener('keydown', tecla)
    return () => {
      document.removeEventListener('keydown', tecla)
      if (anterior instanceof HTMLElement && anterior.isConnected) anterior.focus()
    }
  }, [])
  return createPortal(<div className="m3f-con-avisos-fondo" onMouseDown={evento => { if (evento.target === evento.currentTarget) onCerrar() }}>
    <div ref={ref} role="dialog" aria-modal="true" aria-labelledby="m3f-con-avisos-titulo" tabIndex={-1} className="m3f-con-avisos">
      <div className="m3f-con-avisos-cabecera">
        <h2 id="m3f-con-avisos-titulo">Avisos</h2>
        <button type="button" className="m3f-con-avisos-x" aria-label="Cerrar" onClick={onCerrar}><IconoFamilia nombre="cerrar" /></button>
      </div>
      {avisosMatricula.map(aviso => <section key={aviso.hijo} className="m3f-con-aviso">
        <div className="m3f-con-aviso-cabecera">
          <IconoFamilia nombre="documento" />
          <div>
            <h3>{aviso.titulo}</h3>
            <p>{aviso.detalle}</p>
          </div>
        </div>
        <EstadoEtiqueta estado={aviso.estado} />
        <a className="m3f-boton m3f-boton-secundario" href={hrefFamilia(aviso.destino.ruta, aviso.destino.parametros)} onClick={onCerrar}>{aviso.boton}</a>
      </section>)}
      <a className="m3f-con-boton m3f-con-boton-secundario" href={hrefFamilia('avisos')} onClick={onCerrar}>Ver todos los avisos</a>
    </div>
  </div>, document.body)
}
