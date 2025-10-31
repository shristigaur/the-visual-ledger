import mongoose from 'mongoose'

const UserSchema = new mongoose.Schema({
  id: { type: String, unique: true },
  name: String,
  trust: Number,
})

export default mongoose.model('User', UserSchema)
