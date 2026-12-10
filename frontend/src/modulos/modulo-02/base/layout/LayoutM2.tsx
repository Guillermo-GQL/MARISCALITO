import { useEffect, useState, type ReactNode } from 'react'
import { MenuLateral } from './MenuLateral'
import { MiPerfil } from '../cuenta/MiPerfil'
import { CerrarSesion } from '../cuenta/CerrarSesion'
import type { RutaM2 } from '../rutas'
import type { PerfilM2 } from '../sesion'
import iconoCampana from '../recursos/campana.svg'
import './layout.css'

/** Barra superior: "panel" (con campana y avatar) o "simple" (solo texto, con avatar opcional), según la pantalla de Figma. */
export type BarraM2 = { tipo: 'panel'; ruta: string } | { tipo: 'simple'; texto: string; avatar?: boolean }

const consultaCompacta = '(max-width: 1100px)'
const consultaMovil = '(max-width: 760px)'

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
 * Figma: "M2 · Disposición adaptable · Menú y contenido".
 * Escritorio: menú de 256 px que se puede compactar (72 px). Desde 1100 px empieza compacto.
 * Móvil (≤ 760 px): el menú se oculta y se abre como panel desde el botón de la barra.
 */
export function LayoutM2({ ruta, perfil, barra, children }: { ruta: RutaM2; perfil: PerfilM2; barra: BarraM2; children: ReactNode }) {
  const pantallaCompacta = useConsulta(consultaCompacta)
  const movil = useConsulta(consultaMovil)
  const [compacto, setCompacto] = useState(pantallaCompacta)
  const [menuMovil, setMenuMovil] = useState(false)
  const [modal, setModal] = useState<'perfil' | 'salir' | null>(null)
  useEffect(() => { setCompacto(pantallaCompacta) }, [pantallaCompacta])
  useEffect(() => { window.scrollTo(0, 0); setMenuMovil(false) }, [ruta])
  useEffect(() => {
    if (!menuMovil) return
    const tecla = (evento: KeyboardEvent) => { if (evento.key === 'Escape') setMenuMovil(false) }
    document.addEventListener('keydown', tecla)
    return () => document.removeEventListener('keydown', tecla)
  }, [menuMovil])

  const iniciales = perfil === 'docente' ? 'DO' : 'CA'
  const nombrePerfil = perfil === 'docente' ? 'Docente' : 'Coordinador académico'
  const abrir = (cual: 'perfil' | 'salir') => { setMenuMovil(false); setModal(cual) }

  return <div className={'m2-layout' + (compacto && !movil ? ' m2-layout-compacto' : '') + (movil ? ' m2-layout-movil' : '')}>
    <a className="m2-saltar" href="#contenido" onClick={evento => { evento.preventDefault(); document.getElementById('contenido')?.focus() }}>Saltar al contenido</a>
    {(!movil || menuMovil) && <>
      {movil && <div className="m2-menu-fondo" onClick={() => setMenuMovil(false)} aria-hidden="true" />}
      <MenuLateral ruta={ruta} perfil={perfil} compacto={compacto && !movil} movil={movil}
        alternar={() => movil ? setMenuMovil(false) : setCompacto(valor => !valor)}
        abrirPerfil={() => abrir('perfil')} abrirSalir={() => abrir('salir')} />
    </>}
    <div className="m2-area">
      <header className="m2-barra">
        {movil && <button type="button" className="m2-barra-menu" aria-label="Abrir menú" aria-expanded={menuMovil}
          onClick={() => setMenuMovil(true)}><span /><span /><span /></button>}
        {barra.tipo === 'panel'
          ? <>
              <nav className="m2-barra-ruta" aria-label="Ruta de navegación">{barra.ruta}</nav>
              <img className="m2-barra-campana" src={iconoCampana} alt="Notificaciones" width="18.15" height="19.07" />
              <span className="m2-barra-avatar" aria-label={nombrePerfil}>{iniciales}</span>
            </>
          : <>
              <p className="m2-barra-texto">{barra.texto}</p>
              {barra.avatar && <span className="m2-barra-avatar m2-barra-avatar-chico" aria-label={nombrePerfil}>{iniciales}</span>}
            </>}
      </header>
      <main id="contenido" tabIndex={-1} className="m2-contenido">{children}</main>
    </div>
    {modal === 'perfil' && <MiPerfil onCerrar={() => setModal(null)} />}
    {modal === 'salir' && <CerrarSesion onCerrar={() => setModal(null)} />}
  </div>
}
