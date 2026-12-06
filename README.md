# Budget Planner

Clean, aesthetic budget planner to log and track expenses by category and month.

## Features

- **Auth** – Sign up, log in, log out (Supabase Auth)
- **Categories** – Add, edit, delete categories (e.g. Food, School) with optional color and icon
- **Expenses** – Log expenses (description, amount, date, category); view by month/year (as well as by statement timeline); edit and delete
- **Dashboard** – Month/year selector, total spent, breakdown by category, list of expenses
- **Persistence** – Data stored in Supabase so you can log in from any device and continue

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Supabase

1. Create a project at [supabase.com](https://supabase.com).
2. In the SQL Editor, run the schema in `supabase/schema.sql` (creates `categories` and `expenses` tables, RLS, indexes).
3. In Authentication → Providers, enable **Email**.
4. In Project Settings → API, copy the **Project URL** and **anon public** key.

### 3. Environment

Copy the example env and add your Supabase keys:

```bash
cp .env.example .env
```

Edit `.env`:

```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

### 4. Run the app

```bash
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

## Stack

- React 19 + TypeScript + Vite
- Tailwind CSS v4 (lofi/kawaii theme)
- React Router, TanStack Query
- Supabase (Auth + PostgreSQL)
