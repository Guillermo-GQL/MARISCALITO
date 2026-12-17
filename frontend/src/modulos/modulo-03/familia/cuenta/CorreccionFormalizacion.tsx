import { useEffect, useRef, useState } from 'react'
import { apoderado, crearAlmacen, hijoPorId } from '../base/datos'
import { irFamilia as ir, useParametrosFamilia } from '../base/rutas'
import { Accion, Acciones, Aviso, Caja, Documento, Ficha, Pantalla, Seguimiento, Ventana } from './PortalUI'
import './correccion-formalizacion.css'

const lucia = hijoPorId('lucia')!.nombre
const valeria = hijoPorId('valeria')!.nombre
const santiago = hijoPorId('santiago')!.nombre
const fichaValeria = valeria + ' · MAT-2027-003'
const fichaSantiago = santiago + ' · MAT-2027-006'
const fichaFormalizada = santiago + ' · MAT-2026-008'
const archivo = 'Sustento_contacto_actualizado.pdf'
const tramites = 'tramites'
const apoyoOpciones = ['Sí, requiere apoyo de movilidad', 'No requiere apoyo de movilidad', 'Prefiero indicarlo después']
type Apoyo = typeof apoyoOpciones[number]
type VentanaTipo = 'adjuntar' | 'envio' | 'seccion' | 'disponibilidad' | 'constancia' | 'sustento'

const actualizacionDemo = crearAlmacen({
  archivo: false,
  correccionEnviada: false,
  seccionConfirmada: false,
  sustento: false,
  apoyo: '',
})

export function Correccion() {
  const [ventana, setVentana] = useState<VentanaTipo>()
  const { archivo: adjunto, correccionEnviada } = actualizacionDemo.usar()
  const cerrar = () => setVentana(undefined)
  if (correccionEnviada) return <Pantalla titulo="Detalle del trámite" detalle={fichaValeria}>
    <Seguimiento estados={['Subsanada', 'Pendiente', 'Pendiente']} />
    <Aviso titulo="Corrección enviada">Subdirección revisará el archivo actualizado.</Aviso>
    <Documento titulo="Sustento de contacto" detalle={archivo} estado="En revisión" color="verde" />
    <Acciones><Accion ruta={tramites}>Mis trámites</Accion></Acciones>
  </Pantalla>

  return <Pantalla titulo="Corregir documento" detalle={fichaValeria}>
    {adjunto ? <Aviso titulo="Documento adjuntado">{archivo}</Aviso> : <Aviso titulo="Sustento de contacto" color="amarillo">El archivo adjunto es ilegible.</Aviso>}
    <Documento titulo="Sustento de contacto" detalle={adjunto ? archivo : 'Archivo anterior · Ilegible'}
      estado={adjunto ? 'Adjuntado' : 'Observado'} color={adjunto ? 'verde' : 'amarillo'}>
      {!adjunto && <Acciones><Accion variant="primaria" onClick={() => setVentana('adjuntar')}>Adjuntar corrección</Accion></Acciones>}
    </Documento>
    <Acciones>
      {adjunto && <Accion variant="primaria" onClick={() => setVentana('envio')}>Enviar corrección</Accion>}
      <Accion ruta={tramites + '/detalle?id=valeria'}>Volver al detalle</Accion>
    </Acciones>
    {ventana && <VentanaFormalizacion tipo={ventana} cerrar={cerrar} confirmar={() => {
      if (ventana === 'adjuntar') actualizacionDemo.guardar(e => ({ ...e, archivo: true }))
      if (ventana === 'envio') {
        actualizacionDemo.guardar(e => ({ ...e, correccionEnviada: true }))
        ir('corregir-documento/enviada')
      }
      cerrar()
    }} />}
  </Pantalla>
}

export function ElegirSeccion() {
  const { seccionConfirmada } = actualizacionDemo.usar()
  const [ventana, setVentana] = useState<VentanaTipo>()
  const cerrar = () => setVentana(undefined)
  if (seccionConfirmada) return <Pantalla titulo="Detalle del trámite" detalle={fichaSantiago}>
    <Seguimiento estados={['En revisión', 'Elección registrada', 'Pendiente']} />
    <Caja className="m3fc-cf-ficha"><Ficha datos={[[ 'Elección del apoderado', '4.º A' ], ['Asignación de vacante', 'Pendiente de confirmación']]} /></Caja>
    <Acciones><Accion ruta="vacantes">Ver estado publicado</Accion><Accion ruta={tramites}>Mis trámites</Accion></Acciones>
  </Pantalla>
  return <Pantalla titulo="Elegir sección" detalle={fichaSantiago}>
    <Documento titulo="4.º A" detalle="Secundaria · Sección abierta" estado="Vacante disponible" color="verde">
      <Acciones><Accion onClick={() => setVentana('seccion')} variant="primaria">Elegir 4.º A</Accion></Acciones>
    </Documento>
    <Acciones><Accion ruta={tramites + '/detalle?id=santiago'}>Volver al detalle</Accion></Acciones>
    <Caja titulo="Disponibilidad de 4.º A" color="azul">
      <p>Capacidad 26 · 1 vacante general disponible · 1 reservada · Ruta accesible.</p>
      <Accion onClick={() => setVentana('disponibilidad')} variant="plana">Ver todas las secciones abiertas</Accion>
    </Caja>
    {ventana && <VentanaFormalizacion tipo={ventana} cerrar={cerrar} confirmar={() => {
      if (ventana === 'seccion') {
        actualizacionDemo.guardar(e => ({ ...e, seccionConfirmada: true }))
        ir('elegir-seccion/confirmada')
      } else {
        ir(tramites + '/detalle?id=santiago')
      }
      cerrar()
    }} />}
  </Pantalla>
}

