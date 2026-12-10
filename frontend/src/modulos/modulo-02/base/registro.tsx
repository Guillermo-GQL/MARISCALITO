import type { RegistroEntregable } from './rutas'
import IniciarSesion from './acceso/IniciarSesion'
import PanelAcademico from './panel/PanelAcademico'

/**
 * Registro del entregable M2-01. Cada entregable tiene su propio registro.tsx con esta misma forma
 * (ver README del módulo); AppM2 los reúne solo, así ningún entregable edita el archivo de otro.
 */
export const registro: RegistroEntregable = {
  entregable: 'M2-01',
  rutas: {
    acceso: { vista: IniciarSesion },
    panel: { vista: PanelAcademico, barra: { tipo: 'panel', ruta: 'Gestión académica / Panel de inicio' } },
  },
}

export const { entregable, rutas } = registro
