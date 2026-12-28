# Task: create the TOSRean project structure

Work inside my existing folder `TOSRean/`. Create a **feature-based project structure** for a backend and a frontend.

TOSRean is a website for learning to code, in Khmer and English. Students study lessons, write code in the browser, ask a Gemini AI tutor for hints, take a quiz, and earn a certificate and badges. Instructors build courses. Admins approve courses and check KHQR payments.

## Most important rule: structure only, no implementation

Create folders and stub files. My team will write the real code later.

- **Do not write** business logic, validation rules, database queries, model relationships, API calls, form fields, page designs or translations.
- **Do not create** migrations, factories, seeders or tests with content. My team adds them on day 1.
- **Do not add** features, folders, packages or files that this prompt does not list, except what the official installers create.
- If something is unclear, ask me. Do not guess.

## Security rule for this project

Student code must **never run on the server**. Do not create any backend route, service or job that runs student code. Do not use `exec`, `shell_exec`, `system`, `passthru`, `proc_open`, `popen`, backticks, `eval` or Laravel's `Process` class anywhere in `backend/app`. The Gemini key belongs only in `backend/.env`. It must never appear in the frontend.

## Before you start

1. Look at what is already inside `TOSRean/`. **Never overwrite or delete my existing files.** If `backend/` or `frontend/` already exists and is not empty, stop and ask me.
2. Check that these work: `php -v` (8.2 or newer), `composer -V`, `node -v`, `npm -v`, `git --version`. On Windows, XAMPP's PHP is usually at `C:\xampp\php\php.exe`. If something is missing, tell me and stop.
3. Show me a short plan, then continue.

## Step 1: Top level

```
TOSRean/
├── backend/        Laravel 12 REST API
├── frontend/       Next.js website
├── docs/           project documents (add .gitkeep)
├── .gitignore
└── README.md
```

- Use one Git repository at `TOSRean/`. Run `git init` only if there is none. There must be no `.git` inside `backend/` or `frontend/`.
- `.gitignore` must ignore `.env`, `.env.local`, `vendor/`, `node_modules/` and `.next/`, but keep `.env.example`.
- `README.md`: project name, how to run both parts, the folder rules and the feature owner table below.
- Do not commit or push. I will do that.

## Step 2: Install the frameworks

Run from `TOSRean/`:

```bash
composer create-project laravel/laravel:^12.0 backend
cd backend
php artisan install:api --without-migration-prompt
cd ..

npx create-next-app@latest frontend --ts --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm --disable-git --yes
cd frontend
npm install next-intl next-themes @tanstack/react-query react-hook-form zod @uiw/react-codemirror @codemirror/lang-javascript @codemirror/lang-python @codemirror/lang-html
```

- Use **Laravel 12, not 13**, because XAMPP has PHP 8.2.
- Only install the npm packages. Do not configure them yet.
- In `backend/.env.example`, set: `DB_CONNECTION=mysql`, `DB_HOST=127.0.0.1`, `DB_PORT=3306`, `DB_DATABASE=tosrean`, `DB_USERNAME=root`, empty `DB_PASSWORD`, `SESSION_DOMAIN=localhost`, `SANCTUM_STATEFUL_DOMAINS=localhost:3000`, `FRONTEND_URL=http://localhost:3000`, `APP_TIMEZONE=Asia/Phnom_Penh`, `GEMINI_MODEL=gemini-3.5-flash-lite`, empty `GEMINI_API_KEY` and empty `YOUTUBE_API_KEY`.
- Create `frontend/.env.example` with `NEXT_PUBLIC_API_URL=http://localhost:8000`. Make sure Git does not ignore it.
- Never write real passwords or keys in any file.

## Step 3: Backend structure

```
backend/app/
├── Features/
│   └── <Feature>/
│       ├── Controllers/
│       ├── Requests/
│       ├── Resources/
│       ├── Services/
│       ├── Policies/
│       └── routes.php
├── Models/                 shared by all features
├── Enums/                  shared by all features
└── Http/Middleware/        shared by all features
backend/tests/Feature/<Feature>/   (.gitkeep only)
```

Create these files. `-` means do not create that folder.

