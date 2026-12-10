import { CerrarModal, ModalM2 } from '../componentes/Modal'
import { NOMBRE_PERFIL, cerrarSesionM2, useSesionM2 } from '../sesion'
import { irM2 } from '../rutas'
import './cuenta.css'

/** Figma: "M2 · Cuenta · Cerrar sesión" (1:16804). "Sí, cerrar sesión" lleva a Iniciar sesión. */
export function CerrarSesion({ onCerrar }: { onCerrar: () => void }) {
  const sesion = useSesionM2()
  const perfil = sesion?.perfil ?? 'coordinador'
  const confirmar = () => { onCerrar(); cerrarSesionM2(); irM2('acceso', perfil === 'docente' ? { rol: 'docente' } : undefined) }
  return <ModalM2 titulo="Cerrar sesión" onCerrar={onCerrar} className="m2-salir">
    <h2 className="m2-salir-titulo">Cerrar sesión</h2>
    <p className="m2-salir-texto">¿Seguro que quieres cerrar la sesión de<br />{NOMBRE_PERFIL[perfil]}?</p>
    <CerrarModal onClick={onCerrar} className="m2-salir-x" />
    <button type="button" className="m2-salir-cancelar" onClick={onCerrar}>Cancelar</button>
    <button type="button" className="m2-salir-confirmar" onClick={confirmar}>Sí, cerrar sesión</button>
  </ModalM2>
}
