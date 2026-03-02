import { cloudinary } from '../../config/cloudinary.mjs'
import { ValidationError } from 'adminjs'

// runs before a new exhibit is saved
// handles image uploads to Cloudinary and marker upload to both Cloudinary and Vuforia
export function createNewAction(vuforiaAPI) {
  return {
    before: async (req) => {
      const payload = req.payload

      console.log('New Action - Payload keys:', Object.keys(payload))
      console.log('New Action - imagesData:', payload.imagesData)

      // marker is required, throw early if missing
      const markerKeys = Object.keys(payload).filter((k) =>
        k.startsWith("uploadMarker.")
      )

      const hasMarker = markerKeys.length > 0 && payload[markerKeys[0]]?.path

      if (!hasMarker) {
        throw new ValidationError({
          'uploadMarker.0': {
            message: 'Marker image is required. Please upload a marker image.',
          }
        }, {
          message: 'Marker image is required. Please upload a marker image.'
        })
      }

      delete payload.markerImageUrl

      // parse the image order and metadata sent from the frontend
      let imagesData = []
      if (payload.imagesData) {
        try {
          imagesData = JSON.parse(payload.imagesData)
        } catch (e) {
          console.error('Failed to parse imagesData:', e)
        }
        delete payload.imagesData
      }

      const fileKeys = Object.keys(payload).filter((k) =>
        k.startsWith("uploadImages.")
      )

      // upload new images in order, keep existing urls as-is
      const images = []
      let newImageIndex = 0

      for (const imageData of imagesData) {
        if (imageData.isNew) {
          const fileKey = fileKeys[newImageIndex]
          if (fileKey && payload[fileKey]?.path) {
            try {
              const result = await cloudinary.uploader.upload(payload[fileKey].path)
              images.push(result.secure_url)
            } catch (error) {
              console.error('Failed to upload image:', error.message || error)
            }
          }
          newImageIndex++
        } else {
          if (imageData.url) {
            images.push(imageData.url)
          }
        }
      }

      // fallback if imagesData was not provided
      if (imagesData.length === 0 && fileKeys.length > 0) {
        for (const key of fileKeys) {
          const file = payload[key]
          if (file?.path) {
            try {
              const result = await cloudinary.uploader.upload(file.path)
              images.push(result.secure_url)
            } catch (error) {
              console.error('Failed to upload image:', error.message || error)
            }
          }
        }
      }

      fileKeys.forEach(key => delete payload[key])

      if (images.length > 0) {
        payload.images = images
      }

      // upload marker to Cloudinary then register it with Vuforia
      if (markerKeys.length > 0) {
        const markerFile = payload[markerKeys[0]]
        if (markerFile?.path) {
          try {
            const markerResult = await cloudinary.uploader.upload(markerFile.path)
            payload.markerImageUrl = markerResult.secure_url

            try {
              const vuforiaResponse = await vuforiaAPI.uploadTarget(markerFile.path)
              payload.targetId = vuforiaResponse.targetId
            } catch (error) {
              console.error('Failed to upload to Vuforia:', error.message || error)
              payload.targetId = `marker_${Date.now()}`
            }
          } catch (error) {
            console.error('Failed to upload marker to Cloudinary:', error.message || error)
          }
        }

        markerKeys.forEach(k => delete payload[k])
      }

      return {
        ...req,
        payload
      }
    },

    // redirect to the show page after successful creation
    after: async (response, _req, context) => {
      if (response.record && !response.record.errors?.length) {
        const recordId = response.record.id || response.record.params?._id
        if (recordId) {
          response.redirectUrl = context.h.recordActionUrl({
            resourceId: context.resource.id(),
            recordId,
            actionName: 'show'
          })
        }
      }
      return response
    },
  }
}
