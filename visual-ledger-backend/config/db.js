import mongoose from 'mongoose'
import dotenv from 'dotenv'

dotenv.config()

const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/visual_ledger'

export default function connectDB(){
  mongoose.connect(uri, { autoIndex: true })
    .then(() => console.log('MongoDB connected'))
    .catch((e) => console.error('Mongo connect error', e))
}
