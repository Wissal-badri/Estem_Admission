# ✅ ESTEM Platform — Feature Specifications

> This document provides a detailed description of every feature planned for the ESTEM Smart Admission Platform. Each feature includes its scope, behavior, and technical notes.

---

## 🔐 Authentication Module

The authentication system is the foundation of the platform. It handles user identity, session management, and access control for both prospects and administrators.

### ✔ Registration (Prospect)
- A new prospect can create an account by providing their name, email, password, and basic info
- Password must be hashed with `bcrypt` before being stored — **never stored in plaintext**
- Upon successful registration, a **confirmation email** is automatically sent via Nodemailer
- A `User` record is created with `role: 'prospect'`

### ✔ Login
- Users authenticate with email and password
- On success, the server issues a **signed JWT access token** (short-lived, e.g. 15 min)
- A **refresh token** (long-lived, e.g. 7 days) is also issued to allow silent re-authentication
- The access token is stored in memory (not localStorage) for XSS protection; the refresh token can be stored in an HTTP-only cookie

### ✔ Logout
- The client-side token is cleared from state
- The refresh token is invalidated on the server (blacklist or DB deletion)
- The user is redirected to the login page

### ✔ Forgot Password
- User submits their email address
- The system generates a **time-limited password reset token** (hashed, stored in DB)
- A reset link is emailed to the user
- User clicks the link, enters a new password, token is consumed and invalidated

### ✔ JWT Protection
- All protected API routes require a valid `Authorization: Bearer <token>` header
- The `authMiddleware` verifies the token signature, expiry, and user existence
- The `adminMiddleware` additionally checks that the user's role is `admin`

---

## 🎓 Prospect Features

The prospect is the core user of the platform — a student who wishes to apply to ESTEM.

### 📝 Create & Edit Profile
- After registration, the prospect completes their profile: photo, phone, address, date of birth, last diploma, field of interest
- The profile can be updated at any time from the "My Profile" page
- Profile completeness percentage is shown to encourage completion

### 🔍 Browse Programs
- Prospects can view available programs (formations) offered by ESTEM
- Each program page shows: duration, required level, description, fees, and prerequisites
- Programs are managed by the admin and stored in MongoDB

### 💬 Chat with AI Assistant
- A floating chat widget available on all pages
- The chatbot uses the OpenAI API (or equivalent) to answer questions about ESTEM
- It can collect the user's information and offer to **auto-fill the application form**
- Each conversation is saved as a `Conversation` document linked to the user

### 📋 Submit Application (Dossier)
- The prospect fills a structured admission form: chosen program, academic background, motivation, etc.
- The form uses **React Hook Form** for validation and optimized performance
- On submission, an `Application` document is created with `status: 'pending'`
- A confirmation email is automatically sent to the prospect

### 📁 Upload Documents
- The application requires supporting documents: national ID, baccalaureate, transcripts, photo, etc.
- Files are uploaded via **Multer** on the backend
- Allowed file types: PDF, JPG, PNG (validated server-side)
- Maximum file size: 5MB per file (configurable in `.env`)
- Files are stored in the `/uploads` directory (or cloud storage in production) with randomized names

### 📊 Track Application Status
- The "My Application" page shows the current status of the dossier:
  - `pending` → Under review
  - `in_review` → Being processed by admin
  - `validated` → Accepted
  - `rejected` → Not accepted
  - `incomplete` → Missing documents
- Each status change triggers an automatic **email notification**

### 📧 Receive Email Notifications
- Automated emails are sent at key moments:
  - Account creation → Welcome email
  - Application submitted → Confirmation email
  - Status change → Status update email
  - Document request → Action required email
  - Password reset → Reset link email

---

## 🛡️ Administrator Features

The admin has full control over the platform and the admission pipeline.

### 🔑 Secure Admin Login
- Admins log in through a dedicated `/admin/login` route
- Admin accounts can only be created server-side (no public admin registration)
- Failed login attempts should be logged for audit purposes

### 📊 Dashboard (Main Overview)
- The first screen an admin sees after login
- Displays real-time KPIs:
  - Total prospects registered this month
  - Total applications submitted
  - Applications pending review
  - Validated vs. rejected ratio
  - Recent activity feed
- Uses **Recharts** or **Chart.js** for visual graphs

