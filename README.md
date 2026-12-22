# Assignment 9 — Blog Application (CRUD)

An editorial blog platform (*Margin & Field*) supporting full **CRUD** operations with **Axios** and **JSON Server** (`db.json`), rich media posts, keyword search, and a strict **1,000-word limit**.

## Live Demo
- **Full Live Deployment:** https://debanjan-ti.github.io/assignment-09-blog-crud/
- **Repository:** https://github.com/debanjan-ti/assignment-09-blog-crud

> [!NOTE]
> - **Locally (`localhost`):** Uses real **Axios + JSON Server** (`http://localhost:3001/blogs` backed by `db.json`).
> - **On GitHub Pages:** Automatically falls back to a browser-persisted store (`localStorage`) seeded directly from `db.json`, so **Add, Edit, Delete, View, and Search** all work fully live without a local server.
> - **Custom hosted backend:** Set `VITE_API_BASE_URL=https://your-json-server-host` to point any deployed build at a remote JSON Server.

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
