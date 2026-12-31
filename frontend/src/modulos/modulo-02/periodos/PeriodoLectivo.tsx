import { useState } from 'react'
import { periodos, type EstadoPeriodo, type PeriodoLectivo as Periodo } from '../base/datos'
import { Icono, type NombreIcono } from './Iconos'
import { RegistrarAnio, type NuevoAnio } from './RegistrarAnio'
import { ModalCalendario, ModalConfirmacion, ModalOpciones } from './VentanasPeriodo'
import {
  catalogoAnios, ORGANIZACIONES, aFecha, aIso, deIso, esFecha, detalleInicial, detallesPeriodo, periodoSeleccionado,
  type DetallePeriodo, type Etapa,
} from './datos'
import { fechaPermitida, limitesEscolares, errorFechasEscolares } from './reglasFechas'
import './periodo.css'

type Pestana = 'datos' | 'calendario' | 'fuente'
type Modo = 'ver' | 'editar'

interface Borrador { anio: number; nombre: string; estado: EstadoPeriodo; inicio: string; fin: string; detalle: DetallePeriodo }

type CampoOpciones = 'nombre' | 'estado' | 'entidad' | 'documento' | 'aprobacion' | 'adecuaciones' | 'acta'
type CampoFecha = 'inicio' | 'fin' | 'fechaDocumento' | 'fechaAprobacion' | `etapa-${number}-${'inicio' | 'fin'}`
type ModalAbierto =
  | { tipo: 'opciones'; campo: CampoOpciones }
  | { tipo: 'calendario'; campo: CampoFecha; etiqueta: string; valor: string }
  | { tipo: 'confirmar' }
  | { tipo: 'registrar' }
  | null

const ESTADOS: EstadoPeriodo[] = ['Programado', 'Vigente', 'Cerrado']

const desdePeriodo = (periodo: Periodo, detalle: DetallePeriodo): Borrador => ({
  anio: periodo.anio, nombre: periodo.nombre, estado: periodo.estado, inicio: deIso(periodo.fechaInicio), fin: deIso(periodo.fechaFin), detalle,
})
const etapasDe = (detalle: DetallePeriodo) => detalle.organizacion.startsWith('Trimestres') ? detalle.trimestres : detalle.bimestres

/** Revisa fechas, etapas y que haya un solo periodo vigente. Devuelve el mensaje de la barra de validación. */
function validar(borrador: Borrador, lista: Periodo[], idActual: string | null) {
  if(!Number.isInteger(borrador.anio)||borrador.anio<1000||borrador.anio>9999||lista.some(p=>p.id!==idActual&&p.anio===borrador.anio))return 'El año lectivo debe ser único y de cuatro dígitos.'
  if(borrador.nombre.trim().length<5||borrador.nombre.trim().length>100)return 'El nombre debe tener entre 5 y 100 caracteres.'
  const errorFechas = errorFechasEscolares(borrador.anio, borrador.inicio, borrador.fin)
  if (errorFechas) return errorFechas
  const d=borrador.detalle
  if(!ORGANIZACIONES.includes(d.organizacion)||etapasDe(d).length!==(d.organizacion.startsWith('Trimestres')?3:4))return 'La cantidad de etapas debe corresponder al calendario.'
  if(!['MINEDU','DRE','UGEL','ADECUACIÓN DEL COLEGIO'].includes(d.entidad)||!d.documento.trim()||d.documento==='Sin documento'||d.documento.length>150||!esFecha(d.fechaDocumento))return 'Registra fuente, documento y fecha válidos.'
  if(d.aprobacion!=='Aprobada por Dirección · Secundaria'||!d.acta.trim()||d.acta==='Sin constancia'||d.acta.length>150||!esFecha(d.fechaAprobacion)||d.adecuaciones==='Adecuaciones pendientes de aprobación')return 'Registra la aprobación documentada de Dirección.'
  const inicio = aFecha(borrador.inicio), fin = aFecha(borrador.fin)
  const feriados=borrador.detalle.feriados??[]
  if(feriados.some(f=>!f.fecha||!f.descripcion.trim()||f.fecha<aIso(borrador.inicio)||f.fecha>aIso(borrador.fin))||new Set(feriados.map(f=>f.fecha)).size!==feriados.length)return 'Los feriados requieren fecha única dentro del periodo y descripción.'
  let previo = inicio
  for (const [i, etapa] of etapasDe(borrador.detalle).entries()) {
    if(!esFecha(etapa.inicio)||!esFecha(etapa.fin))return 'Ingresa fechas válidas para cada etapa.'
    const desde = aFecha(etapa.inicio), hasta = aFecha(etapa.fin)
    if (hasta <= desde || desde < (i === 0 ? inicio : previo) || hasta > fin || (i > 0 && desde <= previo)) {
      return 'Etapas dentro del año, sin superposición: revisa las fechas de ' + etapa.nombre + '.'
    }
    previo = hasta
  }
  const vigente = lista.find(periodo => periodo.estado === 'Vigente' && periodo.id !== idActual)
  if (borrador.estado === 'Vigente' && vigente) return 'Solo puede haber un periodo vigente. Cierra el periodo ' + vigente.anio + ' antes de activar otro.'
  return null
}

