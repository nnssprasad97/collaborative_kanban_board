# Real-Time Collaborative Kanban Board

This project is a real-time, multi-user Kanban board built with Next.js, WebSockets (Socket.IO), PostgreSQL, and Drizzle ORM.
It features optimistic UI updates, fractional indexing for efficient reordering, and a complete Docker setup for easy execution.

## Technologies Used

- **Frontend**: Next.js (App Router), React, Tailwind CSS, `dnd-kit` (for drag and drop), Zustand (for state management)
- **Backend**: Next.js API Routes, custom HTTP server running `socket.io`
- **Database**: PostgreSQL with Drizzle ORM
- **Infrastructure**: Docker and Docker Compose

## Prerequisites

- Docker and Docker Compose installed on your machine.

## Setup and Running Locally

1. **Clone the repository** (if applicable).
2. **Copy environment variables**:
   ```bash
   cp .env.example .env
   ```
3. **Run with Docker Compose**:
   ```bash
   docker-compose up -d --build
   ```
   This will start both the PostgreSQL database (and seed it) and the Next.js application.
4. **Access the Application**:
   Open [http://localhost:3000](http://localhost:3000) in your browser.
   To see real-time updates in action, open the same URL in two different browser windows side-by-side and drag cards between columns.

## Database Migrations & Seeding

The `docker-compose.yml` is configured to mount the `seeds/` directory into the Postgres container's initialization folder, so tables are created and seeded automatically on first start.
If you need to make schema changes, you can use `drizzle-kit`:
```bash
npm run drizzle:generate
npm run drizzle:push
```

## Architecture Notes

- **Fractional Indexing**: Cards use a `position` (REAL) column to represent their order. When a card is moved between two others, its new position is calculated as the midpoint between the two adjacent cards, minimizing database writes.
- **Custom Server**: Because this application requires robust WebSockets, a custom `server.js` (compiled from `server.ts`) wraps Next.js and integrates Socket.IO, rather than relying solely on serverless API routes.
- **Optimistic Updates**: Using Zustand, the UI updates instantly when a card is moved. If the server request fails, the client rolls back by refetching the board state.
