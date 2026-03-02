import { v2 as cloudinary } from 'cloudinary'

// sets up Cloudinary with credentials from env
export function configureCloudinary({ cloud_name, api_key, api_secret }) {
  cloudinary.config({
    cloud_name,
    api_key,
    api_secret,
  })
  console.log('Cloudinary configured')
}

export { cloudinary }
