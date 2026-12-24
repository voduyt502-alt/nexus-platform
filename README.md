# NEXUS — Intelligent Digital Platform

NEXUS is a full-stack workspace project in development. The goal is to bring project management, AI-assisted workflows, automation, and analytics into one coherent product.

## Current status

**Version 0.1.0 — Frontend foundation**

Implemented in this first milestone:
- Responsive dark workspace dashboard.
- Sidebar navigation shell and workspace layout.
- Task creation, status cycling, filtering, search, and deletion.
- Local persistence for tasks with browser Local Storage.
- Dynamic date and time-based greeting.
- Dashboard metric cards, activity chart, and focus-goal components.
- AI assistant preview interface, clearly marked as not yet connected to an AI model.

Some dashboard metrics and chart values are currently sample UI data. They are not presented as live analytics yet.

## Planned roadmap

1. **Workspace foundation** — responsive layout, navigation, reusable UI components.
2. **Project and task management** — projects, tasks, statuses, priorities, due dates.
3. **Backend and database** — Node.js, Express, SQLite, REST API.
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
- Local Storage (current frontend prototype)

Planned backend: Node.js, Express, SQLite, and a real AI provider integration.

## Run locally

Requirements: Node.js 18 or newer.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite.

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

This repository is an actively developed portfolio project. The current release is a frontend prototype: it does not yet include a backend, real authentication, a production database, or a connected AI model. The assistant panel is a UI preview, and some analytics are sample values. These will be implemented in later milestones.

## Author

Louis Vo — [GitHub](https://github.com/voduyt502-alt)
