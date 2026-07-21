# 📐 ESTEM Platform — Project Rules & Coding Standards

> This document defines the non-negotiable conventions, patterns, and standards for the ESTEM project. Every team member must follow these rules to ensure the codebase remains clean, maintainable, and scalable.

---

## 🖥️ Frontend Rules

### Framework & Core Libraries
- **React only** — No other UI framework (no Vue, Angular, etc.)
- **Tailwind CSS only** for styling — No external component library (no MUI, Ant Design) unless explicitly approved
- **No inline styles** (`style={{ }}`) — Use Tailwind utility classes instead
- All styling must go through the Tailwind class system or `@apply` in CSS files

### Component Architecture
- Every component must be in its own file (e.g., `Button.jsx`, `ProspectCard.jsx`)
- Use **functional components** exclusively — no class components
- Use **React Hooks** for all state and lifecycle logic (`useState`, `useEffect`, `useContext`, `useCallback`, `useMemo`)
- Component filenames use **PascalCase** (e.g., `UserCard.jsx`)
- Non-component files use **camelCase** (e.g., `useAuth.js`, `authService.js`)
- Prefer **small, focused components** — if a component exceeds ~100 lines, consider splitting it

### Reusability
- Every UI element that appears in more than one place **must be a reusable component** (buttons, inputs, modals, badges, etc.)
- Place shared components in `src/components/`
- Page-specific components go in a subdirectory of `src/pages/` (e.g., `src/pages/Dashboard/components/`)

### Routing
- Use **React Router DOM v6** for all navigation
- All routes are defined centrally in `src/App.jsx` or a dedicated `src/routes/` file
- Protected routes must use a `<ProtectedRoute>` wrapper component that checks for a valid token
- Use `<Navigate>` for programmatic redirects

### HTTP Communication
- Use **Axios** exclusively for all API calls — no native `fetch`
- Create a centralized Axios instance in `src/services/api.js` with:
  - Base URL from environment variables
  - Request interceptor to attach JWT token
  - Response interceptor for global error handling (401 → redirect to login)
- **Never hardcode** API URLs in components — always use the Axios instance

### State Management
- Use **Context API** for global state (auth user, theme, notifications)
- Keep local UI state in `useState` — don't over-centralize
- Create a separate context file for each concern (e.g., `AuthContext.jsx`, `ThemeContext.jsx`)

### Forms
- Use **React Hook Form** for all forms
- All form fields must have client-side validation (required, format, min/max length)
- Display clear, user-friendly validation error messages beneath each field

### Responsiveness & Design
- All pages must be **fully responsive** (mobile, tablet, desktop)
- Use Tailwind's responsive prefixes (`sm:`, `md:`, `lg:`, `xl:`)
- **Dark mode** must be supported — use Tailwind's `dark:` variant and toggle via Context

### Code Quality
- No `console.log` left in committed code (use only during development)
- All functions must have a **clear, descriptive name**
- Add JSDoc comments for complex utility functions
- Avoid deeply nested ternaries — use early returns or helper variables

---

## ⚙️ Backend Rules

### Architecture
- Strict **MVC pattern** (Model - View - Controller)
- The "View" in this case is the JSON API response — no server-side HTML rendering
- Each feature area has its own folder set: `routes/`, `controllers/`, `models/`

### File Organization (Backend MVC)
```
controllers/  → Business logic, one file per resource (userController.js, applicationController.js)
models/       → Mongoose schemas, one file per collection
routes/       → Express routers, one file per resource
middlewares/  → Reusable middleware (auth, validation, upload, error handling)
services/     → External integrations (email, AI, file storage)
config/       → Database connection, app configuration
utils/        → Pure helper functions (token generation, response formatter)
emails/       → Email templates (HTML files)
uploads/      → Temporary file storage (gitignored)
logs/         → Application and error logs (gitignored)
```

### Controllers
- Controllers **only** handle HTTP request/response logic
- Business logic must be delegated to services when it becomes complex
- Each controller function must be `async` and wrapped in `try/catch`
- Use a centralized `asyncWrapper` utility to avoid repetitive try/catch blocks
- Always use the global error handler — never send raw `res.status(500).send('error')`

### Routing
- All routes are mounted under `/api/` prefix (e.g., `/api/auth`, `/api/prospects`)
- Use RESTful conventions:
  - `GET /api/users` → list all
  - `GET /api/users/:id` → get one
  - `POST /api/users` → create
  - `PUT /api/users/:id` → update
  - `DELETE /api/users/:id` → delete
- Route files only define routes — no logic allowed in route files

### Middleware
- **`authMiddleware`** (`protect`) — Verifies JWT token, attaches `req.user`
- **`adminMiddleware`** (`restrictTo('admin')`) — Ensures user has admin role
- **`validationMiddleware`** — Validates request body before reaching the controller
- **`uploadMiddleware`** — Multer configuration for file uploads
- **`errorHandler`** — Global error handling middleware (last in chain)
- **`notFound`** — Catches all unmatched routes and returns a 404

