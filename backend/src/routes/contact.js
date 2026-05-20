const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');
const prisma = new PrismaClient();

router.post('/', async (req, res) => {
  try {
    const contact = await prisma.contact.create({ data: req.body });
    res.status(201).json({ message: 'Message envoyé avec succès', contact });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const contacts = await prisma.contact.findMany({ orderBy: { createdAt: 'desc' } });
    res.json(contacts);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/:id/lu', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    await prisma.contact.update({ where: { id: req.params.id }, data: { lu: true } });
    res.json({ message: 'Marqué comme lu' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
