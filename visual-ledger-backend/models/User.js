import mongoose from 'mongoose'

const UserSchema = new mongoose.Schema({
  username: { type: String, unique: true, required: true },
  passwordHash: String,
  name: String,
  trust: { type: Number, default: 1 }
}, { timestamps: true })

export default mongoose.model('User', UserSchema)
