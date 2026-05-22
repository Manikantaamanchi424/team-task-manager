# TaskSpace 🪐

TaskSpace is a modern, full-stack **Team Task Manager** built with Node.js/Express, Sequelize, and React. It features robust role-based access control (Admin/Member), project workspaces, interactive Kanban board tracking, and a premium glassmorphic dark-theme dashboard.

## 🚀 Key Features

*   **Secure Authentication**: Role-based signup (Admin/Member) and secure JWT authentication.
*   **Analytics Dashboard**: Visual analytics indicating project progress percentages, active vs. completed tasks, and an immediate **Overdue Tasks Banner** for critical attention.
*   **Project & Workspace Management**: Admins can create project boards, add/remove system users to projects, and delete workspaces. Members only see boards they have been added to.
*   **Role-Based Kanban Boards**: 
    *   **Admins** have full control: they can create tasks, edit all task fields (title, desc, priority, due date, assignee), assign tasks to project members, drag/toggle status, and delete tasks.
    *   **Members** can see team lists and tasks inside projects they belong to, and **can update the status** (Todo -> In Progress -> Completed) of tasks assigned directly to them.
*   **Smart Database Switching**: Out-of-the-box local development using zero-configuration **SQLite**, automatically switching to **PostgreSQL** in production (via environment variables).

---

## 🛠️ Tech Stack

*   **Frontend**: React (Vite) + Vanilla CSS (Custom Design System featuring HSL variables, glassmorphism, responsive flex layouts)
*   **Backend**: Node.js, Express, Sequelize ORM
*   **Databases**: SQLite (local dev), PostgreSQL (production/Railway)
*   **Libraries**: Lucide React (vector icons), bcryptjs (secure password hashing), jsonwebtoken (JWT session management)

---

## 💻 Local Installation & Setup

Ensure you have [Node.js](https://nodejs.org/) installed.

### 1. Install Dependencies
Install all backend and frontend dependencies in one command from the project root:
```bash
npm run install:all
```

### 2. Seed the Database
Initialize and seed the SQLite database with testing accounts, dummy projects, and tasks:
```bash
npm run db:seed
```

### 3. Run the Development Servers
Start both the Express API server (port 5000) and the Vite frontend (port 5173) concurrently:
```bash
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## 🔑 Demo Credentials

Test the role-based views instantly using these pre-seeded accounts:

*   **Admin View**:
    *   **Email**: `admin@example.com`
    *   **Password**: `admin123`
*   **Member View**:
    *   **Email**: `member@example.com`
    *   **Password**: `member123`
*   **Alternative Member**:
    *   **Email**: `alice@example.com`
    *   **Password**: `alice123`

*Note: You can also register a new account on the signup tab and choose the role to test other flows.*

---

## 🌐 Railway Deployment Guide

This app is structured to be deployed as a **single service** on Railway, where the Express server builds and serves the static React frontend. This eliminates CORS issues and reduces database connection overhead.

### Steps to Deploy:

1.  **Initialize Git Repository**:
    ```bash
    git init
    git add .
    git commit -m "initial commit"
    ```
2.  **Create a New Project on Railway**:
    *   Choose **Deploy from GitHub repo**.
    *   Under the same Railway project, click **New** -> **Database** -> **Add PostgreSQL**.
3.  **Configure Environment Variables** in the Node service settings panel:
    *   `DATABASE_URL`: `${{ Postgres.DATABASE_URL }}` (Railway will link this automatically)
    *   `NODE_ENV`: `production`
    *   `JWT_SECRET`: A secure random string (e.g. `somesecretkeyhere`)
    *   `PORT`: `5000` (Railway overrides this automatically, but set as fallback)
4.  **Automatic Build Scripts**:
    Railway will automatically detect the root `package.json`. The start command should be set to:
    ```bash
    npm run build && npm start
    ```
    This triggers Vite compilation and outputs static assets into `client/dist`, which Express will then serve.
