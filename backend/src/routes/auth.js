const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { PrismaClient } = require('@prisma/client');
const { authMiddleware } = require('../middleware/auth');
const prisma = new PrismaClient();

// Inscription
router.post('/register', async (req, res) => {
  try {
    const { nom, prenom, email, telephone, motDePasse } = req.body;
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) return res.status(400).json({ error: 'Email déjà utilisé' });
    
    const hashed = await bcrypt.hash(motDePasse, 10);
    const user = await prisma.user.create({
      data: { nom, prenom, email, telephone, motDePasse: hashed }
    });
    
    const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.status(201).json({
      message: 'Inscription réussie',
      token,
      user: { id: user.id, nom: user.nom, prenom: user.prenom, email: user.email, role: user.role }
    });
  } catch (error) {
    res.status(500).json({ error: 'Erreur inscription', details: error.message });
  }
});

// Connexion
router.post('/login', async (req, res) => {
  try {
    const { email, motDePasse } = req.body;
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return res.status(401).json({ error: 'Identifiants incorrects' });
    
    const valid = await bcrypt.compare(motDePasse, user.motDePasse);
    if (!valid) return res.status(401).json({ error: 'Identifiants incorrects' });
    
    // Vérifier si contrat expiré (non-admin)
    if (user.role === 'CLIENT' && user.statut === 'INACTIF') {
      return res.status(403).json({ error: 'Votre contrat est expiré. Veuillez contacter l\'administration.' });
    }
    if (user.statut === 'SUSPENDU') {
      return res.status(403).json({ error: 'Compte suspendu' });
    }
    
    const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.json({
      message: 'Connexion réussie',
      token,
      user: { id: user.id, nom: user.nom, prenom: user.prenom, email: user.email, role: user.role, avatar: user.avatar }
    });
  } catch (error) {
    res.status(500).json({ error: 'Erreur connexion', details: error.message });
  }
});

// Profil
router.get('/me', authMiddleware, async (req, res) => {
  res.json({ user: req.user });
});

// Mise à jour profil
router.put('/profile', authMiddleware, async (req, res) => {
  try {
    const { nom, prenom, telephone } = req.body;
    const user = await prisma.user.update({
      where: { id: req.user.id },
      data: { nom, prenom, telephone }
    });
    res.json({ message: 'Profil mis à jour', user });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
