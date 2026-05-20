const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');
const prisma = new PrismaClient();

// Dashboard statistiques
router.get('/dashboard', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const [
      totalMaisons, maisonsDispo, maisonsLouees,
      totalClients, totalLocations, locationsActives,
      totalPaiements, paiementsMois
    ] = await Promise.all([
      prisma.maison.count(),
      prisma.maison.count({ where: { statut: 'DISPONIBLE' } }),
      prisma.maison.count({ where: { statut: 'LOUEE' } }),
      prisma.user.count({ where: { role: 'CLIENT' } }),
      prisma.location.count(),
      prisma.location.count({ where: { statut: 'ACTIVE' } }),
      prisma.paiement.aggregate({ where: { statut: 'CONFIRME' }, _sum: { montant: true } }),
      prisma.paiement.aggregate({
        where: {
          statut: 'CONFIRME',
          createdAt: { gte: new Date(new Date().setDate(1)) }
        },
        _sum: { montant: true }
      })
    ]);

    // Données histogramme - 6 derniers mois
    const histogramme = [];
    for (let i = 5; i >= 0; i--) {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      const debut = new Date(date.getFullYear(), date.getMonth(), 1);
      const fin = new Date(date.getFullYear(), date.getMonth() + 1, 0);
      
      const [locations, revenus] = await Promise.all([
        prisma.location.count({ where: { createdAt: { gte: debut, lte: fin } } }),
        prisma.paiement.aggregate({
          where: { statut: 'CONFIRME', createdAt: { gte: debut, lte: fin } },
          _sum: { montant: true }
        })
      ]);
      
      histogramme.push({
        mois: debut.toLocaleDateString('fr-FR', { month: 'short', year: '2-digit' }),
        locations,
        revenus: revenus._sum.montant || 0
      });
    }

    // Répartition par catégorie
    const categories = await prisma.maison.groupBy({
      by: ['categorie'],
      _count: { id: true }
    });

    res.json({
      stats: {
        totalMaisons, maisonsDispo, maisonsLouees,
        totalClients, totalLocations, locationsActives,
        revenus: totalPaiements._sum.montant || 0,
        revenusMois: paiementsMois._sum.montant || 0
      },
      histogramme,
      categories: categories.map(c => ({ categorie: c.categorie, count: c._count.id }))
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Liste des clients
router.get('/clients', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const clients = await prisma.user.findMany({
      where: { role: 'CLIENT' },
      include: {
        locations: { include: { maison: true } }
      },
      orderBy: { createdAt: 'desc' }
    });
    res.json(clients);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Modifier statut client
router.put('/clients/:id/statut', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { statut } = req.body;
    const user = await prisma.user.update({
      where: { id: req.params.id },
      data: { statut }
    });
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Demandes en attente
router.get('/demandes', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const demandes = await prisma.demande.findMany({
      where: { statut: 'EN_ATTENTE' },
      include: {
        location: {
          include: {
            user: { select: { id: true, nom: true, prenom: true, email: true, telephone: true } },
            maison: { include: { images: true } }
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
    res.json(demandes);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
