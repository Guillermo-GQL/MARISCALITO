import { useState, type ReactNode } from 'react'
import { aulas, nombreSeccion, periodos, secciones, TURNOS, type Aula } from '../base/datos'
import { BotonM2 } from '../base/componentes/Boton'
import { CerrarModal, ModalM2 } from '../base/componentes/Modal'
import { evidenciaVacia, type EvidenciaCapacidad, maximoDe, pabellones, pisos, ubicacionDe, ubicacionOperativa } from './catalogos'
import { detalleDe } from './datos'
import { edicionDeAula, guardarEdicionAula, guardarVinculoAula, type EdicionAula, type VinculoAula } from './modeloAulas'
import './pabellones.css'
import './acciones-aula.css'

type Props = { aula: Aula; onCerrar: () => void; onGuardado: (mensaje: string) => void }

export function Campo({ etiqueta, obligatorio, error, children }: { etiqueta: string; obligatorio?: boolean; error?: string; children: ReactNode }) {
  return <label>{etiqueta} {obligatorio && <span>*</span>}{children}{error && <small role="alert">{error}</small>}</label>
}
function Pie({ cerrar, texto }: { cerrar: () => void; texto: string }) {
  return <div className="m2p-acciones"><BotonM2 variante="secundario" onClick={cerrar}>Cancelar</BotonM2><BotonM2 className="m2p-dorado" type="submit">▣ {texto}</BotonM2></div>
}
export function Nota({ children }: { children: ReactNode }) {
  return <div className="m2p-nota"><span aria-hidden="true">⛨</span><p>{children}</p></div>
}

export function VerificacionesCapacidad({ valor, cambiar }: { valor:EvidenciaCapacidad; cambiar:(valor:EvidenciaCapacidad)=>void }) {
  const opciones = [
    ['seguridad','Seguridad física y rutas de evacuación verificadas sin obstrucción.'],
    ['accesibilidad','Accesibilidad del aula y recorrido preservados para estudiantes con discapacidad.'],
    ['mobiliario','Disponibilidad de mobiliario y apoyos coordinables confirmada.'],
  ] as const
  return <fieldset className="m2a-verificaciones"><legend>Verificaciones obligatorias previas al incremento</legend>
    {opciones.map(([k,etiqueta])=><label key={k}><input type="checkbox" checked={valor[k]} onChange={e=>cambiar({...valor,[k]:e.target.checked})}/>{etiqueta}</label>)}
  </fieldset>
}

