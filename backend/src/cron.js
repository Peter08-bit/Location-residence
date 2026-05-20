const cron = require('node-cron');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const startCronJobs = () => {
  // Vérifier chaque jour à 8h les contrats et paiements
  cron.schedule('0 8 * * *', async () => {
    console.log('⏰ Cron: Vérification des rappels de paiement...');
    await checkPaymentReminders();
    await checkExpiredContracts();
  });

  console.log('✅ Cron jobs démarrés');
};

const checkPaymentReminders = async () => {
  try {
    const now = new Date();
    const in3Days = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000);

    // Trouver les locations actives dont le paiement approche
    const locations = await prisma.location.findMany({
      where: {
        statut: 'ACTIVE',
        dateFin: {
          gte: now,
          lte: in3Days
        }
      },
      include: {
        user: true,
        maison: true
      }
    });

    for (const loc of locations) {
      const joursRestants = Math.ceil((new Date(loc.dateFin) - now) / (1000 * 60 * 60 * 24));
      
      await prisma.notification.create({
        data: {
          userId: loc.userId,
          titre: `⚠️ Rappel: ${joursRestants} jour(s) restant(s)`,
          message: `Votre contrat de location pour "${loc.maison.titre}" expire dans ${joursRestants} jour(s). Pensez à renouveler ou à effectuer votre paiement.`,
          type: 'RAPPEL'
        }
      });

      if (global.io) {
        global.io.to(`user_${loc.userId}`).emit('rappel_paiement', {
          locationId: loc.id,
          joursRestants,
          maison: loc.maison.titre
        });
      }
    }

    console.log(`✅ ${locations.length} rappels envoyés`);
  } catch (error) {
    console.error('Erreur cron rappels:', error);
  }
};

const checkExpiredContracts = async () => {
  try {
    const now = new Date();

    // Locations expirées
    const expired = await prisma.location.findMany({
      where: {
        statut: 'ACTIVE',
        dateFin: { lt: now }
      },
      include: { user: true, maison: true }
    });

    for (const loc of expired) {
      // Mettre location en TERMINEE
      await prisma.location.update({
        where: { id: loc.id },
        data: { statut: 'TERMINEE' }
      });

      // Libérer la maison
      await prisma.maison.update({
        where: { id: loc.maisonId },
        data: { statut: 'DISPONIBLE' }
      });

      // Suspendre accès client (INACTIF jusqu'au renouvellement)
      await prisma.user.update({
        where: { id: loc.userId },
        data: { statut: 'INACTIF' }
      });

      // Notifier
      await prisma.notification.create({
        data: {
          userId: loc.userId,
          titre: '🔔 Contrat expiré',
          message: `Votre contrat de location pour "${loc.maison.titre}" est expiré. Veuillez renouveler pour continuer à accéder à votre compte.`,
          type: 'SYSTEME'
        }
      });
    }

    console.log(`✅ ${expired.length} contrats expirés traités`);
  } catch (error) {
    console.error('Erreur cron expiration:', error);
  }
};

module.exports = { startCronJobs };