### 👥 Prospect Management
- Paginated, searchable, filterable list of all prospects
- Filters by: program interest, registration date, status, city
- Click on a prospect to view their full profile and application history
- Admin can send a manual email or in-app message to any prospect
- Admin can export the list to **Excel** or **PDF**

### 📋 Application Management (Dossier Review)
- List of all applications with status filters
- Click on an application to open the full dossier view:
  - Applicant profile
  - Form responses
  - Uploaded documents (preview or download)
  - Admin notes/comments section
- Admin actions available: **Validate**, **Reject**, **Request More Info**, **Mark Incomplete**
- Every action triggers the appropriate automated email to the prospect

### 📁 Document Management
- Admin can browse, download, or delete uploaded documents
- Documents are displayed with their upload date, file type, and associated application

### 💬 AI Conversation Logs
- Admin can view all chatbot conversation histories
- Useful for understanding common questions, improving the AI, or following up with prospects
- Conversations can be filtered by date, user, or keyword

### 📈 Statistics & Analytics
- Detailed analytics page with:
  - Monthly prospect registration trends (line chart)
  - Application funnel (bar chart): registered → applied → validated
  - Conversion rates
  - Geographic distribution of applicants (if location data is collected)
  - Source tracking (chatbot vs. direct registration)
- Time range selector (last 7 days, 30 days, 3 months, 1 year)

### 📤 Export Functionality
- Export prospect lists to **Excel** (using `exceljs` or `xlsx` library)
- Export application reports to **PDF** (using `pdfkit` or `puppeteer`)

---

## 🤖 AI Chatbot Module

The chatbot is a key differentiator of this platform.

### 💬 Frequently Asked Questions
- Pre-loaded with knowledge about ESTEM: programs, admission requirements, deadlines, fees, campus, contacts
- Falls back to OpenAI API for questions outside the knowledge base

### 🧭 Student Orientation
- Conducts a short dialogue to understand the student's profile and goals
- Recommends the most suitable program based on their answers

### 📝 Information Collection & Profile Pre-fill
- Collects name, email, phone, and area of interest during conversation
- Offers to automatically create a prospect account or pre-fill the application form
- Saves collected data as a `Prospect` record in the database

### 🗂️ Conversation History
- Every session is saved as a `Conversation` document
- Each message (user + AI) is saved as a `Message` document
- Both the prospect and admin can view conversation history

---

## 📧 Email Notification System

Automated, template-based emails sent at critical workflow points.

| Trigger | Email Type | Recipient |
|---|---|---|
| Account created | Welcome email | Prospect |
| Application submitted | Confirmation | Prospect |
| Application validated | Acceptance letter | Prospect |
| Application rejected | Rejection notice | Prospect |
| Document missing | Action required | Prospect |
| Inactivity (7+ days) | Re-engagement | Prospect |
| New application received | Alert notification | Admin |

- Email templates are stored in `/Backend/emails/templates/`
- All sent emails are logged in the `emailLogs` collection for audit

---

## 📊 Dashboard & Analytics

### Real-Time Metrics
- Live counters for prospects, applications, pending reviews
- Recent actions feed (last 10 events)

### Charts & Graphs
- **Line Chart**: Monthly new registrations over time
- **Bar Chart**: Application status distribution
- **Pie Chart**: Program popularity breakdown
- **Funnel Chart**: Prospect → Application → Validation conversion

### KPI Cards
- Total Prospects | Total Applications | Validated | Rejected | Pending
- Month-over-month percentage change indicators

---

## 🔒 Security Features

| Feature | Implementation Detail |
|---|---|
| JWT Auth | Short-lived access tokens, HTTP-only refresh tokens |
| Password Hashing | bcrypt with 12 salt rounds |
| Route Protection | `protect` middleware checks token on every private route |
| Role Guard | `restrictTo('admin')` middleware blocks non-admin access |
| File Validation | MIME type + extension whitelist, max size check |
| Rate Limiting | `express-rate-limit` to prevent brute-force attacks |
| Helmet | HTTP security headers via `helmet` package |
| Input Sanitization | Sanitize all user inputs to prevent NoSQL injection |
| CORS | Strict whitelist of allowed origins (only frontend URL) |
| Audit Logs | All critical actions (login, validation, rejection) are logged |