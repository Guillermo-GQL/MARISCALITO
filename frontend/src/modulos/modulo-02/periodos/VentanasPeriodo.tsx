import { useState } from 'react'
import { Ventana } from './Ventanas'
import { Icono, type NombreIcono } from './Iconos'
import { aFecha, deFecha } from './datos'
import { fechaPermitida } from './reglasFechas'

const MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre']
const DIAS = ['L', 'M', 'X', 'J', 'V', 'S', 'D']

/** Figma: "M2 · Periodo lectivo · 01 · Calendario" (1:10324). */
export function ModalCalendario({ etiqueta, valor, minimo, maximo, onAplicar, onCerrar }: {
  etiqueta: string; valor: string; minimo?: string; maximo?: string; onAplicar: (fecha: string) => void; onCerrar: () => void
}) {
  const inicial = fechaPermitida(valor) ? aFecha(valor) : new Date()
  const [mes, setMes] = useState({ anio: inicial.getFullYear(), mes: inicial.getMonth() })
  const [elegida, setElegida] = useState<string | null>(null)
  const dias = new Date(mes.anio, mes.mes + 1, 0).getDate()
  const desfase = (new Date(mes.anio, mes.mes, 1).getDay() + 6) % 7 // la semana empieza el lunes
  const mover = (paso: number) => setMes(actual => {
    const fecha = new Date(actual.anio, actual.mes + paso, 1)
    return { anio: fecha.getFullYear(), mes: fecha.getMonth() }
  })

  return <Ventana icono="calendario" titulo="Seleccionar fecha" subtitulo={etiqueta} onCerrar={onCerrar} className="m2p-calendario"
    acciones={<>
      <button type="button" className="m2p-boton m2p-boton-secundario" onClick={onCerrar}>Cancelar</button>
      <button type="button" className="m2p-boton m2p-boton-principal" disabled={!elegida || !fechaPermitida(elegida, minimo, maximo)} onClick={() => elegida && fechaPermitida(elegida, minimo, maximo) && onAplicar(elegida)}>Aplicar fecha</button>
    </>}>
    <div className="m2p-calendario-mes">
      <button type="button" aria-label="Mes anterior" onClick={() => mover(-1)}><Icono nombre="izquierda" tam={18} grosor={1.5} color="#64748b" /></button>
      <strong aria-live="polite">{MESES[mes.mes]} de {mes.anio}</strong>
      <button type="button" aria-label="Mes siguiente" onClick={() => mover(1)}><Icono nombre="derecha" tam={18} grosor={1.5} color="#64748b" /></button>
    </div>
    <div className="m2p-calendario-semana" aria-hidden="true">{DIAS.map(dia => <span key={dia}>{dia}</span>)}</div>
    <div className="m2p-calendario-dias" role="grid" aria-label={MESES[mes.mes] + ' de ' + mes.anio}>
      {Array.from({ length: desfase }, (_, i) => <span key={'v' + i} />)}
      {Array.from({ length: dias }, (_, i) => {
        const texto = deFecha(new Date(mes.anio, mes.mes, i + 1))
        return <button key={texto} type="button" aria-pressed={elegida === texto} aria-label={texto} disabled={!fechaPermitida(texto, minimo, maximo)} onClick={() => setElegida(texto)}>{i + 1}</button>
      })}
    </div>
    <p className="m2p-calendario-elegida">{elegida ?? (minimo && maximo ? 'Fechas permitidas: ' + minimo + ' – ' + maximo : 'Selecciona un día')}</p>
  </Ventana>
}

/** Figma: "M2 · Periodo lectivo · 02 · Opciones" (1:10298). El mismo modal sirve para cada campo de opciones. */
export function ModalOpciones<T extends string>({ titulo, subtitulo, opciones, icono = 'lista', onElegir, onCerrar }: {
  titulo: string; subtitulo: string; opciones: T[]; icono?: NombreIcono; onElegir: (opcion: T) => void; onCerrar: () => void
}) {
  return <Ventana icono={icono} titulo={titulo} subtitulo={subtitulo} onCerrar={onCerrar} className="m2p-opciones"
    acciones={<button type="button" className="m2p-boton m2p-boton-secundario" onClick={onCerrar}>Cancelar</button>}>
    <div className="m2p-opciones-lista">
      {opciones.map(opcion => <button key={opcion} type="button" onClick={() => onElegir(opcion)}>
        <span>{opcion}</span><Icono nombre="derecha" tam={16} grosor={1.4} color="#64748b" />
      </button>)}
    </div>
  </Ventana>
}

/** Figma: "M2 · Periodo lectivo · 03 · Confirmación" (3292:925): al elegir el estado Cerrado. */
export function ModalConfirmacion({ onConfirmar, onCerrar }: { onConfirmar: () => void; onCerrar: () => void }) {
  return <Ventana icono="alerta" titulo="Cerrar el periodo" subtitulo="El cierre se aplicará cuando guardes los cambios del periodo."
    onCerrar={onCerrar} className="m2p-confirmacion"
    acciones={<>
      <button type="button" className="m2p-boton m2p-boton-secundario" onClick={onCerrar}>Cancelar</button>
      <button type="button" className="m2p-boton m2p-boton-peligro" onClick={onConfirmar}>Confirmar</button>
    </>} />
}
