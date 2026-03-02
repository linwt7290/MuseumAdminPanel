import { cloudinary } from '../config/cloudinary.mjs'

// extracts the public_id from a Cloudinary URL so we can delete it
export function getPublicIdFromUrl(imageUrl) {
  if (!imageUrl) return null

  try {
    const regex = /\/upload\/(?:v\d+\/)?(.+)\.\w+$/
    const match = imageUrl.match(regex)
    return match ? match[1] : null
  } catch (error) {
    console.error('Error extracting public_id:', error)
    return null
  }
}

// deletes an image from Cloudinary using its URL
export async function deleteCloudinaryImage(imageUrl) {
  const publicId = getPublicIdFromUrl(imageUrl)

  if (!publicId) {
    console.log('No valid public_id found, skipping deletion')
    return
  }

  try {
    const result = await cloudinary.uploader.destroy(publicId)
    console.log('Cloudinary image deleted:', publicId, result)
    return result
  } catch (error) {
    console.error('Error deleting Cloudinary image:', error)
    throw error
  }
}
