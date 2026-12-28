import { crearAlmacen } from './almacen'
import type { Aula } from './tipos'

/** Fuente única de salones (Figma: Infraestructura, 10 salones; 8 con aforo aprobado que suman 125). */
export const aulas = crearAlmacen<Aula[]>([
  { id: 'A-101', codigo: 'A-101', nombre: 'Salón 1', aforo: 15, aforoAprobado: true, tipo: 'Aula', estado: 'Activo' },
  { id: 'A-102', codigo: 'A-102', nombre: 'Salón 2', aforo: 20, aforoAprobado: true, tipo: 'Aula', estado: 'Activo' },
  { id: 'A-201', codigo: 'A-201', nombre: 'Aula 201', aforo: 32, aforoAprobado: true, tipo: 'Aula', estado: 'Activo' },
  { id: 'A-202', codigo: 'A-202', nombre: 'Salón 6', aforo: 15, aforoAprobado: true, tipo: 'Aula', estado: 'Activo' },
  { id: 'LAB-01', codigo: 'LAB-01', nombre: 'Laboratorio C.', aforo: 15, aforoAprobado: true, tipo: 'Laboratorio', estado: 'Sobreaforo' },
  { id: 'A-301', codigo: 'A-301', nombre: 'Salón 4', aforo: 15, aforoAprobado: true, tipo: 'Aula', estado: 'Activo' },
  { id: 'A-302', codigo: 'A-302', nombre: 'Salón 7', aforo: 15, aforoAprobado: true, tipo: 'Aula', estado: 'Activo' },
  { id: 'A-401', codigo: 'A-401', nombre: 'Salón 8', aforo: 15, aforoAprobado: true, tipo: 'Aula', estado: 'Activo' },
  { id: 'A-402', codigo: 'A-402', nombre: 'Salón 9', aforo: 15, aforoAprobado: false, tipo: 'Aula', estado: 'Activo' },
  { id: 'A-501', codigo: 'A-501', nombre: 'Salón 5', aforo: 15, aforoAprobado: false, tipo: 'Aula', estado: 'Inactivo' },
])

export const aulaPorId = (id: string) => aulas.leer().find(a => a.id === id)
