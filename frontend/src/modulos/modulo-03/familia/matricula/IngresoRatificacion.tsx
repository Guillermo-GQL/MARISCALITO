import { useState } from 'react'
import { apoderado, crearAlmacen, hijoPorId } from '../base/datos'
import { irFamilia } from '../base/rutas'
import { Accion, Acciones, Aviso, Caja, Chip, Documento, Ficha, Pantalla, Seguimiento, Ventana } from './PortalUI'
import './ingreso-ratificacion.css'

const lucia = hijoPorId('lucia')!.nombre
const mateo = hijoPorId('mateo')!.nombre
const valeria = hijoPorId('valeria')!.nombre
const nuevo = 'nuevo-ingreso'
const rat = 'ratificacion'
const ficha = nuevo + '/datos'
const docs = nuevo + '/documentos'
const revision = nuevo + '/revisar'
const continuidad = rat + '/continuidad'
const revisarRat = rat + '/revisar'
const tramite = 'tramites'
const documentos = ['DNI del estudiante', 'Partida de nacimiento', 'Constancia de estudios', 'Foto carné'] as const
type DocumentoIngreso = typeof documentos[number]
type Modal = 'envio' | 'ratificacion' | 'noContinuidad' | 'cargo' | 'cargoRat' | DocumentoIngreso

type MatriculaDemo = {
  borrador: boolean
  archivos: Partial<Record<DocumentoIngreso, string>>
  errorArchivo: boolean
  enviada: boolean
  ratificacion: 'pendiente' | 'confirmada' | 'no-continua'
}
const matricula = crearAlmacen<MatriculaDemo>({
  borrador: false, archivos: {}, errorArchivo: false, enviada: false, ratificacion: 'pendiente',
})
const paginaIngreso = {
  inicio: ['Nuevo ingreso a 1.º', 'Periodo 2027 · Secundaria'],
  datos: ['Datos de matrícula', lucia + ' · 2027 · Nuevo ingreso'],
  borrador: ['Borrador guardado', lucia + ' · 2027 · Nuevo ingreso'],
  documentos: ['Documentos de matrícula · 1.º', lucia + ' · Nuevo ingreso 2027'],
  revisar: ['Revisar solicitud', lucia + ' · 1.º de secundaria · Periodo 2027'],
} as const
const paginaRatificacion = {
  inicio: ['Ratificación de 2.º a 5.º', 'Periodo 2027 · Secundaria'],
  continuidad: ['Confirmar continuidad', mateo + ' · 2027 · Ratificación'],
  revisar: ['Revisar ratificación', mateo + ' · 3.º de secundaria · Periodo 2027'],
  contacto: ['Actualizar datos de contacto', 'Ratificación · Periodo 2027'],
} as const
type PantallaIngreso = keyof typeof paginaIngreso | 'enviada'
type PantallaRatificacion = keyof typeof paginaRatificacion | 'enviada' | 'no-continua'

