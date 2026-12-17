import { hrefDireccion, MENU_DIRECCION, type RutaDireccion } from '../rutas'
import logo from '../recursos/logo.png'

/** Figma: menú lateral del Director (256 × 1024, #142d84) tal como aparece en "01 · Panel principal". */
export function MenuDireccion({ ruta, movil, cerrarMenu, abrirSalir }: {
  ruta: RutaDireccion; movil: boolean; cerrarMenu: () => void; abrirSalir: () => void
}) {
  return <aside className={'m3d-menu' + (movil ? ' m3d-menu-movil' : '')} aria-label="Menú del Portal de Dirección">
    <img className="m3d-menu-logo" src={logo} alt="" width="48" height="48" />
    <p className="m3d-menu-institucion">I.E. Mariscal Castilla</p>
    <p className="m3d-menu-portal">Portal de Dirección</p>
    {movil && <button type="button" className="m3d-menu-cerrar" aria-label="Cerrar menú" onClick={cerrarMenu}>×</button>}
    <p className="m3d-menu-modulo">Módulo 3 · Gestión de matrícula</p>
    <nav className="m3d-menu-nav" aria-label="Gestión de matrícula">
      {MENU_DIRECCION.map((grupo, indice) => <div key={indice} className="m3d-menu-grupo">
        {grupo.titulo && <p className="m3d-menu-seccion">{grupo.titulo}</p>}
        {grupo.entradas.map(entrada => <a key={entrada.ruta} href={hrefDireccion(entrada.ruta)} className="m3d-menu-item"
          aria-current={ruta === entrada.ruta ? 'page' : undefined}>
          <span className="m3d-menu-icono" aria-hidden="true">{entrada.icono}</span>{entrada.titulo}
        </a>)}
      </div>)}
    </nav>
    <div className="m3d-menu-cuenta">
      <a href={hrefDireccion('perfil')} className="m3d-menu-item" aria-current={ruta === 'perfil' ? 'page' : undefined}>
        <span className="m3d-menu-icono" aria-hidden="true">○</span>Mi perfil
      </a>
      <button type="button" className="m3d-menu-item" onClick={abrirSalir}>
        <span className="m3d-menu-icono m3d-menu-icono-salir" aria-hidden="true">↪</span>Cerrar sesión
      </button>
    </div>
  </aside>
}
