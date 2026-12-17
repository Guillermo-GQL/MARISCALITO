import { AccionesFamilia, AvisoFamilia, EncabezadoFamilia, EnlaceBotonFamilia, EstadoEtiqueta } from '../base/componentes'
import { vinculaciones, vinculacionPorId } from '../base/datos'
import { hrefFamilia, useParametrosFamilia } from '../base/rutas'

/** Figma: "Corregir vinculación" (escritorio y Celular). Ruta: #familia/vincular/corregir?id=camila */
export default function CorregirVinculacion() {
  vinculaciones.usar()
  const { id } = useParametrosFamilia()
  const vinculacion = vinculacionPorId(id) ?? vinculaciones.leer()[0]
  return <>
    <EncabezadoFamilia titulo="Corregir vinculación" subtitulo={vinculacion.nombre} />
    <EstadoEtiqueta tono="aviso">Requiere corrección</EstadoEtiqueta>
    <AvisoFamilia tono="aviso" titulo="Revisa el vínculo declarado">
      <p>La Subdirección solicitó verificar el parentesco indicado.</p>
    </AvisoFamilia>
    <AccionesFamilia>
      <EnlaceBotonFamilia href={hrefFamilia('vincular', { id: vinculacion.id })}>Revisar datos del vínculo</EnlaceBotonFamilia>
      <EnlaceBotonFamilia variante="secundario" href={hrefFamilia('hijos')}>Volver a mis hijos</EnlaceBotonFamilia>
    </AccionesFamilia>
  </>
}