/**
 * Figma: "M2 · Coordinador · NUEVO · 02 · Periodo lectivo" (1:9632) y "M2 · Periodo · 2029 registrado" (81:788).
 * Ruta: #academico/periodos
 */
export default function PeriodoLectivo() {
  const lista = [...periodos.usar()].sort((a, b) => a.anio - b.anio)
  const detalles = detallesPeriodo.usar()
  const catalogo=catalogoAnios.usar()
  const disponibles=catalogo.filter(a=>!lista.some(p=>p.anio===a.anio)).map(a=>a.anio)
  const [anioNuevo,setAnioNuevo]=useState(''),[denominacion,setDenominacion]=useState(''),[verCatalogo,setVerCatalogo]=useState(false),[errorAnio,setErrorAnio]=useState('')
  const idSeleccionado = periodoSeleccionado.usar()
  const periodo = lista.find(item => item.id === idSeleccionado) ?? lista[lista.length - 1]
  const [pestana, setPestana] = useState<Pestana>('datos')
  const [modo, setModo] = useState<Modo>('ver')
  const [borrador, setBorrador] = useState<Borrador | null>(null)
  const [modal, setModal] = useState<ModalAbierto>(null)
  const [validacion, setValidacion] = useState<string | null>(null)
  /** Año recién registrado: muestra la confirmación de Figma 81:788 en lugar de la ficha. */
  const [registrado, setRegistrado] = useState<string | null>(null)

  const editando = modo !== 'ver' && borrador !== null
  const datos: Borrador = editando ? borrador : desdePeriodo(periodo, detalles[periodo.id] ?? detalleInicial(periodo.anio))
  const detalle = datos.detalle
  const cambiar = (cambio: Partial<Borrador>) => { setBorrador(actual => actual && { ...actual, ...cambio }); setValidacion(null) }
  const cambiarDetalle = (cambio: Partial<DetallePeriodo>) => setBorrador(actual => actual && { ...actual, detalle: { ...actual.detalle, ...cambio } })

  const seleccionar = (id: string) => {
    if (id === periodo.id) { setRegistrado(null); return }
    if (editando && JSON.stringify(borrador) !== JSON.stringify(desdePeriodo(periodo, detalles[periodo.id] ?? detalleInicial(periodo.anio)))) {
      setValidacion('Guarda o cancela los cambios antes de seleccionar otro año.')
      return
    }
    const destino = lista.find(item => item.id === id)
    if (!destino) return
    periodoSeleccionado.guardar(id)
    if (editando && destino.estado !== 'Cerrado') {
      setBorrador(desdePeriodo(destino, detalles[id] ?? detalleInicial(destino.anio))); setModo('editar')
    } else { setModo('ver'); setBorrador(null) }
    setValidacion(null); setRegistrado(null)
  }
  const registrar = () => { cancelar(); if(!disponibles.length){setVerCatalogo(true);setErrorAnio('Registra un año disponible antes de crear un periodo.');return}setModal({ tipo: 'registrar' }) }
  const guardarNuevo = (nuevo: NuevoAnio) => {
    const id = 'P' + nuevo.anio
    periodos.guardar(actual => [...actual, {
      id, anio: nuevo.anio, nombre: nuevo.nombre, estado: 'Programado', fechaInicio: aIso(nuevo.inicio), fechaFin: aIso(nuevo.fin), actualizado: '14 oct 2026',
    }])
    detallesPeriodo.guardar(actual => ({ ...actual, [id]: {...detalleInicial(nuevo.anio), documento:'Sin documento', aprobacion:'Pendiente de aprobación', acta:'Sin constancia'} }))
    periodoSeleccionado.guardar(id)
    setModal(null); setPestana('datos'); setRegistrado(id)
  }
  const cancelar = () => { setModo('ver'); setBorrador(null); setValidacion(null) }
  const accionPrincipal = () => {
    if(periodo.estado==='Cerrado')return
    if (!editando) { setBorrador(datos); setModo('editar'); return }
    const id = periodo.id
    const error = validar(borrador, lista, id)
    if (error) { setValidacion(error); return }
    const registro: Periodo = {
      id, anio: borrador.anio, nombre: borrador.nombre, estado: borrador.estado,
      fechaInicio: aIso(borrador.inicio), fechaFin: aIso(borrador.fin), actualizado: '14 oct 2026',
    }
    periodos.guardar(actual => actual.map(item => item.id === id ? registro : item))
    detallesPeriodo.guardar(actual => ({ ...actual, [id]: borrador.detalle }))
    periodoSeleccionado.guardar(id)
    cancelar()
  }

  // ── Opciones de cada campo (Figma usa el mismo modal 3292:725 para todos) ──
  const opciones: Record<CampoOpciones, { titulo: string; subtitulo: string; lista: string[]; icono?: NombreIcono }> = {
    nombre: { titulo: 'Nombre del periodo lectivo', subtitulo: 'Selecciona el nombre del año lectivo.',
      lista: ['Año lectivo ' + datos.anio, 'Periodo escolar ' + datos.anio] },
    estado: { titulo: 'Estado del periodo', subtitulo: 'Selecciona un estado para el año lectivo.', lista: ESTADOS },
    entidad: { titulo: 'Entidad que comunica el calendario', subtitulo: 'Selecciona la fuente del calendario escolar.', lista: ['MINEDU', 'DRE', 'UGEL', 'ADECUACIÓN DEL COLEGIO'] },
    documento: { titulo: 'Documento fuente', subtitulo: 'Selecciona el documento que comunica el calendario.', icono: 'documento',
      lista: ['CAL-EJ-' + datos.anio + ' · Demostración', 'Sin documento'] },
    aprobacion: { titulo: 'Aprobación aplicable a secundaria', subtitulo: 'Selecciona el estado de la aprobación de Dirección.',
      lista: ['Aprobada por Dirección · Secundaria', 'Pendiente de aprobación'] },
    adecuaciones: { titulo: 'Adecuaciones aprobadas para el colegio', subtitulo: 'Selecciona las adecuaciones del calendario.',
      lista: ['Adecuaciones aprobadas para secundaria', 'Sin adecuaciones', 'Adecuaciones pendientes de aprobación'] },
    acta: { titulo: 'Documento de aprobación de Dirección', subtitulo: 'Selecciona la constancia de aprobación.', icono: 'documento',
      lista: ['ACTA-EJ-' + datos.anio + ' · Demostración', 'Sin constancia'] },
  }
  const elegir = (campo: CampoOpciones, valor: string) => {
    setModal(null)
    if (campo === 'estado' && valor === 'Cerrado') { setModal({ tipo: 'confirmar' }); return }
    if (campo === 'nombre' || campo === 'estado') cambiar({ [campo]: valor } as Partial<Borrador>)
    else cambiarDetalle({ [campo]: valor } as Partial<DetallePeriodo>)
  }
  const aplicarFecha = (campo: CampoFecha, fecha: string) => {
    setModal(null); setValidacion(null)
    if (campo === 'inicio' || campo === 'fin') {
      const { minimo, maximo } = limitesEscolares(datos.anio, campo, datos.inicio, datos.fin)
      if (!fechaPermitida(fecha, minimo, maximo)) {
        setValidacion('Elige una fecha válida: el fin debe ser posterior al inicio y ambos del mismo año.')
        return
      }
      cambiar({ [campo]: fecha }); return
    }
    if (campo === 'fechaDocumento' || campo === 'fechaAprobacion') { cambiarDetalle({ [campo]: fecha }); return }
    const [, indice, lado] = campo.split('-')
    const clave = detalle.organizacion.startsWith('Trimestres') ? 'trimestres' : 'bimestres'
    cambiarDetalle({ [clave]: detalle[clave].map((etapa, i) => i === Number(indice) ? { ...etapa, [lado]: fecha } : etapa) })
  }

  // ── Campos ──
  const campoOpciones = (campo: CampoOpciones, etiqueta: string, valor: string, ancho: string, bloqueado = false) =>
    <Campo key={campo} etiqueta={etiqueta} valor={valor} ancho={ancho} icono="abajo"
      activo={editando && !bloqueado} onClick={() => setModal({ tipo: 'opciones', campo })} />
  const campoFecha = (campo: CampoFecha, etiqueta: string, valor: string, ancho: string) =>
    <Campo key={campo} etiqueta={etiqueta} valor={valor} ancho={ancho} icono="calendario"
      activo={editando} onClick={() => setModal({ tipo: 'calendario', campo, etiqueta, valor })} />

  const textoAccion = modo === 'ver' ? 'Edita el periodo seleccionado. Los cambios se aplican solo en Módulo 2.'
    : 'Selecciona un campo para cambiarlo y guarda los cambios del periodo.'

  return <div className="m2p-periodo">
    <header className="m2p-periodo-encabezado">
      <h1>Periodo lectivo</h1>
      <p>Consulta un año registrado o configura uno nuevo desde Años registrados.</p>
    </header>

    <section className="m2p-periodo-anios" aria-label="Años registrados">
      <h2>Periodos lectivos registrados</h2>
      <button type="button" aria-expanded={verCatalogo} onClick={()=>setVerCatalogo(!verCatalogo)}>Catálogo de años</button>

      <div className="m2p-periodo-lista-anios">
        {lista.map(item => <button key={item.id} type="button" aria-pressed={item.id === periodo.id}
          title={item.anio + ' · ' + item.estado} onClick={() => seleccionar(item.id)}>{item.anio}</button>)}
      </div>
      <button type="button" className="m2p-periodo-registrar" onClick={registrar}>
        <Icono nombre="mas" tam={18} grosor={1.7} color="white" />Registrar año
      </button>
    </section>

      {verCatalogo&&<div className="m2p-periodo-catalogo"><p>Un año del catálogo no crea un periodo lectivo.</p><label>Año <input aria-label="Año del catálogo" maxLength={4} value={anioNuevo} onChange={e=>setAnioNuevo(e.target.value)}/></label><label>Denominación oficial <input value={denominacion} onChange={e=>setDenominacion(e.target.value)}/></label><button type="button" onClick={()=>{const a=Number(anioNuevo);if(!/^\d{4}$/.test(anioNuevo)||catalogo.some(x=>x.anio===a)){setErrorAnio('Año inválido o duplicado.');return}catalogoAnios.guardar(xs=>[...xs,{anio:a,denominacion:denominacion.trim()}]);setAnioNuevo('');setDenominacion('');setErrorAnio('')}}>Añadir año</button>{errorAnio&&<p role="alert">{errorAnio}</p>}<ul>{catalogo.map(a=><li key={a.anio}>{a.anio} · {a.denominacion||'Pendiente de publicación'} {!lista.some(p=>p.anio===a.anio)&&<button type="button" onClick={()=>catalogoAnios.guardar(xs=>xs.filter(x=>x.anio!==a.anio))}>Eliminar</button>}</li>)}</ul></div>}

    {registrado === periodo.id ? <PeriodoRegistrado periodo={periodo} onVolver={() => setRegistrado(null)} /> :
    <section className="m2p-periodo-ficha" aria-label={'Periodo lectivo ' + datos.anio}>
      <div className="m2p-periodo-resumen">
        <span className="m2p-periodo-icono"><Icono nombre="calendario" tam={20} grosor={1.7} color="#102d8a" /></span>
        <h2>Periodo lectivo {datos.anio}</h2>
        <span className={'m2p-periodo-estado m2p-periodo-estado-' + datos.estado.toLowerCase()}>{datos.estado}</span>
      </div>

      <div className="m2p-periodo-pestanas" role="tablist" aria-label="Secciones de la ficha">
        {([['datos', 'Datos generales', 'lista'], ['calendario', 'Calendario', 'calendario'], ['fuente', 'Fuente y aprobación', 'documento']] as const)
          .map(([id, texto, icono]) => <button key={id} type="button" role="tab" aria-selected={pestana === id} onClick={() => setPestana(id)}>
            <Icono nombre={icono} tam={17} grosor={1.7} color="#102d8a" />{texto}
          </button>)}
      </div>

      <div className="m2p-periodo-contenido" role="tabpanel">
        {pestana === 'datos' && <>
          <div className="m2p-periodo-fila">
            <label className="m2p-periodo-campo" style={{ flex: 'none', width: '260px' }}>
              <span className="m2p-periodo-etiqueta">Año</span>
              <select className="m2p-periodo-valor m2p-periodo-select" value={periodo.id} onChange={e => seleccionar(e.target.value)}>
                {lista.map(item => <option key={item.id} value={item.id}>{item.anio} · {item.estado}</option>)}
              </select>
            </label>
            {campoOpciones('nombre', 'Nombre del periodo lectivo', datos.nombre, '1fr')}
          </div>
          <div className="m2p-periodo-fila">
            {campoFecha('inicio', 'Inicio del calendario escolar', datos.inicio, '1fr')}
            {campoFecha('fin', 'Fin del calendario escolar', datos.fin, '1fr')}
          </div>
          <div className="m2p-periodo-fila">{campoOpciones('estado', 'Estado del periodo', datos.estado, '1fr')}</div>
          <p className="m2p-periodo-nota">
            <Icono nombre="calendario" tam={18} grosor={1.7} color="#102d8a" />
            Etapas dentro del año, sin superposición. Secundaria requiere aprobación documentada de Dirección.
          </p>
        </>}

        {pestana === 'calendario' && <>
          <div className="m2p-periodo-fila"><label className="m2p-periodo-campo" style={{ flex: 1 }}>
              <span className="m2p-periodo-etiqueta">Organización del calendario</span>
              <select className="m2p-periodo-valor m2p-periodo-select" value={detalle.organizacion} disabled={!editando}
                onChange={e => { cambiarDetalle({ organizacion: e.target.value as DetallePeriodo['organizacion'] }); setValidacion(null) }}>
                {ORGANIZACIONES.map(opcion => <option key={opcion} value={opcion}>{opcion}</option>)}
              </select>
            </label></div>
          <TablaEtapas etapas={etapasDe(detalle)} activa={editando}
            onFecha={(indice, lado, etapa) => setModal({ tipo: 'calendario', campo: `etapa-${indice}-${lado}`,
              etiqueta: etapa.nombre + ' · ' + (lado === 'inicio' ? 'Inicio' : 'Fin'), valor: etapa[lado] })} />
          <h3>Feriados del periodo</h3>{(detalle.feriados??[]).map((f,i)=><div key={i}><input aria-label="Fecha del feriado" type="date" disabled={!editando} value={f.fecha} onChange={e=>cambiarDetalle({feriados:(detalle.feriados??[]).map((x,j)=>j===i?{...x,fecha:e.target.value}:x)})}/><input aria-label="Descripción del feriado" disabled={!editando} value={f.descripcion} onChange={e=>cambiarDetalle({feriados:(detalle.feriados??[]).map((x,j)=>j===i?{...x,descripcion:e.target.value}:x)})}/>{editando&&<button type="button" onClick={()=>cambiarDetalle({feriados:(detalle.feriados??[]).filter((_,j)=>j!==i)})}>Quitar</button>}</div>)}{editando&&<button type="button" onClick={()=>cambiarDetalle({feriados:[...(detalle.feriados??[]),{fecha:"",descripcion:""}]})}>Añadir feriado</button>}
          <p className="m2p-periodo-texto">Etapas dentro del periodo y sin superposición. Reutilizar exige revisar fechas y nueva aprobación.</p>
        </>}

        {pestana === 'fuente' && <>
          <div className="m2p-periodo-fila">
            {campoOpciones('entidad', 'Entidad que comunica el calendario', detalle.entidad, '440px')}
            {campoOpciones('documento', 'Documento fuente', detalle.documento, '1fr')}
          </div>
          <div className="m2p-periodo-fila">
            {campoFecha('fechaDocumento', 'Fecha del documento fuente', detalle.fechaDocumento, '440px')}
            {campoOpciones('aprobacion', 'Aprobación aplicable a secundaria', detalle.aprobacion, '1fr')}
          </div>
          <div className="m2p-periodo-fila">{campoOpciones('adecuaciones', 'Adecuaciones aprobadas para el colegio', detalle.adecuaciones, '1fr')}</div>
          <div className="m2p-periodo-fila">
            {campoOpciones('acta', 'Documento de aprobación de Dirección', detalle.acta, '700px')}
            {campoFecha('fechaAprobacion', 'Fecha de aprobación', detalle.fechaAprobacion, '1fr')}
          </div>
        </>}
      </div>

      {validacion && <p className="m2p-periodo-validacion" role="alert">{validacion}</p>}

      <div className="m2p-periodo-acciones">
        <p>{textoAccion}</p>
        {editando && <button type="button" className="m2p-periodo-cancelar" onClick={cancelar}>Cancelar edición</button>}
        <button type="button" className="m2p-periodo-boton m2p-periodo-principal" onClick={accionPrincipal} disabled={periodo.estado==='Cerrado'}>
          {modo === 'ver' ? 'Editar periodo' : 'Guardar cambios'}
        </button>
      </div>
    </section>}

    <footer className="m2p-pie">
      <span>I.E. Mariscal Castilla · Gestión Académica · Periodo lectivo</span>
      <span>Datos de demostración</span>
    </footer>

    {modal?.tipo === 'opciones' && <ModalOpciones titulo={opciones[modal.campo].titulo} subtitulo={opciones[modal.campo].subtitulo}
      icono={opciones[modal.campo].icono} opciones={opciones[modal.campo].lista}
      onElegir={valor => elegir(modal.campo, valor)} onCerrar={() => setModal(null)} />}
    {modal?.tipo === 'calendario' && <ModalCalendario etiqueta={modal.etiqueta} valor={modal.valor}
      {...(modal.campo === 'inicio' || modal.campo === 'fin' ? limitesEscolares(datos.anio, modal.campo, datos.inicio, datos.fin) : {})}
      onAplicar={fecha => aplicarFecha(modal.campo, fecha)} onCerrar={() => setModal(null)} />}
    {modal?.tipo === 'confirmar' && <ModalConfirmacion onCerrar={() => setModal(null)}
      onConfirmar={() => { cambiar({ estado: 'Cerrado' }); setModal(null) }} />}
    {modal?.tipo === 'registrar' && <RegistrarAnio registrados={lista.map(item => item.anio)} disponibles={disponibles} onGuardar={guardarNuevo} onCerrar={() => setModal(null)} />}
  </div>
}

