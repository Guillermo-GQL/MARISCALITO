import { useState, type ReactNode } from 'react'
import { ConfirmDialog } from '../../../../compartido/componentes'
import { BotonDireccion } from '../base/componentes'
import { casos, cronograma, propuestasApertura, seccionesVacantes } from '../base/datos'
import { parametrosDireccion, useHashDireccion } from '../base/rutas'
import './calendario-vacantes.css'

type EstadoCalendario = 'propuesto' | 'aprobado' | 'publicado' | 'ampliado'
type Ventana = 'aprobar' | 'publicacion' | 'historial' | 'ampliacion' | 'propuesta' | 'apertura' | 'registrada' | 'apoyos'
type DatoVentana = [etiqueta: string, valor: string, tono?: 'aviso']

const ventanas: Record<Ventana, { titulo: string; descripcion: string; datos: DatoVentana[]; confirmar: string }> = {
  aprobar: { titulo: 'Aprobar calendario', descripcion: 'Revisa la vigencia y quién publicará las fechas aprobadas a las familias.',
    datos: [['Inicio y cierre', '11/01/2027 al 26/02/2027 · Matrícula ordinaria'],
      ['Autorizado para publicar', 'Subdirección'], ['Responsable de aprobación', 'Dirección de secundaria']],
    confirmar: 'Confirmar aprobación' },
  publicacion: { titulo: 'Consultar publicación', descripcion: 'Consulta la publicación registrada por Subdirección.',
    datos: [['Fecha y responsable', '04/02/2027 · Subdirección'], ['Canal', 'Portal familiar Mariscalito']],
    confirmar: 'Ver calendario publicado' },
  historial: { titulo: 'Historial del calendario', descripcion: 'Consulta las fechas anteriores y las autorizaciones del periodo.',
    datos: [['Vigencia ordinaria', '11/01/2027 al 26/02/2027'], ['Seguimiento', 'Conserva alcance y fechas de cada ampliación aprobada.']],
    confirmar: '' },
  ampliacion: { titulo: 'Autorizar ampliación', descripcion: 'EX-031 · Evalúa el cambio de fechas y su alcance.',
    datos: [['Alcance', 'Secundaria · Matrícula ordinaria'],
      ['Fecha anterior y nueva', 'Cierre anterior 26/02/2027 · Nuevo cierre 05/03/2027'],
      ['Motivo', 'Atención de solicitudes pendientes por interrupción del servicio.']],
    confirmar: 'Autorizar ampliación' },
  propuesta: { titulo: 'Propuesta de apertura · 1.º C', descripcion: 'Revisa la propuesta remitida por Subdirección.',
    datos: [['Estudiantes únicos en espera', '12 estudiantes'], ['Recursos', 'Aula 07 · Docentes por confirmar'],
      ['Validaciones pendientes', 'Mínimo vigente y aforo acreditado. La sección sigue como propuesta.', 'aviso']],
    confirmar: '' },
  apertura: { titulo: 'Apertura de sección · 2.º B', descripcion: 'Valida el sustento de M02 y la oferta antes de aprobar la apertura.',
    datos: [['Recursos', 'Aula 05 · Docentes y mobiliario verificados'], ['Aforo acreditado', '18 estudiantes · Acta de ejemplo AF-005'],
      ['Espera y oferta', '16 en espera · 16 vacantes generales y 2 reservadas']],
    confirmar: 'Aprobar apertura' },
  registrada: { titulo: 'Apertura registrada · 2.º B', descripcion: 'Consulta la sección aprobada.',
    datos: [['Oferta actualizada', '16 vacantes generales y 2 reservadas · Aforo 18'], ['Responsable', 'Dirección de secundaria']],
    confirmar: '' },
  apoyos: { titulo: 'Coordinar vacante y apoyos', descripcion: 'AP-016 · Expediente de acceso restringido.',
    datos: [['Situación', 'Pendiente de coordinación de apoyos.'],
      ['Acuerdo institucional', 'Verificar aula accesible y vacante reservada con Subdirección.'],
      ['Seguimiento', 'Registrar respuesta institucional en el mismo expediente.']],
    confirmar: 'Registrar acuerdo' },
}

