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

## Login with Keycloak

Keycloak keeps the passwords and shows the login, register and change password pages. Laravel then starts its normal session, so `auth:sanctum` and `role:` work as before. The role and the status of a user stay in TOSRean, not in Keycloak.

You need [Docker Desktop](https://www.docker.com/products/docker-desktop/). In `backend/.env`, copy the `KEYCLOAK_` lines from `.env.example` and choose a value for `KEYCLOAK_CLIENT_SECRET` and `KEYCLOAK_ADMIN_PASSWORD`. Then, in the project folder:

```bash
docker compose --env-file backend/.env up -d
cd backend
composer install
php artisan migrate
php artisan db:seed
```

The first start takes a few minutes. The Keycloak admin page is `http://localhost:8080` (user `admin`).

Local test accounts, password `password`: `student@example.com`, `instructor@example.com`, `admin@example.com`. Run `db:seed` before you log in with them, or they do not get their role.

`keycloak/tosrean-realm.json` is imported only on the first start. To import it again, run `docker compose --env-file backend/.env down -v` first; this deletes the local Keycloak accounts.

"Forgot password?" sends an email with a link that works for 15 minutes. Locally no real email is sent: Mailpit catches it, open `http://localhost:8025` to read it. For real emails, enter an SMTP server in the Keycloak admin page under **Realm settings** > **Email**.

"Continue with Google" appears on the login page only after you add Google to your own Keycloak:

1. In [Google Cloud](https://console.cloud.google.com/auth/clients), create an OAuth client of type **Web application** with the redirect URI `http://localhost:8080/realms/tosrean/broker/google/endpoint`. While the app is in testing, add each Google account under **Audience** > **Test users**.
2. In the Keycloak admin page, open **Identity providers** > **Google**, enter the client ID and secret, and click **Add**. Then turn on **Trust Email** and save.

Never commit the client secret. A new Google user confirms their age once on the register page.

The look of the login pages is in `keycloak/themes/tosrean/login`: colors in `resources/css/tosrean.css`, texts in `messages/`. The emails are in `keycloak/themes/tosrean/email`. Reload the page to see a change. If you started Keycloak before this theme existed, choose `tosrean` in the admin page under **Realm settings** > **Themes** > **Login theme**, and turn on `km` and `en` under **Localization**.

| Method | Endpoint | Use |
|---|---|---|
| GET | `/auth/redirect` | Opens the login page. With `?register=1&is_adult_confirmed=1` it opens the register page. |
| GET | `/auth/callback` | Keycloak returns here; starts the session. |
| GET | `/auth/change-password` | Asks for the current password, then the new one. |
| GET | `/auth/session` | The name and role of the logged-in user, or `null`. Use `fetch`. |
| POST | `/auth/logout` | Ends the TOSRean and the Keycloak session. |

The other GET routes are pages: open them with a link, not with `fetch`.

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
