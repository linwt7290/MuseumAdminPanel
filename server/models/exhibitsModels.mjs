import mongoose from 'mongoose'

const ExhibitsSchema = new mongoose.Schema({
  title: { type: String, required: true, unique: true },
  introduction: String,

  // array of Cloudinary image URLs
  images: [String],

  // Vuforia target id returned when the marker was uploaded
  targetId: String,

  // Cloudinary URL of the marker image
  markerImageUrl: String,
}, {
  // auto-manages createdAt and updatedAt
  timestamps: true
})

const exhibitsModel = mongoose.model('Exhibit', ExhibitsSchema)

export default exhibitsModel
