import { useState } from 'react'
import { Superposicion } from './Ventanas'
import { Icono } from './Iconos'
import { aIso, deIso } from './datos'
import { errorFechasEscolares, limitesEscolares } from './reglasFechas'

export interface NuevoAnio { anio: number; nombre: string; inicio: string; fin: string }

/**
 * Figma: "M2 · Coordinador · Modal · Registrar año" (32:935). Se abre con "Registrar año".
 * Reglas del aviso de Figma: el año debe ser único y la fecha final posterior a la de inicio.
 */
export function RegistrarAnio({ registrados, disponibles, onGuardar, onCerrar }: {
  registrados: number[]; disponibles: number[]; onGuardar: (nuevo: NuevoAnio) => void; onCerrar: () => void
}) {
  const sugerido = disponibles[0] ?? Math.max(...registrados) + 1
  const [anio, setAnio] = useState(String(sugerido))
  const [nombre, setNombre] = useState('Año lectivo ' + sugerido)
  const [nombreEditado, setNombreEditado] = useState(false)
  const [inicio, setInicio] = useState('16/03/' + sugerido)
  const [fin, setFin] = useState('18/12/' + sugerido)
  const [error, setError] = useState<string | null>(null)

  const cambiarAnio = (valor: string) => {
    const limpio = valor.replace(/\D/g, '').slice(0, 4)
    setAnio(limpio); setError(null)
    if (!nombreEditado) setNombre('Año lectivo ' + limpio)
    if (limpio.length === 4) {
      setInicio(actual => actual.slice(0, 6) + limpio)
      setFin(actual => actual.slice(0, 6) + limpio)
    }
  }

  const errorFechas = errorFechasEscolares(Number(anio), inicio, fin)
  const aviso = errorFechas ?? error
  const guardar = () => {
    const numero = Number(anio)
    if (anio.length !== 4) return setError('Ingresa un año de cuatro dígitos.')
    if (!disponibles.includes(numero)) return setError('Selecciona primero un año del catálogo sin periodo registrado.')
    if (registrados.includes(numero)) return setError('El año ' + numero + ' ya está registrado. El año debe ser único.')
    if (nombre.trim().length<5||nombre.trim().length>100) return setError('El nombre debe tener entre 5 y 100 caracteres.')
    if (errorFechas) return setError(errorFechas)
    onGuardar({ anio: numero, nombre: nombre.trim(), inicio, fin })
  }

  const campo = (id: string, etiqueta: string, valor: string, cambiar: (valor: string) => void, extra: { inputMode?: 'numeric'; placeholder?: string } = {}) =>
    <label className="m2p-registrar-campo" htmlFor={id}>
      <span>{etiqueta}</span>
      <input id={id} value={valor} autoComplete="off" {...extra} onChange={evento => { cambiar(evento.target.value); setError(null) }} />
    </label>

  const campoFecha = (lado: 'inicio' | 'fin', etiqueta: string, valor: string, cambiar: (valor: string) => void) => {
    const { minimo, maximo } = limitesEscolares(Number(anio), lado, inicio, fin)
    return <label className="m2p-registrar-campo">
      <span>{etiqueta}</span>
      <input type="date" value={aIso(valor)} min={aIso(minimo)} max={aIso(maximo)} required
        aria-invalid={Boolean(errorFechas)} onChange={e => { cambiar(deIso(e.target.value)); setError(null) }} />
    </label>
  }

  return <Superposicion titulo="Registrar año lectivo" onCerrar={onCerrar} className="m2p-registrar">
    <h2>Registrar año lectivo</h2>
    <p className="m2p-registrar-sub">Configura los datos generales y el calendario del nuevo periodo.</p>
    <button type="button" className="m2p-registrar-x" aria-label="Cerrar" onClick={onCerrar}><Icono nombre="cerrar" tam={18} grosor={1.8} color="#64748b" /></button>
    <form className="m2p-registrar-campos" onSubmit={evento => { evento.preventDefault(); guardar() }}>
      <label className="m2p-registrar-campo">Año desde catálogo<select value={anio} onChange={e=>cambiarAnio(e.target.value)}>{disponibles.map(a=><option key={a} value={a}>{a}</option>)}</select></label>
      {campo('m2p-nombre', 'Nombre del periodo', nombre, valor => { setNombre(valor); setNombreEditado(true) })}
      {campoFecha('inicio', 'Inicio del calendario escolar', inicio, setInicio)}
      {campoFecha('fin', 'Fin del calendario escolar', fin, setFin)}
      <label className="m2p-registrar-campo"><span>Estado inicial</span><input value="Programado" readOnly /></label>
      <button type="submit" hidden />
    </form>
    <div className={'m2p-registrar-aviso' + (aviso ? ' m2p-registrar-aviso-error' : '')} role={aviso ? 'alert' : 'status'}>
      <strong>{aviso ? 'Revisa los datos del periodo' : 'Nuevo periodo · Programado'}</strong>
      <small>{aviso ?? 'El año debe ser único y la fecha final posterior a la fecha de inicio.'}</small>
    </div>
    <footer className="m2p-registrar-pie">
      <button type="button" className="m2p-registrar-cancelar" onClick={onCerrar}>Cancelar</button>
      <button type="button" className="m2p-registrar-guardar" disabled={Boolean(errorFechas)} onClick={guardar}>Guardar año</button>
    </footer>
  </Superposicion>
}
