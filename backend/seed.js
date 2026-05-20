/**
 * Script de seed - Données de démonstration
 * Usage: node seed.js
 * 
 * Crée: 1 admin + 2 clients + 6 maisons de démonstration
 */

const { PrismaClient } = require('@prisma/client')
const bcrypt = require('bcryptjs')

const prisma = new PrismaClient()

async function seed() {
  console.log('🌱 Initialisation des données de démonstration...\n')

  try {
    // ── ADMIN ──────────────────────────────────────────
    let admin = await prisma.user.findUnique({ where: { email: 'admin@location-residence.mg' } })
    if (!admin) {
      admin = await prisma.user.create({
        data: {
          nom: 'Admin',
          prenom: 'Super',
          email: 'admin@location-residence.mg',
          motDePasse: await bcrypt.hash('admin123', 10),
          role: 'ADMIN',
          statut: 'ACTIF',
        }
      })
      console.log('✅ Admin créé:', admin.email)
    } else {
      console.log('⏭️  Admin déjà existant:', admin.email)
    }

    // ── CLIENTS ────────────────────────────────────────
    const clientsData = [
      { nom: 'Rakoto', prenom: 'Jean', email: 'jean.rakoto@gmail.com', tel: '+261 34 00 111 11' },
      { nom: 'Rasoa',  prenom: 'Marie', email: 'marie.rasoa@gmail.com', tel: '+261 33 00 222 22' },
    ]
    for (const c of clientsData) {
      const exists = await prisma.user.findUnique({ where: { email: c.email } })
      if (!exists) {
        await prisma.user.create({
          data: {
            nom: c.nom, prenom: c.prenom, email: c.email,
            telephone: c.tel,
            motDePasse: await bcrypt.hash('client123', 10),
            role: 'CLIENT', statut: 'ACTIF',
          }
        })
        console.log('✅ Client créé:', c.email)
      }
    }

    // ── MAISONS ────────────────────────────────────────
    const maisonsData = [
      {
        titre: 'Appartement F3 Ivandry - Vue panoramique',
        description: 'Magnifique appartement F3 au 4ème étage avec vue panoramique sur la ville. Entièrement meublé et équipé, idéal pour famille ou couple. Proche des grandes surfaces et des transports.',
        adresse: 'Lot II J 45, Ivandry', ville: 'Antananarivo', quartier: 'Ivandry',
        prixMensuel: 850000, caution: 1700000, superficie: 85,
        nombreChambres: 3, nombreSalles: 2, categorie: 'APPARTEMENT',
        equipements: 'WiFi Fibre, Climatisation, Parking, Gardien 24h, Eau chaude, Cuisine équipée',
        statut: 'DISPONIBLE',
      },
      {
        titre: 'Studio Meublé Analakely - Centre-ville',
        description: 'Studio moderne entièrement meublé en plein centre d\'Antananarivo. Idéal pour étudiant ou jeune professionnel. Accès facile à tous les services.',
        adresse: 'Rue Rainitovo, Analakely', ville: 'Antananarivo', quartier: 'Analakely',
        prixMensuel: 350000, caution: 700000, superficie: 35,
        nombreChambres: 1, nombreSalles: 1, categorie: 'STUDIO',
        equipements: 'WiFi, Eau chaude, Sécurité, Proche marché',
        statut: 'DISPONIBLE',
      },
      {
        titre: 'Villa 4 chambres avec Piscine - Ambohitrarahaba',
        description: 'Superbe villa avec jardin et piscine privée dans un quartier résidentiel calme. 4 chambres spacieuses, grand salon, salle à manger et bureau. Idéal pour grande famille.',
        adresse: 'Résidence Les Jacarandas, Ambohitrarahaba', ville: 'Antananarivo', quartier: 'Ambohitrarahaba',
        prixMensuel: 2500000, caution: 5000000, superficie: 250,
        nombreChambres: 4, nombreSalles: 3, categorie: 'VILLA',
        equipements: 'Piscine, Jardin, Parking 3 voitures, Gardien, WiFi Fibre, Groupe électrogène, Cuisine américaine',
        statut: 'DISPONIBLE',
      },
      {
        titre: 'Duplex Luxe Ankadifotsy - 3 chambres',
        description: 'Duplex de standing avec finitions haut de gamme. Salon double hauteur, 3 chambres avec placards intégrés, 2 salles de bain, terrasse privée avec vue.',
        adresse: 'Immeuble Le Cristal, Ankadifotsy', ville: 'Antananarivo', quartier: 'Ankadifotsy',
        prixMensuel: 1800000, caution: 3600000, superficie: 160,
        nombreChambres: 3, nombreSalles: 2, categorie: 'DUPLEX',
        equipements: 'Terrasse, Parking, Ascenseur, Sécurité 24h, WiFi, Climatisation centrale',
        statut: 'DISPONIBLE',
      },
      {
        titre: 'Appartement F2 Toamasina - Face à la mer',
        description: 'Bel appartement F2 avec vue sur l\'Océan Indien. Idéalement situé, à 2 minutes de la plage. Ambiance tropicale garantie.',
        adresse: 'Bord de mer, Toamasina', ville: 'Toamasina', quartier: 'Bord de mer',
        prixMensuel: 600000, caution: 1200000, superficie: 65,
        nombreChambres: 2, nombreSalles: 1, categorie: 'APPARTEMENT',
        equipements: 'Vue mer, WiFi, Ventilateurs, Cuisine équipée, Parking',
        statut: 'DISPONIBLE',
      },
      {
        titre: 'Maison Familiale Antsirabe - 5 pièces',
        description: 'Grande maison familiale dans la ville des eaux. Jardin arboré, 3 chambres, salon et salle à manger séparés. Quartier calme et verdoyant.',
        adresse: 'Cité des Fleurs, Antsirabe', ville: 'Antsirabe', quartier: 'Cité des Fleurs',
        prixMensuel: 500000, caution: 1000000, superficie: 120,
        nombreChambres: 3, nombreSalles: 2, categorie: 'MAISON',
        equipements: 'Jardin, Parking, Eau chaude, Cheminée, Cuisine',
        statut: 'DISPONIBLE',
      },
    ]

    for (const m of maisonsData) {
      const exists = await prisma.maison.findFirst({ where: { titre: m.titre } })
      if (!exists) {
        await prisma.maison.create({ data: m })
        console.log('✅ Maison créée:', m.titre)
      } else {
        console.log('⏭️  Maison déjà existante:', m.titre)
      }
    }

    // ── BLOG ──────────────────────────────────────────
    const blogs = [
      { titre: 'Comment bien choisir son appartement à Antananarivo', auteur: 'Admin', categorie: 'Conseils', contenu: 'Choisir un appartement à Antananarivo peut sembler complexe avec les nombreux quartiers disponibles. Voici nos conseils pour faire le bon choix...\n\nIvandry est idéal pour les familles avec ses écoles et ses grandes surfaces. Ankadifotsy attire les jeunes professionnels pour son dynamisme. Analakely reste le choix des amateurs du centre-ville animé.\n\nPensez toujours à vérifier l\'état des canalisations, la qualité de la connexion internet disponible, et la sécurité du quartier avant de signer votre contrat.' },
      { titre: 'Les quartiers tendance pour la location en 2024', auteur: 'Admin', categorie: 'Tendances', contenu: 'Les quartiers résidentiels d\'Antananarivo connaissent une évolution rapide. Voici les zones les plus prisées cette année...\n\nAmbohitrarahaba monte en flèche avec ses nouvelles résidences sécurisées et ses villas haut de gamme. Ivandry reste la valeur sûre pour les familles expatriées. Ambodivona attire de plus en plus les jeunes couples.\n\nInvestir dans une location dans ces quartiers c\'est s\'assurer qualité de vie et bonne accessibilité.' },
      { titre: 'Guide du locataire : vos droits et obligations', auteur: 'Admin', categorie: 'Guide', contenu: 'Avant de signer votre contrat de location, il est essentiel de connaître vos droits et vos obligations en tant que locataire à Madagascar.\n\nVos droits incluent : jouissance paisible du logement, droit aux réparations urgentes à la charge du propriétaire, restitution de la caution dans les délais légaux.\n\nVos obligations : payer le loyer à temps, maintenir le logement en bon état, respecter le règlement de copropriété, et donner un préavis de départ.' },
    ]

    for (const b of blogs) {
      const exists = await prisma.blog.findFirst({ where: { titre: b.titre } })
      if (!exists) {
        await prisma.blog.create({ data: b })
        console.log('✅ Article créé:', b.titre)
      }
    }

    console.log('\n🎉 Seed terminé avec succès !')
    console.log('\n📋 Comptes disponibles:')
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
    console.log('👑 Admin  : admin@location-residence.mg / admin123')
    console.log('👤 Client1: jean.rakoto@gmail.com / client123')
    console.log('👤 Client2: marie.rasoa@gmail.com / client123')
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
    console.log('\n🌐 Démarrez ensuite:')
    console.log('   npm run dev  →  http://localhost:5000')

  } catch (error) {
    console.error('\n❌ Erreur lors du seed:', error.message)
    if (error.message.includes('connect')) {
      console.log('\n💡 Vérifiez que XAMPP (MySQL) est bien démarré')
      console.log('   et que la base "location_residence" existe.')
    }
  } finally {
    await prisma.$disconnect()
  }
}

seed()
