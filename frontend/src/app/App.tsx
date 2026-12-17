import { useEffect, useState } from 'react'
import { pages, readRoute } from './rutas'
import { Layout } from './layout/Layout'
import { Notifications } from '../compartido/componentes'
import { AppM2 } from '../modulos/modulo-02/base/AppM2'
import { AppDireccion } from '../modulos/modulo-03/direccion/base/AppDireccion'
import { AppFamilia } from '../modulos/modulo-03/familia/base/AppFamilia'

export function App() {
  const [route, setRoute] = useState(readRoute)
  useEffect(() => {
    const sync = () => setRoute(readRoute())
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
  }, [])
  // Módulo 2 (Gestión académica): todas sus rutas empiezan con "#academico".
  if (route === 'academico' || route.startsWith('academico/')) return <AppM2 hash={location.hash} />
  // Módulo 3 (Gestión de matrícula) · Portal de Dirección: rutas "#direccion".
  if (route === 'direccion' || route.startsWith('direccion/')) return <AppDireccion />
  // Módulo 3 · Portal de padres y apoderados: rutas "#familia".
  if (route === 'familia' || route.startsWith('familia/')) return <AppFamilia />
  const page = pages.find(item => item.id === route)
  const View = page?.View
  const content = View ? <View /> : <>
    <h1>{page?.title ?? 'Pantalla no encontrada'}</h1>
    {page ? <p>Sección en preparación.</p> : <a href="#panel">Volver al panel</a>}
  </>
  return <Notifications>{page?.standalone
    ? View ? content : <main id="contenido" tabIndex={-1} className="content">{content}</main>
    : <Layout route={page?.navigationId ?? route} routeKey={route} group={page?.group} title={page?.title} sectionTitle={page?.sectionTitle}>
        {content}
      </Layout>}
  </Notifications>
}
