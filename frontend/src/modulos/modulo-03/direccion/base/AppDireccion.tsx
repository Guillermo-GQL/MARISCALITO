import { useEffect } from 'react'
import { LayoutDireccion } from './layout/LayoutDireccion'
import { EnConstruccionDireccion, EncabezadoDireccion, TarjetaDireccion } from './componentes'
import { CATALOGO_DIRECCION, hrefDireccion, rutaDesdeHashDireccion, useHashDireccion, type RegistroDireccion, type RutaRegistradaDireccion } from './rutas'

/*
 * Reúne el `registro.tsx` de cada entregable del Director (base/, planificacion/, calendario/, ...).
 * Ningún entregable edita este archivo: basta con crear su carpeta en modulo-03/direccion/ y su registro.tsx.
 */
const registros = Object.entries(import.meta.glob<RegistroDireccion>('../**/registro.tsx', { eager: true, import: 'registro' }))
type RutaCompleta = (typeof CATALOGO_DIRECCION)[string] & { vista?: RutaRegistradaDireccion['vista'] }
const RUTAS = (() => {
  const rutas: Record<string, RutaCompleta> = { ...CATALOGO_DIRECCION }
  for (const [archivo, registro] of registros) {
    for (const [ruta, definicion] of Object.entries(registro.rutas)) {
      if (rutas[ruta]?.vista && import.meta.env.DEV) console.warn(`[M3 Dirección] La ruta "${ruta}" se registra dos veces (${archivo}).`)
      const previa = rutas[ruta]
      rutas[ruta] = { ...previa, ...definicion, entregable: registro.entregable, titulo: definicion.titulo ?? previa?.titulo ?? ruta }
    }
  }
  return rutas
})()

/** Punto de entrada del Portal de Dirección. App.tsx lo usa para toda ruta que empiece con "#direccion". */
export function AppDireccion() {
  const hash = useHashDireccion()
  const ruta = rutaDesdeHashDireccion(hash)
  const definicion = RUTAS[ruta]
  useEffect(() => { document.title = (definicion?.titulo ?? 'Página no encontrada') + ' · Portal de Dirección' }, [definicion])

  if (definicion?.sinMenu && definicion.vista) return <definicion.vista />
  let contenido
  if (!definicion) contenido = <>
    <EncabezadoDireccion titulo="Página no encontrada" subtitulo="La dirección no corresponde a ninguna pantalla del Portal de Dirección." />
    <TarjetaDireccion><p className="m3d-no-encontrada" style={{ padding: 16 }}><a href={hrefDireccion('panel')}>Volver al panel principal</a></p></TarjetaDireccion>
  </>
  else if (!definicion.vista) contenido = <EnConstruccionDireccion titulo={definicion.titulo} entregable={definicion.entregable} />
  else contenido = <definicion.vista />
  return <LayoutDireccion ruta={definicion?.padre ?? ruta}>{contenido}</LayoutDireccion>
}
