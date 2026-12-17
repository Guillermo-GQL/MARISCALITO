import { useEffect, useState } from 'react'
import { AccionesFamilia, EncabezadoFamilia, EnlaceBotonFamilia } from '../base/componentes'
import { hrefFamilia, useParametrosFamilia } from '../base/rutas'
import { TarjetaDocumento, VentanaDato } from './componentes'
import { DETALLES, ETAPAS_INICIALES, TRAMITE_2026, TRAMITES_2027, etapasTramites } from './datos'

/**
 * Figma: "Mis trámites" en sus estados (escritorio y Celular):
 *  - Periodo 2027 y solicitudes anteriores (entrada desde el menú, con "Volver a inicio")
 *  - Periodo 2027 con Lucía o Mateo "Enviada", Valeria "Subsanada" o Santiago "Vacante asignada"
 *  - Periodo 2026 (Santiago formalizado, ventana "Constancia local de matrícula") y Periodo 2025 (sin trámites)
 * Ruta: #familia/tramites (?periodo=2026|2025; ?enviada=lucia|mateo muestra el trámite recién enviado desde M3-07).
 */
export default function MisTramites() {
  const etapas = etapasTramites.usar()
  const { periodo, enviada } = useParametrosFamilia()
  const [constancia, setConstancia] = useState(false)

  useEffect(() => {
    const tramite = TRAMITES_2027.find(item => item.id === enviada)
    if (tramite && !etapasTramites.leer()[tramite.id]) etapasTramites.guardar(actual => ({ ...actual, [tramite.id]: tramite.etapas[0] }))
  }, [enviada])

  if (periodo === '2025') return <div className="m3f-tra">
    <EncabezadoFamilia titulo="Mis trámites" subtitulo="Periodo 2025" />
    <p className="m3f-tra-vacio">No hay trámites para este periodo</p>
    <AccionesFamilia><EnlaceBotonFamilia href={hrefFamilia('tramites', { periodo: '2027' })}>Volver a 2027</EnlaceBotonFamilia></AccionesFamilia>
  </div>

  if (periodo === '2026') return <div className="m3f-tra">
    <EncabezadoFamilia titulo="Mis trámites" subtitulo="Periodo 2026" />
    <div className="m3f-tra-lista">
      <TarjetaDocumento titulo={TRAMITE_2026.nombre} detalle={TRAMITE_2026.detalle} estado={TRAMITE_2026.estado}>
        <button type="button" className="m3f-boton m3f-boton-secundario" onClick={() => setConstancia(true)}>Ver matrícula</button>
      </TarjetaDocumento>
    </div>
    <AccionesFamilia><EnlaceBotonFamilia variante="secundario" href={hrefFamilia('tramites', { periodo: '2025' })}>Ver periodo 2025</EnlaceBotonFamilia></AccionesFamilia>
    <AccionesFamilia><EnlaceBotonFamilia variante="secundario" href={hrefFamilia('tramites', { periodo: '2027' })}>Ver periodo 2027</EnlaceBotonFamilia></AccionesFamilia>
    {constancia && <VentanaDato titulo="Constancia local de matrícula" destacado={`${TRAMITE_2026.nombre} · ${TRAMITE_2026.codigo}`}
      lineas={[TRAMITE_2026.constancia.linea, TRAMITE_2026.constancia.texto]} onCerrar={() => setConstancia(false)} />}
  </div>

  // Figma: la entrada desde el menú dice "y solicitudes anteriores" y suma "Volver a inicio"; los demás estados de 2027 no.
  const inicial = !periodo && Object.entries(ETAPAS_INICIALES).every(([id, etapa]) => etapas[id] === etapa)
  const visibles = TRAMITES_2027.filter(tramite => etapas[tramite.id])
  return <div className="m3f-tra">
    <EncabezadoFamilia titulo="Mis trámites" subtitulo={inicial ? 'Periodo 2027 y solicitudes anteriores' : 'Periodo 2027'} />
    <div className="m3f-tra-lista">
      {visibles.map(tramite => <TarjetaDocumento key={tramite.id} titulo={tramite.nombre} detalle={`${tramite.codigo} · ${tramite.tipo}`}
        estado={DETALLES[etapas[tramite.id]!].estadoLista}>
        <EnlaceBotonFamilia variante="secundario" href={hrefFamilia('tramites/detalle', { id: tramite.id })}>{tramite.boton}</EnlaceBotonFamilia>
      </TarjetaDocumento>)}
    </div>
    <AccionesFamilia>
      <EnlaceBotonFamilia variante="secundario" href={hrefFamilia('tramites', { periodo: '2026' })}>Ver periodo 2026</EnlaceBotonFamilia>
      {inicial && <EnlaceBotonFamilia variante="secundario" href={hrefFamilia('inicio')}>Volver a inicio</EnlaceBotonFamilia>}
    </AccionesFamilia>
  </div>
}