| Feature | Controllers | Requests | Resources | Services | Policies |
|---|---|---|---|---|---|
| Auth | AuthController | RegisterRequest, LoginRequest, ChangePasswordRequest | - | AuthService | - |
| Users | ProfileController, AdminUserController | UpdateProfileRequest, StoreUserRequest, UpdateUserRequest, ResetPasswordRequest | UserResource | UserService | UserPolicy |
| Catalog | CategoryController, CourseCatalogController | - | CategoryResource, CourseCardResource, CourseDetailResource | CatalogService | - |
| Courses | InstructorCourseController, CourseApprovalController | SaveCourseRequest, UploadThumbnailRequest, RejectCourseRequest | InstructorCourseResource | CourseService, CourseApprovalService | CoursePolicy |
| AiTutor | AiTutorController | AskRequest, HintRequest, FixRequest, FeedbackRequest | AiMessageResource | AiTutorService, PromptBuilder, GeminiClient | - |
| Lessons | LessonPreviewController, SectionController, LessonController, YouTubeController | SaveSectionRequest, SaveLessonRequest | SectionResource, LessonResource, YouTubeVideoResource | LessonService, ChallengeService, YouTubeService | SectionPolicy, LessonPolicy |
| Billing | PlanController, PaymentController, AdminPaymentController | StorePaymentRequest | PlanResource, PaymentResource, SubscriptionResource | PlanService, PaymentService | PaymentPolicy |
| Learning | EnrollmentController, LearningController, SubmissionController | SubmitCodeRequest | EnrollmentResource, CourseOutlineResource, LearningLessonResource, SubmissionResource | EnrollmentService, ProgressService, SubmissionService, CourseCompletionService | EnrollmentPolicy |
| Certificates | CertificateController | - | CertificateResource | CertificateService | - |
| Badges | BadgeController | - | BadgeResource | BadgeService | - |
| Quiz | QuizAttemptController, QuizBuilderController | SaveQuizRequest, SaveQuestionRequest, SubmitAttemptRequest | QuizResource, AttemptResultResource | QuizGradingService, QuizLockService | QuizPolicy, QuizAttemptPolicy |

**Shared files**

- `app/Models/`: User, Category, Course, CourseSection, Lesson, CodeChallenge, ChallengeTest, Enrollment, LessonProgress, ChallengeSubmission, Certificate, Quiz, QuizQuestion, QuizOption, QuizAttempt, QuizAttemptAnswer, AiMessage, Badge, UserBadge, Plan, Payment, Subscription. Keep Laravel's own `User.php` as it is. The others are empty classes that extend `Model`.
- `app/Enums/`: UserRole (STUDENT, INSTRUCTOR, ADMIN), UserStatus (ACTIVE, BLOCKED), CourseStatus (DRAFT, PENDING, PUBLISHED, REJECTED), CourseLevel (BEGINNER, INTERMEDIATE, ADVANCED), LessonType (VIDEO, TEXT, CODE), ChallengeLanguage (JAVASCRIPT, PYTHON, HTML), AiMessageType (ASK, HINT, FIX, FEEDBACK), PaymentStatus (PENDING, CONFIRMED, REJECTED), EnrollmentStatus (ACTIVE, COMPLETED). These are string enums with cases only.
- `app/Http/Middleware/`: EnsureRole, EnsureActive. Register the names `role` and `active` in `bootstrap/app.php`.

**Stub rules**

- Use the right namespace, for example `App\Features\Quiz\Controllers`.
- Controllers: each method takes no parameters and contains only `abort(501, 'Not implemented');`
- Requests: extend `FormRequest`. `authorize()` returns `false` and `rules()` returns `[]`, with a `// TODO` comment.
- Resources: extend `JsonResource`. `toArray()` returns `[]`, with a `// TODO` comment.
- Services and Policies: empty classes with a `// TODO` comment.
- Middleware: `handle()` contains only `abort(501, 'Not implemented');`, so an unfinished check never lets anyone in.

**Routes**

`routes/api.php` loads every feature:

```php
<?php

use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function () {
    foreach (glob(app_path('Features/*/routes.php')) as $file) {
        require $file;
    }
});
```

Remove the sample `/user` route. Each feature's `routes.php` registers only its own routes from the tables below. In the Role column, `-` means public, `auth` means middleware `auth:sanctum`, and a role name means `auth:sanctum` plus `role:<NAME>`. There are 65 routes in total.

**Auth**

| Method | URL | Role | Controller@method |
|---|---|---|---|
| POST | `/auth/register` | - | AuthController@register |
| POST | `/auth/login` | - | AuthController@login |
| POST | `/auth/logout` | auth | AuthController@logout |
| POST | `/auth/change-password` | auth | AuthController@changePassword |

