import { useEffect, useId, useRef, useState } from 'react'

export function SelectorConsulta({ nombre, valor, opciones, elegir }: {
  nombre: string; valor: string; opciones: { id: string; texto: string }[]; elegir: (id: string) => void
}) {
  const [abierto, setAbierto] = useState(false)
  const raiz = useRef<HTMLDivElement>(null)
  const activador = useRef<HTMLButtonElement>(null)
  const opcionesId = useId()
  const actual = opciones.find(o => o.id === valor)

  useEffect(() => {
    if (!abierto) return
    const cerrarFuera = (e: PointerEvent) => {
      if (e.target instanceof Node && !raiz.current?.contains(e.target)) setAbierto(false)
    }
    document.addEventListener('pointerdown', cerrarFuera)
    return () => document.removeEventListener('pointerdown', cerrarFuera)
  }, [abierto])

  return <div className="m2q-selector" ref={raiz} onKeyDown={e => {
    if (e.key === 'Escape' && abierto) { setAbierto(false); activador.current?.focus() }
  }} onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setAbierto(false) }}>
    <button type="button" ref={activador} className="m2q-valor" aria-label={nombre}
      aria-expanded={abierto} aria-controls={opcionesId} disabled={!opciones.length} onClick={() => setAbierto(actual => !actual)}>
      {nombre}: {actual?.texto ?? '—'}
    </button>
    {abierto && <div id={opcionesId} className="m2q-opciones" role="group" aria-label={'Opciones de ' + nombre.toLowerCase()}>
      {opciones.map(o => <button type="button" key={o.id} aria-pressed={o.id === valor} onClick={() => {
        elegir(o.id)
        setAbierto(false)
        activador.current?.focus()
      }}>{o.texto}</button>)}
    </div>}
  </div>
}
