import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import AdminJSExpress from '@adminjs/express'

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
const adminRouter = AdminJSExpress.buildRouter(adminJs)

app.use(adminJs.options.rootPath, adminRouter)
app.use('/', exhibitsRoutes)

const PORT = process.env.PORT || 5000
app.listen(PORT, () => {
  console.log(`Server: http://localhost:${PORT}`)
  console.log(`Admin: http://localhost:${PORT}/admin`)
})
