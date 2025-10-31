import mongoose from 'mongoose'

const EventSchema = new mongoose.Schema({
  id: { type: String, unique: true },
  type: String,
  payload: mongoose.Schema.Types.Mixed,
  at: String,
})

export default mongoose.model('Event', EventSchema)
