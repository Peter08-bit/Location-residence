const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { PrismaClient } = require('@prisma/client');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');
const prisma = new PrismaClient();

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(__dirname, '../../uploads')),
  filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`)
});
const upload = multer({ storage, limits: { fileSize: 10 * 1024 * 1024 } });

// Lister maisons (public)
router.get('/', async (req, res) => {
  try {
    const { categorie, ville, prixMin, prixMax, statut, search } = req.query;
    const where = {};
    if (categorie) where.categorie = categorie;
    if (ville) where.ville = { contains: ville };
    if (statut) where.statut = statut;
    if (prixMin || prixMax) where.prixMensuel = { gte: prixMin ? +prixMin : undefined, lte: prixMax ? +prixMax : undefined };
    if (search) where.OR = [
      { titre: { contains: search } },
      { adresse: { contains: search } },
      { ville: { contains: search } }
    ];
    
    const maisons = await prisma.maison.findMany({
      where,
      include: { images: true },
      orderBy: { createdAt: 'desc' }
    });
    res.json(maisons);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Détail maison (public)
router.get('/:id', async (req, res) => {
  try {
    const maison = await prisma.maison.findUnique({
      where: { id: req.params.id },
      include: { images: true }
    });
    if (!maison) return res.status(404).json({ error: 'Maison non trouvée' });
    res.json(maison);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Créer maison (admin)
router.post('/', authMiddleware, adminMiddleware, upload.array('images', 20), async (req, res) => {
  try {
    const {
      titre, description, adresse, ville, quartier,
      latitude, longitude, prixMensuel, caution, superficie,
      nombreChambres, nombreSalles, categorie, equipements,
      imageTypes
    } = req.body;

    const maison = await prisma.maison.create({
      data: {
        titre, description, adresse, ville, quartier,
        latitude: latitude ? +latitude : null,
        longitude: longitude ? +longitude : null,
        prixMensuel: +prixMensuel,
        caution: caution ? +caution : null,
        superficie: superficie ? +superficie : null,
        nombreChambres: +nombreChambres,
        nombreSalles: +nombreSalles,
        categorie,
        equipements
      }
    });

    // Ajouter images
    if (req.files && req.files.length > 0) {
      const types = imageTypes ? JSON.parse(imageTypes) : [];
      const imagesData = req.files.map((file, idx) => ({
        url: `/uploads/${file.filename}`,
        type: types[idx] || 'AUTRE',
        maisonId: maison.id
      }));
      await prisma.imageMaison.createMany({ data: imagesData });
    }

    const maisonComplete = await prisma.maison.findUnique({
      where: { id: maison.id },
      include: { images: true }
    });
    res.status(201).json(maisonComplete);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Modifier maison (admin)
router.put('/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const data = { ...req.body };
    if (data.prixMensuel) data.prixMensuel = +data.prixMensuel;
    if (data.nombreChambres) data.nombreChambres = +data.nombreChambres;
    if (data.nombreSalles) data.nombreSalles = +data.nombreSalles;
    
    const maison = await prisma.maison.update({
      where: { id: req.params.id },
      data,
      include: { images: true }
    });
    res.json(maison);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Supprimer maison (admin)
router.delete('/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    await prisma.imageMaison.deleteMany({ where: { maisonId: req.params.id } });
    await prisma.maison.delete({ where: { id: req.params.id } });
    res.json({ message: 'Maison supprimée' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
