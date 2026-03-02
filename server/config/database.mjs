import mongoose from 'mongoose'

// connects to MongoDB using the URI from env
export async function connectDatabase(uri) {
  await mongoose.connect(uri)
  console.log('MongoDB connected')
}
