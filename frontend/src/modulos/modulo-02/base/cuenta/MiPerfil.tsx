import { useState } from 'react'
import { CerrarModal, ModalM2 } from '../componentes/Modal'
import { CUENTAS_DEMO, NOMBRE_PERFIL, actualizarPerfilM2, useSesionM2, type SesionM2 } from '../sesion'
import './cuenta.css'

const CAMPOS: { clave: keyof SesionM2; etiqueta: string }[] = [
  { clave: 'nombre', etiqueta: 'Nombre para mostrar' },
  { clave: 'correo', etiqueta: 'Correo institucional' },
  { clave: 'usuario', etiqueta: 'Usuario' },
  { clave: 'telefono', etiqueta: 'Teléfono' },
]

/** Figma: "M2 · Cuenta · Mi perfil" (1:16754). Se abre como superposición desde el menú lateral. */
export function MiPerfil({ onCerrar }: { onCerrar: () => void }) {
  const sesion = useSesionM2()
  const [datos, setDatos] = useState<SesionM2>(() => sesion ?? CUENTAS_DEMO.coordinador.sesion)
  const rol = NOMBRE_PERFIL[datos.perfil]
  const iniciales = datos.perfil === 'docente' ? 'DO' : 'CA'
  const guardar = () => { actualizarPerfilM2(datos); onCerrar() }

  return <ModalM2 titulo="Mi perfil" onCerrar={onCerrar} className="m2-perfil">
    <h2 className="m2-perfil-titulo">Mi perfil</h2>
    <p className="m2-perfil-sub">Información de tu cuenta de {datos.perfil === 'docente' ? 'docente' : 'coordinación'}.</p>
    <CerrarModal onClick={onCerrar} />

    <section className="m2-perfil-identidad" aria-label="Identidad institucional">
      <span className="m2-perfil-avatar" aria-hidden="true">{iniciales}</span>
      <p className="m2-perfil-eyebrow">CUENTA INSTITUCIONAL</p>
      <p className="m2-perfil-nombre">{rol}</p>
      <p className="m2-perfil-correo">{sesion?.correo ?? datos.correo}</p>
      <span className="m2-perfil-chip m2-perfil-chip-activa"><i />Cuenta activa</span>
      <span className="m2-perfil-chip m2-perfil-chip-rol">{rol}</span>
      <p className="m2-perfil-ie">I.E. Mariscal Castilla</p>
      <p className="m2-perfil-area">{datos.perfil === 'docente' ? 'Docencia' : 'Coordinación académica'}</p>
    </section>

    <section className="m2-perfil-caja m2-perfil-info">
      <h3>Información de la cuenta</h3>
      <p>Datos personales y de contacto.</p>
      <div className="m2-perfil-campos">
        {CAMPOS.map(campo => <label key={campo.clave}>
          <span>{campo.etiqueta}</span>
          <input value={datos[campo.clave]} onChange={evento => setDatos(actual => ({ ...actual, [campo.clave]: evento.target.value }))} />
        </label>)}
      </div>
    </section>

    <section className="m2-perfil-caja m2-perfil-acceso">
      <h3>Acceso y permisos</h3>
      <p>Valores asignados a tu cuenta.</p>
      <span className="m2-perfil-etiqueta m2-perfil-etiqueta-rol">Rol de acceso</span>
      <div className="m2-perfil-lectura">{rol}</div>
      <span className="m2-perfil-etiqueta m2-perfil-etiqueta-estado">Estado de cuenta</span>
      <div className="m2-perfil-estado"><i />Activa</div>
      <div className="m2-perfil-nota">El rol y el estado dependen de los permisos asignados.</div>
    </section>

    <button type="button" className="m2-perfil-cancelar" onClick={onCerrar}>Cancelar</button>
    <button type="button" className="m2-perfil-guardar" onClick={guardar}>Guardar cambios</button>
  </ModalM2>
}
