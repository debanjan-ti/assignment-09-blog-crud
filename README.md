# Assignment 9 — Blog Application (CRUD)

An editorial blog platform (*Margin & Field*) supporting full **CRUD** operations with **Axios** and **JSON Server** (`db.json`), rich media posts, keyword search, and a strict **1,000-word limit**.

## Live Demo
- **Frontend Deployment:** https://debanjan-ti.github.io/assignment-09-blog-crud/
- **Repository:** https://github.com/debanjan-ti/assignment-09-blog-crud

> [!NOTE]
> JSON Server runs locally on `http://localhost:3001`. The GitHub Pages deployment serves the frontend UI and demonstrates the API error/retry handling when no local mock server is running.

## Features
- Full CRUD via **Axios** (`GET`, `POST`, `PUT`, `DELETE`) backed by `db.json` (`blogs` collection)
- Supports **text, images, and videos** (YouTube URLs auto-embed via `<iframe>`, direct `.mp4`/`.webm` via `<video>`)
- Real-time **1,000-word content limit** with progress bar and validation blocking over-limit publishing
- Keyword search (`/blogs?q=keyword`) and category filtering (`Travel`, `Tech`, `Lifestyle`)
- Loading spinner, API error banner with **Retry**, and empty-state messaging
- 5 seeded sample articles with local SVG editorial banners (`public/images/`)

## Tech Stack
- React 18
- Axios
- JSON Server (`^0.17.4`)
- Vite 6

## Run Locally
Start both JSON Server (`:3001`) and Vite together:
```bash
npm install
npm run dev:all
```

Or run them in separate terminals:
```bash
npm run server   # JSON Server on http://localhost:3001
npm run dev      # Vite frontend
```
