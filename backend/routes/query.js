import { Router } from 'express'
const router = Router()

router.post('/', async (req, res) => {
  const { url, title } = req.body
  console.log(`[QUERY] ${url} | ${title}`)
  res.json({
    hint: 'This is a placeholder hint for: ' + title,
    autofill: {
      fieldId: 'email',
      fieldName: 'email',
      value: 'test@placeholder.com'
    }
  })
})

export default router