export function MatriculaFormalizada() {
  const [constancia, setConstancia] = useState(false)
  const cerrar = () => setConstancia(false)
  return <Pantalla titulo="Matrícula formalizada" detalle={fichaFormalizada}>
    <Seguimiento estados={['Aprobada', 'Formalizada', 'Verificada']} />
    <Aviso titulo="Constancia local disponible">Emitida por Mariscalito.</Aviso>
    <Caja className="m3fc-cf-ficha"><Ficha datos={[[ 'Periodo', '2026' ], ['Grado y sección', '3.º B de secundaria']]} /></Caja>
    <Acciones><Accion onClick={() => setConstancia(true)} variant="primaria">Ver constancia local</Accion><Accion ruta={tramites}>Mis trámites</Accion></Acciones>
    {constancia && <VentanaFormalizacion tipo="constancia" cerrar={cerrar} confirmar={cerrar} />}
  </Pantalla>
}

export function Perfil() {
  const cuenta = apoderado.usar()
  return <Pantalla titulo="Mi perfil" detalle="Cuenta del portal familiar" clase="m3fc-cf-perfil">
    <section className="m3fc-cf-identidad"><h2>{cuenta.nombre}</h2><p>Apoderada</p><p>Institución Educativa Mariscal Castilla</p></section>
  </Pantalla>
}

export function VentanaCerrarSesion({ onCerrar }: { onCerrar: () => void }) {
  return <Ventana titulo="¿Cerrar sesión?" detalle="Puedes volver a ingresar al portal familiar." cerrar={onCerrar} sesion>
    <Acciones>
      <Accion variant="banda" onClick={onCerrar}>Cancelar</Accion>
      <Accion variant="primaria" onClick={() => { onCerrar(); ir('sesion-cerrada') }}>Cerrar sesión</Accion>
    </Acciones>
  </Ventana>
}

export function SesionCerrada() {
  return <div className="m3fc m3fc-cf-sesion"><Caja>
    <strong>Mariscalito</strong><h1>Sesión cerrada</h1><p>I.E. Mariscal Castilla · Portal familiar</p>
    <Acciones><Accion ruta="inicio" variant="primaria">Volver a ingresar</Accion></Acciones>
  </Caja></div>
}

