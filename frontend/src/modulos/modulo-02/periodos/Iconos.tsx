import type { ReactNode } from 'react'

/** Trazos de los íconos que usa Figma (familia Lucide, lienzo 24 × 24). */
const TRAZOS = {
  calendario: <><path d="M8 2v4" /><path d="M16 2v4" /><rect x="3" y="4" width="18" height="18" rx="2" /><path d="M3 10h18" /></>,
  lista: <><path d="M10 6h11" /><path d="M10 12h11" /><path d="M10 18h11" /><path d="M4 6h1" /><path d="M4 12h1" /><path d="M4 18h1" /></>,
  documento: <><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" /><path d="M14 2v4a2 2 0 0 0 2 2h4" /><path d="M16 13H8" /><path d="M16 17H8" /><path d="M10 9H8" /></>,
  mas: <><path d="M5 12h14" /><path d="M12 5v14" /></>,
  cerrar: <><path d="M18 6 6 18" /><path d="m6 6 12 12" /></>,
  izquierda: <path d="m15 18-6-6 6-6" />,
  derecha: <path d="m9 18 6-6-6-6" />,
  abajo: <path d="m6 9 6 6 6-6" />,
  info: <><circle cx="12" cy="12" r="10" /><path d="M12 16v-4" /><path d="M12 8h.01" /></>,
  alerta: <><circle cx="12" cy="12" r="10" /><path d="M12 8v4" /><path d="M12 16h.01" /></>,
  correcto: <><circle cx="12" cy="12" r="10" /><path d="m9 12 2 2 4-4" /></>,
  check: <path d="M20 6 9 17l-5-5" />,
  triangulo: <><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3" /><path d="M12 9v4" /><path d="M12 17h.01" /></>,
  candado: <><circle cx="12" cy="16" r="1" /><rect x="3" y="10" width="18" height="12" rx="2" /><path d="M7 10V7a5 5 0 0 1 10 0v3" /></>,
  birrete: <><path d="M21.42 10.92a1 1 0 0 0-.02-1.84L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.83l8.57 3.91a2 2 0 0 0 1.66 0z" /><path d="M22 10v6" /><path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5" /></>,
  escuela: <><path d="M14 22v-4a2 2 0 1 0-4 0v4" /><path d="m18 10 3.45 1.97A1 1 0 0 1 22 12.84V20a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-7.16a1 1 0 0 1 .55-.87L6 10" /><path d="M18 5v17" /><path d="m4 6 7.11-3.55a2 2 0 0 1 1.78 0L20 6" /><path d="M6 5v17" /><circle cx="12" cy="9" r="2" /></>,
  capas: <><path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z" /><path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65" /><path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65" /></>,
  reloj: <><circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" /></>,
  pausa: <><circle cx="12" cy="8" r="5" /><path d="M20 21a8 8 0 0 0-16 0" /><path d="M10 6v4" /><path d="M14 6v4" /></>,
} satisfies Record<string, ReactNode>

export type NombreIcono = keyof typeof TRAZOS

export function Icono({ nombre, tam = 18, grosor = 1.7, color = 'currentColor', className }: {
  nombre: NombreIcono; tam?: number; grosor?: number; color?: string; className?: string
}) {
  return <svg className={className} width={tam} height={tam} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={grosor}
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{TRAZOS[nombre]}</svg>
}