/** Campo de la ficha: en consulta es un dato; al editar o registrar se pulsa para abrir su modal. */
function Campo({ etiqueta, valor, ancho, icono, activo, onClick }: {
  etiqueta: string; valor: string; ancho: string; icono: NombreIcono; activo: boolean; onClick: () => void
}) {
  return <div className="m2p-periodo-campo" style={{ flex: ancho === '1fr' ? 1 : 'none', width: ancho === '1fr' ? undefined : ancho }}>
    <span className="m2p-periodo-etiqueta">{etiqueta}</span>
    {activo
      ? <button type="button" className="m2p-periodo-valor m2p-periodo-valor-activo" aria-label={etiqueta + ': ' + valor} onClick={onClick}>
          <span>{valor}</span><Icono nombre={icono} tam={18} grosor={1.5} color="#64748b" />
        </button>
      : <span className="m2p-periodo-valor"><span>{valor}</span></span>}
  </div>
}

function TablaEtapas({ etapas, activa, onFecha }: {
  etapas: Etapa[]; activa: boolean; onFecha: (indice: number, lado: 'inicio' | 'fin', etapa: Etapa) => void
}) {
  return <table className="m2p-periodo-etapas">
    <thead><tr><th scope="col">Etapa</th><th scope="col">Inicio</th><th scope="col">Fin</th></tr></thead>
    <tbody>{etapas.map((etapa, i) => <tr key={etapa.nombre}>
      <th scope="row">{etapa.nombre}</th>
      {(['inicio', 'fin'] as const).map(lado => <td key={lado}>
        {activa
          ? <button type="button" aria-label={etapa.nombre + ', ' + lado + ': ' + etapa[lado]} onClick={() => onFecha(i, lado, etapa)}>
              {etapa[lado]}<Icono nombre="calendario" tam={18} grosor={1.5} color="#64748b" />
            </button>
          : <span>{etapa[lado]}<Icono nombre="calendario" tam={18} grosor={1.5} color="#64748b" /></span>}
      </td>)}
    </tr>)}</tbody>
  </table>
}

