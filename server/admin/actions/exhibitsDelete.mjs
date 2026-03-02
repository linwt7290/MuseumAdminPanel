import { deleteCloudinaryImage } from '../../utils/cloudinaryHelper.mjs'
import exhibitsModel from '../../models/exhibitsModels.mjs'

// runs before a single exhibit is deleted
// removes all its images from Cloudinary and the marker from Vuforia
export function createDeleteAction(vuforiaAPI) {
  return {
    before: async (req) => {
      // GET is just loading the confirmation page, skip cleanup
      if (req.method === 'get') return req

      const recordId = req.params.recordId
      const record = await exhibitsModel.findById(recordId)

      const urls = record?.images || []

      for (const url of urls) {
        if (typeof url === 'string' && url) {
          await deleteCloudinaryImage(url)
        }
      }

      const markerImageUrl = record?.markerImageUrl
      const targetId = record?.targetId

      if (markerImageUrl) {
        await deleteCloudinaryImage(markerImageUrl)
      }

      if (targetId) {
        try {
          await vuforiaAPI.deleteTarget(targetId)
        } catch (error) {
          console.error('Failed to delete marker from Vuforia:', error)
        }
      }

      return req
    },
  }
}

// same as above but handles multiple records at once
export function createBulkDeleteAction(vuforiaAPI) {
  return {
    before: async (req) => {
      // GET is just loading the confirmation page, skip cleanup
      if (req.method === 'get') return req

      const recordIdsString = req.query.recordIds || ''
      const recordIds = recordIdsString.split(',').filter(id => id.trim())

      for (const recordId of recordIds) {
        const dbRecord = await exhibitsModel.findById(recordId.trim())

        if (!dbRecord) {
          console.warn('Record not found:', recordId)
          continue
        }

        const urls = dbRecord.images || []
        for (const url of urls) {
          if (typeof url === 'string' && url) {
            await deleteCloudinaryImage(url)
          }
        }

        const markerImageUrl = dbRecord.markerImageUrl
        if (markerImageUrl && typeof markerImageUrl === 'string') {
          await deleteCloudinaryImage(markerImageUrl)
        }

        const targetId = dbRecord.targetId
        if (targetId) {
          try {
            await vuforiaAPI.deleteTarget(targetId)
          } catch (error) {
            console.error('Failed to delete marker from Vuforia:', error)
          }
        }
      }

      return req
    },
  }
}
