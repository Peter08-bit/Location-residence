const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');
const prisma = new PrismaClient();

// Créer une demande de location
router.post('/', authMiddleware, async (req, res) => {
  try {
    const {
      maisonId, dateDebut, dateFin, methodePaiement,
      nomComplet, cin, profession, revenuMensuel, message, noteClient
    } = req.body;

    const maison = await prisma.maison.findUnique({ where: { id: maisonId } });
    if (!maison) return res.status(404).json({ error: 'Maison non trouvée' });
    if (maison.statut === 'LOUEE') return res.status(400).json({ error: 'Cette maison est déjà louée' });

    // Calculer durée et montant
    const debut = new Date(dateDebut);
    const fin = new Date(dateFin);
    const mois = Math.ceil((fin - debut) / (1000 * 60 * 60 * 24 * 30));
    const montantTotal = maison.prixMensuel * mois;

    const location = await prisma.location.create({
      data: {
        userId: req.user.id,
        maisonId,
        dateDebut: debut,
        dateFin: fin,
        montantTotal,
        methodePaiement,
        noteClient,
        demande: {
          create: { nomComplet, cin, profession, revenuMensuel: revenuMensuel ? +revenuMensuel : null, message }
        }
      },
      include: { maison: true, demande: true }
    });

    // Mettre maison en RESERVEE
    await prisma.maison.update({ where: { id: maisonId }, data: { statut: 'RESERVEE' } });

    // Notifier admin
    const admins = await prisma.user.findMany({ where: { role: 'ADMIN' } });
    for (const admin of admins) {
      await prisma.notification.create({
        data: {
          userId: admin.id,
          titre: 'Nouvelle demande de location',
          message: `${req.user.prenom} ${req.user.nom} a soumis une demande pour "${maison.titre}"`,
          type: 'DEMANDE'
        }
      });
      if (global.io) {
        global.io.to('admin_room').emit('nouvelle_demande', { location, user: req.user });
      }
    }

    res.status(201).json({ message: 'Demande envoyée avec succès', location });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Mes locations (client)
router.get('/mes-locations', authMiddleware, async (req, res) => {
  try {
    const locations = await prisma.location.findMany({
      where: { userId: req.user.id },
      include: { maison: { include: { images: true } }, demande: true, paiements: true },
      orderBy: { createdAt: 'desc' }
    });
    res.json(locations);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Renouveler contrat
router.post('/:id/renouveler', authMiddleware, async (req, res) => {
  try {
    const { nouvelleDate } = req.body;
    const location = await prisma.location.findUnique({
      where: { id: req.params.id },
      include: { maison: true }
    });
    if (!location || location.userId !== req.user.id) return res.status(403).json({ error: 'Non autorisé' });
    
    const fin = new Date(nouvelleDate);
    const mois = Math.ceil((fin - location.dateFin) / (1000 * 60 * 60 * 24 * 30));
    const supplement = location.maison.prixMensuel * mois;

    const updated = await prisma.location.update({
      where: { id: req.params.id },
      data: {
        dateFin: fin,
        montantTotal: { increment: supplement },
        statut: 'ACTIVE'
      }
    });

    // Réactiver compte
    await prisma.user.update({ where: { id: req.user.id }, data: { statut: 'ACTIF' } });

    res.json({ message: 'Contrat renouvelé', location: updated });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Admin: toutes les locations
router.get('/admin/all', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const locations = await prisma.location.findMany({
      include: {
        user: { select: { id: true, nom: true, prenom: true, email: true, telephone: true } },
        maison: { include: { images: true } },
        demande: true,
        paiements: true
      },
      orderBy: { createdAt: 'desc' }
    });
    res.json(locations);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Admin: valider demande
router.put('/admin/:id/valider', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { statut } = req.body; // APPROUVEE ou ANNULEE
    const location = await prisma.location.findUnique({
      where: { id: req.params.id },
      include: { maison: true, user: true }
    });

    let locStatut = statut === 'APPROUVEE' ? 'ACTIVE' : 'ANNULEE';
    let maisonStatut = statut === 'APPROUVEE' ? 'LOUEE' : 'DISPONIBLE';

    await prisma.location.update({
      where: { id: req.params.id },
      data: { statut: locStatut }
    });

    await prisma.demande.update({
      where: { locationId: req.params.id },
      data: { statut }
    });

    await prisma.maison.update({
      where: { id: location.maisonId },
      data: { statut: maisonStatut }
    });

    // Notifier client
    await prisma.notification.create({
      data: {
        userId: location.userId,
        titre: statut === 'APPROUVEE' ? 'Demande approuvée ✅' : 'Demande rejetée ❌',
        message: statut === 'APPROUVEE'
          ? `Votre demande pour "${location.maison.titre}" a été approuvée. Bienvenue !`
          : `Votre demande pour "${location.maison.titre}" a été rejetée.`,
        type: 'DEMANDE'
      }
    });

    if (global.io) {
      global.io.to(`user_${location.userId}`).emit('notification', { statut });
    }

    res.json({ message: `Demande ${statut.toLowerCase()}` });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
