# NestJS Auth API

A production-ready **NestJS** authentication and task management API built with **TypeScript**, featuring JWT-based authentication, role-based access control (RBAC), email verification, password reset, and a comprehensive task management system. Powered by **Drizzle ORM** and **PostgreSQL (Neon)**.

---

## Features

- **Authentication & Authorization**
  - JWT Access & Refresh Token strategy (refresh tokens stored in httpOnly cookies)
  - Email verification on registration
  - Secure password reset flow (forgot password)
  - Role-based access control (`user` / `admin`)
  - Global guards with public route exceptions

- **Security**
  - Helmet.js for security headers & CSP
  - CORS enabled
  - Request throttling / rate limiting (`@nestjs/throttler`)
  - Response compression
  - Cookie parsing
  - Class-based DTO validation & transformation

- **Database**
  - PostgreSQL via **Neon** serverless
  - **Drizzle ORM** with type-safe queries and migrations
  - Migrations managed via `drizzle-kit`

- **Task Management**
  - Full CRUD for user tasks
  - Task statuses: `todo`, `in_progress`, `done`
  - Admin endpoints to view/delete all users and tasks

- **Developer Experience**
  - Swagger / OpenAPI documentation at `/api/docs`
  - Global exception filter with standardized error responses
  - Decorator-based current user injection
  - Modular monolith architecture

---

## Tech Stack

| Category | Technology |
|----------|------------|
| Framework | [NestJS](https://nestjs.com/) |
| Language | TypeScript |
| Database | PostgreSQL (Neon) |
| ORM | [Drizzle ORM](https://orm.drizzle.team/) |
| Auth | JWT, bcryptjs, cookie-parser |
| Email | [Resend](https://resend.com/) |
| Validation | class-validator, class-transformer |
| Documentation | @nestjs/swagger + swagger-ui-express |
| Security | Helmet, Throttler, Compression |
| Testing | Jest |

---

## Project Structure

```
.
├── src/
│   ├── auth/                  # Authentication module
│   │   ├── dto/               # Register, Login, Forgot/Reset Password DTOs
│   │   ├── auth.controller.ts
│   │   ├── auth.service.ts
│   │   ├── auth.module.ts
│   │   └── email.service.ts
│   ├── users/                 # Users module
│   │   ├── user.service.ts
│   │   └── users.module.ts
│   ├── tasks/                 # Tasks module
│   │   ├── dto/               # Create, Update Task DTOs
│   │   ├── tasks.controller.ts
│   │   ├── tasks.service.ts
│   │   └── tasks.module.ts
│   ├── admin/                 # Admin-only endpoints
│   │   └── admin.controller.ts
│   ├── db/                    # Database configuration & schema
│   │   ├── index.ts
│   │   └── schema.ts
│   ├── common/                # Shared decorators, guards, filters
│   │   ├── decorators/
│   │   ├── filters/
│   │   └── guards/
│   ├── app.module.ts
│   └── main.ts
├── drizzle/                   # Generated migrations
├── test/                      # E2E tests
├── .env
├── drizzle.config.ts
└── package.json
```

---

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v20+ recommended)
- [Yarn](https://yarnpkg.com/) (v1.22+)
- PostgreSQL database (or a [Neon](https://neon.tech/) project)

### Installation

```bash
# 1. Clone the repository
git clone <repo-url>
cd nestjs-auth

# 2. Install dependencies
yarn install

# 3. Configure environment variables
cp .env.example .env
# Edit .env with your database URL, JWT secrets, and Resend API key.
```

### Environment Variables

Create a `.env` file in the project root:

```env
# Server
PORT=3000
NODE_ENV=development

# Database (Neon / PostgreSQL)
DATABASE_URL=postgresql://user:password@host/dbname?sslmode=require

# JWT Secrets
JWT_ACCESS_SECRET=your_access_secret
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_SECRET=your_refresh_secret
JWT_REFRESH_EXPIRES_IN=7d

# Email (Resend)
RESEND_API_KEY=re_xxxxxxxx
EMAIL_FROM=onboarding@resend.dev
```

### Database Setup

```bash
# Generate migrations from schema changes
yarn db:generate

# Apply migrations to the database
yarn db:migrate

# Or push schema directly (useful in development)
yarn db:push

# Launch Drizzle Studio to inspect data
yarn db:studio
```

### Running the App

```bash
# Development (watch mode)
yarn start:dev

# Production build
yarn build
yarn start:prod
```

The API will be available at `http://localhost:3000/api`  
Swagger UI will be available at `http://localhost:3000/api/docs`

---

## API Overview

### Authentication (`/api/auth`)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `POST` | `/auth/register` | Public | Register a new user |
| `GET` | `/auth/verify-email?token=` | Public | Verify email address |
| `POST` | `/auth/login` | Public | Login and receive access token |
| `POST` | `/auth/refresh` | Public (Cookie) | Refresh access token via httpOnly cookie |
| `POST` | `/auth/logout` | Bearer | Logout and clear refresh token |
| `GET` | `/auth/me` | Bearer | Get current authenticated user |
| `POST` | `/auth/forgot-password` | Public | Request password reset email |
| `POST` | `/auth/reset-password` | Public | Reset password using token |

### Tasks (`/api/tasks`)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `GET` | `/tasks` | Bearer | Get all tasks for current user |
| `GET` | `/tasks/:id` | Bearer | Get a specific task |
| `POST` | `/tasks` | Bearer | Create a new task |
| `PATCH` | `/tasks/:id` | Bearer | Update a task |
| `DELETE` | `/tasks/:id` | Bearer | Delete a task |
| `GET` | `/tasks/all` | Bearer (Admin) | Get all tasks in the system |

### Admin (`/api/admin`)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `GET` | `/admin/users` | Bearer (Admin) | List all users |
| `GET` | `/admin/users/:id` | Bearer (Admin) | Get user by ID |
| `DELETE` | `/admin/users/:id` | Bearer (Admin) | Delete a user |
| `GET` | `/admin/tasks` | Bearer (Admin) | List all tasks |

---

## Scripts

| Command | Description |
|---------|-------------|
| `yarn build` | Build the project |
| `yarn start:dev` | Run in watch mode |
| `yarn start:prod` | Run the compiled app |
| `yarn lint` | Lint and fix code |
| `yarn format` | Format code with Prettier |
| `yarn test` | Run unit tests |
| `yarn test:e2e` | Run end-to-end tests |
| `yarn test:cov` | Run tests with coverage |
| `yarn db:generate` | Generate Drizzle migrations |
| `yarn db:migrate` | Run Drizzle migrations |
| `yarn db:push` | Push schema changes directly |
| `yarn db:studio` | Open Drizzle Studio |

---

## Security Highlights

- **Helmet**: Enforces secure HTTP headers and Content Security Policy.
- **Rate Limiting**: Login (`5/min`) and forgot-password (`3/min`) endpoints are throttled.
- **HttpOnly Cookies**: Refresh tokens are never exposed to client-side JavaScript.
- **Password Hashing**: All passwords are hashed with **bcrypt** (cost factor 12).
- **Token Rotation**: Refresh tokens are rotated on every refresh request.
- **Validation**: Strict DTO validation with `whitelist: true` and `forbidNonWhitelisted: true`.

---

## License

[UNLICENSED](LICENSE)

---

## Author

Built with NestJS, Drizzle ORM, and Neon.

Feel free to open issues or contribute!