export function NuevoIngreso({ vista = 'inicio' }: { vista?: PantallaIngreso }) {
  const estado = matricula.usar()
  const [modal, setModal] = useState<Modal>()
  const cerrar = () => setModal(undefined)

  if (vista === 'enviada' && estado.enviada) return <TramiteEnviado abrirCargo={() => setModal('cargo')} modal={modal} cerrar={cerrar} />

  const [titulo, detalle] = paginaIngreso[vista === 'enviada' ? 'inicio' : vista]
  return <Pantalla titulo={titulo} detalle={detalle} clase={'m3fi-ingreso m3fi-ingreso-' + vista}>
    {(vista === 'inicio' || vista === 'enviada') && <>
      <Documento titulo={lucia} detalle="1.º de secundaria · Nuevo ingreso" estado="Vínculo validado" color="verde" />
      <Acciones>
        <Accion ruta={estado.enviada ? nuevo + '/enviada' : estado.borrador ? nuevo + '/borrador' : ficha} variant="primaria">
          {estado.enviada ? 'Ver solicitud' : estado.borrador ? 'Continuar borrador' : 'Iniciar matrícula'}
        </Accion>
        <Accion ruta="traslado-ingreso">Traslado de ingreso</Accion>
      </Acciones>
    </>}
    {vista === 'datos' && <>
      <div className="m3fi-chips"><Chip>1 Ficha</Chip><Chip color="gris">2 Documentos</Chip><Chip color="gris">3 Revisar</Chip></div>
      <Caja className="m3fi-ingreso-ficha">
        <Ficha datos={[[ 'Estudiante', lucia ], ['Grado solicitado', '1.º de secundaria'], ['Apoderada', apoderado.leer().nombre], ['Colegio de procedencia', 'I.E. San Martín de Porres']]} />
      </Caja>
      <Acciones>
        <Accion ruta={docs} variant="primaria">Continuar a documentos</Accion>
        <Accion onClick={() => { matricula.guardar(e => ({ ...e, borrador: true })); irFamilia(nuevo + '/borrador') }}>Guardar borrador</Accion>
        <Accion ruta={nuevo}>Volver</Accion>
      </Acciones>
      <Caja titulo="Apoyo para desplazarse · Opcional">
        <strong className="m3fi-ingreso-estado">Por indicar</strong>
        <Accion ruta="datos/actualizar?seccion=apoyo" variant="banda">Revisar apoyos de movilidad</Accion>
      </Caja>
    </>}
    {vista === 'borrador' && <>
      <div><Chip color="gris">Borrador</Chip></div>
      <Aviso titulo="Borrador guardado">Puedes continuar con los datos ya registrados.</Aviso>
      <Acciones><Accion ruta={ficha} variant="primaria">Continuar borrador</Accion><Accion ruta={nuevo}>Volver a inicio</Accion></Acciones>
    </>}
    {vista === 'documentos' && <>
      {estado.errorArchivo && <Aviso titulo="Archivo no admitido" color="amarillo">Vuelve a adjuntar el documento en formato PDF o JPG.</Aviso>}
      <Caja titulo="Documentos solicitados para el expediente" className="m3fi-ingreso-documentos-caja">
        {documentos.map(nombre => <section className="m3fi-ingreso-documento" key={nombre}>
          <strong>{nombre}</strong>
          <span className="m3fi-ingreso-estado">{estado.archivos[nombre] ?? 'Pendiente de adjuntar'}</span>
          <Accion variant="plana" onClick={() => setModal(nombre)}>Adjuntar {nombre.toLocaleLowerCase('es')}</Accion>
        </section>)}
        <Acciones pila>
          <Accion ruta={revision} variant="primaria">Revisar solicitud</Accion>
          <Accion ruta="regularizar-documentos" variant="banda">Me falta un documento</Accion>
          <Accion ruta={ficha} variant="banda">Volver a datos de matrícula</Accion>
        </Acciones>
      </Caja>
    </>}
    {vista === 'revisar' && <Caja titulo="Documentación declarada" className="m3fi-ingreso-revision">
      <dl>{documentos.map(nombre => <div key={nombre}><dt>{nombre}</dt><dd className="m3fi-ingreso-estado">{estado.archivos[nombre] ?? 'Pendiente de adjuntar'}</dd></div>)}</dl>
      <p>Subdirección revisará la documentación y comunicará si corresponde regularizar algún requisito.</p>
      <Acciones pila><Accion onClick={() => setModal('envio')} variant="primaria">Enviar solicitud</Accion><Accion ruta={docs} variant="banda">Volver a documentos</Accion></Acciones>
    </Caja>}
    {modal && <VentanaIngreso modal={modal} cerrar={cerrar} confirmar={() => {
      if (modal !== 'envio') return
      matricula.guardar(e => ({ ...e, enviada: true, borrador: false }))
      cerrar()
      irFamilia(nuevo + '/enviada')
    }} />}
  </Pantalla>
}

export function Ratificacion({ vista = 'inicio' }: { vista?: PantallaRatificacion }) {
  const estado = matricula.usar()
  const [modal, setModal] = useState<Modal>()
  const cerrar = () => setModal(undefined)
  if (vista === 'enviada' || vista === 'no-continua') return <TramiteEnviado ratificado saliente={vista === 'no-continua'} abrirCargo={() => setModal('cargoRat')} modal={modal} cerrar={cerrar} />
  const [titulo, detalle] = paginaRatificacion[vista]
  return <Pantalla titulo={titulo} detalle={detalle} clase="m3fi-ingreso">
    {vista === 'inicio' && <>
      <div className="m3fi-rat-estudiantes">
        <Documento titulo={mateo} detalle="3.º de secundaria · Ratificación" estado={estado.ratificacion === 'pendiente' ? 'Por ratificar' : 'Trámite presentado'} color={estado.ratificacion === 'pendiente' ? 'azul' : 'verde'} />
        <Documento titulo={valeria} detalle="5.º de secundaria · Ratificación" estado="Trámite presentado" color="verde" />
      </div>
      <Acciones>
        <Accion ruta={estado.ratificacion === 'pendiente' ? continuidad : rat + '/resultado'} variant="primaria">{estado.ratificacion === 'pendiente' ? 'Ratificar' : 'Ver trámite de Mateo'}</Accion>
        <Accion ruta={tramite + '/detalle?id=valeria'}>Ver trámite de Valeria</Accion>
      </Acciones>
    </>}
    {vista === 'continuidad' && <>
      <Aviso titulo="Datos vigentes">La ficha anterior puede reutilizarse.</Aviso>
      <Caja className="m3fi-ingreso-ficha"><Ficha datos={[[ 'Estudiante', mateo ], ['Grado validado', '3.º de secundaria'], ['Apoderada', apoderado.leer().nombre], ['Datos de contacto', 'Vigentes · Sin cambios']]} /></Caja>
      <Acciones>
        <Accion ruta={revisarRat} variant="primaria">Sí, continuará</Accion>
        <Accion onClick={() => setModal('noContinuidad')}>No continuará</Accion>
        <Accion ruta={rat}>Volver</Accion>
      </Acciones>
    </>}
    {vista === 'revisar' && <Caja titulo="Sí, continuará sus estudios">
      <p>Se reutiliza la ficha del año anterior. Los estudiantes de 2.º a 5.º confirman su continuidad.</p>
      <Acciones pila>
        <Accion onClick={() => setModal('ratificacion')} variant="primaria">Confirmar ratificación</Accion>
        <Accion ruta={continuidad} variant="banda">Volver</Accion>
      </Acciones>
    </Caja>}
    {vista === 'contacto' && <Caja titulo="Datos del apoderado" color="azul">
      <p>Las correcciones de contacto se registran en Datos y actualización.</p>
      <Acciones pila><Accion ruta="datos" variant="primaria">Ir a Datos y actualización</Accion><Accion ruta={continuidad} variant="plana">Volver a la ratificación</Accion></Acciones>
    </Caja>}
    {modal && <VentanaIngreso modal={modal} cerrar={cerrar} confirmar={() => {
      const sigue = modal === 'ratificacion'
      matricula.guardar(e => ({ ...e, ratificacion: sigue ? 'confirmada' : 'no-continua' }))
      cerrar()
      irFamilia(rat + '/resultado')
    }} />}
  </Pantalla>
}

