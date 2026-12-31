/** Datos de demostración compartidos por Cuentas, Asignación de menús y Estados y vigencias (sin persistencia en servidor). */
export type EstadoCuenta = 'ACTIVA' | 'PENDIENTE' | 'BLOQUEADA' | 'INACTIVA' | 'SUSPENDIDA'
export interface CuentaDemo { id: string; usuario: string; nombre: string; cargo: string; correo: string; rol: string; estado: EstadoCuenta; desde: string; hasta: string; detalle: string }
export interface EventoDemo { fecha: string; actor: string; cuenta: string; evento: string; motivo: string; estado: string; resultado: 'Exitoso' | 'Fallido' | 'Bloqueado' }

export const COLOR_ESTADO: Record<string, string> = {
  ACTIVA: 'bg-success-bg text-on-success-bg', PENDIENTE: 'bg-warning-bg text-on-warning-bg', BLOQUEADA: 'bg-error-bg text-on-error-bg',
  INACTIVA: 'bg-surface-subtle text-on-surface-subtle', SUSPENDIDA: 'bg-warning-bg text-on-warning-bg',
  Exitoso: 'bg-success-bg text-on-success-bg', Fallido: 'bg-warning-bg text-on-warning-bg', Bloqueado: 'bg-error-bg text-on-error-bg',
}
export const fmtFecha = (d: string) => (d ? d.split('-').reverse().join('/') : '—')

const CUENTAS0: CuentaDemo[] = [
  { id: 'DEMO-001', usuario: 'demo.admin', nombre: 'Usuario Demo Admin', cargo: 'Administrador TI', correo: 'demo.admin@example.test', rol: 'ROL-01 · Administrador', estado: 'ACTIVA', desde: '2026-01-05', hasta: '2027-12-31', detalle: 'Vigencia activa' },
  { id: 'DEMO-002', usuario: 'demo.direccion', nombre: 'Usuario Demo Dirección', cargo: 'Dirección', correo: 'demo.direccion@example.test', rol: 'ROL-03 · Subdirección', estado: 'ACTIVA', desde: '2026-01-05', hasta: '2027-12-31', detalle: 'Vigencia activa' },
  { id: 'DEMO-003', usuario: 'demo.docente', nombre: 'Usuario Demo Docente', cargo: 'Docente', correo: 'demo.docente@example.test', rol: '', estado: 'PENDIENTE', desde: '', hasta: '', detalle: 'Pendiente de primer ingreso' },
  { id: 'DEMO-004', usuario: 'demo.auxiliar', nombre: 'Usuario Demo Auxiliar', cargo: 'Auxiliar', correo: 'demo.auxiliar@example.test', rol: 'ROL-04 · Secretaría', estado: 'BLOQUEADA', desde: '2026-03-01', hasta: '2026-12-31', detalle: 'Bloqueo temporal (Definido por TI)' },
  { id: 'DEMO-005', usuario: 'demo.operador', nombre: 'Usuario Demo Operador', cargo: 'Operador', correo: 'demo.operador@example.test', rol: '', estado: 'INACTIVA', desde: '', hasta: '', detalle: 'Baja administrativa' },
  { id: 'DEMO-006', usuario: 'demo.auditoria', nombre: 'Usuario Demo Auditoría', cargo: 'Auditoría', correo: 'demo.auditoria@example.test', rol: 'ROL-02 · Dirección', estado: 'SUSPENDIDA', desde: '2026-02-01', hasta: '2026-12-10', detalle: 'Vigencia vencida' },
]
const CLAVE = 'mariscalito:m1:cuentas-demo'
export function leerCuentas(): CuentaDemo[] {
  try { const r = sessionStorage.getItem(CLAVE); if (r) return JSON.parse(r) } catch { /* sin almacenamiento: se usan los datos demo */ }
  return CUENTAS0.map(c => ({ ...c }))
}
export function guardarCuentas(c: CuentaDemo[]) { try { sessionStorage.setItem(CLAVE, JSON.stringify(c)) } catch { /* sin almacenamiento */ } }

export const EVENTOS: EventoDemo[] = [
  { fecha: 'DEMO · Hoy 09:15', actor: 'demo.admin', cuenta: 'demo.admin', evento: 'Inicio de sesión administrativo en Módulo 1', motivo: 'Acceso con credenciales válidas', estado: 'ACTIVA', resultado: 'Exitoso' },
  { fecha: 'DEMO · Hoy 09:30', actor: 'demo.direccion', cuenta: 'demo.direccion', evento: 'Verificación de identidad en recuperación asistida', motivo: 'Validación presencial', estado: 'ACTIVA', resultado: 'Exitoso' },
  { fecha: 'DEMO · Hoy 09:42', actor: 'Sistema', cuenta: 'demo.auxiliar', evento: 'Bloqueo temporal tras superar umbral (Definido por TI)', motivo: 'Superó el límite definido por TI', estado: 'BLOQUEADA', resultado: 'Bloqueado' },
  { fecha: 'DEMO · Día -1', actor: 'demo.docente', cuenta: 'demo.docente', evento: 'Intento de ingreso con cuenta PENDIENTE (requiere cambio @04)', motivo: 'Cuenta sin primer ingreso', estado: 'PENDIENTE', resultado: 'Fallido' },
  { fecha: 'DEMO · Día -2', actor: 'Sistema', cuenta: 'demo.operador', evento: 'Acceso denegado por estado INACTIVA', motivo: 'Baja administrativa', estado: 'INACTIVA', resultado: 'Bloqueado' },
  { fecha: 'DEMO · Día -3', actor: 'Sistema', cuenta: 'demo.auditoria', evento: 'Acceso denegado por estado SUSPENDIDA', motivo: 'Vigencia vencida', estado: 'SUSPENDIDA', resultado: 'Bloqueado' },
  { fecha: 'DEMO · Ayer 09:05', actor: 'demo.admin', cuenta: 'demo.auxiliar', evento: 'Renovación de vigencia de cuenta', motivo: 'Continuidad de funciones administrativas', estado: 'Hasta 31/12/2026', resultado: 'Exitoso' },
  { fecha: 'DEMO · Hoy 09:28', actor: 'demo.auxiliar', cuenta: 'demo.auxiliar', evento: 'Intento fallido de inicio de sesión', motivo: 'Credencial incorrecta', estado: 'ACTIVA', resultado: 'Fallido' },
]
