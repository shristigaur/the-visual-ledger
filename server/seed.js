import mongoose from 'mongoose'
import dotenv from 'dotenv'
import User from './models/User.js'
import Post from './models/Post.js'
import Event from './models/Event.js'

dotenv.config()
const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/visual_ledger'

async function main(){
  await mongoose.connect(uri)
  console.log('connected')

  // sample users
  const users = [
    { id: 'alice', name: 'Alice', trust: 3 },
    { id: 'bob', name: 'Bob', trust: 2 },
  ]

  for (const u of users){
    await User.updateOne({ id: u.id }, { $set: u }, { upsert: true })
  }

  const now = new Date().toISOString()
  const posts = [
    {
      id: 'p1', title: 'Blue Wallet', type: 'Missing', status: 'Unverified', category: 'Wallet', area: 'Park Street', desc: 'Small blue leather wallet with a brass button.', images: [], location: { lat: 37.7749, lng: -122.4194 }, radiusMeters: 1609, sightings: [], testimonials: [], userId: 'alice', createdAt: now
    },
    {
      id: 'p2', title: 'Lost Keys - red fob', type: 'Found', status: 'Location-Verified', category: 'Keys', area: 'Downtown', desc: 'Set of keys with a red fob found near the library.', images: [], location: { lat: 37.7790, lng: -122.4150 }, radiusMeters: 500, sightings: [], testimonials: [], userId: 'bob', createdAt: now
    }
  ]

  for (const p of posts){
    await Post.updateOne({ id: p.id }, { $set: p }, { upsert: true })
  }

  await Event.create({ id: 'e1', type: 'seed', payload: { msg: 'seed run' }, at: new Date().toISOString() })

  console.log('seed complete')
  process.exit(0)
}

main().catch(err => { console.error(err); process.exit(1) })
