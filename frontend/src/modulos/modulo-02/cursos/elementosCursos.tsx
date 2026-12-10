import type { ReactNode } from 'react'
import { BotonM2 } from '../base/componentes/Boton'
import { CerrarModal, ModalM2 } from '../base/componentes/Modal'
import type { Curso, Grado } from '../base/datos'
import comunicacion from './recursos/comunicacion.svg'
import matematica from './recursos/matematica.svg'
import ciencia from './recursos/ciencia.svg'
import sociales from './recursos/sociales.svg'

export type CursoCatalogo = Curso & { bloque?: string }
export const BLOQUE_GENERAL = 'Formación general'
export const LIMITE_PAGINA = 4
const ORDEN = ['C-MAT', 'C-COM', 'C-CYT', 'C-CSO']

export function ordenarCursos(a: Curso, b: Curso) {
  const indice = (c: Curso) => ORDEN.includes(c.id) ? ORDEN.indexOf(c.id) : ORDEN.length
  return indice(a) - indice(b)
}

export const tipoCurso = (tipo: Curso['tipo']) => tipo === 'Taller' ? 'Curso' : tipo

export function gradosCurso(curso: Curso, grados: Grado[]) {
  const seleccionados = grados.filter(g => curso.gradoIds.includes(g.id))
  if (seleccionados.length > 2 && seleccionados.every((g, i) => g.numero === seleccionados[0].numero + i)) {
    return seleccionados[0].corto + ' a ' + seleccionados[seleccionados.length - 1].corto
  }
  return seleccionados.map(g => g.corto).join(', ') || '—'
}

export function IconoCurso({ curso }: { curso: Curso }) {
  const iconos: Record<string, string> = { 'C-MAT': matematica, 'C-COM': comunicacion, 'C-CYT': ciencia, 'C-CSO': sociales }
  return <span className={'m2c-icono' + (curso.id === 'C-COM' ? ' m2c-icono-amarillo' : '')}>
    <img alt="" src={iconos[curso.id] ?? comunicacion} />
  </span>
}

export function Paginacion({ total, pagina, cambiar, resumen }: {
  total: number; pagina: number; cambiar: (pagina: number) => void; resumen?: string
}) {
  const inicio = total ? pagina * LIMITE_PAGINA + 1 : 0
  const fin = Math.min(total, (pagina + 1) * LIMITE_PAGINA)
  return <div className="m2c-paginacion">
    <span aria-live="polite">{resumen ?? `Mostrando ${inicio}–${fin} de ${total} cursos`}</span>
    <BotonM2 className="m2c-boton" variante="secundario" disabled={pagina === 0} onClick={() => cambiar(pagina - 1)}>Anterior</BotonM2>
    <BotonM2 className="m2c-boton" variante="secundario" disabled={fin >= total} onClick={() => cambiar(pagina + 1)}>Siguiente</BotonM2>
  </div>
}

export function PieCursos({ detalle = 'Datos de demostración' }: { detalle?: string }) {
  return <footer className="m2c-pie"><span>I.E. Mariscal Castilla · Gestión Académica</span><span>{detalle}</span></footer>
}

/** Figma: M2 · Cursos · Selector compartido (1:12077). */
export function SelectorCursos({ opciones, onCerrar, elegir }: {
  opciones: { id: string; texto: ReactNode }[]; onCerrar: () => void; elegir: (id: string) => void
}) {
  return <ModalM2 titulo="Seleccionar" onCerrar={onCerrar} className="m2c-selector">
    <div className="m2c-selector-cabecera"><h2>Seleccionar</h2><CerrarModal onClick={onCerrar} /></div>
    <div className="m2c-opciones">
      {opciones.map(o => <button type="button" key={o.id} onClick={() => elegir(o.id)}>{o.texto}</button>)}
      {!opciones.length && <p>No hay opciones disponibles.</p>}
    </div>
    <p>Datos de ejemplo para probar las selecciones.</p>
  </ModalM2>
}
