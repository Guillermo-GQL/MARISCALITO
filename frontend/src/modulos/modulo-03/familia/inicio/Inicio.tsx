import { EncabezadoFamilia, EnlaceBotonFamilia, EstadoEtiqueta } from '../base/componentes'
import { apoderado, avisosInicio, hijos, procesoMatricula } from '../base/datos'
import { hrefFamilia } from '../base/rutas'
import { TarjetaHijo } from '../mis-hijos/TarjetaHijo'
import logo from '../base/recursos/logo.png'
import './inicio.css'

/** Figma: "Inicio" (escritorio 1440 y Celular 390) del Portal de padres y apoderados. Ruta: #familia */
export default function Inicio() {
  const cuenta = apoderado.usar()
  const proceso = procesoMatricula.usar()
  const avisos = avisosInicio.usar()
  const lista = hijos.usar()
  return <>
    <EncabezadoFamilia titulo="Inicio" subtitulo="Portal de padres y apoderados" />
    <section className="m3i-saludo" aria-labelledby="m3i-saludo-titulo">
      <h2 id="m3i-saludo-titulo">Hola, {cuenta.nombreCorto}</h2>
      <p>Matrícula {proceso.anio}</p>
      <EstadoEtiqueta estado={proceso.estado} />
      <img src={logo} alt="" width="48" height="48" />
    </section>
    {avisos.map(aviso => <section key={aviso.titulo} className={'m3i-aviso m3f-tono-' + aviso.tono} aria-label={aviso.titulo}>
      <h2>{aviso.titulo}</h2>
      <p>{aviso.detalle}</p>
      <EnlaceBotonFamilia variante="secundario" href={hrefFamilia(aviso.accion.ruta, { id: 'valeria' })}>{aviso.accion.texto}</EnlaceBotonFamilia>
    </section>)}
    <nav className="m3i-accesos" aria-label="Accesos rápidos">
      <EnlaceBotonFamilia variante="secundario" href={hrefFamilia('tramites')}>Mis trámites</EnlaceBotonFamilia>
      <EnlaceBotonFamilia variante="secundario" href={hrefFamilia('calendario')}>Calendario y requisitos</EnlaceBotonFamilia>
    </nav>
    <h2 className="m3i-subtitulo">Mis hijos</h2>
    <ul className="m3h-lista m3i-hijos" aria-label="Mis hijos">
      {lista.map(hijo => <TarjetaHijo key={hijo.id} nombre={hijo.nombre} detalle={`${hijo.gradoTexto} · ${hijo.tramite}`} estado={hijo.estado}
        boton={<EnlaceBotonFamilia href={hrefFamilia(hijo.accionInicio.ruta, { id: hijo.id })}>{hijo.accionInicio.texto}</EnlaceBotonFamilia>} />)}
    </ul>
  </>
}
