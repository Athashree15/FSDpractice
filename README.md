# 🌸 Sakura Movies Fullstack App

Stack:
- **Frontend:** React + Vite + TailwindCSS (Sakura pink theme)
- **Backend:** Node.js + Express.js + MySQL
- **Extras:** JWT authentication, poster image fetch via OMDb API, Nodemon

## 1. MySQL Setup

1. Start MySQL.
2. In a MySQL client (CLI / Workbench), run:

```sql
SOURCE backend/sql/init.sql;
```

This creates the database `movies_db`, the `movies` table, and some sample data.

If your MySQL root password is `root`, use:

```bash
mysql -u root -p
# (enter: root)
```

## 2. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
```

Then edit `.env` if needed:

- `DB_USER`, `DB_PASSWORD` (for you it might be root / root)
- `OMDB_API_KEY` (sign up at https://www.omdbapi.com/ and paste your key)

Run in dev mode (with Nodemon):

```bash
npm run dev
```

The API will be available at: `http://localhost:3000`

### Main endpoints

- `GET /movies` – list all movies
- `POST /movies` – add new movie (JWT required)
- `PUT /movies/:id` – update movie (JWT required)
- `DELETE /movies/:id` – delete movie (JWT required)
- `POST /auth/login` – get JWT token
- `GET /movies/search-image?title=Your+Title` – fetch poster via OMDb

Default admin credentials (can be changed in `.env`):

- **username:** `admin`
- **password:** `password123`

## 3. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Open: `http://localhost:5173`

Features:
- See movie list (public)
- Login as admin to add, edit, or delete movies
- Fetch poster via API button (uses backend `/movies/search-image`)
- Sakura pink styled UI using TailwindCSS

Enjoy your movie catalog in full sakura bloom 🌸
