import { useEffect } from 'react'
import { irA } from './nav'

/** El diseño vigente no incluye elegir perfil: el ingreso es único. Las rutas antiguas llevan al inicio de sesión. */
export default function SeleccionPerfil() {
  useEffect(() => { irA('acceso') }, [])
  return null
}
