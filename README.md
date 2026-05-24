# Daily Dashboard — Silver Edition

A premium productivity dashboard inspired by the lack of simple tools needed to manage daily tasks. Built with Next.js, React, Tailwind CSS, and shadcn/ui.

## Features

- **Daily view** — Tasks, habits, schedule, notes, animated progress ring
- **Weekly planner** — Add tasks per weekday; syncs to daily view on that day
- **Editable schedule** — Add, edit, delete appointments with time picker
- **Monthly calendar** — Modal with day selection, events/tasks per date
- **AI Assistant** — Ask about today’s plan, monthly calendar, missed tasks, habits (needs `OPENAI_API_KEY`)
- **Auto-save** — Every section saves instantly (tasks, habits, weekly, calendar, schedule, notes)
- **localStorage** — Works on deploy (same browser/device)
- **Optional cloud sync** — Upstash Redis for cross-device backup (see `.env.example`)

## Getting Started

```bash
npm install
npm run dev
```

Open https://daily-dashboard-ashy.vercel.app

## Navigation

- **Daily / Weekly** — Toggle in the top navigation bar
- **Calendar icon** — Opens the monthly calendar modal

## Stack

- Next.js 16 · React 19 · Tailwind CSS v4
- shadcn/ui · Lucide React · Radix UI
