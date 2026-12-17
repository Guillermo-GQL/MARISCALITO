import { useEffect, useState, type ReactNode } from 'react'
import { MenuDireccion } from './MenuDireccion'
import { CerrarSesionDireccion } from '../cuenta/CerrarSesionDireccion'
import type { RutaDireccion } from '../rutas'
import './layout.css'

/** Por debajo de este ancho el menú se vuelve un panel que se abre desde la barra (adaptación temporal). */
const CONSULTA_MOVIL = '(max-width: 1023px)'

function useConsulta(consulta: string) {
  const [coincide, setCoincide] = useState(() => matchMedia(consulta).matches)
  useEffect(() => {
    const lista = matchMedia(consulta)
    const cambio = () => setCoincide(lista.matches)
    lista.addEventListener('change', cambio)
    return () => lista.removeEventListener('change', cambio)
  }, [consulta])
  return coincide
}

/**
 * Figma: menú lateral (256 px), barra superior (72 px) y área de trabajo de "01 · Panel principal".
 * El Figma del Director solo tiene escritorio (1440 × 1024). Adaptación temporal hasta que diseño
 * entregue la versión celular: bajo 1024 px el menú se oculta y se abre desde el botón ☰ de la barra.
 */
export function LayoutDireccion({ ruta, children }: { ruta: RutaDireccion; children: ReactNode }) {
  const movil = useConsulta(CONSULTA_MOVIL)
  const [menuAbierto, setMenuAbierto] = useState(false)
  const [salir, setSalir] = useState(false)
  useEffect(() => { window.scrollTo(0, 0); setMenuAbierto(false) }, [ruta])
  useEffect(() => {
    if (!menuAbierto) return
    const tecla = (evento: KeyboardEvent) => { if (evento.key === 'Escape') setMenuAbierto(false) }
    document.addEventListener('keydown', tecla)
    return () => document.removeEventListener('keydown', tecla)
  }, [menuAbierto])

  return <div className={'m3d-layout' + (movil ? ' m3d-layout-movil' : '')}>
    <a className="m3d-saltar" href="#m3d-contenido" onClick={evento => { evento.preventDefault(); document.getElementById('m3d-contenido')?.focus() }}>Saltar al contenido</a>
    {(!movil || menuAbierto) && <>
      {movil && <div className="m3d-menu-fondo" onClick={() => setMenuAbierto(false)} aria-hidden="true" />}
      <MenuDireccion ruta={ruta} movil={movil} cerrarMenu={() => setMenuAbierto(false)}
        abrirSalir={() => { setMenuAbierto(false); setSalir(true) }} />
    </>}
    <div className="m3d-area">
      <header className="m3d-barra">
        {movil && <button type="button" className="m3d-barra-menu" aria-label="Abrir menú" aria-expanded={menuAbierto}
          onClick={() => setMenuAbierto(true)}>☰</button>}
        <p className="m3d-barra-texto">Portal de Dirección</p>
        <span className="m3d-barra-avatar" role="img" aria-label="Director">DI</span>
      </header>
      <main id="m3d-contenido" tabIndex={-1} className="m3d-contenido">{children}</main>
    </div>
    {salir && <CerrarSesionDireccion onCerrar={() => setSalir(false)} />}
  </div>
}