**Users**

| Method | URL | Role | Controller@method |
|---|---|---|---|
| GET | `/users/me` | auth | ProfileController@show |
| PATCH | `/users/me` | auth | ProfileController@update |
| GET | `/admin/users` | ADMIN | AdminUserController@index |
| POST | `/admin/users` | ADMIN | AdminUserController@store |
| PATCH | `/admin/users/{id}` | ADMIN | AdminUserController@update |
| POST | `/admin/users/{id}/reset-password` | ADMIN | AdminUserController@resetPassword |

**Catalog**

| Method | URL | Role | Controller@method |
|---|---|---|---|
| GET | `/categories` | - | CategoryController@index |
| GET | `/courses` | - | CourseCatalogController@index |
| GET | `/courses/{slug}` | - | CourseCatalogController@show |

**Courses**

| Method | URL | Role | Controller@method |
|---|---|---|---|
| GET | `/instructor/courses` | INSTRUCTOR | InstructorCourseController@index |
| POST | `/instructor/courses` | INSTRUCTOR | InstructorCourseController@store |
| GET | `/instructor/courses/{id}` | INSTRUCTOR | InstructorCourseController@show |
| PUT | `/instructor/courses/{id}` | INSTRUCTOR | InstructorCourseController@update |
| POST | `/instructor/courses/{id}/thumbnail` | INSTRUCTOR | InstructorCourseController@uploadThumbnail |
| DELETE | `/instructor/courses/{id}` | INSTRUCTOR | InstructorCourseController@destroy |
| POST | `/instructor/courses/{id}/submit` | INSTRUCTOR | InstructorCourseController@submit |
| GET | `/admin/courses` | ADMIN | CourseApprovalController@index |
| GET | `/admin/courses/{id}` | ADMIN | CourseApprovalController@show |
| POST | `/admin/courses/{id}/approve` | ADMIN | CourseApprovalController@approve |
| POST | `/admin/courses/{id}/reject` | ADMIN | CourseApprovalController@reject |
| POST | `/admin/courses/{id}/unpublish` | ADMIN | CourseApprovalController@unpublish |

**AiTutor**

| Method | URL | Role | Controller@method |
|---|---|---|---|
| GET | `/ai/usage` | auth | AiTutorController@usage |
| POST | `/ai/ask` | auth | AiTutorController@ask |
| POST | `/ai/hint` | STUDENT | AiTutorController@hint |
| POST | `/ai/fix` | STUDENT | AiTutorController@fix |
| POST | `/ai/feedback` | STUDENT | AiTutorController@feedback |
| GET | `/ai/messages` | auth | AiTutorController@messages |

**Lessons**

| Method | URL | Role | Controller@method |
|---|---|---|---|
| GET | `/lessons/{id}/preview` | - | LessonPreviewController@show |
| POST | `/instructor/courses/{id}/sections` | INSTRUCTOR | SectionController@store |
| PUT | `/instructor/sections/{id}` | INSTRUCTOR | SectionController@update |
| DELETE | `/instructor/sections/{id}` | INSTRUCTOR | SectionController@destroy |
| POST | `/instructor/sections/{id}/lessons` | INSTRUCTOR | LessonController@store |
| PUT | `/instructor/lessons/{id}` | INSTRUCTOR | LessonController@update |
| DELETE | `/instructor/lessons/{id}` | INSTRUCTOR | LessonController@destroy |
| GET | `/instructor/youtube/video` | INSTRUCTOR | YouTubeController@video |

**Billing**

| Method | URL | Role | Controller@method |
|---|---|---|---|
| GET | `/plans` | - | PlanController@index |
| GET | `/my/subscription` | auth | PlanController@mySubscription |
| POST | `/payments` | STUDENT | PaymentController@store |
| GET | `/my/payments` | STUDENT | PaymentController@index |
| GET | `/admin/payments` | ADMIN | AdminPaymentController@index |
| POST | `/admin/payments/{id}/confirm` | ADMIN | AdminPaymentController@confirm |
| POST | `/admin/payments/{id}/reject` | ADMIN | AdminPaymentController@reject |

**Learning**

