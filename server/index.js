import express from 'express'
import cors from 'cors'
import database from './database.js'

const app = express()
const PORT = Number(process.env.PORT) || 3001
const allowedOrigins = (process.env.CLIENT_ORIGIN || 'http://localhost:5173').split(',')

app.use(cors({ origin: allowedOrigins }))
app.use(express.json({ limit: '100kb' }))

const allowedStatuses = ['To do', 'In progress', 'Done']
const allowedPriorities = ['High', 'Medium', 'Low']

const listTasks = database.prepare(
  'SELECT id, title, project, priority, status, due, created_at AS createdAt FROM tasks ORDER BY id DESC'
)
const findTask = database.prepare(
  'SELECT id, title, project, priority, status, due, created_at AS createdAt FROM tasks WHERE id = ?'
)
const insertTask = database.prepare(
  'INSERT INTO tasks (title, project, priority, status, due) VALUES (?, ?, ?, ?, ?)'
)
const updateTask = database.prepare(
  'UPDATE tasks SET title = ?, project = ?, priority = ?, status = ?, due = ? WHERE id = ?'
)
const deleteTask = database.prepare('DELETE FROM tasks WHERE id = ?')

app.get('/api/health', (_request, response) => {
  response.json({ status: 'ok', service: 'nexus-api' })
})

app.get('/api/tasks', (_request, response) => {
  response.json({ data: listTasks.all() })
})

app.post('/api/tasks', (request, response) => {
  const { title, project, priority, due } = request.body ?? {}
  if (typeof title !== 'string' || !title.trim() || title.trim().length > 180) {
    return response.status(400).json({ error: 'Task title must contain 1–180 characters.' })
  }
  if (project !== undefined && (typeof project !== 'string' || project.length > 100)) {
    return response.status(400).json({ error: 'Project must be 100 characters or fewer.' })
  }
  if (priority !== undefined && !allowedPriorities.includes(priority)) {
    return response.status(400).json({ error: 'Priority must be High, Medium, or Low.' })
  }

  const result = insertTask.run(
    title.trim(),
    typeof project === 'string' && project.trim() ? project.trim() : 'NEXUS Platform',
    priority ?? 'Medium',
    'To do',
    typeof due === 'string' && due.trim() ? due.trim().slice(0, 40) : 'No date',
  )
  return response.status(201).json({ data: findTask.get(result.lastInsertRowid) })
})

app.patch('/api/tasks/:id', (request, response) => {
  const id = Number(request.params.id)
  if (!Number.isSafeInteger(id) || id < 1) {
    return response.status(400).json({ error: 'Invalid task ID.' })
  }

  const current = findTask.get(id)
  if (!current) return response.status(404).json({ error: 'Task not found.' })

  const body = request.body ?? {}
  const title = body.title === undefined ? current.title : body.title
  const project = body.project === undefined ? current.project : body.project
  const priority = body.priority === undefined ? current.priority : body.priority
  const status = body.status === undefined ? current.status : body.status
  const due = body.due === undefined ? current.due : body.due

  if (typeof title !== 'string' || !title.trim() || title.trim().length > 180) {
    return response.status(400).json({ error: 'Task title must contain 1–180 characters.' })
  }
  if (typeof project !== 'string' || project.length > 100) {
    return response.status(400).json({ error: 'Invalid project name.' })
  }
  if (!allowedPriorities.includes(priority)) {
    return response.status(400).json({ error: 'Invalid priority.' })
  }
  if (!allowedStatuses.includes(status)) {
    return response.status(400).json({ error: 'Invalid status.' })
  }
  if (typeof due !== 'string' || due.length > 40) {
    return response.status(400).json({ error: 'Invalid due date.' })
  }

  updateTask.run(title.trim(), project.trim(), priority, status, due, id)
  return response.json({ data: findTask.get(id) })
})

app.delete('/api/tasks/:id', (request, response) => {
  const id = Number(request.params.id)
  if (!Number.isSafeInteger(id) || id < 1) {
    return response.status(400).json({ error: 'Invalid task ID.' })
  }
  const result = deleteTask.run(id)
  if (result.changes === 0) return response.status(404).json({ error: 'Task not found.' })
  return response.status(204).end()
})

app.use((error, _request, response, _next) => {
  console.error(error)
  response.status(500).json({ error: 'Unexpected server error.' })
})

app.listen(PORT, () => {
  console.log(`NEXUS API listening at http://localhost:${PORT}`)
})
