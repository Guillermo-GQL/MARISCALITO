import { useEffect } from 'react'
import { LayoutM2 } from './layout/LayoutM2'
import { EnConstruccion, EstadoAcceso } from './componentes/EnConstruccion'
import { CATALOGO_M2, hrefM2, inicioDePerfil, irM2, rutaDesdeHash, useHashM2, type RegistroEntregable, type RutaM2 } from './rutas'
import { recordarRutaM2, useSesionM2 } from './sesion'

/*
 * Reúne el `registro.tsx` de cada entregable (base/, periodos/, horarios/estructura/, ...).
 * Ningún entregable edita este archivo ni el de otro: basta con crear su carpeta y su registro.tsx.
 */
const registros = Object.entries(import.meta.glob<RegistroEntregable>('../**/registro.tsx', { eager: true }))
const RUTAS = (() => {
  const rutas: Record<RutaM2, (typeof CATALOGO_M2)[string] & { vista?: RegistroEntregable['rutas'][string]['vista'] }> = { ...CATALOGO_M2 }
  for (const [archivo, registro] of registros) {
    for (const [ruta, definicion] of Object.entries(registro.rutas ?? {})) {
      if (rutas[ruta]?.vista && import.meta.env.DEV) console.warn(`[M2] La ruta "${ruta}" se registra dos veces (${archivo}).`)
      const previa = rutas[ruta]
      rutas[ruta] = { ...previa, ...definicion, entregable: registro.entregable, titulo: definicion.titulo ?? previa?.titulo ?? ruta }
    }
  }
  return rutas
})()

/** Punto de entrada del Módulo 2. App.tsx lo usa para toda ruta que empiece con "#academico". */
export function AppM2({ hash: _hash }: { hash: string }) {
  const hash = useHashM2()
  const sesion = useSesionM2()
  const ruta = rutaDesdeHash(hash)
  const definicion = RUTAS[ruta]
  const perfiles = definicion?.perfiles ?? ['coordinador']
  const necesitaSesion = ruta !== 'acceso' && !sesion

  useEffect(() => {
    if (necesitaSesion) {
      // Ruta directa sin sesión: se recuerda y se vuelve a ella después de iniciar sesión.
      if (definicion && ruta !== 'panel') recordarRutaM2('#' + hash.replace(/^#/, ''))
      irM2('acceso', perfiles.length === 1 && perfiles[0] === 'docente' ? { rol: 'docente' } : undefined)
    } else if (sesion && (ruta === 'acceso' || (ruta === 'panel' && sesion.perfil !== 'coordinador'))) irM2(inicioDePerfil(sesion.perfil))
  }, [necesitaSesion, ruta, sesion, hash, definicion, perfiles])

  useEffect(() => {
    document.title = (definicion?.titulo ?? 'Página no encontrada') + ' · Gestión académica'
  }, [definicion])

  if (necesitaSesion || (sesion && (ruta === 'acceso' || (ruta === 'panel' && sesion.perfil !== 'coordinador')))) return null
  if (definicion?.sinMenu) return definicion.vista ? <definicion.vista /> : null
  if (!sesion) return null

  const inicio = hrefM2(inicioDePerfil(sesion.perfil))
  let contenido
  if (!definicion) contenido = <EstadoAcceso tipo="no-encontrada" inicio={inicio} />
  else if (!perfiles.includes(sesion.perfil)) contenido = <EstadoAcceso tipo="sin-permiso" inicio={inicio} />
  else if (!definicion.vista) contenido = <EnConstruccion titulo={definicion.titulo} entregable={definicion.entregable} inicio={inicio} />
  else contenido = <definicion.vista />

  return <LayoutM2 ruta={definicion?.padre ?? ruta} perfil={sesion.perfil}
    barra={definicion?.barra ?? { tipo: 'simple', texto: 'Panel de inicio' }}>
    {contenido}
  </LayoutM2>
}
