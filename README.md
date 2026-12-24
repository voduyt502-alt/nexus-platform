# NEXUS — Intelligent Digital Platform

NEXUS is a full-stack workspace project in development. The goal is to bring project management, AI-assisted workflows, automation, and analytics into one coherent product.

## Current status

**Version 0.2.0 — Frontend foundation + REST API backend**

Implemented in this first milestone:
- Responsive dark workspace dashboard.
- Sidebar navigation shell and workspace layout.
- Task creation, status cycling, filtering, search, and deletion.
- Local persistence for the current frontend prototype with browser Local Storage.\n- Express REST API for task listing, creation, updates, and deletion.\n- SQLite database with constraints and parameterized SQL queries.\n- Request validation and consistent JSON error responses.
- Dynamic date and time-based greeting.
- Dashboard metric cards, activity chart, and focus-goal components.
- AI assistant preview interface, clearly marked as not yet connected to an AI model.

Some dashboard metrics and chart values are currently sample UI data. They are not presented as live analytics yet.

## Planned roadmap

1. **Workspace foundation** — responsive layout, navigation, reusable UI components.
2. **Project and task management** — projects, tasks, statuses, priorities, due dates.
3. **Backend and database** — initial Node.js, Express, SQLite task API is implemented; connect the React interface and add tests next.
4. **Authentication and permissions** — secure sign-up/sign-in and user roles.
5. **AI assistant** — connect a real model for summarization, Q&A, and code explanations.
6. **Automation** — configurable rules and workflow execution.
7. **Analytics** — metrics computed from real application data.
8. **Testing and deployment** — validation, error handling, and production hosting.

## Tech stack

- React
- TypeScript
- Vite
- CSS
- Lucide icons
- Local Storage (current frontend task UI)\n- Node.js + Express (REST API)\n- SQLite + better-sqlite3 (persistent task storage)

Planned next: connect the React task interface to the API, then add authentication and user-scoped data. A real AI provider integration remains a later milestone.

## Run locally

Requirements: Node.js 18 or newer.

```bash
npm install
npm run dev
```

In a second terminal, start the API with `npm run server`. The frontend runs at the Vite URL and proxies `/api` requests to `http://localhost:3001`.\n\nThe API health endpoint is `http://localhost:3001/api/health`; task endpoints are `GET/POST /api/tasks`, `PATCH /api/tasks/:id`, and `DELETE /api/tasks/:id`.

To create a production build:

```bash
npm run build
npm run preview
```

## Project structure

```text
nexus-platform/
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
└── src/
    ├── App.tsx
    ├── main.tsx
    └── styles.css
```

## Important notes

This repository is an actively developed portfolio project. The task REST API and local SQLite persistence are implemented, but the React task interface has not yet been connected to the API. Authentication, user-scoped permissions, a connected AI model, and live analytics are not implemented yet. The assistant panel is a UI preview, and some dashboard metrics are sample values.

## Author

Louis Vo — [GitHub](https://github.com/voduyt502-alt)
