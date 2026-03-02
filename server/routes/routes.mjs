import express from 'express'
import {
  getExhibit,
  checkExhibit,
  getMarkerRating,
} from '../controllers/exhibitsControllers.mjs'

const router = express.Router()

router.get('/get', getExhibit)
router.get('/check', checkExhibit)
router.get('/marker-rating', getMarkerRating)

export default router
