import express from 'express'
import ingest from './routes/ingest.js'
import query from './routes/query.js'

const app = express()
app.use(express.json())

app.use('/ingest', ingest)
app.use('/query', query)

app.listen(3000, () => console.log('Backend running on port 3000'))