const mensajesCalendario = {
  aprobado: ['Calendario aprobado', 'Dirección autorizó la publicación a Subdirección.'],
  publicado: ['Calendario publicado', 'Las fechas y los requisitos aprobados están disponibles para las familias.'],
  ampliado: ['Ampliación autorizada', 'EX-031 · Cierre ordinario anterior: 26/02/2027. Subdirección comunica el nuevo plazo a las familias.'],
} as const

export function CalendarioMatricula() {
  return <CalendarioVacantes pantalla="calendario" />
}

export function VacantesSecciones() {
  const hash = useHashDireccion()
  return <CalendarioVacantes key={hash} pantalla="vacantes" />
}

function CalendarioVacantes({ pantalla }: { pantalla: 'calendario' | 'vacantes' }) {
  const plazos = cronograma.usar()
  const { codigo } = parametrosDireccion()
  const estado = obtenerEstadoCalendario(plazos)
  const accionInicial = Object.hasOwn(ventanasPorCodigo, codigo) && pantalla === 'vacantes' ? ventanasPorCodigo[codigo] : undefined
  const [ventana, setVentana] = useState<Ventana | undefined>(accionInicial)
  const cerrar = () => setVentana(undefined)

  function confirmar() {
    switch (ventana) {
      case 'aprobar':
        cronograma.guardar(filas => filas.map(fila => fila.id === 'CAL-027' ? { ...fila, aprobacion: 'Aprobado' } : fila))
        break
      case 'publicacion':
        cronograma.guardar(filas => filas.map(fila => fila.id === 'CAL-027' ? { ...fila, proceso: 'Abierto' } : fila))
        break
      case 'ampliacion':
        cronograma.guardar(filas => filas.map(fila => {
          if (fila.id === 'CAL-027') return { ...fila, proceso: 'Abierto', aprobacion: 'Aprobado' }
          if (fila.id === 'AMP-027') return { ...fila, inicio: '27/02/2027', cierre: '05/03/2027', proceso: 'Autorizada', aprobacion: 'EX-031' }
          return fila
        }))
        break
      case 'apertura':
        seccionesVacantes.guardar(filas => filas.map(fila => fila.id === '2B'
          ? { ...fila, generalesDisponibles: '16', reservadasDisponibles: '2', situacion: 'Abierta' }
          : fila))
        break
      case 'apoyos':
        casos.guardar(filas => filas.map(fila => fila.codigo === 'AP-016' ? { ...fila, estado: 'Acuerdo registrado' } : fila))
        break
    }
    cerrar()
  }

  return <div className="m3cv">
    {pantalla === 'calendario' ? <Calendario estado={estado} abrir={setVentana} /> : <Vacantes abrir={setVentana} />}
    {ventana && <VentanaDirector ventana={ventana} ampliado={estado === 'ampliado'} cerrar={cerrar} confirmar={confirmar} />}
  </div>
}

const ventanasPorCodigo: Record<string, Ventana | undefined> = { 'SEC-003': 'propuesta', 'AP-016': 'apoyos' }

function obtenerEstadoCalendario(plazos: ReturnType<typeof cronograma.leer>): EstadoCalendario {
  if (plazos.some(fila => fila.id === 'AMP-027' && fila.aprobacion === 'EX-031')) return 'ampliado'
  const ordinario = plazos.find(fila => fila.id === 'CAL-027')
  if (ordinario?.proceso === 'Abierto') return 'publicado'
  return ordinario?.aprobacion === 'Aprobado' ? 'aprobado' : 'propuesto'
}

function Titulo({ titulo, subtitulo }: { titulo: string; subtitulo: string }) {
  return <header className="m3cv-titulo"><h1>{titulo}</h1><p>{subtitulo}</p></header>
}

function Etiqueta({ tipo = 'neutra', children }: { tipo?: 'neutra' | 'azul' | 'pendiente' | 'verde'; children: ReactNode }) {
  return <span className={'m3cv-etiqueta m3cv-' + tipo}>{children}</span>
}

function Aviso({ titulo, children }: { titulo: string; children: ReactNode }) {
  return <div className="m3cv-aviso" role="status"><strong>{titulo}</strong><p>{children}</p></div>
}

