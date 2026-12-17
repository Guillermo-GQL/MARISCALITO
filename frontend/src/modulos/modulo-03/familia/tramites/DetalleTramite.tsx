import { useEffect, useState } from 'react'
import { AccionesFamilia, AvisoFamilia, BotonFamilia, CampoFamilia, EncabezadoFamilia, EnlaceBotonFamilia, FormularioFamilia, ModalFamilia } from '../base/componentes'
import { hrefFamilia, irFamilia, useParametrosFamilia } from '../base/rutas'
import { EstadosTramite, TarjetaDocumento, VentanaDato } from './componentes'
import { CARGO_FECHA, DETALLES, DOCUMENTO_OBSERVADO, etapasTramites, tramitePorId, type BotonTramite, type EtapaTramite } from './datos'

/**
 * Figma: "Detalle del trámite" en sus 8 estados (escritorio y Celular):
 * Lucía enviada, Mateo enviada, Valeria observada y subsanada, Santiago en espera, con sección disponible,
 * con elección registrada y con vacante asignada. Ventanas: "Cargo de presentación" y "Documento observado".
 * Ruta: #familia/tramites/detalle?id=valeria (sin id muestra a Valeria). `&etapa=subsanada` fija la etapa (ver README).
 */
export default function DetalleTramite() {
  const etapas = etapasTramites.usar()
  const { id, etapa: etapaPedida } = useParametrosFamilia()
  const tramite = tramitePorId(id) ?? tramitePorId('valeria')!
  const [ventana, setVentana] = useState<'cargo' | 'documento' | null>(null)

  // Abrir el detalle de Lucía o Mateo implica que ya enviaron su solicitud (M3-07). `?etapa=` permite llegar a una etapa concreta.
  useEffect(() => {
    const pedida = tramite.etapas.find(etapa => etapa === `${tramite.id}-${etapaPedida}`)
    const actual = etapasTramites.leer()[tramite.id]
    if (pedida && pedida !== actual) etapasTramites.guardar(todas => ({ ...todas, [tramite.id]: pedida }))
    else if (!actual) etapasTramites.guardar(todas => ({ ...todas, [tramite.id]: tramite.etapas[0] }))
  }, [tramite, etapaPedida])

  const etapa: EtapaTramite = etapas[tramite.id] ?? tramite.etapas[0]
  const detalle = DETALLES[etapa]

  const boton = (datos: BotonTramite) => {
    if (datos.ruta) return <EnlaceBotonFamilia key={datos.texto} variante={datos.variante} href={hrefFamilia(datos.ruta, datos.parametros)}>{datos.texto}</EnlaceBotonFamilia>
    const accion = () => {
      if (datos.ventana) setVentana(datos.ventana)
      if (datos.etapa) etapasTramites.guardar(todas => ({ ...todas, [tramite.id]: datos.etapa! }))
    }
    return <BotonFamilia key={datos.texto} variante={datos.variante} onClick={accion}>{datos.texto}</BotonFamilia>
  }

  return <div className="m3f-tra">
    <EncabezadoFamilia titulo="Detalle del trámite" subtitulo={`${tramite.nombre} · ${tramite.codigo}`} />
    <EstadosTramite estados={detalle.estados} />
    {detalle.aviso && <AvisoFamilia tono={detalle.aviso.tono} titulo={detalle.aviso.titulo}><p>{detalle.aviso.texto}</p></AvisoFamilia>}
    {detalle.tarjeta && <TarjetaDocumento titulo={detalle.tarjeta.titulo} detalle={detalle.tarjeta.detalle} estado={detalle.tarjeta.estado}>
      {detalle.tarjeta.boton && boton(detalle.tarjeta.boton)}
    </TarjetaDocumento>}
    {detalle.campos && <FormularioFamilia>
      {detalle.campos.map(campo => <CampoFamilia key={campo.etiqueta} etiqueta={campo.etiqueta} valor={campo.valor} />)}
    </FormularioFamilia>}
    {detalle.historial && <AccionesFamilia>
      <EnlaceBotonFamilia variante="secundario" href={hrefFamilia('tramites/historial', { id: tramite.id })}>Ver historial</EnlaceBotonFamilia>
    </AccionesFamilia>}
    <AccionesFamilia>{detalle.botones.map(boton)}</AccionesFamilia>

    {ventana === 'cargo' && <VentanaDato titulo="Cargo de presentación" destacado={`${tramite.nombre} · ${tramite.codigo}`}
      lineas={[CARGO_FECHA]} onCerrar={() => setVentana(null)} />}
    {ventana === 'documento' && <ModalFamilia titulo="Documento observado" onCerrar={() => setVentana(null)} acciones={<>
      <BotonFamilia onClick={() => irFamilia('corregir-documento', { id: tramite.id })}>Corregir documento</BotonFamilia>
      <BotonFamilia variante="secundario" onClick={() => setVentana(null)}>Volver al detalle</BotonFamilia>
    </>}>
      <p className="m3f-tra-modal-destacado">{DOCUMENTO_OBSERVADO.titulo}</p>
      <p className="m3f-tra-modal-texto">{DOCUMENTO_OBSERVADO.texto}</p>
      <section className="m3f-tra-vista-previa">
        <h3>{DOCUMENTO_OBSERVADO.vistaPrevia.titulo}</h3>
        <p>{DOCUMENTO_OBSERVADO.vistaPrevia.texto}</p>
      </section>
    </ModalFamilia>}
  </div>
}
