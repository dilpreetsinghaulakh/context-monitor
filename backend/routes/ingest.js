import { Router } from 'express'
const router = Router()

router.post('/', async (req, res) => {
  const { type, data, url, title, ts } = req.body
  console.log(`[${type}] ${url} | ${title}`)
  console.log('data:', data)
  switch (type) {
    case 'PAGE_LOAD':
      console.log('[PAGE_LOAD]')
      break
    case 'PAGE_MUTATION':
      console.log('[PAGE_MUTATION]')
      break
    case 'CLICK':
      console.log('[CLICK]')
      break
    case 'FIELD_FOCUS':
      console.log('[FIELD_FOCUS]')
      break
    case 'NAVIGATION':
      console.log('[NAVIGATION]')
      break
    default:
      console.log('[UNKNOWN]', type)
      break
  }
  res.json({ ok: true, received: type })
})

export default router
