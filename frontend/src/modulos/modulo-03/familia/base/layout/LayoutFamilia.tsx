import { useCallback, useEffect, useRef, useState, type ComponentType, type ReactNode } from 'react'
import { MenuFamilia } from './MenuFamilia'
import { IconoFamilia } from '../componentes/Icono'
import { apoderado } from '../datos'
import { hrefFamilia, type RutaFamilia } from '../rutas'
import './layout.css'

const CONSULTA_MOVIL = '(max-width: 760px)'
const CONSULTA_COMPACTA = '(max-width: 1023px)'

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
 * Figma: "Área de trabajo" del portal. Escritorio (1440): menú de 256 px, barra de 72 px con campana y avatar.
 * Celular (390): barra "Portal familiar" con botón de menú, y el "Menú" se abre sobre la pantalla.
 * Entre 761 y 1023 px el menú empieza contraído (solo íconos).
 */
export function LayoutFamilia({ ruta, children, cerrarSesion: CerrarSesion, avisos: Avisos }: {
  ruta: RutaFamilia; children: ReactNode
  cerrarSesion?: ComponentType<{ onCerrar: () => void }>
  /** Ventana "Avisos" de la campana. Si ningún entregable la registra, la campana lleva a la ruta "avisos". */
  avisos?: ComponentType<{ onCerrar: () => void }>
}) {
  const movil = useConsulta(CONSULTA_MOVIL)
  const compacta = useConsulta(CONSULTA_COMPACTA)
  const cuenta = apoderado.usar()
  const [contraido, setContraido] = useState(compacta)
  const [menuMovil, setMenuMovil] = useState(false)
  const [salir, setSalir] = useState(false)
  const [verAvisos, setVerAvisos] = useState(false)
  const botonMenu = useRef<HTMLButtonElement>(null)
  const cerrarMenu = useCallback(() => {
    setMenuMovil(false)
    botonMenu.current?.focus()
  }, [])
  useEffect(() => { setContraido(compacta) }, [compacta])
  useEffect(() => { window.scrollTo(0, 0); setMenuMovil(false); setVerAvisos(false) }, [ruta])
  useEffect(() => {
    if (!menuMovil) return
    const tecla = (evento: KeyboardEvent) => { if (evento.key === 'Escape') cerrarMenu() }
    document.addEventListener('keydown', tecla)
    return () => document.removeEventListener('keydown', tecla)
  }, [menuMovil, cerrarMenu])
  const abrirSalir = () => { setMenuMovil(false); setSalir(true) }
  const modo = movil ? 'movil' : contraido ? 'contraido' : 'expandido'

  return <div className={'m3f-layout m3f-layout-' + modo}>
    <a className="m3f-saltar" href="#m3f-contenido" onClick={evento => { evento.preventDefault(); document.getElementById('m3f-contenido')?.focus() }}>Saltar al contenido</a>
    {(!movil || menuMovil) && <>
      {movil && <div className="m3f-menu-fondo" onClick={cerrarMenu} aria-hidden="true" />}
      <MenuFamilia ruta={ruta} modo={modo} abrirSalir={abrirSalir}
        alNavegar={movil ? cerrarMenu : undefined}
        alternar={movil ? cerrarMenu : () => setContraido(valor => !valor)} />
    </>}
    <div className="m3f-area">
      <header className="m3f-barra">
        {movil && <button ref={botonMenu} type="button" className="m3f-barra-boton" aria-label="Abrir menú" aria-expanded={menuMovil} onClick={() => setMenuMovil(true)}>
          <IconoFamilia nombre="menu" />
        </button>}
        <p className="m3f-barra-texto">{movil ? 'Portal familiar' : 'Portal de padres y apoderados'}</p>
        {Avisos
          ? <button type="button" className="m3f-barra-boton" aria-label="Avisos" title="Avisos" aria-expanded={verAvisos} onClick={() => setVerAvisos(true)}><IconoFamilia nombre="campana" /></button>
          : <a className="m3f-barra-boton" href={hrefFamilia('avisos')} aria-label="Avisos" title="Avisos"><IconoFamilia nombre="campana" /></a>}
        <a className="m3f-barra-avatar" href={hrefFamilia('perfil')} aria-label={'Mi perfil · ' + cuenta.nombre} title="Mi perfil">{cuenta.iniciales}</a>
      </header>
      <main id="m3f-contenido" tabIndex={-1} className="m3f-contenido">{children}</main>
    </div>
    {verAvisos && Avisos && <Avisos onCerrar={() => setVerAvisos(false)} />}
    {salir && (CerrarSesion
      ? <CerrarSesion onCerrar={() => setSalir(false)} />
      : <AvisoPendiente onCerrar={() => setSalir(false)} />)}
  </div>
}

/** Mientras M3-09 no sube la ventana "¿Cerrar sesión?", el menú muestra este aviso. */
function AvisoPendiente({ onCerrar }: { onCerrar: () => void }) {
  useEffect(() => { const id = setTimeout(onCerrar, 3500); return () => clearTimeout(id) }, [onCerrar])
  return <p className="m3f-aviso-flotante" role="status">La ventana "¿Cerrar sesión?" la agregará el entregable M3-09.</p>
}
