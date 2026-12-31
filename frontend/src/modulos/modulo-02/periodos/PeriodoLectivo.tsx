import { useState } from 'react'
import { periodos, grados, TURNOS, type EstadoPeriodo, type PeriodoLectivo as Periodo } from '../base/datos'
import { Icono, type NombreIcono } from './Iconos'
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
  if((borrador.estado==='Vigente'||d.aprobacion==='Aprobada por Dirección · Secundaria')&&(!['MINEDU','DRE','UGEL','ADECUACIÓN DEL COLEGIO'].includes(d.entidad)||!d.documento.trim()||d.documento==='Sin documento'||d.documento.length>150||!esFecha(d.fechaDocumento)))return 'Registra fuente, documento y fecha válidos.'
  if((borrador.estado==='Vigente'||d.aprobacion==='Aprobada por Dirección · Secundaria')&&(d.aprobacion!=='Aprobada por Dirección · Secundaria'||!d.acta.trim()||d.acta==='Sin constancia'||d.acta.length>150||!esFecha(d.fechaAprobacion)||d.adecuaciones==='Adecuaciones pendientes de aprobación'))return 'Registra la aprobación documentada de Dirección.'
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
  const catalogo = catalogoAnios.usar()
  const gradosActivos = grados.usar().filter(g=>g.estado==='Activo')
  const idSeleccionado = periodoSeleccionado.usar()
  const periodo = lista.find(item => item.id === idSeleccionado) ?? lista[lista.length - 1]
  const [pestana, setPestana] = useState<Pestana>('datos')
  const entradaEditar = new URLSearchParams(location.hash.split('?')[1]??'').get('editar')==='1' && periodo.estado !== 'Cerrado'
  const [modo, setModo] = useState<Modo>(entradaEditar?'editar':'ver')
  const [borrador, setBorrador] = useState<Borrador | null>(()=>entradaEditar?desdePeriodo(periodo,detalles[periodo.id]??detalleInicial(periodo.anio)):null)
  const [modal, setModal] = useState<ModalAbierto>(null)
  const [validacion, setValidacion] = useState<string | null>(null)

  const editando = modo !== 'ver' && borrador !== null
  const datos: Borrador = editando ? borrador : desdePeriodo(periodo, detalles[periodo.id] ?? detalleInicial(periodo.anio))
  const detalle = datos.detalle
  const cambiar = (cambio: Partial<Borrador>) => { setBorrador(actual => actual && { ...actual, ...cambio }); setValidacion(null) }
  const cambiarDetalle = (cambio: Partial<DetallePeriodo>) => setBorrador(actual => actual && { ...actual, detalle: { ...actual.detalle, ...cambio } })

  const seleccionar = (id: string) => {
    if (id === periodo.id) return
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
    setValidacion(null)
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
      fechaInicio: aIso(borrador.inicio), fechaFin: aIso(borrador.fin), actualizado: new Date().toLocaleDateString('es-PE'),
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

  const textoAccion = modo === 'ver' ? 'Edita el periodo seleccionado.'
    : 'Selecciona un campo para cambiarlo y guarda los cambios del periodo.'

  return <div className="m2p-periodo">
    <header className="m2p-listado-cabecera">
      <div><button className="m2p-listado-boton" onClick={()=>{if(!editando||confirm('¿Descartar los cambios sin guardar?'))location.hash='#academico/periodos'}}>← Volver</button><h1>Detalle y calendario escolar</h1><p>{datos.nombre} · Del {datos.inicio} al {datos.fin}</p></div>
      <div className="m2p-listado-botones"><label>Periodo: <select className="m2p-periodo-valor m2p-periodo-select" value={periodo.id} onChange={e=>seleccionar(e.target.value)}>{lista.map(p=><option value={p.id} key={p.id}>{p.anio} · {p.estado}</option>)}</select></label>{!editando&&periodo.estado!=='Cerrado'&&<button className="m2p-listado-primario" onClick={accionPrincipal}>✎ Editar periodo</button>}</div>
    </header>
    {!editando?<div className="m2p-detalle-stitch">
      <section><h3>Datos del periodo</h3><dl className="m2p-detalle-grid">{[['Año',String(datos.anio)],['Nombre',datos.nombre],['Nivel','Secundaria'],['Estado',datos.estado],['Fecha de inicio',datos.inicio],['Fecha de fin',datos.fin],['Organización',detalle.organizacion],['Denominación oficial',catalogo.find(a=>a.anio===datos.anio)?.denominacion||'Pendiente de definir']].map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl></section>
      <section><div className="m2p-detalle-titulo"><h3>Etapas</h3><small>Vista de solo lectura</small></div><table className="m2p-reg-etapas"><thead><tr><th>Etapa</th><th>Fecha inicio</th><th>Fecha fin</th></tr></thead><tbody>{etapasDe(detalle).map(e=><tr key={e.nombre}><td>{e.nombre}</td><td>{e.inicio}</td><td>{e.fin}</td></tr>)}</tbody></table></section>
      <div className="m2p-detalle-dos"><section><h3>Turnos y grados</h3><small>Turnos</small><div className="m2p-detalle-tags">{(detalle.turnoIds??TURNOS).map(t=><span key={t}>{t}</span>)}</div><small>Grados (Secundaria)</small><div className="m2p-detalle-tags">{gradosActivos.filter(g=>(detalle.gradoIds??gradosActivos.map(x=>x.id)).includes(g.id)).map(g=><span key={g.id}>{g.denominacion}</span>)}</div></section><section><h3>Aprobación del calendario</h3><dl className="m2p-detalle-grid">{[['N.° de resolución directoral',detalle.aprobacion==='Pendiente de aprobación'?'Aprobación pendiente':detalle.acta],['Fecha de aprobación',detalle.fechaAprobacion||'Pendiente'],['Documento fuente',detalle.documento||'Pendiente']].map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl></section></div>
      <section><h3>Feriados del periodo</h3><table className="m2p-reg-etapas"><thead><tr><th>Fecha</th><th>Descripción</th></tr></thead><tbody>{(detalle.feriados??[]).map(f=><tr key={f.fecha}><td>{deIso(f.fecha)}</td><td>{f.descripcion}</td></tr>)}{!detalle.feriados?.length&&<tr><td colSpan={2}>Sin feriados registrados.</td></tr>}</tbody></table></section>
    </div>:<section className="m2p-periodo-ficha" aria-label={'Periodo lectivo ' + datos.anio}>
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
            <label className="m2p-periodo-campo" style={{flex:1}}><span className="m2p-periodo-etiqueta">Nombre del periodo lectivo</span><input className="m2p-periodo-valor m2p-periodo-select" value={datos.nombre} onChange={e=>cambiar({nombre:e.target.value})}/></label>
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
            <label className="m2p-periodo-campo" style={{flex:1}}><span className="m2p-periodo-etiqueta">Documento fuente</span><input className="m2p-periodo-valor m2p-periodo-select" value={detalle.documento} onChange={e=>cambiarDetalle({documento:e.target.value})}/></label>
          </div>
          <div className="m2p-periodo-fila">
            {campoFecha('fechaDocumento', 'Fecha del documento fuente', detalle.fechaDocumento, '440px')}
            {campoOpciones('aprobacion', 'Aprobación aplicable a secundaria', detalle.aprobacion, '1fr')}
          </div>
          <div className="m2p-periodo-fila">{campoOpciones('adecuaciones', 'Adecuaciones aprobadas para el colegio', detalle.adecuaciones, '1fr')}</div>
          <div className="m2p-periodo-fila">
            <label className="m2p-periodo-campo" style={{flex:1}}><span className="m2p-periodo-etiqueta">Documento de aprobación de Dirección</span><input className="m2p-periodo-valor m2p-periodo-select" value={detalle.acta} onChange={e=>cambiarDetalle({acta:e.target.value})}/></label>
            {campoFecha('fechaAprobacion', 'Fecha de aprobación', detalle.fechaAprobacion, '1fr')}
          </div>
        </>}
      </div>

      {validacion && <p className="m2p-periodo-validacion" role="alert">{validacion}</p>}

      <div className="m2p-periodo-acciones">
        <p>{textoAccion}</p>
        {editando && <button type="button" className="m2p-periodo-cancelar" onClick={cancelar}>Cancelar edición</button>}
        <button type="button" className="m2p-periodo-boton m2p-periodo-principal" onClick={accionPrincipal} disabled={periodo.estado==='Cerrado'}>
          Guardar cambios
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

