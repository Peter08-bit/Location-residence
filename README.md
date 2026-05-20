# 🏠 Location du Résidence

Application web complète de gestion de location d'appartements, composée de :
- **Site vitrine** (public) — port 3000
- **Application client** (espace locataire) — port 3001
- **Panneau admin** (intégré dans l'app) — port 3001/admin
- **API Backend** (Node.js/Express) — port 5000

---

## 🛠️ Prérequis

- Node.js v18+
- XAMPP (MySQL sur le port 3306)
- npm ou yarn

---

## 🚀 Installation & Démarrage

### Étape 1 — Base de données

1. Démarrez **XAMPP** (Apache + MySQL)
2. Ouvrez **phpMyAdmin** → `http://localhost/phpmyadmin`
3. Créez une base de données nommée : `location_residence`
4. (Optionnel) Exécutez `database.sql` pour créer le compte admin initial

### Étape 2 — Backend

```bash
cd backend

# Copier le fichier .env
cp .env.example .env
# Éditez .env si votre MySQL a un mot de passe

# Installer les dépendances
npm install

# Générer le client Prisma
npx prisma generate

# Créer les tables (migration)
npx prisma migrate dev --name init

# Démarrer le serveur
npm run dev
```

Le backend sera disponible sur : http://localhost:5000

### Étape 3 — Site vitrine

```bash
cd frontend-site
npm install
npm run dev
```

Le site sera disponible sur : http://localhost:3000

### Étape 4 — Application client/admin

```bash
cd frontend-app
npm install
npm run dev
```

L'application sera disponible sur : http://localhost:3001

---

## 👤 Compte Administrateur

Après avoir exécuté le script SQL ou manuellement :

- **Email** : `admin@location-residence.mg`
- **Mot de passe** : `admin123`

> ⚠️ Changez ce mot de passe en production !

---

## 📁 Structure du projet

```
location-residence/
├── backend/                  # API Node.js/Express
│   ├── prisma/
│   │   └── schema.prisma     # Schéma de base de données
│   ├── src/
│   │   ├── server.js         # Point d'entrée
│   │   ├── cron.js           # Tâches planifiées (rappels, expirations)
│   │   ├── middleware/
│   │   │   └── auth.js       # Authentification JWT
│   │   └── routes/
│   │       ├── auth.js       # Inscription / Connexion
│   │       ├── maisons.js    # CRUD maisons
│   │       ├── locations.js  # Gestion des locations
│   │       ├── paiements.js  # Paiements (MVola, Orange Money, etc.)
│   │       ├── notifications.js
│   │       ├── admin.js      # Dashboard & gestion admin
│   │       ├── blog.js
│   │       └── contact.js
│   ├── uploads/              # Dossier images (créé automatiquement)
│   └── .env.example
│
├── frontend-site/            # Site vitrine public (React + TypeScript)
│   └── src/
│       ├── pages/
│       │   ├── Home.tsx
│       │   ├── Properties.tsx
│       │   ├── PropertyDetail.tsx
│       │   ├── Features.tsx
│       │   ├── Blog.tsx
│       │   └── Contact.tsx
│       └── components/
│           ├── Navbar.tsx
│           └── Footer.tsx
│
├── frontend-app/             # Application client + admin (React + TypeScript)
│   └── src/
│       ├── context/
│       │   └── AuthContext.tsx  # Gestion authentification + Socket.io
│       ├── components/
│       │   ├── AppLayout.tsx    # Sidebar client
│       │   └── AdminLayout.tsx  # Sidebar admin
│       └── pages/
│           ├── Login.tsx
│           ├── Register.tsx
│           ├── client/
│           │   ├── Dashboard.tsx
│           │   ├── MaisonsList.tsx
│           │   ├── MaisonDetail.tsx  # Formulaire de location + paiement
│           │   ├── MesLocations.tsx  # Renouvellement contrat
│           │   ├── Paiements.tsx
│           │   ├── Notifications.tsx
│           │   └── Profil.tsx
│           └── admin/
│               ├── AdminDashboard.tsx  # Graphiques (Recharts)
│               ├── AdminMaisons.tsx    # CRUD complet avec upload
│               ├── AdminDemandes.tsx   # Validation des demandes
│               ├── AdminLocations.tsx
│               ├── AdminClients.tsx    # Suspension / réactivation
│               ├── AdminPaiements.tsx
│               ├── AdminNotifications.tsx
│               ├── AdminBlog.tsx
│               └── AdminContacts.tsx
│
└── database.sql              # Script SQL d'initialisation
```

---

## ✨ Fonctionnalités

### Client
- ✅ Inscription / Connexion sécurisée (JWT)
- ✅ Catalogue des propriétés avec filtres
- ✅ Photos par pièce (chambre, salon, bureau, sdb, etc.)
- ✅ Formulaire de demande de location
- ✅ Paiement : MVola, Orange Money, Airtel Money, Carte bancaire, Virement
- ✅ Notifications temps réel (Socket.io)
- ✅ Rappels automatiques 3 jours avant expiration
- ✅ Renouvellement de contrat
- ✅ Blocage d'accès à l'expiration du contrat

### Admin
- ✅ Dashboard avec histogrammes et camembert (Recharts)
- ✅ Ajout/modification/suppression des maisons avec photos
- ✅ Validation/rejet des demandes de location
- ✅ Liste complète des locations
- ✅ Gestion des clients (suspension/réactivation)
- ✅ Suivi des paiements
- ✅ Notifications en temps réel
- ✅ Gestion du blog
- ✅ Messages de contact

### Site vitrine
- ✅ Page d'accueil avec héro animé
- ✅ Liste des propriétés avec filtres
- ✅ Détail propriété avec badge "Déjà prise"
- ✅ Page Fonctionnalités
- ✅ Blog
- ✅ Formulaire de contact

---

## 🔧 Variables d'environnement (.env)

```env
DATABASE_URL="mysql://root:@localhost:3306/location_residence"
JWT_SECRET="votre_secret_jwt_super_securise_2024"
PORT=5000
CLIENT_URL="http://localhost:3001"
SITE_URL="http://localhost:3000"
```

---

## 🎨 Stack technique

| Couche       | Technologie                        |
|-------------|-----------------------------------|
| Frontend    | React 18 + TypeScript              |
| Styling     | Tailwind CSS                       |
| Alertes     | SweetAlert2                        |
| Graphiques  | Recharts                           |
| Icônes      | Lucide React                       |
| Backend     | Node.js + Express                  |
| ORM         | Prisma                             |
| Base de données | MySQL (XAMPP)               |
| Auth        | JWT + bcryptjs                     |
| Temps réel  | Socket.io                          |
| Tâches cron | node-cron                          |
| Upload      | Multer                             |

---

## 📞 Support

Pour toute question, contactez-nous via le formulaire de contact du site.
