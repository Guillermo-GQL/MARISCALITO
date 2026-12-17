import type { ReactNode } from 'react'
import { EstadoEtiqueta } from '../base/componentes'
import type { EstadoFamilia } from '../base/datos'
import './mis-hijos.css'

/**
 * Par de tarjetas de un hijo (Figma: "Inicio" y "Hijos vinculados"): nombre y grado (80 px) y, debajo, estado y botón.
 * El botón lo pasa cada pantalla: "Iniciar matrícula" en Inicio, "Ver ficha" en Hijos vinculados.
 */
export function TarjetaHijo({ nombre, detalle, estado, boton }: { nombre: string; detalle: string; estado: EstadoFamilia; boton: ReactNode }) {
  return <li className="m3h-hijo">
    <div className="m3h-hijo-datos">
      <h3>{nombre}</h3>
      <p>{detalle}</p>
    </div>
    <div className="m3h-hijo-estado">
      <EstadoEtiqueta estado={estado} />
      {boton}
    </div>
  </li>
}
