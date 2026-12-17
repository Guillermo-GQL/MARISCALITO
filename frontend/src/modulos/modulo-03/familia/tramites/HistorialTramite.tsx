import { AccionesFamilia, EncabezadoFamilia, EnlaceBotonFamilia } from '../base/componentes'
import { hrefFamilia } from '../base/rutas'
import { EstadosTramite, TarjetaDocumento } from './componentes'
import { DETALLES, HISTORIAL_VALERIA, tramitePorId } from './datos'

/**
 * Figma: "Historial del trámite" (Valeria, MAT-2027-003), escritorio y Celular. Solo existe para el trámite observado.
 * Ruta: #familia/tramites/historial?id=valeria
 */
export default function HistorialTramite() {
  const tramite = tramitePorId('valeria')!
  return <div className="m3f-tra">
    <EncabezadoFamilia titulo="Historial del trámite" subtitulo={`${tramite.nombre} · ${tramite.codigo}`} />
    <EstadosTramite estados={DETALLES['valeria-observada'].estados} />
    <div className="m3f-tra-historial">
      {HISTORIAL_VALERIA.map(evento => <TarjetaDocumento key={evento.titulo} titulo={evento.titulo} detalle={evento.detalle} estado={evento.estado} />)}
    </div>
    <AccionesFamilia>
      <EnlaceBotonFamilia variante="secundario" href={hrefFamilia('tramites/detalle', { id: tramite.id })}>Volver al detalle</EnlaceBotonFamilia>
    </AccionesFamilia>
  </div>
}
