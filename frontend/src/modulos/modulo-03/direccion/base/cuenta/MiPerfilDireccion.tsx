import { DatosDireccion, EncabezadoDireccion, TarjetaDireccion } from '../componentes'

/** Figma: "10 · Mi perfil" (Módulo 3 · Director). Ruta: #direccion/perfil */
export default function MiPerfilDireccion() {
  return <>
    <EncabezadoDireccion titulo="Mi perfil" subtitulo="Cuenta de Dirección y acceso a Gestión de Matrícula" />
    <TarjetaDireccion titulo="Información institucional">
      <DatosDireccion datos={[
        { etiqueta: 'Rol', valor: 'Director de secundaria' },
        { etiqueta: 'Institución', valor: 'I.E. Mariscal Castilla' },
        { etiqueta: 'Sistema', valor: 'Mariscalito' },
        { etiqueta: 'Módulo activo', valor: 'Gestión de Matrícula' },
      ]} />
    </TarjetaDireccion>
  </>
}