type VistaDatos = 'inicio' | 'actualizar' | 'registrada' | 'contacto'
export function DatosActualizacion({ vista = 'inicio' }: { vista?: VistaDatos }) {
  const estado = actualizacionDemo.usar()
  const [apoyo, setApoyo] = useState<Apoyo | string>(estado.apoyo)
  const [ventana, setVentana] = useState(false)
  const ayuda = useRef<HTMLDivElement>(null)
  const { seccion } = useParametrosFamilia()
  useEffect(() => {
    if (vista === 'actualizar' && seccion === 'apoyo') {
      const marco = requestAnimationFrame(() => ayuda.current?.scrollIntoView({ block: 'start' }))
      return () => cancelAnimationFrame(marco)
    }
  }, [vista, seccion])
  const cerrar = () => setVentana(false)
  const volver = 'datos'
  if (vista === 'registrada') return <Pantalla titulo="Actualización registrada" detalle={lucia + ' · Solicitud de demostración'}>
    <Caja color="azul" titulo="En revisión por Subdirección">
      <p>El cambio queda pendiente de verificación. Puedes hacer seguimiento en Consultas y soporte.</p>
      <Acciones pila>
        <Accion ruta={volver} variant="plana">Volver a Datos y actualización</Accion>
        <Accion ruta="consultas" variant="plana">Ir a Consultas y soporte</Accion>
        <Accion ruta="nuevo-ingreso" variant="plana">Volver al ingreso a 1.º</Accion>
      </Acciones>
    </Caja>
  </Pantalla>
  if (vista === 'contacto') return <Pantalla titulo="Actualizar datos de contacto" detalle="Ratificación · Periodo 2027">
    <Caja color="azul" titulo="Datos del apoderado">
      <p>Las correcciones de contacto se registran en Datos y actualización.</p>
      <Acciones pila><Accion ruta={volver} variant="primaria">Ir a Datos y actualización</Accion>
        <Accion ruta="ratificacion/continuidad" variant="plana">Volver a la ratificación</Accion></Acciones>
    </Caja>
  </Pantalla>
  if (vista === 'actualizar') return <Pantalla titulo="Actualizar datos" detalle={lucia + ' · Vínculo validado'}>
    <Caja titulo="Datos de contacto">
      <div className="m3fc-cf-contacto"><strong>Teléfono del apoderado</strong><p>••• ••• 025 · Dato de demostración</p></div>
      <div className="m3fc-cf-contacto"><strong>Correo de contacto</strong><p>rosa@example.com · Dato de demostración</p></div>
      <p>El ejemplo muestra el envío de datos de contacto. Los cambios de identidad se solicitan a Subdirección.</p>
      <Acciones pila><Accion onClick={() => setVentana(true)} variant="primaria">Solicitar actualización de contacto</Accion></Acciones>
      {estado.sustento && <Aviso titulo="Sustento adjuntado">Sustento_contacto.pdf</Aviso>}
    </Caja>
    <div ref={ayuda}><Caja titulo="¿El estudiante requiere apoyo para desplazarse?">
      <p>Opcional. Incluye uso de silla de ruedas, dificultad para caminar o necesidad de una ruta accesible.</p>
      <strong className="m3fc-cf-apoyo">{apoyo || 'Por indicar'}</strong>
      <Acciones pila>{apoyoOpciones.map(opcion => <Accion key={opcion} variant="banda" onClick={() => setApoyo(opcion)} pressed={apoyo === opcion}>{opcion}</Accion>)}
        <Accion onClick={() => { actualizacionDemo.guardar(e => ({ ...e, apoyo })); ir('datos/registrada') }} variant="primaria">Guardar actualización y apoyo</Accion>
      </Acciones>
    </Caja></div>
    {ventana && <VentanaFormalizacion tipo="sustento" cerrar={cerrar} confirmar={() => {
      actualizacionDemo.guardar(e => ({ ...e, sustento: true, apoyo }))
      cerrar()
      ir('datos/registrada')
    }} />}
  </Pantalla>

  return <Pantalla titulo="Datos y actualización" detalle="Mis hijos · Periodo 2027">
    <Caja titulo={lucia}>
      <p>1.º de secundaria · Nuevo ingreso · Vínculo validado</p>
      <p>Revisa los datos registrados y envía los cambios para verificación de Subdirección.</p>
      <Acciones pila>
        <Accion ruta="datos/actualizar" variant="primaria">Actualizar datos de Lucía</Accion>
        <Accion ruta="hijos" variant="banda">Ver ficha y otros hijos</Accion>
      </Acciones>
    </Caja>
  </Pantalla>
}

export function RegularizarDocumentos() {
  return <Pantalla titulo="Regularizar documentos" detalle={lucia + ' · Nuevo ingreso 2027'}>
    <Caja color="azul" titulo="Consulta cómo regularizar">
      <p>Subdirección verifica qué sustento alternativo corresponde. Si falta la documentación de identidad, revisa la declaración jurada y el plazo de regularización.</p>
      <Acciones pila>
        <Accion ruta="consultas" variant="primaria">Consultar regularización</Accion>
        <Accion ruta="nuevo-ingreso/documentos" variant="plana">Regresar a documentos</Accion>
      </Acciones>
    </Caja>
  </Pantalla>
}

const ventanas = {
  adjuntar: ['Adjuntar corrección', valeria + ' · Sustento de contacto', 'Carga simulada', 'Adjuntar PDF', 'Volver'],
  envio: ['Enviar corrección', fichaValeria, archivo, 'Enviar corrección', 'Volver'],
  seccion: ['Confirmar sección', santiago + ' · 4.º de secundaria', 'Sección 4.º A', 'Confirmar elección', 'Cambiar sección'],
  disponibilidad: ['Sección abierta', fichaSantiago, '4.º de secundaria · Nueva disponibilidad', 'Ver trámite', 'Volver'],
  constancia: ['Constancia local de matrícula', fichaFormalizada, '2026 · 3.º B · Vista simulada', 'Cerrar', ''],
  sustento: ['Adjuntar sustento', 'Mateo Mendoza Rojas · Actualización de contacto', 'Carga simulada', 'Adjuntar PDF', 'Volver'],
} as const

function VentanaFormalizacion({ tipo, cerrar, confirmar }: { tipo: VentanaTipo; cerrar: () => void; confirmar: () => void }) {
  const [titulo, asunto, detalle, aceptar, volver] = ventanas[tipo]
  return <Ventana titulo={titulo} asunto={asunto} detalle={detalle} cerrar={cerrar}>
    {tipo === 'constancia' && <p>Constancia emitida por Mariscalito. Gestión en SIAGIE verificada.</p>}
    <Acciones>
      <Accion onClick={confirmar} variant="primaria">{aceptar}</Accion>
      {volver && <Accion onClick={cerrar}>{volver}</Accion>}
    </Acciones>
  </Ventana>
}
