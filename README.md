# SimpleFlow

A minimal workflow automation web app inspired by n8n. Built with Next.js, Prisma, NextAuth, and Tailwind CSS.

## Features
- Google OAuth and email/password authentication via NextAuth.
- Dashboard to create, view, edit, and run personal workflows.
- Visual workflow editor with draggable nodes and simple SVG connections.
- Built-in node types: Webhook Trigger, HTTP Request, Delay, and Logger.
- Server-side workflow execution with sequential traversal.
- Prisma schema and seed script for PostgreSQL.

## Getting Started
1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure environment variables in `.env`:
   ```env
   DATABASE_URL=postgresql://USER:PASSWORD@HOST:PORT/DB
   NEXTAUTH_SECRET=your-secret
   NEXTAUTH_URL=http://localhost:3000
   GOOGLE_CLIENT_ID=your-google-client-id
   GOOGLE_CLIENT_SECRET=your-google-client-secret
   ```
3. Apply Prisma schema and seed sample data:
   ```bash
   npx prisma migrate dev
   npm run prisma:seed
   ```
4. Run the dev server:
   ```bash
   npm run dev
   ```

Default seed user: `demo@simpleflow.dev` with password `password123`.