function Accion({ children, principal = false, onClick }: { children: ReactNode; principal?: boolean; onClick: () => void }) {
  return <BotonDireccion className="m3cv-boton" variante={principal ? 'principal' : 'secundario'} onClick={onClick}>{children}</BotonDireccion>
}

function Tabla({ titulo, texto, columnas, filas, anchos }: { titulo: string; texto: string; columnas: string[]; filas: ReactNode[][]; anchos: number[] }) {
  return <section className="m3cv-tarjeta">
    <header><h2>{titulo}</h2><p>{texto}</p></header>
    <div className="m3cv-tabla-scroll" tabIndex={0} role="region" aria-label={titulo}>
      <table aria-label={titulo}>
        <colgroup>{anchos.map((ancho, i) => <col key={columnas[i]} style={{ width: ancho / 11.2 + '%' }} />)}</colgroup>
        <thead><tr>{columnas.map(c => <th key={c} scope="col">{c}</th>)}</tr></thead>
        <tbody>{filas.map(([tituloFila, ...celdas]) => <tr key={String(tituloFila)}><th scope="row">{tituloFila}</th>
          {celdas.map((celda, i) => <td key={columnas[i + 1]}>{celda}</td>)}</tr>)}</tbody>
      </table>
    </div>
  </section>
}

/** Figma · 99:3919, 99:4051, 99:4186 y 102:3947. */
function Calendario({ estado, abrir }: { estado: EstadoCalendario; abrir: (ventana: Ventana) => void }) {
  const plazos = cronograma.usar()
  const mensaje = estado === 'propuesto' ? undefined : mensajesCalendario[estado]
  return <>
    <Titulo titulo="Calendario de matrícula" subtitulo="Periodo lectivo 2027 · Fechas de matrícula y publicación" />
    {mensaje && <Aviso titulo={mensaje[0]}>{mensaje[1]}</Aviso>}
    <section className="m3cv-tarjeta m3cv-periodo">
      <h2>Periodo escolar de referencia · M02</h2>
      <dl>
        <div><dt>Año lectivo</dt><dd>2027</dd></div>
        <div><dt>Calendario escolar</dt><dd>Marzo – diciembre de 2027</dd></div>
        <div><dt>Documento de referencia</dt><dd>Referencia de demostración</dd></div>
        <div><dt>Publicación autorizada</dt><dd>Subdirección</dd></div>
      </dl>
    </section>
    <Tabla titulo="Cronograma de matrícula" texto="Los plazos de matrícula se registran por separado del calendario escolar."
      columnas={['Tipo', 'Inicio propuesto', 'Cierre propuesto', 'Proceso', 'Aprobación']} anchos={[245, 195, 195, 175, 310]}
      filas={plazos.map(fila => [
        fila.tipo, fila.inicio, fila.cierre,
        <Etiqueta tipo={fila.proceso === 'Por definir' ? 'neutra' : fila.proceso === 'Programado' ? 'azul' : 'verde'}>{fila.proceso}</Etiqueta>,
        <Etiqueta tipo={fila.aprobacion === 'Por aprobar' ? 'pendiente' : fila.aprobacion === 'Aprobado' ? 'verde' : 'azul'}>{fila.aprobacion}</Etiqueta>,
      ])} />
    <div className="m3cv-acciones m3cv-acciones-calendario">
      <Accion onClick={() => abrir('historial')}>Ver historial</Accion>
      {estado === 'propuesto' && <Accion principal onClick={() => abrir('aprobar')}>Aprobar calendario</Accion>}
      {estado === 'aprobado' && <Accion principal onClick={() => abrir('publicacion')}>Consultar publicación</Accion>}
      <Accion onClick={() => abrir(estado === 'ampliado' ? 'historial' : 'ampliacion')}>Ver ampliaciones</Accion>
    </div>
  </>
}

