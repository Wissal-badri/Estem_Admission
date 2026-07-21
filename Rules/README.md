# 🎓 ESTEM — Smart Admission & Prospect Management Platform

> A full-stack intelligent web application designed to modernize the student admission process at ESTEM (École Supérieure de Technologie et de Management).

---

## 📌 Overview

ESTEM's Smart Admission Platform replaces manual, paper-based admission workflows with a centralized, automated digital system. It enables prospective students to apply online, upload documents, track their application status in real time, and interact with an AI-powered chatbot — all from a single interface.

Administrators gain a powerful dashboard to manage prospects, review applications, validate or reject files, communicate automatically via email, and monitor key KPIs through rich data visualizations.

---

## 🎯 Project Goals

| Goal | Description |
|---|---|
| 🤖 AI Integration | An intelligent chatbot to guide, inform and pre-qualify prospects |
| 📋 Prospect Management | Full lifecycle from first contact to enrollment |
| 📁 Document Upload | Secure, validated file upload with storage management |
| 📧 Email Automation | Automatic notifications at every step of the process |
| 📊 Admin Dashboard | Real-time KPIs, statistics, and application analytics |
| 🔐 Security | JWT authentication, role-based access, hashed passwords |

---

## 🧰 Technology Stack

### Frontend

| Technology | Role |
|---|---|
| **React.js (Vite)** | Core UI framework — fast, component-based SPA |
| **Tailwind CSS** | Utility-first CSS for rapid, responsive design with dark mode |
| **React Router DOM** | Client-side routing (protected routes, layouts) |
| **Axios** | HTTP client for API communication with interceptors |
| **React Hook Form** | Performant form handling with minimal re-renders |
| **Context API** | Global state management (auth, theme, notifications) |

### Backend

| Technology | Role |
|---|---|
| **Node.js** | JavaScript runtime for the server |
| **Express.js** | Minimal, flexible HTTP framework for building the REST API |
| **MongoDB** | NoSQL database — flexible document storage for dynamic data |
| **Mongoose** | ODM (Object Document Mapper) for MongoDB schema definition |
| **JWT** | Stateless authentication — access tokens + refresh tokens |
| **bcrypt** | Secure password hashing before storing in the database |
| **Multer** | Middleware for handling multipart/form-data file uploads |
| **Nodemailer** | Email sending service (SMTP) for automated notifications |
| **dotenv** | Environment variable management — keeps secrets out of code |
| **cors** | Cross-Origin Resource Sharing configuration |

---

## 👤 User Roles

### 🎓 Prospect (Student Applicant)

A user who discovers ESTEM and wishes to apply for admission.

- **Register & Login** — Create an account and authenticate securely
- **Complete Profile** — Fill personal, academic and contact information
- **Chat with AI** — Get instant answers, guidance, and orientation from the chatbot
- **Submit Application** — Fill and submit the admission application form
- **Upload Documents** — Securely upload required files (ID, transcripts, etc.)
- **Track Status** — Monitor the real-time status of their dossier
- **Receive Emails** — Automated email notifications for each status change

### 🛡️ Administrator (ESTEM Staff)

A staff member at ESTEM who manages the entire admission pipeline.

- **Secure Login** — Dedicated admin authentication
- **Dashboard** — Overview of all KPIs and platform activity
- **Manage Prospects** — Search, filter, view and contact prospects
- **Manage Applications** — Review dossiers, add comments, validate or reject
- **Manage Documents** — View and download uploaded files
- **AI Conversations** — Access and review chatbot conversation logs
- **Statistics** — Charts and graphs for conversion rates, trends, volumes
- **Export Data** — Export prospect lists and reports to Excel or PDF

---

## 🤖 AI Chatbot Capabilities

The embedded AI assistant is designed to:

- Answer frequently asked questions about ESTEM programs, fees, requirements, and deadlines
- Guide and orient students toward the right program for their profile
- Collect preliminary information (name, contact, area of interest)
- Automatically create a prospect record in the database from conversation data
- Pre-fill admission form fields based on collected information
- Log and archive all conversation histories for admin review

---

## 🔐 Security Architecture

| Mechanism | Implementation |
|---|---|
| **Authentication** | JWT access tokens (short-lived) + refresh tokens (stored securely) |
| **Password Security** | bcrypt hashing with configurable salt rounds |
| **Authorization** | Role-based middleware (`isAuth`, `isAdmin`) on all protected routes |
| **Input Validation** | Server-side validation with descriptive error messages |
| **File Upload Security** | MIME-type filtering, file size limits, randomized filenames |
| **Environment Secrets** | All sensitive keys stored in `.env`, never committed to Git |
| **CORS** | Strict origin whitelisting to prevent unauthorized cross-origin requests |

---

## 🗄️ Database Collections (MongoDB)

| Collection | Description |
|---|---|
| `users` | All platform users (prospects and admins) with roles |
| `prospects` | Extended prospect profiles and admission interest data |
| `applications` | Admission dossiers with status tracking |
| `documents` | Metadata for uploaded files linked to applications |
| `conversations` | AI chatbot conversation sessions |
| `messages` | Individual messages within a conversation |
| `notifications` | In-app notification records |
| `emailLogs` | Log of all sent emails for audit purposes |
| `logs` | System activity and error logs |

---

## 🏗️ Architecture Overview

```
┌─────────────────────────────────────────┐
│           React.js Frontend              │
│   (Vite + Tailwind + React Router)      │
│                                          │
│  Pages → Components → Context → Axios   │
└───────────────┬─────────────────────────┘
                │  HTTP REST API (JSON)
                ▼
┌─────────────────────────────────────────┐
│         Express.js REST API              │
│                                          │
│  Routes → Controllers → Services →      │
│  Middlewares → Models (Mongoose)         │
└───────────────┬─────────────────────────┘
                │  Mongoose ODM
                ▼
┌─────────────────────────────────────────┐
│              MongoDB Atlas               │
│        (Cloud or Local Instance)         │
└─────────────────────────────────────────┘
                │  SMTP
                ▼
┌─────────────────────────────────────────┐
│          Nodemailer (Email)              │
│   (Gmail / SendGrid / Custom SMTP)       │
└─────────────────────────────────────────┘
                │  REST / SDK
                ▼
┌─────────────────────────────────────────┐
│          AI Service Layer                │
│   (OpenAI API or alternative LLM)        │
└─────────────────────────────────────────┘
```

---

## 🚀 Quick Start

See [SETUP.md](./SETUP.md) for full installation instructions.

```bash
# 1. Clone the repository
git clone <repository-url>

# 2. Setup and run the backend
cd Backend && npm install && npm run dev

# 3. Setup and run the frontend (in a new terminal)
cd Frontend && npm install && npm run dev
```

- **Frontend:** http://localhost:5173
- **Backend API:** http://localhost:5000/api

---

## 📁 Project Structure

```
PFE_COM_ESTEM/
├── Backend/          # Express.js REST API (MVC architecture)
├── Frontend/         # React.js SPA (Vite + Tailwind)
└── Rules/            # Project documentation and guidelines
    ├── README.md     # This file
    ├── FEATURES.md   # Detailed feature specifications
    ├── ProjectRules.md # Coding standards and conventions
    ├── SETUP.md      # Installation and configuration guide
    └── .env.example  # Environment variable template
```