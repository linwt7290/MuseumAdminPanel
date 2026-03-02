import { cloudinary } from '../../config/cloudinary.mjs'
import { deleteCloudinaryImage } from '../../utils/cloudinaryHelper.mjs'
import exhibitsModel from '../../models/exhibitsModels.mjs'

// runs before an exhibit is saved during editing
// handles image reordering, deletions, new uploads, and marker replacement
export function createEditAction(vuforiaAPI) {
  return {
    before: async (req) => {
      const payload = req.payload

      // strip out stale field formats that may come from AdminJS
      Object.keys(payload).forEach(key => {
        if (key.startsWith('images.')) {
          delete payload[key]
        }
        if (key.startsWith('markerImageUrl')) {
          delete payload[key]
        }
      })

      const recordId = req.params.recordId
      const record = await exhibitsModel.findById(recordId)

      console.log('Edit Action Payload keys:', Object.keys(payload))

      // parse the image order and metadata sent from the frontend
      let imagesData = []
      if (payload.imagesData) {
        try {
          imagesData = JSON.parse(payload.imagesData)
          console.log('Parsed imagesData:', imagesData)
        } catch (e) {
          console.error('Failed to parse imagesData:', e)
        }
        delete payload.imagesData
      }

      const fileKeys = Object.keys(payload).filter((k) =>
        k.startsWith("uploadImages.")
      )

      // collect urls of images the user removed
      let deletedImageUrls = []
      if (payload.deletedImageUrls) {
        if (typeof payload.deletedImageUrls === 'string') {
          deletedImageUrls = payload.deletedImageUrls.split('|||').filter(url => url.trim())
        } else if (Array.isArray(payload.deletedImageUrls)) {
          deletedImageUrls = payload.deletedImageUrls
        }
      }
      delete payload.deletedImageUrls

      console.log('Deleted Image URLs:', deletedImageUrls)

      // delete removed images from Cloudinary
      for (const url of deletedImageUrls) {
        await deleteCloudinaryImage(url)
      }

      // rebuild the images array in order, uploading new ones along the way
      const images = []
      let newImageIndex = 0

      for (const imageData of imagesData) {
        if (imageData.isNew) {
          const fileKey = fileKeys[newImageIndex]
          if (fileKey && payload[fileKey]?.path) {
            try {
              const result = await cloudinary.uploader.upload(payload[fileKey].path)
              images.push(result.secure_url)
              console.log('Uploaded new image:', result.secure_url)
            } catch (error) {
              console.error('Failed to upload image:', error.message || error)
            }
          }
          newImageIndex++
        } else {
          if (imageData.url) {
            images.push(imageData.url)
            console.log('Kept existing image:', imageData.url)
          }
        }
      }

      // fallback if imagesData was not provided
      if (imagesData.length === 0) {
        const oldImages = record?.images || []
        for (const url of oldImages) {
          if (!deletedImageUrls.includes(url)) {
            images.push(url)
          }
        }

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

      payload.images = images

      // handle marker replacement if a new marker file was uploaded
      const markerKeys = Object.keys(payload).filter((k) =>
        k.startsWith("uploadMarker.")
      )

      const oldMarkerImage = record?.markerImageUrl
      const oldTargetId = record?.targetId

      if (markerKeys.length > 0) {
        const markerFile = payload[markerKeys[0]]
        if (markerFile?.path) {
          try {
            const markerResult = await cloudinary.uploader.upload(markerFile.path)
            payload.markerImageUrl = markerResult.secure_url

            if (oldMarkerImage) {
              await deleteCloudinaryImage(oldMarkerImage)
            }

            try {
              if (oldTargetId) {
                await vuforiaAPI.deleteTarget(oldTargetId)
              }

              const vuforiaResponse = await vuforiaAPI.uploadTarget(markerFile.path)
              payload.targetId = vuforiaResponse.targetId
            } catch (error) {
              console.error('Vuforia operation failed:', error.message || error)
              payload.targetId = `marker_${Date.now()}`
            }
          } catch (error) {
            console.error('Failed to upload marker to Cloudinary:', error.message || error)
            payload.markerImageUrl = oldMarkerImage
            payload.targetId = oldTargetId
          }
        }

        markerKeys.forEach(k => delete payload[k])
      } else {
        // no new marker uploaded, keep the existing one
        payload.markerImageUrl = oldMarkerImage
        payload.targetId = oldTargetId
      }

      return {
        ...req,
        payload
      }
    },

    // redirect to the show page after a successful edit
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
