import AdminJS from 'adminjs'
import { Database, Resource } from '@adminjs/mongoose'
import { setupComponents } from './components.mjs'
import { createExhibitsResource } from './resources/exhibits.mjs'

// creates and returns a configured AdminJS instance
export function createAdminJS(vuforiaAPI) {
  AdminJS.registerAdapter({ Database, Resource })

  const { componentLoader, Components } = setupComponents()

  const customTheme = {
    id: 'custom',
    name: 'Custom',
    overrides: {
      colors: {
        primary100: '#C0392B',
        primary80:  '#E74C3C',
        primary60:  '#EC7063',
        primary40:  '#F1948A',
        primary20:  '#FADBD8',
      },
    },
  }

  const adminJs = new AdminJS({
    rootPath: '/admin',
    componentLoader,
    resources: [
      createExhibitsResource(Components, vuforiaAPI)
    ],
    defaultTheme: customTheme.id,
    availableThemes: [customTheme],
    dashboard: { component: Components.Dashboard },
    branding: {
      companyName: 'Narrow Gauge Railway Museum',
      logo: '/public/logo.png',
      favicon: '/public/favicon.png',
    },
    locale: {
      language: 'en',
      translations: {
        en: {
          messages: {
            invalidCredentials: 'Invalid account or password.',
          },
          components: {
            Login: {
              welcomeHeader: 'Welcome',
              welcomeMessage: 'This is the AR exhibit management system for Narrow Gauge Railway Museum. Please sign in with your administrator credentials to continue. (Account: admin / Password: Adminpassword321)',
              properties: {
                email: 'Account',
              },
            },
          },
        },
      },
    },
  })

  return adminJs
}
