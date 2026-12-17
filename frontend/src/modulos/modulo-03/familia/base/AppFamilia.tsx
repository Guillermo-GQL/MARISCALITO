import { useEffect } from 'react'
import { LayoutFamilia } from './layout/LayoutFamilia'
import { AvisoFamilia, EnConstruccionFamilia, EncabezadoFamilia } from './componentes'
import { CATALOGO_FAMILIA, hrefFamilia, rutaDesdeHashFamilia, useHashFamilia, type RegistroFamilia, type RutaRegistradaFamilia } from './rutas'

/*
 * Reúne el `registro.tsx` de cada entregable del portal familiar (base/, inicio/, mis-hijos/, tramites/, ...).
 * Ningún entregable edita este archivo: basta con crear su carpeta en modulo-03/familia/ y su registro.tsx.
 */
const registros = Object.entries(import.meta.glob<RegistroFamilia>('../**/registro.tsx', { eager: true, import: 'registro' }))
type RutaCompleta = (typeof CATALOGO_FAMILIA)[string] & { vista?: RutaRegistradaFamilia['vista'] }
const RUTAS: Record<string, RutaCompleta> = { ...CATALOGO_FAMILIA }
const VENTANAS: NonNullable<RegistroFamilia['ventanas']> = {}
for (const [archivo, registro] of registros) {
  for (const [ruta, definicion] of Object.entries(registro.rutas)) {
    if (RUTAS[ruta]?.vista && import.meta.env.DEV) console.warn(`[M3 Familia] La ruta "${ruta}" se registra dos veces (${archivo}).`)
    const previa = RUTAS[ruta]
    RUTAS[ruta] = { ...previa, ...definicion, entregable: registro.entregable, titulo: definicion.titulo ?? previa?.titulo ?? ruta }
  }
  Object.assign(VENTANAS, registro.ventanas)
}

/** Punto de entrada del Portal de padres y apoderados. App.tsx lo usa para toda ruta que empiece con "#familia". */
export function AppFamilia() {
  const hash = useHashFamilia()
  const ruta = rutaDesdeHashFamilia(hash)
  const definicion = RUTAS[ruta]
  useEffect(() => { document.title = (definicion?.titulo ?? 'Página no encontrada') + ' · Portal de padres y apoderados' }, [definicion])

  if (definicion?.sinMenu && definicion.vista) return <definicion.vista />
  let contenido
  if (!definicion) contenido = <>
    <EncabezadoFamilia titulo="Página no encontrada" subtitulo="La dirección no corresponde a ninguna pantalla del portal." />
    <AvisoFamilia tono="info" titulo="Vuelve al inicio"><p><a href={hrefFamilia('inicio')}>Ir a Inicio</a></p></AvisoFamilia>
  </>
  else if (!definicion.vista) contenido = <EnConstruccionFamilia titulo={definicion.titulo} entregable={definicion.entregable} />
  else contenido = <definicion.vista />
  return <LayoutFamilia ruta={definicion?.padre ?? ruta} cerrarSesion={VENTANAS['cerrar-sesion']} avisos={VENTANAS.avisos}>{contenido}</LayoutFamilia>
}
