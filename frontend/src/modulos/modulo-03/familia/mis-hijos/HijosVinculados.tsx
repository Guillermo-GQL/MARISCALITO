import { AccionesFamilia, EncabezadoFamilia, EnlaceBotonFamilia, EstadoEtiqueta, IconoFamilia, TarjetaFamilia } from '../base/componentes'
import { apoderado, hijos, vinculaciones } from '../base/datos'
import { hrefFamilia } from '../base/rutas'
import { TarjetaHijo } from './TarjetaHijo'

/** Figma: "Hijos vinculados" (escritorio y Celular). Ruta: #familia/hijos */
export default function HijosVinculados() {
  const cuenta = apoderado.usar()
  const lista = hijos.usar()
  const pendientes = vinculaciones.usar()
  return <>
    <EncabezadoFamilia titulo="Hijos vinculados" subtitulo={`${cuenta.nombre} · Cuenta familiar`} />
    <ul className="m3h-lista" aria-label="Hijos vinculados">
      {lista.map(hijo => <TarjetaHijo key={hijo.id} nombre={hijo.nombre} detalle={`${hijo.gradoTexto} · ${hijo.tramite}`} estado={hijo.estado}
        boton={<EnlaceBotonFamilia variante="secundario" href={hrefFamilia('hijos/ficha', { id: hijo.id })}>Ver ficha</EnlaceBotonFamilia>} />)}
    </ul>
    {pendientes.map(vinculacion => <TarjetaFamilia key={vinculacion.id} className="m3h-camila" aria-label={vinculacion.nombre}>
      <IconoFamilia nombre="documento" />
      <h3>{vinculacion.nombre}</h3>
      <p>{vinculacion.gradoSolicitado.replace(' de secundaria', '')} solicitado · Vinculación</p>
      <div className="m3h-camila-estado">
        {vinculacion.estado === 'pendiente'
          ? <EstadoEtiqueta tono="aviso">Pendiente de validación</EstadoEtiqueta>
          : <EstadoEtiqueta tono="aviso">Requiere corrección</EstadoEtiqueta>}
        <EnlaceBotonFamilia variante="secundario"
          href={hrefFamilia(vinculacion.estado === 'pendiente' ? 'vincular/pendiente' : 'vincular/corregir', { id: vinculacion.id })}>Ver vinculación</EnlaceBotonFamilia>
      </div>
    </TarjetaFamilia>)}
    <AccionesFamilia>
      <EnlaceBotonFamilia href={hrefFamilia('vincular')}>Vincular estudiante</EnlaceBotonFamilia>
      <EnlaceBotonFamilia variante="secundario" href={hrefFamilia('inicio')}>Volver a inicio</EnlaceBotonFamilia>
    </AccionesFamilia>
  </>
}
