import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import AdminJSExpress from '@adminjs/express'
import { fileURLToPath } from 'url'
import { join, dirname } from 'path'

import { applyMongoosePatches } from './utils/mongoosePatches.mjs'
import { connectDatabase } from './config/database.mjs'
import { configureCloudinary } from './config/cloudinary.mjs'
import { initializeVuforia } from './config/vuforia.mjs'
import { createAdminJS } from './admin/index.mjs'
import exhibitsRoutes from './routes/routes.mjs'

dotenv.config()

// must run before AdminJS loads
await applyMongoosePatches()

const app = express()
app.use(cors())
app.use(express.json())
const __dirname = dirname(fileURLToPath(import.meta.url))
app.use('/public', express.static(join(__dirname, 'public')))

await connectDatabase(process.env.MONGODB_URI)

configureCloudinary({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
})

const vuforiaAPI = initializeVuforia(
  process.env.VUFORIA_SERVER_ACCESS_KEY,
  process.env.VUFORIA_SERVER_SECRET_KEY
)

const adminJs = createAdminJS(vuforiaAPI)
await adminJs.initialize()
const adminRouter = AdminJSExpress.buildAuthenticatedRouter(
  adminJs,
  {
    authenticate: async (email, password) => {
      if (email === process.env.ADMIN_EMAIL && password === process.env.ADMIN_PASSWORD) {
        return { email }
      }
      return null
    },
    cookieName: 'adminjs',
    cookiePassword: process.env.ADMIN_COOKIE_SECRET,
  },
  null,
  {
    resave: false,
    saveUninitialized: true,
    secret: process.env.ADMIN_COOKIE_SECRET,
  }
)

app.use(adminJs.options.rootPath, adminRouter)
app.use('/', exhibitsRoutes)

const PORT = 5000
app.listen(PORT, () => {
  console.log(`Server: http://localhost:${PORT}`)
  console.log(`Admin: http://localhost:${PORT}/admin`)
})
