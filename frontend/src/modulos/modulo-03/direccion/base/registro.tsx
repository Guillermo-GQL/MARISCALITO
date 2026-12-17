import type { RegistroDireccion } from './rutas'
import PanelPrincipal from './panel/PanelPrincipal'
import MiPerfilDireccion from './cuenta/MiPerfilDireccion'
import SesionCerradaDireccion from './cuenta/SesionCerradaDireccion'

/** Registro del entregable M3-01 (base). Cada entregable del Director tiene su propio registro.tsx con esta forma. */
export const registro: RegistroDireccion = {
  entregable: 'M3-01',
  rutas: {
    panel: { vista: PanelPrincipal },
    perfil: { vista: MiPerfilDireccion },
    'sesion-cerrada': { vista: SesionCerradaDireccion },
  },
}
