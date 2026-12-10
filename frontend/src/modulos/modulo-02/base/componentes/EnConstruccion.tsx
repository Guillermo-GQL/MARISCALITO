import { HREF_MODULO_1 } from '../rutas'
import './componentes.css'

/** Pantalla temporal para las rutas del menú que aún no subió el entregable responsable. */
export function EnConstruccion({ titulo, entregable, inicio }: { titulo: string; entregable: string; inicio: string }) {
  return <section className="m2-en-construccion" aria-labelledby="m2-estado-titulo">
    <h1 id="m2-estado-titulo">{titulo}</h1>
    <p>Esta pantalla está en construcción. La agregará el entregable {entregable} en su rama.</p>
    <a href={inicio}>Volver al inicio</a>
  </section>
}

/**
 * Estados de acceso del módulo (Figma no tiene un frame propio; pendiente de confirmar con diseño):
 * ruta inexistente o ruta que el perfil de la sesión no puede abrir.
 */
export function EstadoAcceso({ tipo, inicio }: { tipo: 'no-encontrada' | 'sin-permiso'; inicio: string }) {
  const sinPermiso = tipo === 'sin-permiso'
  return <section className="m2-en-construccion m2-estado-acceso" role="alert" aria-labelledby="m2-estado-titulo">
    <h1 id="m2-estado-titulo">{sinPermiso ? 'No tienes acceso a esta opción' : 'Página no encontrada'}</h1>
    <p>{sinPermiso
      ? 'Tu perfil no tiene permiso para abrir esta pantalla del Módulo 2. Los permisos se asignan desde el Módulo 1.'
      : 'La dirección no corresponde a ninguna pantalla del Módulo 2.'}</p>
    <div className="m2-estado-enlaces">
      <a href={inicio}>Volver al inicio</a>
      {sinPermiso && <a href={HREF_MODULO_1}>Cambiar rol</a>}
    </div>
  </section>
}
