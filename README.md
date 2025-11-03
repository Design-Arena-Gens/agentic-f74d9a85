# Projector — Project Management

A minimal project management web app built with Next.js 14 (App Router). Data persists in your browser via localStorage.

- Projects list and creation
- Kanban board: Backlog / In Progress / Done
- Add/remove tasks, drag-and-drop between columns
- Priority tags

## Development

```bash
npm install
npm run dev
```

## Build

```bash
npm run build && npm start
```

## Deploy (Vercel CLI)

The project includes `vercel` as a devDependency. You can run:

```bash
npx vercel deploy --prod
```