| Method | URL | Role | Controller@method |
|---|---|---|---|
| POST | `/courses/{id}/enroll` | STUDENT | EnrollmentController@store |
| GET | `/my/enrollments` | STUDENT | EnrollmentController@index |
| GET | `/learn/{courseId}` | STUDENT | LearningController@show |
| GET | `/learn/{courseId}/lessons/{lessonId}` | STUDENT | LearningController@lesson |
| POST | `/learn/{courseId}/lessons/{lessonId}/complete` | STUDENT | LearningController@complete |
| POST | `/learn/{courseId}/lessons/{lessonId}/submissions` | STUDENT | SubmissionController@store |
| GET | `/learn/{courseId}/lessons/{lessonId}/submissions` | STUDENT | SubmissionController@index |

**Certificates**

| Method | URL | Role | Controller@method |
|---|---|---|---|
| GET | `/my/certificates` | STUDENT | CertificateController@index |
| GET | `/certificates/{code}` | - | CertificateController@show |

**Badges**

| Method | URL | Role | Controller@method |
|---|---|---|---|
| GET | `/badges` | auth | BadgeController@index |

**Quiz**

| Method | URL | Role | Controller@method |
|---|---|---|---|
| GET | `/learn/{courseId}/quiz` | STUDENT | QuizAttemptController@show |
| POST | `/learn/{courseId}/quiz/attempts` | STUDENT | QuizAttemptController@start |
| POST | `/quiz-attempts/{id}/submit` | STUDENT | QuizAttemptController@submit |
| GET | `/quiz-attempts/{id}` | STUDENT | QuizAttemptController@result |
| PUT | `/instructor/courses/{id}/quiz` | INSTRUCTOR | QuizBuilderController@save |
| DELETE | `/instructor/courses/{id}/quiz` | INSTRUCTOR | QuizBuilderController@destroy |
| POST | `/instructor/quizzes/{id}/questions` | INSTRUCTOR | QuizBuilderController@addQuestion |
| PUT | `/instructor/questions/{id}` | INSTRUCTOR | QuizBuilderController@updateQuestion |
| DELETE | `/instructor/questions/{id}` | INSTRUCTOR | QuizBuilderController@deleteQuestion |

## Step 4: Frontend structure

```
frontend/src/
├── app/                    URLs only, thin files
├── features/
│   └── <feature>/
│       ├── components/
│       ├── hooks/
│       ├── api.ts
│       ├── schemas.ts
│       ├── types.ts
│       └── index.ts
├── components/
│   ├── ui/                 .gitkeep only
│   └── layout/             site-header.tsx, sidebar.tsx, role-guard.tsx
├── lib/                    api-client.ts, utils.ts
├── i18n/                   request.ts
└── messages/
    ├── km/                 one <feature>.json per feature, plus common.json
    └── en/                 same files
```

Create these component files in each feature's `components/` folder:

| Feature | Page components | Other components |
|---|---|---|
| auth | login-page, register-page | login-form, register-form |
| users | profile-page, settings-page, admin-users-page | profile-form, user-table, create-user-form |
| catalog | home-page, course-list-page, course-detail-page | course-card, course-filters |
| playground | playground-page | code-editor, code-output, test-results, html-preview |
| courses | instructor-courses-page, create-course-page, edit-course-page, approvals-page | course-form, course-status-badge, reject-dialog |
| ai-tutor |  | ai-panel, ai-answer, hint-button, fix-dialog, usage-counter |
| lessons | lesson-editor-page, lesson-preview-page | section-list, lesson-form, challenge-form, youtube-picker, lesson-content |
| billing | plans-page, admin-payments-page | plan-card, khqr-payment-form |
| learning | my-courses-page, lesson-player-page | enroll-button, course-outline, progress-bar, code-lesson |
| certificates | certificate-page, verify-certificate-page | certificate-view |
| badges | badges-page | badge-card, badge-earned-dialog |
| quiz | quiz-builder-page, quiz-page | question-form, quiz-result |

**Stub rules**

- File names use kebab-case. Component names use PascalCase: `quiz-page.tsx` exports `QuizPage`.
- Page components return only `<h1>` with the page name. Other components return `null`. No props, state or styling.
- `role-guard.tsx` returns `null` and has a `// TODO` comment. It must not show protected content before the real check exists. Do not use it in any layout yet.
- `hooks/`: one file `use-<feature>.ts` with `// TODO` and `export {};`
- `api.ts`, `schemas.ts`, `types.ts`, `api-client.ts`, `utils.ts` and `request.ts`: `// TODO` and `export {};`
- `index.ts` exports every component of that feature. Other code imports only from `@/features/<feature>`, never from a file inside it.
- Every JSON file in `messages/` contains `{}`.