/** Figma: "M2 · Periodo · 2029 registrado" (81:788). Confirmación tras "Guardar año"; "Volver a periodos" regresa a la ficha. */
function PeriodoRegistrado({ periodo, onVolver }: { periodo: Periodo; onVolver: () => void }) {
  const campos: [string, string, string][] = [
    ['Año', String(periodo.anio), 'm2p-registrado-anio'],
    ['Nombre del periodo lectivo', periodo.nombre, 'm2p-registrado-nombre'],
    ['Inicio del calendario escolar', deIso(periodo.fechaInicio), ''],
    ['Fin del calendario escolar', deIso(periodo.fechaFin), ''],
    ['Estado del periodo', periodo.estado, 'm2p-registrado-completo'],
  ]
  return <section className="m2p-registrado" aria-label={'Periodo lectivo ' + periodo.anio + ' registrado'}>
    <div className="m2p-registrado-titulo">
      <h2>Periodo lectivo {periodo.anio}</h2>
      <span>{periodo.estado}</span>
    </div>
    <span className="m2p-registrado-pestana">Datos generales</span>
    <dl className="m2p-registrado-campos">
      {campos.map(([etiqueta, valor, clase]) => <div key={etiqueta} className={clase}><dt>{etiqueta}</dt><dd>{valor}</dd></div>)}
    </dl>
    <div className="m2p-registrado-aviso" role="status">
      <strong>{periodo.nombre} registrado</strong>
      <small>Se conserva como Programado. La apertura de matrícula requiere la configuración y aprobación correspondientes.</small>
    </div>
    <button type="button" className="m2p-registrado-volver" onClick={onVolver}>Volver a periodos</button>
  </section>
}