export function EditarAula({ aula, onCerrar, onGuardado }: Props) {
  const [f, setF] = useState(() => edicionDeAula(aula))
  const [pabellonId, setPabellonId] = useState(() => ubicacionDe(aula.id).pabellon?.id ?? '')
  const [errores, setErrores] = useState<ReturnType<typeof guardarEdicionAula>['errores']>({})
  const ps = pabellones.usar(), fs = pisos.usar()
  const cambiar = <K extends keyof EdicionAula,>(k: K, valor: EdicionAula[K]) => {
    setF(x => ({ ...x, [k]: valor }))
    setErrores(x => ({ ...x, [k]: undefined, general: undefined }))
  }
  const texto = (k: keyof EdicionAula) => <input value={f[k]} aria-invalid={!!errores[k]} onChange={e => cambiar(k, e.target.value)} />
  const titulo = 'Editar aula · ' + aula.codigo
  return <ModalM2 titulo={titulo} onCerrar={onCerrar} className="m2p-modal m2a-modal"><CerrarModal onClick={onCerrar}/>
    <h2>{titulo}</h2><p className="m2p-sub">Registre ubicación, aforo acreditado, sustento documental y condiciones de accesibilidad.</p>
    <form noValidate onSubmit={e => { e.preventDefault(); const r = guardarEdicionAula(aula.id, f); setErrores(r.errores); if (r.aula) onGuardado('Aula ' + r.aula.codigo + ' actualizada.') }}>
      <div className="m2p-form m2a-form">
        <div className="m2a-fila m2a-tres">
          <Campo etiqueta="Pabellón" obligatorio><select required value={pabellonId} onChange={e => { setPabellonId(e.target.value); cambiar('pisoId', '') }}>
            <option value="">Seleccione pabellón</option>{ps.filter(p => p.estado === 'Operativo' || p.id === pabellonId).map(p => <option key={p.id} value={p.id}>{p.nombre}</option>)}</select></Campo>
          <Campo etiqueta="Piso" obligatorio error={errores.pisoId}><select required value={f.pisoId} aria-invalid={!!errores.pisoId} onChange={e => cambiar('pisoId', e.target.value)}>
            <option value="">Seleccione piso</option>{fs.filter(p => p.pabellonId === pabellonId && (ubicacionOperativa(p.id) || p.id === f.pisoId)).map(p => <option key={p.id} value={p.id}>{p.nombre} ({p.codigo})</option>)}</select></Campo>
          <Campo etiqueta="Turno de uso" obligatorio error={errores.turno}><select required value={f.turno} aria-invalid={!!errores.turno} onChange={e => cambiar('turno', e.target.value as EdicionAula['turno'])}>
            <option value="">Seleccione turno</option>{TURNOS.map(t => <option key={t}>{t}</option>)}</select></Campo>
        </div>
        <Campo etiqueta="Código / número de aula" obligatorio error={errores.codigo}>{texto('codigo')}</Campo>
        <Campo etiqueta="Nombre del aula" obligatorio error={errores.nombre}>{texto('nombre')}</Campo>
        <Campo etiqueta="Aforo acreditado" obligatorio error={errores.capacidad}><input type="number" min={2} step={1} value={f.capacidad} aria-invalid={!!errores.capacidad} onChange={e => cambiar('capacidad', e.target.value)}/></Campo>
        <Campo etiqueta="Estado" obligatorio error={errores.estado}><select value={f.estado} aria-invalid={!!errores.estado} onChange={e => cambiar('estado', e.target.value as EdicionAula['estado'])}><option value="Activo">Operativa</option><option value="Inactivo">Inactiva</option></select></Campo>
        <div className="m2a-fila m2a-tres">
          <Campo etiqueta="Sustento documental" error={errores.documento}>{texto('documento')}</Campo>
          <Campo etiqueta="Entidad verificadora" error={errores.entidad}>{texto('entidad')}</Campo>
          <Campo etiqueta="Fecha de verificación" error={errores.fechaVerificacion}><input type="date" value={f.fechaVerificacion} aria-invalid={!!errores.fechaVerificacion} onChange={e => cambiar('fechaVerificacion', e.target.value)}/></Campo>
        </div>
        <Campo etiqueta="Accesibilidad del aula">{texto('accesibilidad')}</Campo>
        <Campo etiqueta="Recorrido accesible">{texto('recorridoAccesible')}</Campo>
        <Campo etiqueta="Apoyos coordinables">{texto('apoyos')}</Campo>
        <Campo etiqueta="Reserva dentro del cupo" error={errores.reservas}><input type="number" min={2} step={1} max={Number(f.capacidad) || undefined} value={f.reservas} aria-invalid={!!errores.reservas} onChange={e => cambiar('reservas', e.target.value)}/></Campo>
      </div>
      <Nota>El aforo acreditado es el tope físico del aula. La reserva normativa aplica dentro del cupo autorizado (sin sumar capacidad extra).</Nota>
      {errores.general && <p className="m2p-error" role="alert">{errores.general}</p>}
      <Pie cerrar={onCerrar} texto="Guardar cambios"/>
    </form>
  </ModalM2>
}

