import { useState, type FormEvent } from 'react'
import { BotonFamilia, CampoFamilia, EncabezadoFamilia, EnlaceBotonFamilia, FormularioFamilia } from '../base/componentes'
import { apoderado, vinculaciones, vinculacionPorId } from '../base/datos'
import { hrefFamilia, irFamilia, useParametrosFamilia } from '../base/rutas'

/**
 * Figma: "Vincular estudiante" (escritorio y Celular). Los campos vienen llenos con el ejemplo de Figma (Camila Mendoza Rojas).
 * Al enviar se pasa a "Vinculación pendiente". Ruta: #familia/vincular (o ?id=camila para corregir).
 */
export default function VincularEstudiante() {
  const cuenta = apoderado.usar()
  vinculaciones.usar()
  const { id } = useParametrosFamilia()
  const base = vinculacionPorId(id ?? 'camila') ?? vinculaciones.leer()[0]
  const [datos, setDatos] = useState({
    documento: `${base.tipoDocumento} · ${base.numeroDocumento}`, fechaNacimiento: base.fechaNacimiento, nombre: base.nombre,
    vinculo: base.vinculo, gradoSolicitado: base.gradoSolicitado, sustento: base.sustento,
  })
  const cambiar = (campo: keyof typeof datos) => (valor: string) => setDatos(previo => ({ ...previo, [campo]: valor }))

  const enviar = (evento: FormEvent) => {
    evento.preventDefault()
    vinculaciones.guardar(lista => lista.map(item => item.id === base.id
      ? { ...item, nombre: datos.nombre, fechaNacimiento: datos.fechaNacimiento, vinculo: datos.vinculo, gradoSolicitado: datos.gradoSolicitado, sustento: datos.sustento, estado: 'pendiente' }
      : item))
    irFamilia('vincular/pendiente', { id: base.id })
  }

  return <form onSubmit={enviar} aria-label="Vincular estudiante">
    <EncabezadoFamilia titulo="Vincular estudiante" subtitulo={`Cuenta de ${cuenta.nombre}`} />
    <FormularioFamilia>
      <CampoFamilia id="m3h-documento" etiqueta="Tipo y número de documento" valor={datos.documento} onChange={cambiar('documento')} />
      <CampoFamilia id="m3h-nacimiento" etiqueta="Fecha de nacimiento" valor={datos.fechaNacimiento} onChange={cambiar('fechaNacimiento')} />
      <CampoFamilia id="m3h-nombre" etiqueta="Nombre del estudiante" valor={datos.nombre} onChange={cambiar('nombre')} />
      <CampoFamilia id="m3h-vinculo" etiqueta="Vínculo" valor={datos.vinculo} onChange={cambiar('vinculo')} />
      <CampoFamilia id="m3h-grado" etiqueta="Grado solicitado" valor={datos.gradoSolicitado} onChange={cambiar('gradoSolicitado')} />
      <CampoFamilia id="m3h-sustento" etiqueta="Sustento de representación" valor={datos.sustento} onChange={cambiar('sustento')} />
    </FormularioFamilia>
    <div className="m3f-acciones">
      <BotonFamilia type="submit">Enviar vinculación</BotonFamilia>
      <EnlaceBotonFamilia variante="secundario" href={hrefFamilia('hijos')}>Volver</EnlaceBotonFamilia>
    </div>
  </form>
}
