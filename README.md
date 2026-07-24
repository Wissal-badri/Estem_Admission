<div align="center">

<img src="docs/assets/logo.png" alt="ESTEM Logo" width="220" />

<br/>

# ESTEM — Plateforme d'Admission Intelligente

<img src="docs/assets/banner.png" alt="ESTEM Platform Banner" width="100%" style="border-radius: 12px;" />

<br/><br/>

[![Node.js](https://img.shields.io/badge/Node.js-18+-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org)
[![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://reactjs.org)
[![MongoDB](https://img.shields.io/badge/MongoDB-6+-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://mongodb.com)
[![Express](https://img.shields.io/badge/Express.js-4-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com)
[![JWT](https://img.shields.io/badge/JWT-Auth-F05A1E?style=for-the-badge&logo=jsonwebtokens&logoColor=white)](https://jwt.io)

<br/>

**Une plateforme web intelligente et moderne pour gérer les prospects et les inscriptions de l'ESTEM**  
*(École Supérieure de Technologie et de Management)*

<br/>

[🚀 Démarrage rapide](#-démarrage-rapide) • [✨ Fonctionnalités](#-fonctionnalités) • [🏗️ Architecture](#%EF%B8%8F-architecture) • [📁 Structure](#-structure-du-projet) • [📖 Documentation](#-documentation)

</div>

---

## ✨ Fonctionnalités

<table>
<tr>
<td width="50%">

### 🎓 Espace Prospect
- **Inscription & Connexion** sécurisée (JWT)
- **Profil complet** avec informations académiques
- **Dossier de candidature** en ligne
- **Upload sécurisé** des documents (PDF, JPG, PNG)
- **Suivi en temps réel** du statut du dossier
- **Assistant IA** pour orientation et questions
- **Notifications email** automatiques

</td>
<td width="50%">

### 🛡️ Espace Administrateur
- **Dashboard** avec KPIs en temps réel
- **Gestion des prospects** (recherche, filtres, export)
- **Gestion des candidatures** (validation, refus, commentaires)
- **Statistiques avancées** avec graphiques interactifs
- **Conversations IA** — historique complet
- **Envoi d'emails** automatisés à chaque étape
- **Export Excel / PDF** des données

</td>
</tr>
<tr>
<td width="50%">

### 🤖 Assistant IA Intégré
- Répond aux questions sur les programmes ESTEM
- Guide les étudiants vers la bonne filière
- Collecte les informations et **crée automatiquement** un prospect
- Pré-remplit les formulaires d'admission
- Historique des conversations sauvegardé

</td>
<td width="50%">

### 🔐 Sécurité
- **JWT** — tokens courte durée + refresh tokens
- **bcrypt** — hachage des mots de passe (12 rounds)
- **Helmet** — en-têtes HTTP sécurisés
- **Rate limiting** — protection brute-force
- **Multer** — validation MIME des fichiers
- **Sanitisation** — protection injection NoSQL

</td>
</tr>
</table>

---

## 🏗️ Architecture

```
┌────────────────────────────────────────────────────────┐
│                React.js Frontend (Vite)                │
│         Tailwind CSS · React Router · Axios            │
│     Context API · React Hook Form · Recharts           │
└───────────────────────┬────────────────────────────────┘
                        │  REST API (JSON) — /api/*
                        ▼
┌────────────────────────────────────────────────────────┐
│              Express.js REST API (Node.js)             │
│    Routes → Controllers → Services → Middlewares       │
│         Mongoose ODM · JWT · Multer · Nodemailer       │
└───────────────────────┬────────────────────────────────┘
                        │  Mongoose
                        ▼
┌────────────────────────────────────────────────────────┐
│                     MongoDB Atlas                      │
│  Users · Prospects · Applications · Documents         │
│  Conversations · Messages · Notifications · Logs      │
└───────────────────────┬────────────────────────────────┘
                        │
          ┌─────────────┴──────────────┐
          ▼                            ▼
┌──────────────────┐        ┌──────────────────────┐
│  Nodemailer      │        │   OpenAI API         │
│  (SMTP Email)    │        │   (AI Chatbot)       │
└──────────────────┘        └──────────────────────┘
```

---

## 🛠️ Stack Technique

| Couche | Technologie | Rôle |
|--------|-------------|------|
| **Frontend** | React.js 18 + Vite | SPA — interface utilisateur |
| **Style** | Tailwind CSS v4 | Design system premium |
| **Routing** | React Router DOM v6 | Navigation + routes protégées |
| **HTTP** | Axios | Communication API avec interceptors |
| **Formulaires** | React Hook Form | Validation performante |
| **État global** | Context API | Auth + thème |
| **Charts** | Recharts | Graphiques interactifs |
| **Backend** | Node.js + Express.js | API REST |
| **Base de données** | MongoDB + Mongoose | Stockage des données |
| **Auth** | JSON Web Tokens | Sessions stateless |
| **Passwords** | bcryptjs | Hachage sécurisé |
| **Upload** | Multer | Gestion fichiers multi-format |
| **Email** | Nodemailer | Notifications SMTP |
| **IA** | OpenAI API | Chatbot intelligent |
| **Logs** | Winston | Journalisation structurée |
| **Notifications** | react-hot-toast | Toasts élégants |

---

## 🗄️ Modèles de Données (MongoDB)

| Collection | Description |
|---|---|
| `users` | Tous les utilisateurs (prospects + admins) avec rôles et auth |
| `prospects` | Profil étendu : infos académiques, adresse, programme souhaité |
| `applications` | Dossiers d'admission avec historique de statuts complet |
| `documents` | Métadonnées des fichiers uploadés (PDF, images) |
| `conversations` | Sessions de chat avec l'assistant IA |
| `messages` | Messages individuels avec métadonnées OpenAI (tokens) |
| `notifications` | Notifications in-app par utilisateur |
| `emailLogs` | Journal d'audit de tous les emails envoyés |
| `logs` | Journal d'activité et d'erreurs système |

---

## 📁 Structure du Projet

```
PFE_COM_ESTEM/
│
├── 📂 Backend/                        # API REST Express.js (MVC)
│   ├── config/db.js                  # Connexion MongoDB
│   ├── controllers/                  # Logique métier HTTP
│   │   ├── authController.js         # Register, Login, Forgot/Reset Password
│   │   ├── applicationController.js  # Gestion des dossiers
│   │   ├── chatController.js         # Chatbot IA
│   │   └── statsController.js        # Statistiques & KPIs
│   ├── models/                       # Schémas Mongoose
│   ├── routes/                       # Routeurs Express
│   ├── middlewares/                  # Auth, Upload, Erreurs
│   ├── services/
│   │   ├── emailService.js           # Envoi email Nodemailer
│   │   └── aiService.js             # Intégration OpenAI
│   ├── utils/
│   │   ├── AppError.js              # Classe d'erreur personnalisée
│   │   ├── asyncWrapper.js          # HOF anti-try/catch
│   │   ├── generateToken.js         # Utilitaires JWT
│   │   └── logger.js                # Winston logger
│   ├── emails/templates/            # Templates HTML emails
│   ├── uploads/                     # Fichiers uploadés (gitignored)
│   ├── logs/                        # Logs serveur (gitignored)
│   ├── .env.example                 # Modèle de variables d'environnement
│   ├── package.json
│   └── server.js                   # Point d'entrée — Express App
│
├── 📂 Frontend/                       # SPA React.js (Vite)
│   ├── src/
│   │   ├── context/AuthContext.jsx   # État global authentification
│   │   ├── services/api.js          # Instance Axios configurée
│   │   ├── layouts/
│   │   │   ├── AdminLayout.jsx      # Layout sidebar admin
│   │   │   └── MainLayout.jsx       # Layout navbar prospect
│   │   ├── components/shared/
│   │   │   └── ProtectedRoute.jsx   # Guards de routes (rôles)
│   │   ├── pages/
│   │   │   ├── auth/                # Login, Register, ForgotPassword
│   │   │   ├── prospect/            # Dashboard, Candidature, Chat, Profil
│   │   │   └── admin/               # Dashboard admin, Prospects, Stats
│   │   ├── App.jsx                  # Routes centralisées
│   │   └── index.css                # Système de design ESTEM
│   └── vite.config.js
│
├── 📂 Rules/                          # Documentation du projet
│   ├── README.md                    # Vue d'ensemble
│   ├── FEATURES.md                  # Spécifications fonctionnelles
│   ├── ProjectRules.md              # Standards de code
│   ├── SETUP.md                     # Guide d'installation détaillé
│   └── .env.example                 # Template variables d'env
│
└── 📂 docs/assets/                    # Assets du README
    ├── banner.png
    └── logo.png
```

---

## 🚀 Démarrage Rapide

### Prérequis
- **Node.js** v18+ — [nodejs.org](https://nodejs.org)
- **MongoDB** local ou compte [MongoDB Atlas](https://mongodb.com/atlas)
- **npm** v9+

### 1. Cloner le dépôt

```bash
git clone https://github.com/Wissal-badri/Estem_Admission.git
cd Estem_Admission
```

### 2. Configurer le Backend

```bash
cd Backend
npm install

# Créer le fichier d'environnement
copy .env.example .env
# ⚠️ Puis remplir les valeurs dans .env (MONGO_URI, JWT_SECRET, EMAIL_*, OPENAI_API_KEY)

# Créer les dossiers requis
mkdir uploads logs

# Lancer en mode développement
npm run dev
```

✅ L'API sera disponible sur **http://localhost:5000/api**

### 3. Configurer le Frontend

```bash
# Dans un nouveau terminal
cd Frontend
npm install

# Créer le fichier d'environnement
echo VITE_API_URL=http://localhost:5000/api > .env

# Lancer en mode développement
npm run dev
```

✅ L'application sera disponible sur **http://localhost:5173**

### 4. Variables d'Environnement (Backend)

Créez `Backend/.env` en copiant `Backend/.env.example` :

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/estem_admission
JWT_SECRET=votre_cle_secrete_minimum_32_caracteres
JWT_EXPIRE=7d
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=votre_email@gmail.com
EMAIL_PASS=votre_mot_de_passe_application
CLIENT_URL=http://localhost:5173
OPENAI_API_KEY=sk-votre-cle-openai
```

> ⚠️ **Important :** Ne jamais commiter le fichier `.env`. Il est déjà listé dans `.gitignore`.

---

## 📖 Documentation

| Fichier | Description |
|---|---|
| [details_de_fichiers.md](details_de_fichiers.md) | Documentation détaillée de chaque fichier du projet |
| [Rules/README.md](Rules/README.md) | Vue d'ensemble et architecture du projet |
| [Rules/FEATURES.md](Rules/FEATURES.md) | Spécifications détaillées de toutes les fonctionnalités |
| [Rules/ProjectRules.md](Rules/ProjectRules.md) | Standards de code, conventions et règles à respecter |
| [Rules/SETUP.md](Rules/SETUP.md) | Guide d'installation complet avec dépannage |
| [Backend/.env.example](Backend/.env.example) | Modèle de configuration du serveur |

---

## 🌿 Convention Git (Git Flow)

| Branche | Rôle |
|---|---|
| `main` | Code prêt pour la production — branche protégée |
| `develop` | Branche d'intégration — merge des features ici |
| `feature/<nom>` | Nouvelles fonctionnalités (ex: `feature/chatbot`) |
| `fix/<nom>` | Corrections de bugs (ex: `fix/login-redirect`) |
| `hotfix/<nom>` | Corrections urgentes de production |

**Format des commits (Conventional Commits) :**
```
feat(auth): add JWT refresh token rotation
fix(upload): validate MIME type before storage
docs(readme): update architecture diagram
```

---

## 👥 Équipe

<div align="center">

Développé dans le cadre d'un **Projet de Fin d'Études (PFE)**  
pour l'**ESTEM — École Supérieure de Technologie et de Management**

<br/>

[![ESTEM](https://img.shields.io/badge/ESTEM-Reconnue_par_l'État-F05A1E?style=for-the-badge)](https://www.estem.ma)
[![License](https://img.shields.io/badge/License-MIT-1A1A2E?style=for-the-badge)](LICENSE)

<br/>

*© 2025 ESTEM — Tous droits réservés*

</div>
