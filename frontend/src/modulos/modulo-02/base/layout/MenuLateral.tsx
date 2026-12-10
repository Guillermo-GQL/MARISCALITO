import { useEffect, useState } from 'react'
import { hrefM2, irM2, menuDePerfil, type EntradaMenu, type IconoMenu, type RutaM2 } from '../rutas'
import type { PerfilM2 } from '../sesion'
import logo from '../recursos/logo.png'
import iconoPanel from '../recursos/menu-panel.svg'
import iconoPeriodo from '../recursos/menu-periodo.svg'
import iconoNiveles from '../recursos/menu-niveles.svg'
import iconoInfraestructura from '../recursos/menu-infraestructura.svg'
import iconoCursos from '../recursos/menu-cursos.svg'
import iconoDocentes from '../recursos/menu-docentes.svg'
import iconoReportes from '../recursos/menu-reportes.svg'
import iconoChevron from '../recursos/menu-chevron.svg'
import iconoPerfil from '../recursos/menu-perfil.svg'
import iconoSalir from '../recursos/menu-cerrar-sesion.svg'
import iconoOcultar from '../recursos/menu-ocultar.svg'

/** Íconos de Figma con su tamaño real (ancho × alto). */
const ICONOS: Record<IconoMenu, [string, number, number]> = {
  panel: [iconoPanel, 16.37, 16.37],
  periodo: [iconoPeriodo, 16.37, 18.37],
  niveles: [iconoNiveles, 18.04, 15.75],
  infraestructura: [iconoInfraestructura, 16.37, 16.37],
  cursos: [iconoCursos, 18.04, 16.7],
  docentes: [iconoDocentes, 18.05, 17.21],
  reportes: [iconoReportes, 16.37, 16.37],
}

function Icono({ nombre }: { nombre: IconoMenu }) {
  const [src, ancho, alto] = ICONOS[nombre]
  return <span className="m2-menu-icono" aria-hidden="true"><img src={src} alt="" width={ancho} height={alto} /></span>
}

const contiene = (entrada: EntradaMenu, ruta: RutaM2) => entrada.ruta === ruta || !!entrada.hijos?.some(hijo => hijo.ruta === ruta)

/**
 * Figma: "C2N · Navegación local" (3153:1111) con los acordeones C2F (3176:4731 a 3176:4895)
 * y el menú compacto "M2 · Menú compacto uniforme" (3897:924).
 */
export function MenuLateral({ ruta, perfil, compacto, movil, alternar, abrirPerfil, abrirSalir }: {
  ruta: RutaM2; perfil: PerfilM2; compacto: boolean; movil: boolean; alternar: () => void; abrirPerfil: () => void; abrirSalir: () => void
}) {
  const MENU_M2 = menuDePerfil(perfil)
  // En Figma los acordeones empiezan abiertos.
  const [cerrados, setCerrados] = useState<Record<string, boolean>>({})
  useEffect(() => {
    const activo = MENU_M2.find(entrada => entrada.hijos && contiene(entrada, ruta))
    if (activo) setCerrados(previo => previo[activo.id] ? { ...previo, [activo.id]: false } : previo)
  }, [ruta, MENU_M2])

  const encabezado = (entrada: EntradaMenu) => {
    if (entrada.encabezadoNavega) { setCerrados(previo => ({ ...previo, [entrada.id]: false })); irM2(entrada.ruta); return }
    setCerrados(previo => ({ ...previo, [entrada.id]: !previo[entrada.id] }))
  }

  return <aside className={'m2-menu' + (compacto ? ' m2-menu-compacto' : '') + (movil ? ' m2-menu-movil' : '')} aria-label="Menú de gestión académica">
    <img className="m2-menu-logo" src={logo} alt="" width="40" height="40" />
    <div className="m2-menu-identidad"><strong>I.E. Mariscal Castilla</strong><span>{perfil === 'docente' ? 'Docencia' : 'Coordinación académica'}</span></div>
    <button type="button" className="m2-menu-alternar" onClick={alternar}
      aria-label={movil ? 'Cerrar menú' : compacto ? 'Mostrar menú' : 'Ocultar menú'} title={movil ? 'Cerrar menú' : compacto ? 'Mostrar menú' : 'Ocultar menú'} aria-expanded={!compacto}>
      <img src={iconoOcultar} alt="" width="32" height="32" />
    </button>

    {compacto
      ? <nav className="m2-menu-rail" aria-label="Gestión académica">
          {MENU_M2.map(entrada => <a key={entrada.id} href={hrefM2(entrada.ruta)} title={entrada.titulo + (entrada.tituloLinea2 ? ' ' + entrada.tituloLinea2 : '')}
            aria-label={entrada.titulo + (entrada.tituloLinea2 ? ' ' + entrada.tituloLinea2 : '')}
            aria-current={contiene(entrada, ruta) ? 'page' : undefined}><Icono nombre={entrada.icono} /></a>)}
        </nav>
      : <nav className="m2-menu-lista" aria-label="Gestión académica">
          {MENU_M2.map(entrada => {
            if (!entrada.hijos) {
              return <a key={entrada.id} href={hrefM2(entrada.ruta)} className="m2-menu-item" aria-current={ruta === entrada.ruta ? 'page' : undefined}>
                <Icono nombre={entrada.icono} /><span>{entrada.titulo}</span>
              </a>
            }
            const abierto = !cerrados[entrada.id]
            const idHijos = 'm2-menu-' + entrada.id
            return <div key={entrada.id} className="m2-menu-acordeon">
              <button type="button" className={'m2-menu-item m2-menu-encabezado' + (entrada.tituloLinea2 ? ' m2-menu-doble' : '')}
                aria-expanded={abierto} aria-controls={idHijos} onClick={() => encabezado(entrada)}>
                <Icono nombre={entrada.icono} />
                <span>{entrada.titulo}{entrada.tituloLinea2 && <><br />{entrada.tituloLinea2}</>}</span>
                <img className={'m2-menu-chevron' + (abierto ? '' : ' m2-menu-chevron-cerrado')} src={iconoChevron} alt="" width="9.5" height="5.5" />
              </button>
              <div id={idHijos} className="m2-menu-hijos" hidden={!abierto}>
                {entrada.hijos.map(hijo => <a key={hijo.ruta} href={hrefM2(hijo.ruta)} aria-current={ruta === hijo.ruta ? 'page' : undefined}>{hijo.titulo}</a>)}
              </div>
            </div>
          })}
        </nav>}

    <div className="m2-menu-cuenta">
      <button type="button" onClick={abrirPerfil} title="Mi perfil" aria-label={compacto ? 'Mi perfil' : undefined}>
        <img src={iconoPerfil} alt="" width="19.5" height="19.5" /><span>Mi perfil</span>
      </button>
      <button type="button" onClick={abrirSalir} title="Cerrar sesión" aria-label={compacto ? 'Cerrar sesión' : undefined}>
        <img src={iconoSalir} alt="" width="19.5" height="19.5" /><span>Cerrar sesión</span>
      </button>
    </div>
  </aside>
}
