import { AccionesFamilia, EncabezadoFamilia, EnlaceBotonFamilia, EstadoEtiqueta, CampoFamilia, FormularioFamilia } from '../base/componentes'
import { hijoPorId } from '../base/datos'
import { hrefFamilia, useParametrosFamilia } from '../base/rutas'
import { BotonConsultas, EncabezadoConsultas, TarjetaConsultas, TextoConsultas } from './componentes'
import { calendario2027, otrosPeriodos } from './datos'

/**
 * Menú "Calendario y requisitos" (#familia/calendario).
 * - Sin parámetros: Figma "Calendario y ampliaciones" (periodo 2027).
 *   Con ?id=<hijo> de ratificación (ej. ?id=mateo) el último botón es "Ir a ratificación" (segundo frame de Figma).
 * - ?periodo=2026 y ?periodo=2028: Figma "Calendario y requisitos" (periodo archivado y programado).
 */
export default function Calendario() {
  const { periodo, id } = useParametrosFamilia()
  const otro = periodo ? otrosPeriodos[periodo] : undefined
  if (otro) return <>
    <EncabezadoFamilia titulo="Calendario y requisitos" subtitulo={otro.subtitulo} />
    <EstadoEtiqueta estado={otro.estado} />
    <FormularioFamilia>
      {otro.campos.map(campo => <CampoFamilia key={campo.etiqueta} etiqueta={campo.etiqueta} valor={campo.valor} />)}
    </FormularioFamilia>
    <AccionesFamilia>
      {otro.anio < 2027
        ? <>
          <EnlaceBotonFamilia href={hrefFamilia('calendario')}>Ver calendario 2027</EnlaceBotonFamilia>
          <EnlaceBotonFamilia variante="secundario" href={hrefFamilia('tramites')}>Ver trámites anteriores</EnlaceBotonFamilia>
        </>
        : <EnlaceBotonFamilia variante="secundario" href={hrefFamilia('calendario')}>Volver al calendario</EnlaceBotonFamilia>}
    </AccionesFamilia>
  </>

  const ratificacion = hijoPorId(id)?.tramite === 'Ratificación'
  return <>
    <EncabezadoConsultas bajo titulo="Calendario y ampliaciones" subtitulo={calendario2027.subtitulo} />
    <TarjetaConsultas titulo="Calendario del proceso 2027">
      {calendario2027.hitos.map(hito => <div key={hito.titulo} className="m3f-con-hito">
        <p className={'m3f-con-hito-titulo m3f-con-hito-' + hito.color}><span aria-hidden="true">●</span>{hito.titulo}</p>
        <p className="m3f-con-hito-detalle">{hito.detalle}</p>
      </div>)}
      <TextoConsultas>{calendario2027.ampliacion}</TextoConsultas>
    </TarjetaConsultas>
    <TarjetaConsultas titulo="Ampliaciones y casos fuera de plazo">
      <TextoConsultas>{calendario2027.fueraDePlazo}</TextoConsultas>
      <BotonConsultas variante="principal" href={hrefFamilia('calendario/excepcional')}>Solicitar atención excepcional</BotonConsultas>
      <p className="m3f-con-espera">{calendario2027.enEspera}</p>
    </TarjetaConsultas>
    <TarjetaConsultas titulo="Requisitos por tipo de matrícula">
      {calendario2027.requisitos.map(requisito => <TextoConsultas key={requisito}>{requisito}</TextoConsultas>)}
      <BotonConsultas href={hrefFamilia('vacantes')}>Ver vacantes por sección</BotonConsultas>
      {ratificacion
        ? <BotonConsultas href={hrefFamilia('ratificacion')}>Ir a ratificación</BotonConsultas>
        : <BotonConsultas href={hrefFamilia('nuevo-ingreso')}>Iniciar nuevo ingreso</BotonConsultas>}
    </TarjetaConsultas>
  </>
}
