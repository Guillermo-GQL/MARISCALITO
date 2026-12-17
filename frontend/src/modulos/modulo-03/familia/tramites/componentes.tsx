import type { ReactNode } from 'react'
import { BotonFamilia, EstadoEtiqueta, IconoFamilia, ModalFamilia, TarjetaFamilia } from '../base/componentes'
import type { EstadoFamilia } from '../base/datos'
import './tramites.css'

/** Tarjeta con ícono de documento, título, detalle, estado y botón opcional. Figma: tarjetas de "Mis trámites" y "Expediente". */
export function TarjetaDocumento({ titulo, detalle, estado, children }: { titulo: string; detalle: string; estado: EstadoFamilia; children?: ReactNode }) {
  return <TarjetaFamilia className="m3f-tra-documento">
    <IconoFamilia nombre="documento" />
    <h2>{titulo}</h2>
    <p>{detalle}</p>
    <div className="m3f-tra-documento-pie">
      <EstadoEtiqueta estado={estado} />
      {children}
    </div>
  </TarjetaFamilia>
}

const ETIQUETAS_ESTADO = ['Solicitud', 'Matrícula en Mariscalito', 'Verificación oficial en SIAGIE']

/** Las tres tarjetas de estado del detalle y del historial (en celular se apilan). */
export function EstadosTramite({ estados }: { estados: EstadoFamilia[] }) {
  return <ul className="m3f-tra-estados" aria-label="Estado del trámite">
    {estados.map((estado, indice) => <li key={ETIQUETAS_ESTADO[indice]}>
      <p>{ETIQUETAS_ESTADO[indice]}</p>
      <EstadoEtiqueta estado={estado} />
    </li>)}
  </ul>
}

/** Ventana simple con una línea en negrita, textos y botón "Cerrar". Figma: "Cargo de presentación", "Constancia local de matrícula". */
export function VentanaDato({ titulo, destacado, lineas, onCerrar }: { titulo: string; destacado: string; lineas: string[]; onCerrar: () => void }) {
  return <ModalFamilia titulo={titulo} onCerrar={onCerrar} acciones={<BotonFamilia onClick={onCerrar}>Cerrar</BotonFamilia>}>
    <p className="m3f-tra-modal-destacado">{destacado}</p>
    {lineas.map(linea => <p key={linea} className="m3f-tra-modal-texto">{linea}</p>)}
  </ModalFamilia>
}
