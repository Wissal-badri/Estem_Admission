# 🚀 ESTEM Platform — Installation & Setup Guide

> Follow this guide step by step to set up the complete ESTEM development environment on your local machine.

---

## 📋 Prerequisites

Before you begin, make sure you have the following installed:

| Tool | Minimum Version | Check Command |
|---|---|---|
| **Node.js** | v18.0.0+ | `node --version` |
| **npm** | v9.0.0+ | `npm --version` |
| **MongoDB** | v6.0+ (or MongoDB Atlas account) | `mongod --version` |
| **Git** | Any recent version | `git --version` |

---

## 📥 Step 1 — Clone the Repository

```bash
git clone <repository-url>
cd PFE_COM_ESTEM
```

---

## ⚙️ Step 2 — Configure the Backend

### 2.1 — Install Backend Dependencies

```bash
cd Backend
npm install
```

This will install all packages defined in `package.json`, including Express, Mongoose, JWT, Multer, Nodemailer, bcrypt, etc.

### 2.2 — Create the Environment File

Copy the template and fill in your values:

```bash
cp ../Rules/.env.example .env
```

Then open `.env` and fill in every variable:

```env
# Server
PORT=5000

# Database — your MongoDB connection string
# Local:  mongodb://localhost:27017/estem_admission
# Atlas:  mongodb+srv://<user>:<pass>@cluster.mongodb.net/estem_admission
MONGO_URI=mongodb://localhost:27017/estem_admission

# JWT — use a long, random string (min 32 characters)
JWT_SECRET=your_super_secret_key_here
JWT_EXPIRE=7d

# Email — SMTP configuration (example: Gmail)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_gmail_app_password

# Frontend URL (for CORS and email links)
CLIENT_URL=http://localhost:5173

# AI Chatbot (optional for initial setup)
OPENAI_API_KEY=sk-your-openai-api-key
```

> ⚠️ **Important:** Never commit your `.env` file to Git. It is already listed in `.gitignore`.

### 2.3 — Create Required Directories

The backend needs these directories to be present:

```bash
mkdir uploads logs
```

> These are gitignored by default. They will hold uploaded files and server logs.

### 2.4 — Start the Backend Server

```bash
# Development mode (with auto-restart via nodemon)
npm run dev

# Production mode
npm start
```

The API will be available at: **http://localhost:5000/api**

---

## 🖥️ Step 3 — Configure the Frontend

Open a **new terminal window** (keep the backend running):

### 3.1 — Install Frontend Dependencies

```bash
cd Frontend
npm install
```

### 3.2 — Create the Environment File

```bash
# Create a .env file in the Frontend directory
echo VITE_API_URL=http://localhost:5000/api > .env
```

Or create the file manually with this content:

```env
# The base URL of the backend API
VITE_API_URL=http://localhost:5000/api

# App name (optional, used in page titles)
VITE_APP_NAME=ESTEM Admission
```

> In Vite, all environment variables must be prefixed with `VITE_` to be accessible in the browser.

### 3.3 — Start the Frontend Dev Server

```bash
npm run dev
```

The application will be available at: **http://localhost:5173**

---

## 🗄️ Step 4 — MongoDB Setup

### Option A — Local MongoDB

1. Start your local MongoDB service:
   ```bash
   # Windows (if installed as a service)
   net start MongoDB

   # Or start manually
   mongod --dbpath="C:/data/db"
   ```

2. The database `estem_admission` will be **created automatically** by Mongoose when the first document is inserted.

### Option B — MongoDB Atlas (Cloud)