### Error Handling
- Never expose raw error details to the client in production
- Use a custom `AppError` class that extends `Error` with a `statusCode` and `isOperational` flag
- The global error handler differentiates between operational (expected) and programming (unexpected) errors
- All errors in development mode include the full stack trace; production mode returns only a clean message

### Security (Mandatory)
- **All passwords** must be hashed with bcrypt before saving (min 12 salt rounds)
- **Never log passwords**, tokens, or secrets
- Use `helmet` for HTTP security headers
- Use `express-rate-limit` on auth routes to prevent brute-force
- Use `mongoSanitize` (express-mongo-sanitize) to prevent NoSQL injection
- All file uploads must validate MIME type AND file extension (not just the extension)

### Environment Variables
- All configuration values are stored in `.env` — **never hardcoded**
- Use `.env.example` as the template (committed to Git; `.env` is gitignored)
- Required variables: `PORT`, `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRE`, `EMAIL_*`, `CLIENT_URL`, `OPENAI_API_KEY`
- Load with `dotenv.config()` at the very start of `server.js`

---

## 🗄️ MongoDB / Mongoose Rules

### Collections & Schemas
All collections must have a corresponding Mongoose model with a well-defined schema.

| Collection | File | Purpose |
|---|---|---|
| `users` | `User.js` | All platform users (prospects and admins) |
| `prospects` | `Prospect.js` | Extended prospect profile and admission details |
| `applications` | `Application.js` | Admission dossiers with lifecycle status |
| `documents` | `Document.js` | Metadata for files uploaded by prospects |
| `conversations` | `Conversation.js` | AI chatbot conversation sessions |
| `messages` | `Message.js` | Individual messages within a conversation |
| `notifications` | `Notification.js` | In-app notification records per user |
| `emailLogs` | `EmailLog.js` | Audit log of all sent emails |
| `logs` | `Log.js` | System activity and error audit trail |

### Schema Conventions
- Always include `timestamps: true` in schema options (adds `createdAt` and `updatedAt` automatically)
- Use `enum` validators for fields with a fixed set of values (e.g., `status`, `role`)
- Required fields must use `required: [true, 'Field is required']` with a descriptive message
- Use `ref` for all relational references between collections (e.g., `ref: 'User'`)
- Index fields that will be frequently queried or sorted (e.g., `email`, `status`, `createdAt`)
- Use `.populate()` only when necessary — avoid over-population that fetches unnecessary data

### Database Connection
- Connection logic lives in `config/db.js`
- Always handle connection errors gracefully — the server should not start without a DB connection
- Use **MongoDB Atlas** for production and a local MongoDB instance for development

---

## 🌿 Git Branching Strategy

The project follows the **Git Flow** branching model.

| Branch | Purpose |
|---|---|
| `main` | Production-ready code only. Protected branch — no direct commits. |
| `develop` | Integration branch — all features are merged here before going to `main` |
| `feature/<name>` | New features (e.g., `feature/chatbot-integration`) |
| `fix/<name>` | Bug fixes (e.g., `fix/login-token-expiry`) |
| `hotfix/<name>` | Urgent production fixes (e.g., `hotfix/critical-auth-bug`) |

### Commit Message Convention (Conventional Commits)
```
type(scope): short description

Examples:
feat(auth): add JWT refresh token rotation
fix(upload): validate file MIME type before storage
docs(readme): update architecture diagram
refactor(prospect): extract profile logic into service
```

---

## ✅ Code Quality Standards

### Tools
- **ESLint** — Linting for consistent code style. Configuration in `.eslintrc.json` (or `eslint.config.js` for v9+)
- **Prettier** — Automatic code formatting. Configuration in `.prettierrc`
- These tools must be run before every commit (use a pre-commit hook with **Husky** if possible)

### General Principles
- **DRY** — Don't Repeat Yourself. If you write the same logic twice, extract it into a function or service
- **KISS** — Keep It Simple, Stupid. Prefer readable code over clever code
- **YAGNI** — You Ain't Gonna Need It. Don't add features that aren't in scope yet
- **Single Responsibility** — Each function, component, or module does ONE thing well
- Functions should be short — ideally under 20 lines. Extract sub-logic into named helper functions
- Use **descriptive names** — `getUserByEmail()` is better than `getUser()`, `userData` is better than `d`
- Write **useful comments** that explain *why* code does something, not *what* it does (the code shows the what)
- All TODO comments must include a description and optionally a ticket reference: `// TODO: Implement PDF generation - #ISSUE-42`

### Forbidden Patterns
- ❌ `console.log` in committed code
- ❌ Hardcoded secrets, URLs, or configuration values
- ❌ Inline styles in React components
- ❌ Catch blocks that silently swallow errors
- ❌ Direct database calls from route files or controllers (use services for complex logic)
- ❌ Storing passwords or tokens in `localStorage` (use memory/HTTP-only cookies)