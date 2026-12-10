import { crearAlmacen } from './almacen'
import type { Docente, Especialidad } from './tipos'

/** Fuente única de especialidades (Panel: 4 especialidades). Datos de demostración. */
export const especialidades = crearAlmacen<Especialidad[]>([
  { id: 'ESP-MAT', nombre: 'Matemática', areaCurricular: 'Matemática', cursoIds: ['C-MAT'], estado: 'Activo' },
  { id: 'ESP-COM', nombre: 'Lengua y Literatura', areaCurricular: 'Comunicación', cursoIds: ['C-COM', 'C-ING'], estado: 'Activo' },
  { id: 'ESP-CYT', nombre: 'Ciencias Naturales', areaCurricular: 'Ciencia y Tecnología', cursoIds: ['C-CYT'], estado: 'Activo' },
  { id: 'ESP-CSO', nombre: 'Ciencias Sociales', areaCurricular: 'Ciencias Sociales', cursoIds: ['C-CSO', 'C-DPC'], estado: 'Activo' },
])

const docente = (id: string, dni: string, nombres: string, apellidos: string, condicion: Docente['condicion'], especialidadIds: string[]): Docente => ({
  id, dni, nombres, apellidos, condicion, especialidadIds, estado: 'Activo',
  correo: nombres.split(' ')[0].toLowerCase() + '.' + apellidos.split(' ')[0].toLowerCase() + '@mariscalcastilla.edu.pe',
  celular: '+51 999 000 ' + id.slice(1).padStart(3, '0'),
})

/**
 * Fuente única de docentes (datos ficticios). D01 es la cuenta de demostración del perfil docente.
 * El Panel muestra 24 docentes asignados como dato de demostración; aquí hay solo los necesarios para probar.
 */
export const docentes = crearAlmacen<Docente[]>([
  docente('D01', '40000001', 'Ana', 'Torres Quispe', 'Nombrado', ['ESP-MAT']),
  docente('D02', '40000002', 'Carlos', 'Medina Rojas', 'Contratado', ['ESP-COM']),
  docente('D03', '40000003', 'María', 'Quispe Huamán', 'Nombrado', ['ESP-CYT']),
  docente('D04', '40000004', 'Elena', 'Paredes Soto', 'Contratado', ['ESP-CSO']),
  docente('D05', '40000005', 'Elena', 'Rojas Díaz', 'Nombrado', ['ESP-MAT', 'ESP-CYT']),
])

export const nombreDocente = (d: Pick<Docente, 'nombres' | 'apellidos'>) => d.nombres + ' ' + d.apellidos
