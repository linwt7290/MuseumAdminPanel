import AdminJS from 'adminjs'
import { Database, Resource } from '@adminjs/mongoose'
import { setupComponents } from './components.mjs'
import { createExhibitsResource } from './resources/exhibits.mjs'

// creates and returns a configured AdminJS instance
export function createAdminJS(vuforiaAPI) {
  AdminJS.registerAdapter({ Database, Resource })

  const { componentLoader, Components } = setupComponents()

  const adminJs = new AdminJS({
    rootPath: '/admin',
    componentLoader,
    resources: [
      createExhibitsResource(Components, vuforiaAPI)
    ],
  })

  return adminJs
}
