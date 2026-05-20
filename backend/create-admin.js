/**
 * Script de création du compte Administrateur
 * Usage: node create-admin.js
 * 
 * Exécutez ce script depuis le dossier backend/ après avoir fait:
 *   npx prisma migrate dev --name init
 */

const { PrismaClient } = require('@prisma/client')
const bcrypt = require('bcryptjs')

const prisma = new PrismaClient()

async function createAdmin() {
  try {
    console.log('🔄 Création du compte administrateur...')

    // Vérifier si admin existe déjà
    const existing = await prisma.user.findUnique({
      where: { email: 'admin@location-residence.mg' }
    })

    if (existing) {
      console.log('✅ Compte admin déjà existant !')
      console.log('   Email:', existing.email)
      console.log('   Rôle:', existing.role)
      return
    }

    const motDePasse = await bcrypt.hash('admin123', 10)

    const admin = await prisma.user.create({
      data: {
        nom: 'Admin',
        prenom: 'Super',
        email: 'admin@location-residence.mg',
        motDePasse,
        role: 'ADMIN',
        statut: 'ACTIF',
      }
    })

    console.log('✅ Compte administrateur créé avec succès !')
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
    console.log('   Email    :', admin.email)
    console.log('   Mot de passe: admin123')
    console.log('   Rôle     :', admin.role)
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
    console.log('⚠️  Changez le mot de passe en production !')

  } catch (error) {
    console.error('❌ Erreur:', error.message)
    console.log('\n💡 Assurez-vous que:')
    console.log('   1. XAMPP (MySQL) est démarré')
    console.log('   2. La DB "location_residence" existe')
    console.log('   3. Vous avez fait: npx prisma migrate dev --name init')
  } finally {
    await prisma.$disconnect()
  }
}

createAdmin()
