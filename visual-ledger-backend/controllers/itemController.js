import Item from '../models/Item.js'

export async function listItems(req, res, next){
  try{
    const items = await Item.find().sort({ createdAt: -1 }).lean()
    // normalize image filenames to absolute URLs for frontend
    const base = `${req.protocol}://${req.get('host')}`
    const normalized = items.map(it => {
      if (Array.isArray(it.images)) {
        it.images = it.images.map(img => {
          if (!img) return img
          if (typeof img === 'string' && img.startsWith('http')) return img
          // if the stored value already looks like a path (/uploads/...), prepend host
          if (typeof img === 'string' && img.startsWith('/uploads')) return `${base}${img}`
          // otherwise assume it's a filename stored in DB and build the uploads path
          return `${base}/uploads/images/${img}`
        })
      }
      return it
    })
    res.json(normalized)
  }catch(err){next(err)}
}

export async function getItem(req, res, next){
  try{
    const it = await Item.findById(req.params.id).lean()
    if (!it) return res.status(404).json({ error: 'not found' })
    res.json(it)
  }catch(err){next(err)}
}

export async function createItem(req, res, next){
  try{
    const payload = { ...req.body }
    // if images are provided as URLs from frontend, keep them; if filenames, store filenames
    if (Array.isArray(payload.images)) {
      // strip any leading /uploads/images/ when storing, store raw filename
      payload.images = payload.images.map(img => (typeof img === 'string' ? img.replace(/^\/uploads\/images\//, '') : img))
    }
    const doc = await Item.create(payload)
    res.status(201).json(doc)
  }catch(err){next(err)}
}

export async function updateItem(req, res, next){
  try{
    const upd = await Item.findByIdAndUpdate(req.params.id, { $set: req.body }, { new: true }).lean()
    res.json(upd)
  }catch(err){next(err)}
}

export async function deleteItem(req, res, next){
  try{
    await Item.findByIdAndDelete(req.params.id)
    res.json({ ok: true })
  }catch(err){next(err)}
}
