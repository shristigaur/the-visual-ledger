import jwt from 'jsonwebtoken'

export default function auth(req, res, next){
  const h = req.headers.authorization
  if (!h) return res.status(401).json({ error: 'missing auth' })
  const parts = h.split(' ')
  if (parts.length !== 2) return res.status(401).json({ error: 'invalid auth' })
  const token = parts[1]
  try{
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret')
    req.userId = decoded.id
    next()
  }catch(e){
    return res.status(401).json({ error: 'invalid token' })
  }
}
