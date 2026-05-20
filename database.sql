-- Création de la base de données
CREATE DATABASE IF NOT EXISTS location_residence CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE location_residence;

-- Les tables sont créées automatiquement par Prisma migrate
-- Ce fichier est fourni pour référence

-- Pour initialiser un compte administrateur après la migration :
-- (Remplacez le hash par : bcrypt.hashSync('admin123', 10))

INSERT INTO User (id, nom, prenom, email, motDePasse, role, statut, createdAt, updatedAt)
VALUES (
  UUID(),
  'Admin',
  'Super',
  'admin@location-residence.mg',
  '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', -- mot de passe: admin123
  'ADMIN',
  'ACTIF',
  NOW(),
  NOW()
);
