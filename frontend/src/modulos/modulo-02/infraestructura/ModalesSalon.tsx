/** Figma: "Registrar salón" (1:16458) y "Detalle del salón" (1:16594). El modo "Editar" reutiliza el formulario de Registrar (Figma no tiene frame propio). */
import { useState } from 'react'
import type { Aula, Turno } from '../base/datos'
import { ajustarCapacidad, maximoDe, pabellones, pisos, ubicacionDe, ubicacionOperativa } from './catalogos'
import { TURNOS } from '../base/datos'
import { BotonM2 } from '../base/componentes/Boton'
import { CerrarModal, ModalM2 } from '../base/componentes/Modal'
import { altasRestantes, detalleDe, estadoVisible, formularioDeSalon, guardarSalon, MAXIMO_ALTAS_POR_SESION, ocupacionDeAula, opcionesDistribucion,
  SALON_VACIO, seccionDeAula, vacantesDeAula, validarSalon, type FormularioSalon } from './datos'

type Errores = ReturnType<typeof validarSalon>

function Campo({ id, etiqueta, error, children }: { id: string; etiqueta: string; error?: string; children: React.ReactNode }) {
  return <div className="m2i-campo">
    <label htmlFor={id}>{etiqueta}</label>
    {children}
    {error && <p id={id + '-error'} className="m2i-error" role="alert">{error}</p>}
  </div>
}

function Nota({ titulo, texto, tono = 'info' }: { titulo: string; texto: string; tono?: 'info' | 'error' }) {
  return <div className={'m2i-aviso m2i-aviso-' + tono} role={tono === 'error' ? 'alert' : undefined}>
    <i aria-hidden="true">!</i>
    <div><strong>{titulo}</strong><span>{texto}</span></div>
  </div>
}

/* ── Registrar / editar ── */

