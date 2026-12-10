import { useState, type FormEvent } from 'react'
import { NOMBRE_PERFIL, CUENTAS_DEMO, iniciarSesionM2, tomarRutaRecordadaM2, type PerfilM2 } from '../sesion'
import { HREF_MODULO_1, inicioDePerfil, irM2, parametrosRuta, useHashM2 } from '../rutas'
import logo from '../recursos/logo.png'
import fachada from '../recursos/login-fachada.png'
import iconoCambiarRol from '../recursos/login-cambiar-rol.svg'
import iconoUsuario from '../recursos/login-usuario.svg'
import iconoCandado from '../recursos/login-candado.svg'
import iconoOjo from '../recursos/login-ojo.svg'
import iconoIngresar from '../recursos/login-ingresar.svg'
import iconoError from '../recursos/login-error-icono.svg'
import './acceso.css'

/**
 * Figma: "M2 · Coordinador · 01 · Iniciar sesión" (1:7452)
 * y "M2 · Coordinador · 02 · Error de acceso" (1:7497).
 * Ruta: #academico/acceso (coordinador) o #academico/acceso?rol=docente.
 * "Cambiar rol" vuelve al Módulo 1 (elegir perfil).
 */
export default function IniciarSesion() {
  const [usuario, setUsuario] = useState('')
  const [clave, setClave] = useState('')
  const [verClave, setVerClave] = useState(false)
  const [error, setError] = useState(false)
  useHashM2()
  const perfil: PerfilM2 = parametrosRuta().rol === 'docente' ? 'docente' : 'coordinador'

  const ingresar = (evento: FormEvent) => {
    evento.preventDefault()
    if (!iniciarSesionM2(usuario, clave, perfil)) { setError(true); return }
    const volver = tomarRutaRecordadaM2()
    if (volver) location.hash = volver
    else irM2(inicioDePerfil(perfil))
  }

  return (
    <div className={'m2-acceso' + (error ? ' m2-acceso-error' : '')}>
      <aside className="m2-acceso-fachada">
        <img className="m2-acceso-foto" src={fachada} alt="" />
        <div className="m2-acceso-velo" />
        <img className="m2-acceso-logo" src={logo} alt="I.E. Mariscal Castilla" />
        <p className="m2-acceso-sistema">Sistema de Matrícula<br />y Asistencia</p>
        <span className="m2-acceso-linea" />
        <p className="m2-acceso-ie">I.E. Mariscal Castilla</p>
        <p className="m2-acceso-lugar">Secundaria · Daniel Hernández,<br />Tayacaja – Huancavelica</p>
      </aside>

      <main id="contenido" tabIndex={-1} className="m2-acceso-zona">
        <div className="m2-acceso-grupo">
          <a className="m2-acceso-cambiar-rol" href={HREF_MODULO_1}>
            <img src={iconoCambiarRol} alt="" width="16.5" height="16.5" />Cambiar rol
          </a>

          <form className="m2-acceso-tarjeta" onSubmit={ingresar} noValidate>
            <h1>Iniciar sesión</h1>
            <p className="m2-acceso-rol">{NOMBRE_PERFIL[perfil]}</p>

            <label htmlFor="m2-usuario">Usuario</label>
            <div className="m2-acceso-campo">
              <img src={iconoUsuario} alt="" width="16.3" height="18.2" />
              <input id="m2-usuario" autoComplete="username" placeholder={CUENTAS_DEMO[perfil].usuario}
                value={usuario} onChange={evento => setUsuario(evento.target.value)} />
            </div>

            <label htmlFor="m2-clave">Contraseña</label>
            <div className="m2-acceso-campo m2-acceso-campo-clave">
              <img src={iconoCandado} alt="" width="16.3" height="20" />
              <input id="m2-clave" type={verClave ? 'text' : 'password'} autoComplete="current-password" placeholder="••••••••"
                aria-invalid={error || undefined} aria-describedby={error ? 'm2-acceso-mensaje' : undefined}
                value={clave} onChange={evento => setClave(evento.target.value)} />
              <button type="button" className="m2-acceso-ojo" onClick={() => setVerClave(valor => !valor)}
                aria-label={verClave ? 'Ocultar contraseña' : 'Mostrar contraseña'} aria-pressed={verClave}>
                <img src={iconoOjo} alt="" width="32" height="32" />
              </button>
            </div>

            {error && <div id="m2-acceso-mensaje" role="alert" className="m2-acceso-mensaje">
              <img src={iconoError} alt="" width="16.5" height="16.5" />
              <p>Credenciales incorrectas o cuenta<br />sin acceso vigente</p>
            </div>}

            <a className="m2-acceso-olvido" href="#acceso/recuperar">¿Olvidaste tu contraseña?</a>

            <button type="submit" className="m2-acceso-ingresar">
              <img src={iconoIngresar} alt="" width="18.15" height="18.15" />Ingresar al sistema
            </button>
          </form>
        </div>
      </main>
    </div>
  )
}
