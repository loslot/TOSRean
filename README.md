# TOSRean

A website for learning to code, in Khmer and English. The backend is a Laravel 12 REST API and the frontend is a Next.js website.

The project is only a structure for now: every API route answers `501 Not implemented`.

On Windows, follow [Set up on Windows](#set-up-on-windows) instead of the next two sections.

## Run the backend

You need PHP 8.2 or newer, Composer and MySQL (XAMPP has PHP and MySQL). Create an empty MySQL database called `tosrean`, then:

```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate
php artisan serve
```

The API runs at `http://localhost:8000/api/v1`. Put your own `GEMINI_API_KEY` and `YOUTUBE_API_KEY` in `backend/.env`.

## Run the frontend

```bash
cd frontend
npm install
cp .env.example .env.local
npm run dev
```

The website runs at `http://localhost:3000`.





## Set up on Windows

Use PowerShell for these steps. The project folder can be anywhere; it does not have to be in `C:\xampp\htdocs`.

### 1. Install the tools

- [XAMPP](https://www.apachefriends.org/download.html) with PHP 8.2 or newer (gives you PHP and MySQL)
- [Composer](https://getcomposer.org/download/): when the installer asks for PHP, choose `C:\xampp\php\php.exe`
- [Node.js](https://nodejs.org/) LTS, version 22.13 or newer
- [Git](https://git-scm.com/download/win)

### 2. Configure PHP

1. Add `C:\xampp\php` to your PATH: search for "Edit the system environment variables" in the Start menu, then **Environment Variables** > **Path** > **Edit** > **New**.
2. Open `C:\xampp\php\php.ini` and make sure these lines have no `;` in front:

   ```ini
   extension=fileinfo
   extension=mbstring
   extension=openssl
   extension=pdo_mysql
   extension=zip
   ```

3. Open a new PowerShell window and check that each command prints a version:

   ```powershell
   php -v
   composer -V
   node -v
   ```

### 3. Create the database

Start **MySQL** in the XAMPP Control Panel, then run:

```powershell
C:\xampp\mysql\bin\mysql.exe -u root -e "CREATE DATABASE tosrean CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
```

You can also start **Apache** and create it at `http://localhost/phpmyadmin`.

### 4. Run the backend

```powershell
cd backend
composer install
Copy-Item .env.example .env
php artisan key:generate
php artisan migrate
php artisan serve
```

The database settings in `.env.example` match a default XAMPP install (user `root`, no password, port 3306). If yours are different, change the `DB_` lines in `backend\.env` before you run `php artisan migrate`. Put your API keys in the same file.

### 5. Run the frontend

Open a second PowerShell window in the project folder:

```powershell
cd frontend
npm install
Copy-Item .env.example .env.local
npm run dev
```

Open `http://localhost:3000`. Use `localhost`, not `127.0.0.1`, because the login cookies are set for `localhost`.

### Common problems on Windows

| Problem | Fix |
|---|---|
| `php` is not recognized | Add `C:\xampp\php` to PATH, then open a new PowerShell window. |
| `could not find driver` | Enable `extension=pdo_mysql` in `php.ini`. |
| `npm.ps1 cannot be loaded because running scripts is disabled` | Run `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`, or use Command Prompt. |
| MySQL does not start in XAMPP | Another program may be using port 3306. Stop it, or change the port in XAMPP's `my.ini` and `DB_PORT` in `backend\.env`. |
| Port 8000 is already in use | Run `php artisan serve --port=8001` and set `NEXT_PUBLIC_API_URL=http://localhost:8001` in `frontend\.env.local`. |
| `composer run dev` stops with a `pcntl` error | Laravel Pail does not work on Windows. Use `php artisan serve` instead. |

## Folder rules

- Backend code for a feature goes in `backend/app/Features/<Feature>/`. Its routes go in that folder's `routes.php`, and its tests go in `backend/tests/Feature/<Feature>/`.
- `backend/app/Models`, `Enums` and `Http/Middleware` are shared by all features.
- Frontend code for a feature goes in `frontend/src/features/<feature>/`.
- `frontend/src/app/` is for URLs only. A `page.tsx` imports its page component and returns it.
- Import only from `@/features/<feature>`, never from a file inside it.
- Translations go in `frontend/src/messages/km/<feature>.json` and `en/<feature>.json`. Shared text goes in `common.json`.
- File names in the frontend use kebab-case. Component names use PascalCase.

## Security rules

- Student code must never run on the server. Do not use `exec`, `shell_exec`, `system`, `passthru`, `proc_open`, `popen`, backticks, `eval` or Laravel's `Process` class in `backend/app`.
- The Gemini key belongs only in `backend/.env`, never in the frontend.
- Never commit `.env` files, passwords or keys.

## Feature owners

One person builds the backend and the frontend of each feature.

| Feature | Owner | Backend | Frontend |
|---|---|---|---|
| Auth | Vandeth | `backend/app/Features/Auth` | `frontend/src/features/auth` |
| Users | Piseth | `backend/app/Features/Users` | `frontend/src/features/users` |
| Catalog | Piseth | `backend/app/Features/Catalog` | `frontend/src/features/catalog` |
| Playground | Piseth | - (frontend only) | `frontend/src/features/playground` |
| Courses | Los | `backend/app/Features/Courses` | `frontend/src/features/courses` |
| AiTutor | Los | `backend/app/Features/AiTutor` | `frontend/src/features/ai-tutor` |
| Tutorials | Los | - (frontend only) | `frontend/src/features/tutorials` |
| Lessons | Raksa | `backend/app/Features/Lessons` | `frontend/src/features/lessons` |
| Billing | Raksa | `backend/app/Features/Billing` | `frontend/src/features/billing` |
| Learning | Narin | `backend/app/Features/Learning` | `frontend/src/features/learning` |
| Certificates | Narin | `backend/app/Features/Certificates` | `frontend/src/features/certificates` |
| Badges | Narin | `backend/app/Features/Badges` | `frontend/src/features/badges` |
| Quiz | Vandeth | `backend/app/Features/Quiz` | `frontend/src/features/quiz` |
# TOSRean