1. Create a free account at [mongodb.com/atlas](https://www.mongodb.com/atlas)
2. Create a new **Cluster** (free tier M0 is sufficient for development)
3. Create a **database user** with read/write access
4. Whitelist your IP address (or use `0.0.0.0/0` for development)
5. Click "Connect" → "Connect your application" → Copy the connection string
6. Paste it into your `Backend/.env` as the value of `MONGO_URI`

---

## 🔍 Step 5 — Verify Everything Works

After starting both servers, verify:

| Check | URL | Expected Response |
|---|---|---|
| Backend health | `http://localhost:5000/api` | `{ "message": "ESTEM API is running..." }` |
| Frontend loads | `http://localhost:5173` | The ESTEM application renders |
| DB connection | Check backend terminal logs | `✅ MongoDB Connected: localhost` |

---

## 📦 Available NPM Scripts

### Backend (`/Backend`)

| Script | Command | Description |
|---|---|---|
| `dev` | `npm run dev` | Start server with Nodemon (auto-restarts on file changes) |
| `start` | `npm start` | Start server in production mode |
| `lint` | `npm run lint` | Run ESLint on all backend files |
| `format` | `npm run format` | Format all backend files with Prettier |

### Frontend (`/Frontend`)

| Script | Command | Description |
|---|---|---|
| `dev` | `npm run dev` | Start Vite development server with HMR |
| `build` | `npm run build` | Build optimized production bundle |
| `preview` | `npm run preview` | Preview the production build locally |
| `lint` | `npm run lint` | Run ESLint on all frontend files |
| `format` | `npm run format` | Format all frontend files with Prettier |

---

## 🐛 Common Issues & Solutions

### ❌ `ECONNREFUSED` — MongoDB not connecting
- **Cause:** MongoDB service is not running
- **Fix:** Start MongoDB with `net start MongoDB` (Windows) or `mongod` (manual)

### ❌ `JsonWebTokenError: invalid signature`
- **Cause:** The `JWT_SECRET` in your `.env` is empty or has changed
- **Fix:** Make sure `JWT_SECRET` is set to a non-empty string

### ❌ `CORS error` in the browser
- **Cause:** `CLIENT_URL` in the backend `.env` doesn't match the frontend URL
- **Fix:** Set `CLIENT_URL=http://localhost:5173` exactly

### ❌ Vite can't find `VITE_API_URL`
- **Cause:** The `.env` file in the Frontend directory is missing or incorrectly named
- **Fix:** Create `/Frontend/.env` with `VITE_API_URL=http://localhost:5000/api`

### ❌ File upload fails with 413 error
- **Cause:** File exceeds the server's body size limit
- **Fix:** Check the `MAX_FILE_SIZE` in `.env` and `express.json({ limit: '10mb' })` in `server.js`

---

## 📁 Project Directory Structure

```
PFE_COM_ESTEM/
│
├── Backend/                          # Express.js REST API
│   ├── config/
│   │   └── db.js                    # MongoDB connection logic
│   ├── controllers/                  # Request/response handlers (MVC Controllers)
│   │   ├── authController.js
│   │   ├── userController.js
│   │   ├── prospectController.js
│   │   ├── applicationController.js
│   │   ├── documentController.js
│   │   ├── chatController.js
│   │   └── statsController.js
│   ├── models/                       # Mongoose schemas (MVC Models)
│   │   ├── User.js
│   │   ├── Prospect.js
│   │   ├── Application.js
│   │   ├── Document.js
│   │   ├── Conversation.js
│   │   ├── Message.js
│   │   ├── Notification.js
│   │   ├── EmailLog.js
│   │   └── Log.js
│   ├── routes/                       # Express routers
│   │   ├── authRoutes.js
│   │   ├── userRoutes.js
│   │   ├── prospectRoutes.js
│   │   ├── applicationRoutes.js
│   │   ├── documentRoutes.js
│   │   ├── chatRoutes.js
│   │   └── statsRoutes.js
│   ├── middlewares/                  # Express middleware
│   │   ├── authMiddleware.js        # JWT verification
│   │   ├── adminMiddleware.js       # Role-based access control
│   │   ├── uploadMiddleware.js      # Multer file upload config
│   │   ├── validationMiddleware.js  # Request body validation
│   │   └── errorMiddleware.js       # Global error handler
│   ├── services/                     # External service integrations
│   │   ├── emailService.js          # Nodemailer email sending
│   │   └── aiService.js             # OpenAI / chatbot API calls
│   ├── utils/                        # Utility/helper functions
│   │   ├── AppError.js              # Custom error class
│   │   ├── asyncWrapper.js          # Async error wrapper
│   │   ├── generateToken.js         # JWT generation helper
│   │   └── responseFormatter.js     # Standardized API responses
│   ├── emails/                       # Email HTML templates
│   │   └── templates/
│   │       ├── welcome.html
│   │       ├── confirmation.html
│   │       ├── validation.html
│   │       ├── rejection.html
│   │       └── resetPassword.html
│   ├── uploads/                      # Uploaded files (gitignored)
│   ├── logs/                         # Application logs (gitignored)
│   ├── .env                          # Environment variables (gitignored)
│   ├── .env.example                  # Environment variable template
│   ├── .eslintrc.json               # ESLint configuration
│   ├── .prettierrc                  # Prettier configuration
│   ├── .gitignore
│   ├── package.json
│   └── server.js                    # Application entry point
│
├── Frontend/                         # React.js SPA
│   ├── public/
│   │   └── favicon.ico
│   ├── src/
│   │   ├── assets/                   # Images, fonts, static files
│   │   ├── components/               # Reusable UI components
│   │   │   ├── ui/                  # Generic UI (Button, Input, Modal, Badge...)
│   │   │   ├── layout/              # Layout components (Navbar, Sidebar, Footer)
│   │   │   └── shared/              # Shared feature components (ProtectedRoute, etc.)
│   │   ├── context/                  # React Context providers
│   │   │   ├── AuthContext.jsx
│   │   │   └── ThemeContext.jsx
│   │   ├── hooks/                    # Custom React Hooks
│   │   │   ├── useAuth.js
│   │   │   └── useLocalStorage.js
│   │   ├── layouts/                  # Page layout wrappers
│   │   │   ├── MainLayout.jsx       # Layout for prospect-facing pages
│   │   │   └── AdminLayout.jsx      # Layout for admin pages
│   │   ├── pages/                    # Route-level page components
│   │   │   ├── auth/
│   │   │   │   ├── LoginPage.jsx
│   │   │   │   ├── RegisterPage.jsx
│   │   │   │   └── ForgotPasswordPage.jsx
│   │   │   ├── prospect/
│   │   │   │   ├── DashboardPage.jsx
│   │   │   │   ├── ProfilePage.jsx
│   │   │   │   ├── ApplicationPage.jsx
│   │   │   │   └── DocumentsPage.jsx
│   │   │   ├── admin/
│   │   │   │   ├── AdminDashboardPage.jsx
│   │   │   │   ├── ProspectsPage.jsx
│   │   │   │   ├── ApplicationsPage.jsx
│   │   │   │   └── StatsPage.jsx
│   │   │   └── NotFoundPage.jsx
│   │   ├── services/                 # Axios API service functions
│   │   │   ├── api.js               # Axios instance configuration
│   │   │   ├── authService.js
│   │   │   ├── prospectService.js
│   │   │   ├── applicationService.js
│   │   │   └── documentService.js
│   │   ├── utils/                    # Utility functions
│   │   │   ├── formatDate.js
│   │   │   └── validators.js
│   │   ├── App.jsx                   # Root component with all routes
│   │   ├── main.jsx                  # React app entry point
│   │   └── index.css                 # Global CSS (Tailwind directives)
│   ├── .env                          # Vite environment variables (gitignored)
│   ├── .env.example
│   ├── .eslintrc.json
│   ├── .prettierrc
│   ├── .gitignore
│   ├── index.html
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.js
│
└── Rules/                            # Project documentation
    ├── README.md                     # Project overview
    ├── FEATURES.md                   # Feature specifications
    ├── ProjectRules.md               # Coding standards
    ├── SETUP.md                      # This file
    └── .env.example                  # Shared env variable reference
```