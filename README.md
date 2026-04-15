"# Dean Remake

## Overview

This project is a university Dean portal remake that connects students and administrators through a modern web interface. It includes:

- A student dashboard for appointments, complaints, and direct chat with the Deans office.
- An admin dashboard for managing appointment requests and complaint cases.
- A backend API with authentication, MySQL storage, and notification support.
- An AI-powered chat endpoint that simulates conversations with a Dean using Cohere.

## What the project does

Students can:

- Log in and access their dashboard
- Submit appointments and view their status
- File complaints and track responses
- Chat with the Dean as a virtual support channel

Admins can:

- Log in to an admin-only interface
- View and update appointment requests
- Review and respond to complaints
- Manage user notifications and system activity

## Architecture

The repository is organized as a single project rooted in `dean/` with two main parts:

- `dean/src/`  React + Vite frontend
- `dean/backend/`  Express API server with MySQL database support

## Key technologies

- Frontend: React, Vite, Tailwind CSS, React Router
- Backend: Node.js, Express, MySQL (`mysql2`), JWT authentication
- AI chat: Cohere chat API
- Dev tools: ESLint, Prettier, concurrent process support

## Getting started

### Prerequisites

- Node.js (recommended v18+)
- npm
- MySQL database server

### Setup

1. Open a terminal in the `dean/` folder.
2. Install dependencies:

```bash
cd dean
npm install
```

3. Configure environment variables in `dean/backend/.env`.

Required values include:

- `DB_HOST`
- `DB_USER`
- `DB_PASS`
- `DB_NAME`
- `JWT_SECRET`
- `COHERE_API_KEY`
- `ADMIN_USERNAME`
- `ADMIN_PASSWORD`
- `FRONTEND_URL`

> Do not commit secret keys or passwords to source control.

4. Start the backend server:

```bash
npm run dev:backend
```

5. Start the frontend app:

```bash
npm run dev
```

6. In development, you can run both together using:

```bash
npm run dev:all
```

## Project structure

- `dean/src/`  React app source code
  - `pages/`  student and admin pages
  - `components/`  reusable UI components
  - `context/`  authentication context
  - `api/`  Axios API client
- `dean/backend/`  Express server and routes
  - `controllers/`  business logic handlers
  - `routes/`  API route definitions
  - `models/`  database models and connection
  - `middleware/`  auth protection middleware
  - `migrations/`  database schema updates

## Available scripts

From the `dean/` folder:

- `npm run dev`  run the frontend locally
- `npm run dev:backend`  run the backend server locally
- `npm run dev:all`  run both frontend and backend together
- `npm run build`  build the frontend for production
- `npm run lint`  run ESLint checks
- `npm run preview`  preview the production build

## Notes

- The chat feature is powered by Cohere and uses the `cohere-ai` package.
- Authentication is role-based for students and admins.
- The backend includes a health check at `/api/health`.

## Recommended next steps

- Secure environment variables in production
- Add a database migration or seed script for admin setup
- Add user registration and password recovery flows if needed
- Replace placeholder AI prompt text with institution-specific content
" 
