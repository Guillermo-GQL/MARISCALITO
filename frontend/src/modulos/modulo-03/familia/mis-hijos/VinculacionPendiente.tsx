import { AccionesFamilia, AvisoFamilia, CampoFamilia, EncabezadoFamilia, EnlaceBotonFamilia, EstadoEtiqueta, FormularioFamilia } from '../base/componentes'
import { vinculaciones, vinculacionPorId } from '../base/datos'
import { hrefFamilia, useParametrosFamilia } from '../base/rutas'

/** Figma: "Vinculación pendiente" (escritorio y Celular). Ruta: #familia/vincular/pendiente?id=camila */
export default function VinculacionPendiente() {
  vinculaciones.usar()
  const { id } = useParametrosFamilia()
  const vinculacion = vinculacionPorId(id) ?? vinculaciones.leer()[0]
  return <>
    <EncabezadoFamilia titulo="Vinculación pendiente" subtitulo={vinculacion.nombre} />
    <EstadoEtiqueta tono="aviso">Pendiente de validación</EstadoEtiqueta>
    <AvisoFamilia tono="info" titulo="Vinculación enviada">
      <p>Subdirección revisará el vínculo antes de habilitar el expediente.</p>
    </AvisoFamilia>
    <FormularioFamilia>
      <CampoFamilia etiqueta="Vínculo solicitado" valor={vinculacion.vinculo} />
      <CampoFamilia etiqueta="Grado solicitado" valor={vinculacion.gradoSolicitado} />
      <CampoFamilia etiqueta="Grado validado" valor={vinculacion.gradoValidado} />
    </FormularioFamilia>
    <AccionesFamilia>
      <EnlaceBotonFamilia href={hrefFamilia('hijos')}>Volver a mis hijos</EnlaceBotonFamilia>
      <EnlaceBotonFamilia variante="secundario" href={hrefFamilia('vincular/corregir', { id: vinculacion.id })}
        onClick={() => vinculaciones.guardar(lista => lista.map(item => item.id === vinculacion.id
          ? { ...item, estado: 'requiere-correccion' }
          : item))}>Ver observación publicada</EnlaceBotonFamilia>
    </AccionesFamilia>
  </>
}