/** Figma · 99:4319, 99:4543, 102:4081 y 102:5542. */
function Vacantes({ abrir }: { abrir: (ventana: Ventana) => void }) {
  const secciones = seccionesVacantes.usar()
  const propuestas = propuestasApertura.usar()
  const expedientes = casos.usar()
  const { codigo, escenario } = parametrosDireccion()
  const apertura = secciones.some(fila => fila.id === '2B' && fila.situacion === 'Abierta')
  const cupoEx027 = escenario === 'ex-027-autorizado'
    || expedientes.some(caso => caso.codigo === 'EX-027' && /autorizad[oa]/i.test(caso.estado))
  const acuerdoAp016 = expedientes.some(caso => caso.codigo === 'AP-016' && caso.estado === 'Acuerdo registrado')
  const mostrarCuartoA = codigo === 'AP-016'
  const filas: ReactNode[][] = secciones.map(fila => {
    const cupoAdicional = fila.id === '1A' && cupoEx027
    return [fila.seccion, fila.aforo, cupoAdicional ? fila.aforo : fila.maximo, fila.formalizadas, fila.asignadas,
      cupoAdicional ? '1' : fila.generalesDisponibles, fila.reservadasDisponibles,
      <Etiqueta tipo={fila.situacion === 'Abierta' ? 'verde' : 'pendiente'}>{fila.situacion}</Etiqueta>]
  })
  if (mostrarCuartoA) filas.splice(1, 0, ['4.º A', 26, 26, 22, 2, 1, 1, <Etiqueta tipo="verde">Abierta</Etiqueta>])
  return <>
    <Titulo titulo="Vacantes y secciones" subtitulo={cupoEx027 ? "EX-027 · Oferta actualizada. 1.º A tiene una vacante general adicional." : "Consulta de aforo, capacidad y ocupación · Corte 04/02/2027"} />
    {apertura && <Aviso titulo="Apertura aprobada">Se registró la aprobación de 2.º B y se actualizó la oferta de 16 vacantes generales y 2 reservadas.</Aviso>}
    <Tabla titulo="Oferta de vacantes por sección" texto="Los cupos asignados y las vacantes reservadas se incluyen en la capacidad de cada sección."
      columnas={['Sección', 'Aforo', 'Máximo', 'Formalizadas', 'Asignadas', 'Gen. disp.', 'Res. disp.', 'Situación']}
      anchos={[140, 125, 115, 147, 129, 126, 129, 209]} filas={filas} />
    <Tabla titulo="Espera y propuestas de apertura" texto="Cada estudiante se cuenta una vez en la lista de espera."
      columnas={['Grado', 'En espera', 'Aula y recursos', 'Mínimo', 'Acción']} anchos={[115, 130, 380, 250, 245]}
      filas={propuestas.map(fila => [
        fila.grado, fila.enEspera, fila.aulaRecursos, fila.minimo,
        <Accion onClick={() => abrir(fila.id === '1C' ? 'propuesta' : apertura ? 'registrada' : 'apertura')}>
          {fila.id === '2B' && apertura ? 'Ver apertura' : fila.accion}
        </Accion>,
      ])} />
    {mostrarCuartoA && <div className="m3cv-acciones">
      <Accion onClick={() => abrir('apoyos')}>Coordinar vacante y apoyos</Accion>
      {acuerdoAp016 && <Etiqueta tipo="verde">Acuerdo registrado</Etiqueta>}
    </div>}
  </>
}

function VentanaDirector({ ventana, ampliado, cerrar, confirmar }: { ventana: Ventana; ampliado: boolean; cerrar: () => void; confirmar: () => void }) {
  const datos = ventanas[ventana]
  const ampliacion = ventana === 'historial' && ampliado
  return <div className={datos.confirmar ? 'm3cv-dialogo' : 'm3cv-dialogo m3cv-dialogo-solo-cerrar'} data-ventana={ventana}>
    <ConfirmDialog title={datos.titulo} description={datos.descripcion} onClose={cerrar} onConfirm={confirmar}
      cancelLabel={datos.confirmar ? 'Cancelar' : 'Cerrar'} confirmLabel={datos.confirmar || 'Confirmar'}>
      <dl>
        {datos.datos.map(([nombre, valor, tono]) => <div key={nombre}>
          <dt>{nombre}</dt>
          <dd className={tono === 'aviso' ? 'm3cv-dato-aviso' : undefined}>{valor}</dd>
        </div>)}
        {ampliacion && <div><dt>Ampliación EX-031</dt><dd>27/02/2027 al 05/03/2027 · Dirección de secundaria</dd></div>}
      </dl>
    </ConfirmDialog>
  </div>
}
