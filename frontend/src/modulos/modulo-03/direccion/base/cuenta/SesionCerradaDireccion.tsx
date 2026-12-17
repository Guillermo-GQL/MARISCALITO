import { hrefDireccion } from '../rutas'
import logo from '../recursos/logo.png'
import './cuenta.css'

/** Figma: "Sesión cerrada" (Módulo 3 · Director). Ruta: #direccion/sesion-cerrada (sin menú). */
export default function SesionCerradaDireccion() {
  return <main className="m3d-sesion-cerrada">
    <section className="m3d-sesion-tarjeta" aria-labelledby="m3d-sesion-titulo">
      <img src={logo} alt="" width="48" height="48" />
      <h1 id="m3d-sesion-titulo">Sesión cerrada</h1>
      <p>I.E. Mariscal Castilla · Portal de Dirección</p>
      <a href={hrefDireccion('panel')}>Volver a inicio de la demo</a>
    </section>
  </main>
}