export function ResultadoRatificacion() {
  const { ratificacion } = matricula.usar()
  if (ratificacion === 'pendiente') return <Ratificacion />
  return <Ratificacion vista={ratificacion === 'no-continua' ? 'no-continua' : 'enviada'} />
}

function TramiteEnviado({ ratificado = false, saliente = false, abrirCargo, modal, cerrar }: {
  ratificado?: boolean; saliente?: boolean; abrirCargo: () => void; modal?: Modal; cerrar: () => void
}) {
  return <Pantalla titulo={saliente ? 'No continuidad comunicada' : 'Detalle del trámite'}
    detalle={ratificado ? mateo + ' · MAT-2027-011' : lucia + ' · MAT-2027-010'}>
    <Seguimiento estados={saliente ? ['Comunicación registrada', 'En revisión', 'Pendiente'] : ['Enviada', ratificado ? 'Pendiente de formalizar' : 'Pendiente', 'Pendiente']} />
    {saliente
      ? <Aviso titulo="Comunicación registrada" color="azul">Subdirección atenderá el caso.</Aviso>
      : <Aviso titulo={ratificado ? 'Pendiente de formalizar' : 'Solicitud presentada'}>Cargo disponible · 19 de enero de 2027</Aviso>}
    {!ratificado && <Documento titulo="Expediente digital" detalle="Documentación declarada · Por revisar" estado="Recibido" />}
    <Acciones>
      {!saliente && <Accion variant="primaria" onClick={abrirCargo}>Ver cargo de presentación</Accion>}
      <Accion ruta={tramite} variant={saliente ? 'primaria' : 'normal'}>Mis trámites</Accion>
    </Acciones>
    {modal && <VentanaIngreso modal={modal} cerrar={cerrar} confirmar={cerrar} />}
  </Pantalla>
}

const confirmaciones = {
  envio: ['Enviar solicitud', lucia + ' · 1.º de secundaria', '2027 · Nuevo ingreso', 'Enviar solicitud', 'Volver'],
  ratificacion: ['Confirmar ratificación', mateo + ' · 3.º de secundaria', '2027 · Ratificación', 'Confirmar ratificación', 'Volver'],
  noContinuidad: ['Comunicar no continuidad', mateo + ' · 3.º de secundaria', '2027 · Ratificación', 'Confirmar comunicación', 'Volver'],
  cargo: ['Cargo de presentación', lucia + ' · MAT-2027-010', '19 de enero de 2027 · Vista simulada', 'Cerrar', ''],
  cargoRat: ['Cargo de presentación', mateo + ' · MAT-2027-011', '19 de enero de 2027 · Vista simulada', 'Cerrar', ''],
} as const

function VentanaIngreso({ modal, cerrar, confirmar }: { modal: Modal; cerrar: () => void; confirmar: () => void }) {
  if (modal in confirmaciones) {
    const [titulo, asunto, detalle, principal, secundaria] = confirmaciones[modal as keyof typeof confirmaciones]
    return <Ventana titulo={titulo} asunto={asunto} detalle={detalle} cerrar={cerrar}>
      <Acciones><Accion onClick={confirmar} variant="primaria">{principal}</Accion>{secundaria && <Accion onClick={cerrar}>{secundaria}</Accion>}</Acciones>
    </Ventana>
  }
  const documento = modal as DocumentoIngreso
  return <Ventana titulo="Adjuntar documento" asunto={lucia + ' · ' + documento} detalle="Carga simulada" cerrar={cerrar}>
    <Acciones>
      <Accion onClick={() => {
        matricula.guardar(e => ({ ...e, archivos: { ...e.archivos, [documento]: 'Documento adjuntado · PDF' }, errorArchivo: false }))
        cerrar()
      }} variant="primaria">Adjuntar PDF</Accion>
      <Accion onClick={() => { matricula.guardar(e => ({ ...e, errorArchivo: true })); cerrar() }}>Probar archivo inválido</Accion>
      <Accion onClick={cerrar}>Volver</Accion>
    </Acciones>
  </Ventana>
}
