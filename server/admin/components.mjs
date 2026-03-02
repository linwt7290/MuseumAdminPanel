import { ComponentLoader } from 'adminjs'
import { fileURLToPath } from 'url'
import path from 'path'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// registers all custom React components so AdminJS can use them in the panel
export function setupComponents() {
  const componentLoader = new ComponentLoader()

  const Components = {
    // dashboard
    Dashboard: componentLoader.add(
      'Dashboard',
      path.resolve(__dirname, '../../components/dashboard/index.jsx')
    ),

    // upload components
    UploadImage: componentLoader.add(
      'UploadImage',
      path.resolve(__dirname, '../../components/upload/image.jsx')
    ),
    UploadMarker: componentLoader.add(
      'UploadMarker',
      path.resolve(__dirname, '../../components/upload/marker.jsx')
    ),

    // show components
    ShowImages: componentLoader.add(
      'ShowImages',
      path.resolve(__dirname, '../../components/show/images.jsx')
    ),
    ShowMarker: componentLoader.add(
      'ShowMarker',
      path.resolve(__dirname, '../../components/show/marker.jsx')
    ),
    ShowTitle: componentLoader.add(
      'ShowTitle',
      path.resolve(__dirname, '../../components/show/title.jsx')
    ),
    ShowIntroduction: componentLoader.add(
      'ShowIntroduction',
      path.resolve(__dirname, '../../components/show/introduction.jsx')
    ),
    ShowUpdatedAt: componentLoader.add(
      'ShowUpdatedAt',
      path.resolve(__dirname, '../../components/show/updated-at.jsx')
    ),

    // edit components
    EditTitle: componentLoader.add(
      'EditTitle',
      path.resolve(__dirname, '../../components/edit/title.jsx')
    ),
    EditIntroduction: componentLoader.add(
      'EditIntroduction',
      path.resolve(__dirname, '../../components/edit/introduction.jsx')
    ),
  }

  return { componentLoader, Components }
}