export function RegistrarSalon({ editando, onCerrar, onGuardado }: { editando?: Aula; onCerrar: () => void; onGuardado: (mensaje: string) => void }) {
  const [f, setF] = useState<FormularioSalon>(editando ? formularioDeSalon(editando) : { ...SALON_VACIO })
  const listaPisos=pisos.usar(), listaPabellones=pabellones.usar()
  const [errores, setErrores] = useState<Errores>({})
  const limite = !editando && altasRestantes() <= 0
  const capacidad = Number(f.capacidad)
  const opciones = Number.isInteger(capacidad) && capacidad >= 1 ? opcionesDistribucion(capacidad) : []
  const cambiar = (campo: keyof FormularioSalon, valor: string) => {
    setF(actual => ({ ...actual, [campo]: valor, ...(campo === 'capacidad' ? { reservas: '' } : {}) }))
    setErrores(actual => ({ ...actual, [campo]: undefined, general: undefined }))
  }
  const guardar = () => {
    if (limite) { setErrores({ general: `Solo se permiten ${MAXIMO_ALTAS_POR_SESION} altas por sesión.` }); return }
    const encontrados = validarSalon(f, editando?.id)
    if (Object.keys(encontrados).length) { setErrores(encontrados); return }
    const aula = guardarSalon(f, editando?.id)
    onGuardado(editando ? `Salón ${aula.codigo} actualizado.` : `Salón ${aula.codigo} registrado.`)
  }
  const mensajeGeneral = errores.general ?? (limite ? `Ya registraste ${MAXIMO_ALTAS_POR_SESION} salones en esta sesión.` : undefined)
  const titulo = editando ? 'Editar salón ' + editando.codigo : 'Registrar salón'
  const e = (campo: keyof FormularioSalon) => errores[campo]
  const aria = (campo: keyof FormularioSalon) => ({ 'aria-invalid': !!e(campo), 'aria-describedby': e(campo) ? 'm2i-' + campo + '-error' : undefined })

  return <ModalM2 titulo={titulo} onCerrar={onCerrar} className="m2i-modal">
    <CerrarModal onClick={onCerrar} />
    <h2 className="m2i-modal-titulo">{titulo}</h2>
    <p className="m2i-modal-sub">Opciones finitas · Máximo {MAXIMO_ALTAS_POR_SESION} altas por sesión · Cancelar descarta.</p>
    <div className="m2i-formulario">
      <Campo id="m2i-codigo" etiqueta="Código del salón" error={e('codigo')}>
        <input id="m2i-codigo" value={f.codigo} onChange={ev => cambiar('codigo', ev.target.value)} disabled={!!editando} {...aria('codigo')} />
      </Campo>
      <Campo id="m2i-nombre" etiqueta="Nombre del salón" error={e('nombre')}>
        <input id="m2i-nombre" value={f.nombre} onChange={ev => cambiar('nombre', ev.target.value)} {...aria('nombre')} />
      </Campo>
      <Campo id="m2i-pisoId" etiqueta="Pabellón / Piso" error={e('pisoId')}>
        <select id="m2i-pisoId" value={f.pisoId} onChange={ev=>cambiar('pisoId',ev.target.value)}>
         <option value="">Seleccionar ubicación</option>{listaPisos.filter(p=>ubicacionOperativa(p.id)||p.id===f.pisoId).map(p=><option key={p.id} value={p.id}>{listaPabellones.find(b=>b.id===p.pabellonId)?.nombre} · {p.nombre}</option>)}</select>
      </Campo>
      <Campo id="m2i-capacidad" etiqueta="Aforo acreditado" error={e('capacidad')}>
        <input id="m2i-capacidad" inputMode="numeric" value={f.capacidad} onChange={ev => cambiar('capacidad', ev.target.value.replace(/[^\d]/g, ''))} {...aria('capacidad')} />
      </Campo>
      <Campo id="m2i-turno" etiqueta="Turno" error={e('turno')}>
        <select id="m2i-turno" value={f.turno} onChange={ev => cambiar('turno', ev.target.value as Turno)} {...aria('turno')}>
          <option value=""></option>
          {TURNOS.map(t => <option key={t} value={t}>{t}</option>)}
        </select>
      </Campo>
      <Campo id="m2i-reservas" etiqueta="Distribución de aforo" error={e('reservas')}>
        <select id="m2i-reservas" value={f.reservas} onChange={ev => cambiar('reservas', ev.target.value)} disabled={!opciones.length} {...aria('reservas')}>
          <option value=""></option>
          {opciones.map(o => <option key={o.valor} value={o.valor}>{o.texto}</option>)}
        </select>
      </Campo>
      <Campo id="m2i-estado" etiqueta="Estado del salón" error={e('estado')}>
        <select id="m2i-estado" value={f.estado} onChange={ev => cambiar('estado', ev.target.value)} {...aria('estado')}>
          <option value=""></option>
          <option value="Activo">Activo</option>
          <option value="Inactivo">Inactivo</option>
        </select>
      </Campo>
      <Campo id="m2i-documento" etiqueta="Documento de sustento" error={e('documento')}>
        <input id="m2i-documento" value={f.documento} onChange={ev => cambiar('documento', ev.target.value)} {...aria('documento')} />
      </Campo>
      <Campo id="m2i-entidad" etiqueta="Entidad verificadora" error={e('entidad')}>
        <input id="m2i-entidad" list="m2i-entidades" value={f.entidad} onChange={ev => cambiar('entidad', ev.target.value)} {...aria('entidad')} />
        <datalist id="m2i-entidades"><option value="Defensa Civil" /></datalist>
      </Campo>
    </div>
    {mensajeGeneral
      ? <Nota tono="error" titulo={mensajeGeneral} texto={`Se permiten hasta ${MAXIMO_ALTAS_POR_SESION} altas por sesión.`} />
      : <Nota titulo="El código del salón debe ser único." texto="Generales + reservas ≤ aforo. Reservas incluidas, no adicionales." />}
    <div className="m2i-acciones">
      <BotonM2 variante="secundario" onClick={onCerrar}>Cancelar</BotonM2>
      <BotonM2 className="m2i-principal" onClick={guardar} disabled={limite}>{editando ? 'Guardar cambios' : 'Guardar salón'}</BotonM2>
    </div>
  </ModalM2>
}

/* ── Detalle ── */

function DatoSolo({ etiqueta, valor }: { etiqueta: string; valor: string }) {
  return <div className="m2i-campo"><span className="m2i-etiqueta">{etiqueta}</span><output className="m2i-valor">{valor}</output></div>
}