export function VincularAula({ aula, onCerrar, onGuardado }: Props) {
  const ps = periodos.usar(), ss = secciones.usar(), aa = aulas.usar()
  const p = ps.find(x => x.estado === 'Vigente') ?? ps.find(x => x.estado !== 'Cerrado')
  const turno = detalleDe(aula).turno
  const vinculo = ss.find(s => s.aulaId === aula.id && s.periodoId === p?.id && s.turno === turno && s.estado !== 'Inactiva')
  const [f, setF] = useState<VinculoAula>({ periodoId: p?.id ?? '', seccionId: vinculo?.id ?? '', maximo: vinculo ? String(maximoDe(vinculo)) : '', motivo: '', referencia: '', responsable: '', evidencia:evidenciaVacia() })
  const [error, setError] = useState('')
  const cambiar = (valor: Partial<VinculoAula>) => { setF(x => ({ ...x, ...valor })); setError('') }
  const vinculada = ss.find(s => s.aulaId === aula.id && s.periodoId === f.periodoId && s.turno === turno && s.estado !== 'Inactiva')
  const opciones = ss.filter(s => s.periodoId === f.periodoId && s.estado !== 'Inactiva' && s.turno === turno && (!vinculada || s.id === vinculada.id))
  const seleccion = opciones.find(s => s.id === f.seccionId)
  const aumento = !!seleccion && Number(f.maximo) > maximoDe(seleccion)
  const anterior = aa.find(a => a.id === seleccion?.aulaId)
  const titulo = 'Vincular y ajustar capacidad · ' + aula.codigo
  return <ModalM2 titulo={titulo} onCerrar={onCerrar} className="m2p-modal m2a-modal"><CerrarModal onClick={onCerrar}/>
    <h2>{titulo}</h2><p className="m2p-sub">Aula: {aula.nombre} · {turno} · Aforo acreditado: {aula.aforoAprobado ? aula.aforo : 'Pendiente'}</p>
    <form noValidate onSubmit={e => { e.preventDefault(); const mensaje = guardarVinculoAula(aula.id, f); if (mensaje) setError(mensaje); else onGuardado('Vínculo y capacidad guardados para ' + aula.codigo + '.') }}>
      <div className="m2p-form">
        <Campo etiqueta="Periodo lectivo" obligatorio><select value={f.periodoId} onChange={e => {
          const s = ss.find(x => x.periodoId === e.target.value && x.aulaId === aula.id && x.turno === turno && x.estado !== 'Inactiva')
          cambiar({ periodoId: e.target.value, seccionId: s?.id ?? '', maximo: s ? String(maximoDe(s)) : '', motivo:'', referencia:'', responsable:'', evidencia:evidenciaVacia() })
        }}><option value="">Seleccione periodo</option>{ps.filter(p => p.estado !== 'Cerrado').map(p => <option key={p.id} value={p.id}>{p.anio} ({p.estado})</option>)}</select></Campo>
        <Campo etiqueta="Sección" obligatorio><select value={f.seccionId} onChange={e => {
          const s = opciones.find(x => x.id === e.target.value)
          cambiar({ seccionId: e.target.value, maximo: s ? String(maximoDe(s)) : '', motivo:'', referencia:'', responsable:'', evidencia:evidenciaVacia() })
        }}><option value="">Seleccione sección</option>{opciones.map(s => <option key={s.id} value={s.id}>{nombreSeccion(s)} · {s.estado}{s.aulaId ? ' · ' + (aa.find(a => a.id === s.aulaId)?.codigo ?? s.aulaId) : ''}</option>)}</select></Campo>
        <Campo etiqueta="Matriculados (M3 · solo lectura)"><input readOnly value={seleccion ? String(seleccion.matriculados ?? 0) : '—'}/></Campo>
        <Campo etiqueta="Máximo autorizado" obligatorio><input type="number" min={1} max={aula.aforo} value={f.maximo} onChange={e => cambiar({ maximo:e.target.value })}/></Campo>
        {aumento && <>
          <Campo etiqueta="Motivo" obligatorio><input value={f.motivo} onChange={e => cambiar({motivo:e.target.value})}/></Campo>
          <Campo etiqueta="Referencia de autorización de Dirección" obligatorio><input value={f.referencia} onChange={e => cambiar({referencia:e.target.value})}/></Campo>
          <Campo etiqueta="Responsable" obligatorio><input value={f.responsable} onChange={e => cambiar({responsable:e.target.value})}/></Campo>
          <Campo etiqueta="Fecha de autorización" obligatorio><input type="date" value={f.evidencia?.fechaAutorizacion ?? ''} onChange={e=>cambiar({evidencia:{...(f.evidencia ?? evidenciaVacia()),fechaAutorizacion:e.target.value}})}/></Campo>
          <VerificacionesCapacidad valor={f.evidencia ?? evidenciaVacia()} cambiar={evidencia=>cambiar({evidencia})}/>
        </>}
      </div>
      {anterior && anterior.id !== aula.id && <Nota>Al guardar, la sección cambiará del aula {anterior.codigo} al aula {aula.codigo}. Su matrícula no se modifica.</Nota>}
      <Nota>El máximo no puede ser inferior a los matriculados ni a las reservas, ni superar el aforo acreditado. Todo aumento requiere autorización.</Nota>
      {error && <p className="m2p-error" role="alert">{error}</p>}
      <Pie cerrar={onCerrar} texto="Guardar vínculo"/>
    </form>
  </ModalM2>
}
