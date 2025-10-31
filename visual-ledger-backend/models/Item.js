import mongoose from 'mongoose'

const SightingSchema = new mongoose.Schema({ note: String, loc: { lat: Number, lng: Number }, reporter: String, createdAt: String }, { _id: false })
const TestimonialSchema = new mongoose.Schema({ text: String, by: String, createdAt: String }, { _id: false })

const ItemSchema = new mongoose.Schema({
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
}, { timestamps: true })

export default mongoose.model('Item', ItemSchema)
