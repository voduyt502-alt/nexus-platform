import Database from 'better-sqlite3'
import { mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const dataDirectory = resolve(here, '../data')
mkdirSync(dataDirectory, { recursive: true })

const database = new Database(resolve(dataDirectory, 'nexus.sqlite'))
database.pragma('journal_mode = WAL')
database.pragma('foreign_keys = ON')

database.exec(`
  CREATE TABLE IF NOT EXISTS tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 180),
    project TEXT NOT NULL DEFAULT 'NEXUS Platform',
    priority TEXT NOT NULL DEFAULT 'Medium'
      CHECK(priority IN ('High', 'Medium', 'Low')),
    status TEXT NOT NULL DEFAULT 'To do'
      CHECK(status IN ('To do', 'In progress', 'Done')),
    due TEXT NOT NULL DEFAULT 'No date',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )
`)

export default database
