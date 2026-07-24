# 🎓 Plateforme ESTEM Admission - Documentation Complète de l'Architecture & Fichiers

Bienvenue dans la documentation officielle du projet **ESTEM Admission**. Ce document offre une explication exhaustive et détaillée de **chaque fichier et dossier** composant l'application, tant côté **Backend** (API Express / MongoDB / IA Chatbot) que côté **Frontend** (Application React Single Page / Vite / TailwindCSS), ainsi que la documentation technique et les diagrammes d'architecture.

---

## 📑 Table des Matières

1. [📌 Vue d'Ensemble du Projet](#-vue-densemble-du-projet)
2. [📁 Structure Générale du Dépôt](#-structure-générale-du-dépôt)
3. [⚙️ Backend (Serveur Node.js & Express)](#️-backend-serveur-nodejs--express)
   - [Fichiers Racine Backend](#fichiers-racine-backend)
   - [Configuration (`config/`)](#configuration-config)
   - [Contrôleurs (`controllers/`)](#contrôleurs-controllers)
   - [Middlewares (`middlewares/`)](#middlewares-middlewares)
   - [Modèles de Données Mongoose (`models/`)](#modèles-de-données-mongoose-models)
   - [Routes API (`routes/`)](#routes-api-routes)
   - [Services (`services/`)](#services-services)
   - [Utilitaires (`utils/`)](#utilitaires-utils)
   - [Templates & Logs (`emails/`, `logs/`)](#templates--logs-emails-logs)
4. [💻 Frontend (Interface React / Vite)](#-frontend-interface-react--vite)
   - [Fichiers Racine Frontend](#fichiers-racine-frontend)
   - [Point d'Entrée & Routage (`src/`)](#point-dentrée--routage-src)
   - [Services HTTP & Contexte (`services/`, `context/`)](#services-http--contexte-services-context)
   - [Composants Réutilisables (`components/`)](#composants-réutilisables-components)
   - [Layouts (`layouts/`)](#layouts-layouts)
   - [Pages de l'Application (`pages/`)](#pages-de-lapplication-pages)
   - [Données Réseau & Assets (`data/`, `assets/`, `public/`)](#données-réseau--assets-data-assets-public)
5. [📊 Diagrammes & Documentation (`diagrammes/`, `docs/`, `Rules/`)](#-diagrammes--documentation-diagrammes-docs-rules)

---

## 📌 Vue d'Ensemble du Projet

La plateforme **ESTEM Admission** est une application web complète dédiée à la digitalisation du processus d'admission de l'école ESTEM. Elle intègre :
- **Un Espace Candidat** : Dépôt et suivi dynamique des dossiers de candidature (Bachelier et Admission Parallèle), téléversement sécurisé de pièces justificatives.
- **Une Assistante Virtuelle IA (EVA)** : Chatbot intelligent basé sur l'IA Google Gemini (RAG) avec support vocal (Text-to-Speech) et textuel pour conseiller et guider les candidats 24/7.
- **Un Espace Administrateur** : Consultation, filtrage avancé, notation et validation administrative des candidatures, création des accès commerciaux et supervision des statistiques.
- **Un Espace Commercial** : Traitement final des dossiers, réorientation éventuelle des candidats, et envoi automatisé des e-mails officiels d'admission ou de refus avec génération des pièces jointes PDF.

---

## 📁 Structure Générale du Dépôt

```
Estem_Admission/
├── Backend/              # Serveur d'API REST Node.js, Express, MongoDB & Socket.io
├── Frontend/             # Application Web Client React 18, Vite & TailwindCSS
├── diagrammes/           # Spécifications visuelles (Sequence, Use Cases, Classes)
├── docs/                 # Plaquettes institutionnelles et médias
├── Rules/                # Guides de configuration, fonctionnalités et règles de projet
├── jsconfig.json         # Cartographie des modules et des chemins pour VS Code (Racine)
├── .gitignore            # Exclusions Git globales
├── package-lock.json     # Verrouillage des dépendances racine
└── details_de_fichiers.md # Documentation complète des fichiers du projet
```

---

## ⚙️ Backend (Serveur Node.js & Express)

Le backend repose sur **Node.js**, **Express.js**, **MongoDB (Mongoose)** et **Socket.io** pour les notifications et les échanges en temps réel.

### Fichiers Racine Backend

* 📄 **`Backend/server.js`**
  * **Rôle** : Point d'entrée principal de l'application serveur Node.js.
  * **Description** : Initialise le serveur HTTP Express et Socket.io. Configure les middlewares globaux (`cors`, `helmet`, `xss-clean`, rate-limiting), établit la connexion à la base de données MongoDB via `config/db.js`, monte l'ensemble des routes API sous le préfixe `/api`, gère le dossier statique d'uploads (`/uploads`) et instancie la gestion globale des erreurs.

* 📄 **`Backend/seed.js`**
  * **Rôle** : Script d'ensemencement (seeding) initial de la base de données.
  * **Description** : Popule la base MongoDB avec des jeux de données initiaux nécessaires au fonctionnement et au test : comptes utilisateur par défaut (`Admin`, `Commercial`), filières et exemples de candidatures de démonstration.

* 📄 **`Backend/reset-app.js`**
  * **Rôle** : Script utilitaire de réinitialisation de la base de données.
  * **Description** : Purge et réinitialise les collections (candidatures, messages, logs) en environnement de développement ou de démonstration.

* 📄 **`Backend/check_admin.js`**
  * **Rôle** : Script de vérification des comptes administrateurs.
  * **Description** : Interroge la base de données MongoDB pour vérifier l'existence et l'état des comptes avec le rôle `admin`.

* 📄 **`Backend/package.json`**
  * **Rôle** : Fichier de configuration NPM du projet backend.
  * **Description** : Répertorie les dépendances du serveur (`express`, `mongoose`, `jsonwebtoken`, `bcryptjs`, `socket.io`, `multer`, `winston`, `@google/generative-ai`, `gtts`, `nodemailer`) et les scripts d'exécution (`npm start`, `npm run dev`).

* 📄 **`Backend/package-lock.json`**
  * **Rôle** : Verrouillage des versions exactes des dépendances du backend.

* 📄 **`Backend/.env` & `Backend/.env.example`**
  * **Rôle** : Variables d'environnement du serveur backend.
  * **Description** : Stocke les clés et configurations sensibles (`PORT`, `MONGO_URI`, `JWT_SECRET`, `GEMINI_API_KEY`, `EMAIL_USER`, `EMAIL_PASS`).

* 📄 **`Backend/.gitignore`**
  * **Rôle** : Fichier d'exclusion Git spécifique au dossier Backend (ignore `node_modules`, `.env`, `uploads/`, `logs/`).

---

### Configuration (`Backend/config/`)

* 📄 **`Backend/config/db.js`**
  * **Rôle** : Module de connexion à MongoDB.
  * **Description** : Configure et établit la connexion asynchrone Mongoose à la base de données MongoDB avec gestion des erreurs et reconnexion.

* 📄 **`Backend/config/estem_programs.json`**
  * **Rôle** : Base de connaissances structurée des formations d'ESTEM.
  * **Description** : Fichier JSON contenant l'inventaire exhaustif des filières (Génie Informatique, Réseaux, Management, Finance, Prepas DHS...), conditions d'accès, diplômes et tarifs. Utilisé par le service IA pour alimenter la recherche de réponses (RAG).

---

### Contrôleurs (`Backend/controllers/`)

* 📄 **`Backend/controllers/authController.js`**
  * **Rôle** : Gestion de l'authentification et du profil utilisateur.
  * **Description** : Contient la logique d'inscription des candidats (`register`), de connexion (`login`), de génération des tokens JWT, de vérification d'obligation de changement de mot de passe (`requirePasswordChange`), et de réinitialisation de mot de passe via e-mail (`forgotPassword`, `resetPassword`).

* 📄 **`Backend/controllers/applicationController.js`**
  * **Rôle** : Traitement et gestion des candidatures.
  * **Description** : Contrôleur central de gestion des dossiers : création de candidature (Bachelier ou Admission Parallèle), téléversement des pièces justificatives, consultation par les admins/commerciaux, ajout de commentaires internes, génération/exportation de la fiche PDF, et validation de la décision commercial (envoi automatique d'e-mail d'admission ou de refus avec pièces jointes).

* 📄 **`Backend/controllers/chatController.js`**
  * **Rôle** : Gestion de l'assistante virtuelle IA EVA.
  * **Description** : Reçoit les messages textuels ou vocaux envoyés au chatbot, enregistre la session de conversation, sollicite le service IA Google Gemini avec RAG sur les formations ESTEM, et renvoie la réponse tout en émettant des événements Socket.io en temps réel pour le suivi admin.

* 📄 **`Backend/controllers/statsController.js`**
  * **Rôle** : Agrégation des métriques et des statistiques d'admission.
  * **Description** : Calcule les indicateurs clés (KPI) pour le tableau de bord d'administration : nombre total de candidatures, ventilation par filière/niveau, répartition par statut (En attente, Admis, Refusé, Réorienté), taux de conversion et statistiques de fréquentation du chatbot.

---

### Middlewares (`Backend/middlewares/`)

* 📄 **`Backend/middlewares/authMiddleware.js`**
  * **Rôle** : Sécurité et contrôle d'accès basé sur les rôles (RBAC).
  * **Description** : 
    * `protect` : Intercepte les requêtes HTTP, extrait et vérifie la validité du token JWT dans l'en-tête `Authorization: Bearer <token>`.
    * `restrictTo` / `adminOnly` / `commercialOnly` : Restreint l'accès aux routes API selon le rôle attribué à l'utilisateur connecté (`candidate`, `admin`, `commercial`).

* 📄 **`Backend/middlewares/errorMiddleware.js`**
  * **Rôle** : Gestion centralisée des erreurs Express.
  * **Description** : Intercepte toutes les erreurs levées dans l'application, les réformate sous un schéma JSON standardisé (`{ status, message, stack }`) et gère les cas particuliers (erreurs de validation Mongoose, tokens JWT expirés ou invalides).

* 📄 **`Backend/middlewares/uploadMiddleware.js`**
  * **Rôle** : Gestion du téléversement de fichiers (Multer).
  * **Description** : Configure le moteur de stockage disque `Multer` pour enregistrer les pièces justificatives des candidats dans le dossier `/uploads`, avec filtrage des extensions autorisées (PDF, PNG, JPG, JPEG) et limitation de taille de fichier.

---

### Modèles de Données Mongoose (`Backend/models/`)

* 📄 **`Backend/models/User.js`**
  * **Rôle** : Schéma Mongoose des utilisateurs de la plateforme.
  * **Description** : Définit les attributs d'un utilisateur (Nom, Prénom, Email, Mot de passe haché avec `bcryptjs`, Rôle [`candidate`, `admin`, `commercial`], indicateur `requirePasswordChange`, date de création).

* 📄 **`Backend/models/Application.js`**
  * **Rôle** : Schéma Mongoose central des candidatures.
  * **Description** : Modélise un dossier de candidature complet : référence candidat, type d'admission (`Bachelier` / `Admission Parallèle`), filière demandée, niveau d'études visé, notes obtenues/BAC, pièces justificatives téléversées (Diplôme, Relevés, CIN), statut du dossier (`Dossier envoyé`, `En cours de traitement`, `Admis`, `Non Admis`, `Admis Réorienté`), et historique des commentaires internes de l'Administration.

* 📄 **`Backend/models/Conversation.js`**
  * **Rôle** : Schéma Mongoose des sessions du chatbot EVA.
  * **Description** : Conserve la trace des sessions de chat (référence utilisateur ou prospect anonyme, date de début, statut de la conversation).

* 📄 **`Backend/models/Message.js`**
  * **Rôle** : Schéma Mongoose des messages individuels du chatbot.
  * **Description** : Stocke chaque message échangé dans une conversation (expéditeur [`user`, `assistant`, `admin`], contenu textuel, type [`text`, `audio`], horodatage).

* 📄 **`Backend/models/Prospect.js`**
  * **Rôle** : Schéma Mongoose des prospects capturés.
  * **Description** : Enregistre les coordonnées des visiteurs non inscrits ayant interagi avec l'assistante EVA (Nom, Email, Téléphone, Filière d'intérêt).

* 📄 **`Backend/models/Document.js`**
  * **Rôle** : Schéma Mongoose des pièces justificatives et fichiers.
  * **Description** : Stocke les métadonnées des documents téléversés (Nom du fichier, chemin d'accès, type MIME, taille, identifiant du propriétaire).

* 📄 **`Backend/models/Notification.js`**
  * **Rôle** : Schéma Mongoose des notifications système.
  * **Description** : Gère les alertes et notifications destinées aux candidats (changement de statut de leur dossier, message) ou aux admins (nouvelle candidature soumise).

* 📄 **`Backend/models/EmailLog.js`**
  * **Rôle** : Schéma Mongoose du journal d'envoi d'e-mails.
  * **Description** : Conserve un historique complet et inaltérable des e-mails envoyés par l'équipe commercial (Objet, destinataire, décision prise, pièces jointes incluses, date et heure d'envoi).

* 📄 **`Backend/models/Log.js`**
  * **Rôle** : Schéma Mongoose des journaux d'audit d'actions.
  * **Description** : Enregistre les actions d'audit clés (connexions, modifications de statut, accès administrateurs).

---

### Routes API (`Backend/routes/`)

* 📄 **`Backend/routes/authRoutes.js`** : Routes d'authentification (`/register`, `/login`, `/me`, `/forgot-password`, `/reset-password`, `/change-password`).
* 📄 **`Backend/routes/applicationRoutes.js`** : Routes d'administration et de gestion des dossiers de candidature (Création, lecture, filtres, export PDF, mise à jour du statut et validation des décisions commerciales).
* 📄 **`Backend/routes/chatRoutes.js`** : Routes d'interaction avec l'assistante virtuelle EVA et historique des conversations.
* 📄 **`Backend/routes/documentRoutes.js`** : Routes de téléchargement et d'accès sécurisé aux documents téléversés.
* 📄 **`Backend/routes/notificationRoutes.js`** : Routes de consultation et de marquage comme lues des notifications.
* 📄 **`Backend/routes/prospectRoutes.js`** : Routes d'enregistrement et de consultation des coordonnées prospects.
* 📄 **`Backend/routes/statsRoutes.js`** : Routes d'alimentation du tableau de bord de statistiques.
* 📄 **`Backend/routes/ttsRoutes.js`** : Route de conversion Text-to-Speech pour la voix vocale de l'assistante EVA.
* 📄 **`Backend/routes/userRoutes.js`** : Routes de gestion des comptes utilisateurs (création de comptes commerciaux par l'admin).

---

### Services (`Backend/services/`)

* 📄 **`Backend/services/aiService.js`**
  * **Rôle** : Service d'intégration de l'Intelligence Artificielle.
  * **Description** : Effectue les appels à l'API **Google Gemini AI**. Implémente le mécanisme de RAG (Retrieval-Augmented Generation) sur le fichier `config/estem_programs.json` afin de fournir des réponses précises, personnalisées et orientées sur les programmes de l'ESTEM.

* 📄 **`Backend/services/emailService.js`**
  * **Rôle** : Service d'envoi d'e-mails automatisés (`Nodemailer`).
  * **Description** : Formate et envoie les e-mails automatisés aux candidats : e-mail de confirmation d'inscription, e-mail officiel d'admission (avec lettres d'admission et grilles tarifaires PDF jointes), et e-mail de refus personnalisé.

---

### Utilitaires (`Backend/utils/`)

* 📄 **`Backend/utils/AppError.js`** : Classe d'erreur personnalisée dérivant de `Error` pour standardiser les exceptions opérationnelles avec code HTTP.
* 📄 **`Backend/utils/asyncWrapper.js`** : Wrapper d'ordre supérieur (`catchAsync`) simplifiant la gestion des promesses et évitant la répétition des blocs `try/catch` dans les contrôleurs Express.
* 📄 **`Backend/utils/generateToken.js`** : Générateur utilitaire de tokens JWT (JSON Web Tokens) signés.
* 📄 **`Backend/utils/logger.js`** : Journaliseur applicatif basé sur **Winston** pour l'enregistrement structuré des logs d'erreurs et des transactions.

---

### Templates & Logs (`Backend/emails/`, `Backend/logs/`)

* 📄 **`Backend/emails/templates/welcome.html`** : Modèle HTML de l'e-mail de bienvenue envoyé après l'inscription d'un candidat.
* 📄 **`Backend/logs/combined.log` & `error.log`** : Fichiers de journalisation générés dynamiquement par Winston.

---

## 💻 Frontend (Interface React / Vite)

Le frontend est développé en **React 18**, configuré avec **Vite** et stylisé avec **TailwindCSS** et **Framer Motion**.

### Fichiers Racine Frontend

* 📄 **`Frontend/index.html`** : Page HTML principale servant de point d'ancrage (`#root`) pour l'application Single Page.
* 📄 **`Frontend/vite.config.js`** : Configuration du bundler Vite (plugins React, serveur de dev local, proxification des requêtes API).
* 📄 **`Frontend/jsconfig.json`** : Configuration de résolution des modules JavaScript (paths `@/*` et type JSX React) pour les éditeurs.
* 📄 **`Frontend/package.json`** : Répertoire des dépendances Frontend (`react`, `react-router-dom`, `axios`, `lucide-react`, `framer-motion`, `recharts`, `socket.io-client`, `tailwindcss`).
* 📄 **`Frontend/eslint.config.js`** : Règles de contrôle qualité du code (Linter).
* 📄 **`Frontend/.env.example`** : Modèle de variables d'environnement client (`VITE_API_URL`, `VITE_SOCKET_URL`).
* 📄 **`Frontend/README.md`** : Guide de prise en main du module frontend.

---

### Point d'Entrée & Routage (`Frontend/src/`)

* 📄 **`Frontend/src/main.jsx`**
  * **Rôle** : Point d'entrée JavaScript du client React.
  * **Description** : Initialise le rendu DOM de l'application dans l'élément `#root` en l'enveloppant dans `<React.StrictMode>`.

* 📄 **`Frontend/src/App.jsx`**
  * **Rôle** : Composant racine de navigation et d'architecture.
  * **Description** : Définit la structure globale des routes via `React Router DOM`, intègre le fournisseur de contexte d'authentification (`AuthProvider`), et associe chaque URL aux layouts et pages correspondants.

* 📄 **`Frontend/src/App.css` & `Frontend/src/index.css`**
  * **Rôle** : Styles CSS globaux et directives Tailwind.
  * **Description** : Déclare les variables de couleurs ESTEM, les typographies, les animations et la configuration du design system Tailwind.

---

### Services HTTP & Contexte (`Frontend/src/services/`, `Frontend/src/context/`)

* 📄 **`Frontend/src/services/api.js`**
  * **Rôle** : Client HTTP de communication avec le Backend.
  * **Description** : Configure une instance **Axios** pré-configurée avec l'URL de base de l'API Backend. Ajoute automatiquement le token JWT `Authorization: Bearer <token>` depuis `localStorage` sur chaque requête sortante et intercepte les réponses 401 pour déconnecter l'utilisateur en cas de session expirée.

* 📄 **`Frontend/src/services/authService.js`**
  * **Rôle** : Encapsulation des requêtes d'authentification.
  * **Description** : Fournit les méthodes d'interaction avec les API d'authentification (`login`, `register`, `logout`, `getCurrentUser`, `forgotPassword`, `resetPassword`, `changePassword`).

* 📄 **`Frontend/src/context/AuthContext.jsx`**
  * **Rôle** : Gestionnaire central de l'état d'authentification React.
  * **Description** : Contexte React distribuant dans toute l'application l'état de l'utilisateur connecté, son rôle (`candidate`, `admin`, `commercial`), et les fonctions de connexion et de déconnexion.

---

### Composants Réutilisables (`Frontend/src/components/`)

#### Composants Partagés (`Frontend/src/components/shared/`)

* 📄 **`Frontend/src/components/shared/ProtectedRoute.jsx`**
  * **Rôle** : Protection des accès aux pages.
  * **Description** : Vérifie l'authentification et les privilèges de l'utilisateur avant d'afficher la page demandée, sinon le redirige vers la page de connexion `/login`.

* 📄 **`Frontend/src/components/shared/FloatingChatbot.jsx`**
  * **Rôle** : Widget flottant de l'assistante virtuelle EVA.
  * **Description** : Composant interactif disponible sur le site public et l'espace candidat. Permet de poser des questions par texte ou à la voix (micro / synthèse vocale TTS) et d'obtenir des conseils personnalisés en temps réel.

* 📄 **`Frontend/src/components/shared/AnimatedBackground.jsx`**
  * **Rôle** : Arrière-plan animé.
  * **Description** : Ajoute des effets visuels et des dégradés dynamiques fluides en arrière-plan des pages de l'application.

* 📄 **`Frontend/src/components/shared/ForcePasswordChangeModal.jsx`**
  * **Rôle** : Modal d'obligation de changement de mot de passe.
  * **Description** : S'affiche automatiquement à la première connexion d'un compte commercial créé par un administrateur pour forcer la personnalisation du mot de passe.

#### Composants Admin (`Frontend/src/components/admin/`)

* 📄 **`Frontend/src/components/admin/ApplicationDetailsModal.jsx`**
  * **Rôle** : Modal de consultation et de traitement complet d'une candidature.
  * **Description** : Composant clé pour les rôles Admin et Commercial :
    * **Consultation complète** : Informations personnelles, parcours académique, notes déclarées et consultation/téléchargement des pièces justificatives.
    * **Historique des commentaires internes** : Ajout et modification de notes internes entre membres de l'équipe admission.
    * **Workflow d'Admission à 2 Étapes** : 
      1. **Étape 1 (OK Admin)** : L'Admin doit d'abord accorder son approbation (`OK Admin` -> statut `Validé`).
      2. **Étape 2 (Commercial)** : Tant que l'OK Admin n'est pas accordé, l'envoi d'e-mail d'admission reste verrouillé pour le commercial. Une fois validé, le bouton se déverrouille.
    * **Aperçu & Vérification Interactive avant envoi** : Ouvre une sous-fenêtre permettant de personnaliser l'objet et le texte du message et de vérifier le rendu du gabarit visuel officiel ESTEM avant d'exécuter l'envoi au candidat.

---

### Layouts (`Frontend/src/layouts/`)

* 📄 **`Frontend/src/layouts/MainLayout.jsx`**
  * **Rôle** : Squelette visuel pour le grand public et les candidats.
  * **Description** : Intègre la barre de navigation supérieure (Navbar avec logo ESTEM et menu utilisateur), la zone de contenu principal et le pied de page (Footer).

* 📄 **`Frontend/src/layouts/AdminLayout.jsx`**
  * **Rôle** : Squelette visuel pour le back-office Admin / Commercial.
  * **Description** : Propose une barre latérale (Sidebar) rétractable contenant les raccourcis vers le Tableau de Bord, les Candidatures, les Prospects, les Conversations et les Statistiques.

---

### Pages de l'Application (`Frontend/src/pages/`)

#### Pages Publiques et Authentification

* 📄 **`Frontend/src/pages/LandingPage.jsx`** : Page de présentation principale d'ESTEM (Vitrine institutionnelle, filières, avantages, accès rapide aux candidatures).
* 📄 **`Frontend/src/pages/NotFoundPage.jsx`** : Page d'erreur 404 sur mesure.
* 📄 **`Frontend/src/pages/auth/LoginPage.jsx`** : Formulaire de connexion sécurisé pour candidats, admins et commerciaux.
* 📄 **`Frontend/src/pages/auth/RegisterPage.jsx`** : Formulaire de création de compte pour les futurs candidats.
* 📄 **`Frontend/src/pages/auth/ForgotPasswordPage.jsx`** : Interface de récupération de mot de passe oublié.

#### Pages Espace Candidat (`Frontend/src/pages/prospect/`)

* 📄 **`Frontend/src/pages/prospect/DashboardPage.jsx`** : Tableau de bord candidat synthétisant l'état d'avancement du dossier de candidature.
* 📄 **`Frontend/src/pages/prospect/ApplicationPage.jsx`** : Formulaire dynamique de candidature permettant de choisir le type d'admission (Bachelier ou Parallèle), de remplir la filière/niveau et de joindre les pièces justificatives.
* 📄 **`Frontend/src/pages/prospect/ChatPage.jsx`** : Interface d'échange dédiée en plein écran avec l'assistante virtuelle EVA.
* 📄 **`Frontend/src/pages/prospect/DocumentsPage.jsx`** : Interface de gestion et de dépôt complémentaire des pièces justificatives.
* 📄 **`Frontend/src/pages/prospect/ProfilePage.jsx`** : Consultation et mise à jour du profil personnel du candidat.

#### Pages Espace Administration (`Frontend/src/pages/admin/`)

* 📄 **`Frontend/src/pages/admin/AdminDashboardPage.jsx`** : Vue d'ensemble stratégique pour l'administration avec indicateurs et activités récentes.
* 📄 **`Frontend/src/pages/admin/ApplicationsPage.jsx`** : Interface de consultation des candidatures avec filtrage multi-critères (statut, filière, recherche par nom/prénom/référence) et pagination structurée.
* 📄 **`Frontend/src/pages/admin/ProspectsPage.jsx`** : Table de suivi des prospects avec recherche instantanée (Nom, Prénom, Gmail, Téléphone, Filière) et pagination sous forme de pages (10 prospects par page avec boutons Suivant / Précédent).
* 📄 **`Frontend/src/pages/admin/AdminConversationsPage.jsx`** : Centre de supervision en temps réel des conversations tenues par le chatbot EVA.
* 📄 **`Frontend/src/pages/admin/StatsPage.jsx`** : Tableaux graphiques et analyses décisionnelles avancées sur le recrutement et les candidatures.

---

### Données Réseau & Assets (`Frontend/src/data/`, `Frontend/src/assets/`, `Frontend/public/`)

* 📄 **`Frontend/src/data/estem_programs.json`** : Données locales JSON des filières ESTEM.
* 📄 **`Frontend/src/data/filieres.json`** : Liste répertoriée des filières pour les sélecteurs de formulaires.
* 📄 **`Frontend/src/data/faq.json`** : Questions/Réponses fréquentes.
* 📄 **`Frontend/src/data/update_faqs.cjs` & `update_ing.cjs`** : Scripts utilitaires de mise à jour automatique de la FAQ et des programmes.
* 📄 **`Frontend/src/assets/`** : Logotypes ESTEM, avatar EVA (`Avatar.png`), images d'illustration du carrousel.
* 📄 **`Frontend/public/tarifs/`** : Plaquettes et grilles tarifaires officielles d'ESTEM au format PDF.

---

## 📊 Diagrammes & Documentation (`diagrammes/`, `docs/`, `Rules/`)

* 📄 **`diagrammes/diagramme_usecase.md`** : Diagramme Mermaid des Cas d'Utilisation (Use Cases) détaillant les interactions des 3 rôles (Candidat, Administrateur, Commercial).
* 📄 **`diagrammes/diagramme_sequence.md`** : Diagramme Mermaid de Séquence Globale décrivant la chronologie complète d'une candidature de sa création à la réponse officielle.
* 📄 **`diagrammes/diagramme_classes.md`** : Diagramme Mermaid du modèle de classes de la base de données.
* 📄 **`docs/assets/Brochure Estem Maroc.pdf`** : Plaquette officielle de présentation d'ESTEM.
* 📄 **`Rules/ProjectRules.md`, `FEATURES.md`, `SETUP.md`** : Guides de configuration, règles d'architecture et inventaire des fonctionnalités.

---

*Document généré avec soin pour assurer la clarté et la maintenabilité du projet ESTEM Admission.*