**Pages**

Each `page.tsx` only imports its page component from the feature's `index.ts` and returns it. Move the default home page to `(public)/page.tsx` and remove the sample content. Keep one root `layout.tsx`.

| URL | File | Component |
|---|---|---|
| `/login` | `src/app/(auth)/login/page.tsx` | login-page from features/auth |
| `/register` | `src/app/(auth)/register/page.tsx` | register-page from features/auth |
| `/profile` | `src/app/(account)/profile/page.tsx` | profile-page from features/users |
| `/settings` | `src/app/(public)/settings/page.tsx` | settings-page from features/users |
| `/admin/users` | `src/app/admin/users/page.tsx` | admin-users-page from features/users |
| `/` | `src/app/(public)/page.tsx` | home-page from features/catalog |
| `/courses` | `src/app/(public)/courses/page.tsx` | course-list-page from features/catalog |
| `/courses/[slug]` | `src/app/(public)/courses/[slug]/page.tsx` | course-detail-page from features/catalog |
| `/playground` | `src/app/(public)/playground/page.tsx` | playground-page from features/playground |
| `/instructor/courses` | `src/app/instructor/courses/page.tsx` | instructor-courses-page from features/courses |
| `/instructor/courses/new` | `src/app/instructor/courses/new/page.tsx` | create-course-page from features/courses |
| `/instructor/courses/[id]/edit` | `src/app/instructor/courses/[id]/edit/page.tsx` | edit-course-page from features/courses |
| `/admin/approvals` | `src/app/admin/approvals/page.tsx` | approvals-page from features/courses |
| `/instructor/courses/[id]/lessons` | `src/app/instructor/courses/[id]/lessons/page.tsx` | lesson-editor-page from features/lessons |
| `/lessons/[id]/preview` | `src/app/(public)/lessons/[id]/preview/page.tsx` | lesson-preview-page from features/lessons |
| `/plans` | `src/app/(public)/plans/page.tsx` | plans-page from features/billing |
| `/admin/payments` | `src/app/admin/payments/page.tsx` | admin-payments-page from features/billing |
| `/my-courses` | `src/app/(student)/my-courses/page.tsx` | my-courses-page from features/learning |
| `/learn/[courseId]` | `src/app/(student)/learn/[courseId]/page.tsx` | lesson-player-page from features/learning |
| `/certificates/[code]` | `src/app/(public)/certificates/[code]/page.tsx` | certificate-page from features/certificates |
| `/verify` | `src/app/(public)/verify/page.tsx` | verify-certificate-page from features/certificates |
| `/badges` | `src/app/(student)/badges/page.tsx` | badges-page from features/badges |
| `/instructor/courses/[id]/quiz` | `src/app/instructor/courses/[id]/quiz/page.tsx` | quiz-builder-page from features/quiz |
| `/learn/[courseId]/quiz` | `src/app/(student)/learn/[courseId]/quiz/page.tsx` | quiz-page from features/quiz |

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
| Lessons | Raksa | `backend/app/Features/Lessons` | `frontend/src/features/lessons` |
| Billing | Raksa | `backend/app/Features/Billing` | `frontend/src/features/billing` |
| Learning | Narin | `backend/app/Features/Learning` | `frontend/src/features/learning` |
| Certificates | Narin | `backend/app/Features/Certificates` | `frontend/src/features/certificates` |
| Badges | Narin | `backend/app/Features/Badges` | `frontend/src/features/badges` |
| Quiz | Vandeth | `backend/app/Features/Quiz` | `frontend/src/features/quiz` |

**Code runner**

I will copy `runner.html` to `frontend/public/runner.html` myself. If it is already in `docs/`, copy it there without changing it. Do not write your own runner.

## Step 5: Check your work

Run these and fix any error:

```bash
cd backend && php artisan route:list --path=api/v1
cd ../frontend && npm run lint && npm run build
```

The work is finished when:

- [ ] `route:list` shows 65 routes under `api/v1`, with no missing class.
- [ ] The frontend builds, and all 24 pages exist.
- [ ] The backend has 11 features. The frontend has the same 11 plus `playground`.
- [ ] A search of `backend/app` finds none of the forbidden functions.
- [ ] There is no business logic, no migration that you added and no secret in any file.
- [ ] No file of mine was changed or deleted.

Then show me the final folder tree without `vendor`, `node_modules` and `.next`, the result of each check, and anything you could not finish. **Stop there. Do not start implementing features.**