export function DetalleSalon({ aula, onCerrar, onEditar }: { aula: Aula; onCerrar: () => void; onEditar: () => void }) {
  const d = detalleDe(aula)
  const seccion = seccionDeAula(aula.id)
  const estado = estadoVisible(aula)
  const [maximo,setMaximo]=useState(String(seccion?maximoDe(seccion):0))
  const [motivo,setMotivo]=useState(''),[referencia,setReferencia]=useState(''),[responsable,setResponsable]=useState(''),[mensaje,setMensaje]=useState('')
  const ubicacion=ubicacionDe(aula.id)
  const guardarMaximo=()=>{if(!seccion)return;const error=ajustarCapacidad(seccion.id,seccion.periodoId,Number(maximo),motivo,referencia,responsable);setMensaje(error??'Capacidad actualizada.')}
  const sustento = aula.aforoAprobado && d.documento ? `${d.documento} · ${d.entidad}` : 'Aforo sin aprobar'
  return <ModalM2 titulo={'Detalle del salón ' + aula.codigo} onCerrar={onCerrar} className="m2i-modal">
    <CerrarModal onClick={onCerrar} />
    <h2 className="m2i-modal-titulo">Detalle del salón {aula.codigo}</h2>
    <p className="m2i-modal-sub">Sustento: {sustento}</p>
    <div className="m2i-formulario">
      <DatoSolo etiqueta="Código" valor={aula.codigo} />
      <DatoSolo etiqueta="Ambiente" valor={aula.nombre} />
      <DatoSolo etiqueta="Aforo acreditado" valor={aula.aforoAprobado ? `${aula.aforo} estudiantes` : 'Sin aforo aprobado'} />
      <DatoSolo etiqueta="Ubicación" valor={(ubicacion.pabellon?.nombre??"—")+" · "+(ubicacion.piso?.nombre??"—")} />
      <DatoSolo etiqueta="Estado" valor={estado} />
      <div className="m2i-fila-turno"><span className="m2i-etiqueta">Turno</span><span>{d.turno}</span>
        {seccion && <><span className="m2i-etiqueta">Sección</span><span>{seccion.gradoId.replace('SEC-', '')}.º {seccion.letra}</span></>}</div>
    </div>
    {aula.aforoAprobado
      ? <Nota titulo={`Ocupación: ${ocupacionDeAula(aula.id)} · Vacantes: ${vacantesDeAula(aula.id)}`}
          texto={`${d.generales} generales + ${d.reservas} reservas dentro del aforo`} tono={estado === 'Sobreaforo' ? 'error' : 'info'} />
      : <Nota titulo="Sin aforo aprobado" texto="No permite ofertar vacantes hasta registrar la aprobación." tono="error" />}
    {seccion&&<section><h3>Ajustar capacidad máxima autorizada</h3><p>Matriculados (M3 · datos de demostración): {seccion.matriculados??0} · Solo lectura</p>
      <div className="m2i-formulario"><Campo id="maximo" etiqueta="Máximo autorizado"><input id="maximo" type="number" min={1} max={aula.aforo} value={maximo} onChange={e=>setMaximo(e.target.value)}/></Campo>
      <Campo id="motivo" etiqueta="Motivo"><input id="motivo" value={motivo} onChange={e=>setMotivo(e.target.value)}/></Campo>
      <Campo id="referencia" etiqueta="Autorización de Dirección"><input id="referencia" value={referencia} onChange={e=>setReferencia(e.target.value)}/></Campo>
      <Campo id="responsable" etiqueta="Responsable"><input id="responsable" value={responsable} onChange={e=>setResponsable(e.target.value)}/></Campo></div>
      <BotonM2 onClick={guardarMaximo}>Guardar ajuste</BotonM2>{mensaje&&<p role="status">{mensaje}</p>}</section>}
    <div className="m2i-acciones">
      <BotonM2 variante="secundario" onClick={onEditar}>Editar</BotonM2>
      <BotonM2 className="m2i-principal" onClick={onCerrar}>Cerrar</BotonM2>
    </div>
  </ModalM2>
}
