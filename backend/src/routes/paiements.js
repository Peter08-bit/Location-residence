const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');
const prisma = new PrismaClient();

// Initier un paiement
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { locationId, montant, methode, numeroTel, reference } = req.body;

    const location = await prisma.location.findUnique({
      where: { id: locationId },
      include: { maison: true }
    });
    if (!location) return res.status(404).json({ error: 'Location non trouvée' });
    if (location.userId !== req.user.id) return res.status(403).json({ error: 'Non autorisé' });

    const paiement = await prisma.paiement.create({
      data: {
        locationId,
        userId: req.user.id,
        montant: +montant,
        methode,
        numeroTel,
        reference,
        statut: 'EN_ATTENTE'
      }
    });

    // Simuler confirmation (en production: intégrer API MVola/Orange Money)
    // Pour demo, on confirme automatiquement après 2 secondes
    setTimeout(async () => {
      try {
        await prisma.paiement.update({
          where: { id: paiement.id },
          data: { statut: 'CONFIRME', datePaiement: new Date() }
        });

        // Notifier client
        await prisma.notification.create({
          data: {
            userId: req.user.id,
            titre: 'Paiement confirmé ✅',
            message: `Votre paiement de ${montant} Ar pour "${location.maison.titre}" a été confirmé.`,
            type: 'PAIEMENT'
          }
        });

        // Notifier admin
        const admins = await prisma.user.findMany({ where: { role: 'ADMIN' } });
        for (const admin of admins) {
          await prisma.notification.create({
            data: {
              userId: admin.id,
              titre: 'Paiement reçu',
              message: `Paiement de ${montant} Ar reçu de ${req.user.prenom} ${req.user.nom}`,
              type: 'PAIEMENT'
            }
          });
        }

        if (global.io) {
          global.io.to(`user_${req.user.id}`).emit('paiement_confirme', { paiement });
          global.io.to('admin_room').emit('nouveau_paiement', { paiement, user: req.user });
        }
      } catch (err) {
        console.error('Erreur confirmation paiement:', err);
      }
    }, 2000);

    res.status(201).json({ message: 'Paiement initié', paiement });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Historique paiements client
router.get('/mes-paiements', authMiddleware, async (req, res) => {
  try {
    const paiements = await prisma.paiement.findMany({
      where: { userId: req.user.id },
      include: { location: { include: { maison: true } } },
      orderBy: { createdAt: 'desc' }
    });
    res.json(paiements);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Admin: tous les paiements
router.get('/admin/all', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const paiements = await prisma.paiement.findMany({
      include: {
        user: { select: { id: true, nom: true, prenom: true, email: true } },
        location: { include: { maison: true } }
      },
      orderBy: { createdAt: 'desc' }
    });
    res.json(paiements);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
