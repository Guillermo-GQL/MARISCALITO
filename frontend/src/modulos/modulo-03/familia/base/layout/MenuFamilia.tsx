import { useEffect, useRef, useState } from 'react'
import { IconoFamilia } from '../componentes/Icono'
import { hrefFamilia, MENU_FAMILIA, type GrupoMenuFamilia, type RutaFamilia } from '../rutas'
import logo from '../recursos/logo.png'

const contiene = (grupo: GrupoMenuFamilia, ruta: RutaFamilia) => grupo.ruta === ruta || !!grupo.hijos?.some(hijo => hijo.ruta === ruta)

/**
 * Figma: "Menú lateral" del portal (256 × 1024, expandido) y "Menú" de celular (320 px sobre la pantalla).
 * Figma no tiene frame del menú contraído: se muestra solo la columna de íconos (pendiente de confirmar con diseño).
 */
export function MenuFamilia({ ruta, modo, alternar, abrirSalir, alNavegar }: {
  ruta: RutaFamilia; modo: 'expandido' | 'contraido' | 'movil'; alternar: () => void; abrirSalir: () => void; alNavegar?: () => void
}) {
  const [cerrados, setCerrados] = useState<Record<string, boolean>>({})
  const control = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    const activo = MENU_FAMILIA.find(grupo => grupo.hijos && contiene(grupo, ruta))
    if (activo) setCerrados(previo => previo[activo.id] ? { ...previo, [activo.id]: false } : previo)
  }, [ruta])
  const contraido = modo === 'contraido'
  const movil = modo === 'movil'
  useEffect(() => { if (movil) control.current?.focus() }, [movil])

  return <aside className={'m3f-menu m3f-menu-' + modo} aria-label="Menú del portal familiar">
    {movil
      ? <p className="m3f-menu-titulo">Menú</p>
      : <>
          <img className="m3f-menu-logo" src={logo} alt="" width="48" height="48" />
          {!contraido && <p className="m3f-menu-institucion">I.E. Mariscal Castilla</p>}
        </>}
    <button ref={control} type="button" className="m3f-menu-alternar" onClick={alternar}
      aria-label={movil ? 'Cerrar menú' : contraido ? 'Expandir menú' : 'Contraer menú'} title={movil ? 'Cerrar menú' : contraido ? 'Expandir menú' : 'Contraer menú'}>
      <IconoFamilia nombre={movil ? 'cerrar' : 'contraer'} />
    </button>

    <nav className="m3f-menu-nav" aria-label="Portal de padres y apoderados">
      {MENU_FAMILIA.map(grupo => {
        if (!grupo.hijos) {
          return <a key={grupo.id} href={hrefFamilia(grupo.ruta!)} className="m3f-menu-item" title={contraido ? grupo.titulo : undefined}
            aria-current={ruta === grupo.ruta ? 'page' : undefined} onClick={alNavegar}>
            {grupo.icono && <IconoFamilia nombre={grupo.icono} />}<span>{grupo.titulo}</span>
          </a>
        }
        if (contraido) {
          // Sin texto: el ícono lleva a la primera opción del grupo.
          return grupo.icono ? <a key={grupo.id} href={hrefFamilia(grupo.hijos[0].ruta)} className="m3f-menu-item" title={grupo.titulo} aria-label={grupo.titulo}
            aria-current={contiene(grupo, ruta) ? 'page' : undefined}><IconoFamilia nombre={grupo.icono} /></a> : null
        }
        const abierto = !cerrados[grupo.id]
        return <div key={grupo.id} className="m3f-menu-grupo">
          <button type="button" className={'m3f-menu-item m3f-menu-encabezado' + (grupo.icono ? '' : ' m3f-menu-sin-icono')} aria-expanded={abierto}
            aria-controls={'m3f-grupo-' + grupo.id} onClick={() => setCerrados(previo => ({ ...previo, [grupo.id]: !previo[grupo.id] }))}>
            {grupo.icono && <IconoFamilia nombre={grupo.icono} />}<span>{grupo.titulo}</span>
            <span className={'m3f-menu-chevron' + (abierto ? '' : ' m3f-menu-chevron-cerrado')} aria-hidden="true">⌄</span>
          </button>
          <div id={'m3f-grupo-' + grupo.id} className="m3f-menu-hijos" hidden={!abierto}>
            {grupo.hijos.map(hijo => <a key={hijo.ruta} href={hrefFamilia(hijo.ruta)} aria-current={ruta === hijo.ruta ? 'page' : undefined} onClick={alNavegar}>{hijo.titulo}</a>)}
          </div>
        </div>
      })}
    </nav>

    <div className="m3f-menu-cuenta">
      <a href={hrefFamilia('perfil')} className="m3f-menu-item" title={contraido ? 'Mi perfil' : undefined} aria-current={ruta === 'perfil' ? 'page' : undefined} onClick={alNavegar}>
        <IconoFamilia nombre="perfil" /><span>Mi perfil</span>
      </a>
      <button type="button" className="m3f-menu-item" title={contraido ? 'Cerrar sesión' : undefined} onClick={abrirSalir}>
        <IconoFamilia nombre="salir" /><span>Cerrar sesión</span>
      </button>
    </div>
  </aside>
}
