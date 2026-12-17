import { AccionesFamilia, CampoFamilia, EncabezadoFamilia, EnlaceBotonFamilia, EstadoEtiqueta, FormularioFamilia } from '../base/componentes'
import { hijoPorId, hijos } from '../base/datos'
import { hrefFamilia, useParametrosFamilia } from '../base/rutas'

/**
 * Figma: "Ficha del estudiante" en sus cuatro estados (Lucía, Mateo, Valeria y Santiago), escritorio y Celular.
 * Ruta: #familia/hijos/ficha?id=lucia
 */
export default function FichaEstudiante() {
  hijos.usar()
  const { id } = useParametrosFamilia()
  const hijo = hijoPorId(id) ?? hijos.leer()[0]
  return <>
    <EncabezadoFamilia titulo="Ficha del estudiante" subtitulo={hijo.nombre} />
    <EstadoEtiqueta tono="exito">Vínculo validado</EstadoEtiqueta>
    <FormularioFamilia>
      {hijo.ficha.map(dato => <CampoFamilia key={dato.etiqueta} etiqueta={dato.etiqueta} valor={dato.valor} />)}
    </FormularioFamilia>
    <AccionesFamilia>
      <EnlaceBotonFamilia href={hrefFamilia(hijo.accionFicha.ruta, { id: hijo.id })}>{hijo.accionFicha.texto}</EnlaceBotonFamilia>
      <EnlaceBotonFamilia variante="secundario" href={hrefFamilia('hijos')}>Volver a mis hijos</EnlaceBotonFamilia>
    </AccionesFamilia>
  </>
}
