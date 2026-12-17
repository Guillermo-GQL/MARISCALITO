import { AccionesFamilia, AvisoFamilia, EncabezadoFamilia, EnlaceBotonFamilia } from '../base/componentes'
import { hrefFamilia } from '../base/rutas'
import { BotonConsultas, DatoConsultas, EncabezadoConsultas, NotaConsultas, TarjetaConsultas, TextoConsultas } from './componentes'
import { avisosMatricula, consultaDemostracion, contactos, solicitudExcepcional, trasladoIngreso, vacantesPorSeccion } from './datos'

/** Figma: "Traslado de ingreso" (#familia/calendario/traslado). Se llega desde Nuevo ingreso a 1.º (M3-07). */
export function TrasladoIngreso() {
  return <>
    <EncabezadoFamilia titulo="Traslado de ingreso" subtitulo={trasladoIngreso.subtitulo} />
    <AvisoFamilia titulo={trasladoIngreso.titulo}><p>{trasladoIngreso.detalle}</p></AvisoFamilia>
    <AccionesFamilia>
      <EnlaceBotonFamilia href={hrefFamilia('vincular/pendiente', { id: trasladoIngreso.vinculacion })}>Ver vinculación</EnlaceBotonFamilia>
      <EnlaceBotonFamilia variante="secundario" href={hrefFamilia('nuevo-ingreso')}>Volver a nuevo ingreso</EnlaceBotonFamilia>
    </AccionesFamilia>
  </>
}

/** Figma: "Vacantes por sección" (#familia/vacantes). */
export function VacantesPorSeccion() {
  return <>
    <EncabezadoConsultas titulo="Vacantes por sección" subtitulo={vacantesPorSeccion.subtitulo} />
    {vacantesPorSeccion.secciones.map(seccion => <TarjetaConsultas key={seccion.titulo} titulo={seccion.titulo}>
      {seccion.lineas.map(linea => <TextoConsultas key={linea}>{linea}</TextoConsultas>)}
      {'accion' in seccion && seccion.accion &&
        <BotonConsultas href={hrefFamilia('tramites/detalle', { id: seccion.accion.hijo })}>{seccion.accion.texto}</BotonConsultas>}
    </TarjetaConsultas>)}
    <NotaConsultas titulo={vacantesPorSeccion.oferta.titulo}><p>{vacantesPorSeccion.oferta.texto}</p></NotaConsultas>
  </>
}

/** Figma: "Avisos y consultas" (#familia/avisos). */
export function AvisosConsultas() {
  return <>
    <EncabezadoConsultas titulo="Avisos y consultas" subtitulo="Cuenta familiar · Periodo 2027" />
    <TarjetaConsultas titulo="Avisos de matrícula">
      {avisosMatricula.map(aviso => <div key={aviso.hijo} className="m3f-con-grupo">
        <TextoConsultas>{aviso.texto}</TextoConsultas>
        <BotonConsultas href={hrefFamilia(aviso.destino.ruta, aviso.destino.parametros)}>{aviso.botonPagina}</BotonConsultas>
      </div>)}
      <BotonConsultas variante="principal" href={hrefFamilia('consultas')}>Consultas y soporte</BotonConsultas>
    </TarjetaConsultas>
  </>
}

/** Figma: "Consultas y soporte" (#familia/consultas). */
export function ConsultasSoporte() {
  return <>
    <EncabezadoConsultas titulo="Consultas y soporte" subtitulo="Canales de orientación para familias" />
    <TarjetaConsultas titulo="Nueva consulta de demostración">
      <DatoConsultas etiqueta="Tema" valor={consultaDemostracion.tema} />
      <DatoConsultas etiqueta="Consulta" valor={consultaDemostracion.consulta} />
      <TextoConsultas>{consultaDemostracion.ayuda}</TextoConsultas>
      <BotonConsultas variante="principal" href={hrefFamilia('consultas/registrada')}>Enviar consulta de ejemplo</BotonConsultas>
      <BotonConsultas href={hrefFamilia('contactos')}>Ver contactos</BotonConsultas>
    </TarjetaConsultas>
  </>
}

/** Figma: "Consulta registrada" (#familia/consultas/registrada). */
export function ConsultaRegistrada() {
  return <>
    <EncabezadoConsultas titulo="Consulta registrada" subtitulo={'Código de demostración · ' + consultaDemostracion.codigo} />
    <NotaConsultas titulo="Pendiente de respuesta">
      <p>En el portal, podrás revisar el estado de la consulta con el código de atención.</p>
      <BotonConsultas href={hrefFamilia('consultas')}>Volver a Consultas y soporte</BotonConsultas>
    </NotaConsultas>
  </>
}

/** Figma: "Contactos" (#familia/contactos). */
export function Contactos() {
  return <>
    <EncabezadoConsultas titulo="Contactos" subtitulo="I.E. Mariscal Castilla · Atención a las familias" />
    {contactos.map(contacto => <TarjetaConsultas key={contacto.area} titulo={contacto.area}>
      <TextoConsultas>{contacto.detalle}</TextoConsultas>
    </TarjetaConsultas>)}
    <NotaConsultas titulo="Canales de atención">
      <p>Los datos de contacto institucionales están pendientes de confirmación.</p>
      <BotonConsultas variante="principal" href={hrefFamilia('consultas')}>Abrir Consultas y soporte</BotonConsultas>
    </NotaConsultas>
  </>
}

/** Figma: "Solicitar atención excepcional" (#familia/calendario/excepcional). */
export function SolicitarExcepcional() {
  return <>
    <EncabezadoConsultas titulo="Solicitar atención excepcional" subtitulo="Matrícula secundaria · Periodo 2027" />
    <TarjetaConsultas titulo="Caso de demostración">
      <DatoConsultas etiqueta="Estudiante y grado" valor={solicitudExcepcional.estudiante} />
      <DatoConsultas etiqueta="Motivo" valor={solicitudExcepcional.motivo} />
      <TextoConsultas>{solicitudExcepcional.ayuda}</TextoConsultas>
      <BotonConsultas variante="principal" href={hrefFamilia('calendario/excepcional/recibida')}>Enviar solicitud excepcional</BotonConsultas>
      <BotonConsultas href={hrefFamilia('calendario')}>Volver al calendario</BotonConsultas>
    </TarjetaConsultas>
  </>
}

/** Figma: "Solicitud excepcional recibida" (#familia/calendario/excepcional/recibida). */
export function SolicitudRecibida() {
  return <>
    <EncabezadoConsultas titulo="Solicitud excepcional recibida" subtitulo="Matrícula secundaria · Periodo 2027" />
    <NotaConsultas titulo="Pendiente de evaluación">
      <p>{solicitudExcepcional.recibida}</p>
      <BotonConsultas href={hrefFamilia('avisos')}>Consultar avisos</BotonConsultas>
      <BotonConsultas href={hrefFamilia('calendario')}>Volver al calendario</BotonConsultas>
    </NotaConsultas>
  </>
}
