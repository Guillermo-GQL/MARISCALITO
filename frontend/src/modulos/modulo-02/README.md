# Módulo 2 · Gestión académica (frontend)

Frontend del Módulo 2 del sistema Mariscalito (I.E. Mariscal Castilla). Solo interfaz: datos ficticios locales, sin backend.
Diseño de referencia: Figma `M6PLe8mpNUD8XO0WR69QgY`.

El módulo se divide en **13 entregables** (issues #29 a #41). Este README lo deja el entregable **M2-01 · Base y navegación**
para que cada integrante trabaje en su carpeta sin tocar archivos de otros.

## Cómo probarlo

```bash
cd frontend
npm install
npm run dev
```

Abrir `http://localhost:5173/#academico`.

| Perfil | Ruta de ingreso | Usuario | Contraseña |
|---|---|---|---|
| Coordinador académico | `#academico/acceso` | `coordinador.ejemplo` (o `coordinador@mariscalcastilla.edu.pe`) | `coordinador123` |
| Docente | `#academico/acceso?rol=docente` | `docente.ejemplo` (o `docente@mariscalcastilla.edu.pe`) | `docente123` |

La sesión se guarda en `sessionStorage` (se pierde al cerrar la pestaña). "Cambiar rol" vuelve al Módulo 1 (`#acceso/cambiar-rol`).
Si se abre una ruta directa sin sesión (por ejemplo `#academico/docentes`), se pide iniciar sesión y luego se vuelve a esa ruta.

## Rutas, carpetas y responsables

Todas las rutas empiezan con `#academico`. `#academico` solo es el panel académico.

| Entregable | Responsable | Rama | Carpeta en `modulo-02/` | Rutas |
|---|---|---|---|---|
| M2-01 Base y navegación | DAVIONDN | `feature/m2-base-navegacion` | `base/` | `#academico`, `#academico/acceso` |
| M2-02 Periodo lectivo | DAVIONDN | `feature/m2-periodo-lectivo` | `periodos/` | `#academico/periodos` |
| M2-03 Estructura académica | elprofrankmc-gif | `feature/m2-estructura-academica` | `niveles-grados/`, `secciones/` | `#academico/niveles-grados`, `#academico/secciones` |
| M2-04 Infraestructura | elprofrankmc-gif | `feature/m2-infraestructura` | `infraestructura/` | `#academico/infraestructura` |
| M2-05 Cursos y plan curricular | 2023141051-prog | | `cursos/`, `plan-curricular/` | `#academico/cursos`, `#academico/plan-curricular` |
| M2-06 Especialidades | 2023141051-prog | | `especialidades/` | `#academico/especialidades` |
| M2-07 Docentes | 2023141043-design | | `docentes/` | `#academico/docentes` |
| M2-08 Asignaciones | 2023141043-design | | `asignaciones/` | `#academico/asignaciones` |
| M2-09 Tutorías | elprofrankmc-gif | | `tutorias/` | `#academico/tutorias` |
| M2-10 Horarios (estructura) | Guillermo-GQL | | `horarios/estructura/` | `#academico/horarios` |
| M2-11 Programación de horarios | Guillermo-GQL | | `horarios/programacion/` | `#academico/horarios/programacion` |
| M2-12 Reportes | DAVIONDN | | `reportes/` | `#academico/reportes/secciones`, `#academico/reportes/resumen` |
| M2-13 Consulta docente | 2023141051-prog | | `consulta-docente/` | `#academico/consulta-docente`, `#academico/horario-docente`, `#academico/mi-carga` |

Las ramas que el plan no define siguen la forma `feature/m2-<carpeta>`. El flujo es `feature → dev → qa → main`.

Mientras un entregable no sube su pantalla, su opción del menú abre una pantalla "en construcción" que dice qué entregable la agregará.

## Cómo agregar una pantalla (sin tocar archivos globales)

1. Crea tu carpeta, por ejemplo `modulo-02/periodos/`.
2. Crea tu vista, por ejemplo `periodos/PeriodoLectivo.tsx`, con `export default function PeriodoLectivo() { ... }`.
3. Crea `periodos/registro.tsx`:

```tsx
import type { RegistroEntregable } from '../base/rutas'
import PeriodoLectivo from './PeriodoLectivo'
import ReutilizarPeriodo from './ReutilizarPeriodo'

export const registro: RegistroEntregable = {
  entregable: 'M2-02',
  rutas: {
    // Ruta que ya está en el menú: solo se le da la vista y la barra de su frame de Figma.
    periodos: { vista: PeriodoLectivo, barra: { tipo: 'simple', texto: 'Periodo lectivo', avatar: true } },
    // Subpantalla nueva: título, y "padre" para que el menú marque "Periodo lectivo".
    'periodos/reutilizar': { vista: ReutilizarPeriodo, titulo: 'Reutilizar periodo', padre: 'periodos' },
  },
}

export const { entregable, rutas } = registro
```

4. Listo: `base/AppM2.tsx` encuentra solo todos los `registro.tsx` (también en subcarpetas como `horarios/estructura/`).
   No hay que editar `AppM2.tsx`, `rutas.ts`, el menú ni `app/App.tsx`.

Opciones de cada ruta (`RutaRegistrada`):

| Campo | Para qué sirve |
|---|---|
| `vista` | Componente de la pantalla (obligatorio). |
| `titulo` | Título de la pestaña del navegador. Las rutas del menú ya lo tienen. |
| `padre` | Ruta del menú que se marca activa en una subpantalla. |
| `perfiles` | `['coordinador']` por defecto. Usa `['docente']` o `['coordinador', 'docente']` si aplica. |
| `barra` | Barra superior de tu frame: `{ tipo: 'panel', ruta: 'Gestión académica / ...' }` o `{ tipo: 'simple', texto, avatar? }`. |

Navegación desde código: `irM2('docentes', { id: 'D01' })`, `hrefM2('periodos')` para un `href`, y `parametrosRuta()` para leer `?id=D01`.

## Convenciones

- **Solo tu carpeta.** Cada entregable trabaja en su carpeta. `base/` es de M2-01: si necesitas algo nuevo ahí (un tipo, un dato, un componente), súbelo en un cambio aparte y avisa al equipo.
- **Clases CSS con prefijo propio** para no chocar con el M1 ni con otros entregables. `m2-` es de la base; usa `m2p-` (periodos), `m2n-` (niveles-grados), `m2s-` (secciones), `m2i-` (infraestructura), `m2c-` (cursos y plan curricular), `m2e-` (especialidades), `m2d-` (docentes), `m2a-` (asignaciones), `m2t-` (tutorías), `m2h-` (horarios), `m2r-` (reportes) y `m2q-` (consulta docente).
  El M1 tiene estilos globales para `button`: pon `padding`, `border` y `font-size` explícitos en tus botones.
- **Un CSS por carpeta**, importado desde tu vista (`import './periodos.css'`).
- **Imágenes e íconos** exportados de Figma, dentro de tu carpeta (`periodos/recursos/`).
- **Componentes comunes** en `base/componentes/`: `ModalM2` y `CerrarModal` (superposición y modal de Figma) y `Boton` (principal y secundario).
- **Comentario de referencia** en cada vista: nombre del frame de Figma y su id, por ejemplo `/** Figma: "M2 · Periodo lectivo" (1:9632). Ruta: #academico/periodos */`.
- **Textos en español** tal como están en Figma. Nombres de archivos y componentes en español, con PascalCase para componentes.
- **Fidelidad**: comparar cada pantalla con su frame a 1440 × 1024 y revisar en móvil (375 px).
- Antes de subir: `npx tsc --noEmit -p .` y `npm run build` dentro de `frontend/`.

## Datos compartidos (contratos)

Todos los datos de demostración están en `base/datos/`, con **una sola fuente por entidad** relacionada por id.
Se importan así: `import { secciones, docentes, type Seccion } from '../base/datos'`.

Cada entidad es un almacén con `leer()`, `guardar(valor)` y el hook `usar()` (se actualiza en todas las pantallas a la vez).
Los cambios viven en memoria y se pierden al recargar.

| Almacén | Tipo | Usado por | Contenido de prueba |
|---|---|---|---|
| `periodos` | `PeriodoLectivo` | M2-02 y todos | 2025 a 2028; 2026 vigente |
| `niveles`, `grados` | `Nivel`, `Grado` | M2-03 | Secundaria, 1.º a 5.º (`SEC-1` … `SEC-5`) |
| `TURNOS` | `Turno` | M2-03 | Turnos de la institución |
| `aulas` | `Aula` | M2-04 | 10 aulas; `LAB-01` en sobreaforo, `A-402` sin aforo aprobado, `A-501` inactiva |
| `secciones` | `Seccion` | M2-03, M2-12 | 10 secciones 2026; `2B` propuesta, `5A` inactiva, **`5B` sin cupo** (15 de 15) |
| `cursos`, `planCursos` | `Curso`, `PlanCurso` | M2-05 | 10 cursos; plan 2026 completo y 2027 solo 1.º |
| `especialidades` | `Especialidad` | M2-06 | 4 especialidades |
| `docentes` | `Docente` | M2-07 y siguientes | 5 docentes (`D01` es la cuenta docente de prueba) |
| `asignaciones` | `Asignacion` | M2-08 | 6 asignaciones 2026 (2 por validar) |
| `tutorias` | `Tutoria` | M2-09 | 5 tutorías; `2B` sin tutor |
| `horarios`, `bloques` | `Horario`, `Bloque` | M2-10 | 3 horarios; **`H-1A-B3` es un bloque libre**; `2B` sin horario |
| `programaciones` | `Programacion` | M2-11 | **`P05` cruza con `P01`** (D01 el lunes 07:30 en 1A y 2A) |
| `cambiosHorario` | `CambioHorario` | M2-11 | 1 cambio autorizado |

Ayudas: `periodoVigente()`, `usePeriodoVigente()`, `gradoPorId()`, `aulaPorId()`, `nombreSeccion()`, `nombreDocente()`, `seSuperponen(bloqueA, bloqueB)` y `DIAS`.

Si un entregable necesita un campo nuevo, se agrega como **opcional** en `base/datos/tipos.ts` para no romper a los demás.

## Reglas pendientes de confirmación

No se inventan reglas que no están en los documentos; quedan así hasta que se confirmen:

- Menú y pantallas del **perfil docente**: Figma no tiene un frame de menú docente. Por ahora solo ve "Mi carga y horario" (M2-13).
- Pantallas de **acceso denegado** y **página no encontrada**: no tienen frame en Figma; se usa un aviso simple con "Volver al inicio".
- Los **permisos reales** los asigna TI en el Módulo 1 y los validará el backend. Aquí solo hay dos cuentas de demostración.
- Las cifras del panel que no salen de los datos (por ejemplo 24 docentes asignados y 86 bloques publicados) son las de Figma.
- Duración de los bloques de horario (45 minutos en los datos de prueba), límite de horas por docente y reglas de cruce de aula.

## Archivos de M2-01

- `frontend/src/modulos/modulo-02/README.md`
- `frontend/src/modulos/modulo-02/base/**` (rutas, sesión, layout, menú, acceso, cuenta, panel, componentes, datos y recursos)
- `frontend/src/app/App.tsx`: un import y una línea que envían `#academico` al Módulo 2. Es el único archivo fuera de `modulo-02/`.
