import { BotonDireccion, ModalDireccion } from '../componentes'
import { irDireccion } from '../rutas'

/** Figma: "Ventana · Cerrar sesión" (Módulo 3 · Director). Al confirmar abre "Sesión cerrada". */
export function CerrarSesionDireccion({ onCerrar }: { onCerrar: () => void }) {
  return <ModalDireccion titulo="Cerrar sesión" descripcion="Confirma que deseas salir del portal de Dirección." onCerrar={onCerrar}
    acciones={<>
      <BotonDireccion variante="secundario" onClick={onCerrar}>Cancelar</BotonDireccion>
      <BotonDireccion onClick={() => { onCerrar(); irDireccion('sesion-cerrada') }}>Cerrar sesión</BotonDireccion>
    </>} />
}
