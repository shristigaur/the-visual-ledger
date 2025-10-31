import mongoose from 'mongoose'

const SightingSchema = new mongoose.Schema({
  id: String, note: String, loc: { lat: Number, lng: Number }, createdAt: String, reporter: String
}, { _id: false })

const TestimonialSchema = new mongoose.Schema({ id: String, text: String, createdAt: String, by: String }, { _id: false })

const PostSchema = new mongoose.Schema({
  id: { type: String, unique: true },
  title: String,
  type: String,
  status: String,
  category: String,
  area: String,
  desc: String,
  images: [String],
  location: { lat: Number, lng: Number },
  radiusMeters: Number,
  sightings: [SightingSchema],
  testimonials: [TestimonialSchema],
  userId: String,
  createdAt: String,
})

export default mongoose.model('Post', PostSchema)
