const express = require('express');
const router = express.Router();
const Brand = require('../models/Brand');
const { authRequired, adminOnly } = require('../middleware/auth');

// GET / - list brands
router.get('/', async (req, res) => {
  try {
    const brands = await Brand.find().sort({ name: 1 });
    res.json(brands);
  } catch (err) {
    res.status(500).json({ message: 'Sunucu hatası', error: err.message });
  }
});

// POST / - create brand (admin only)
router.post('/', authRequired, adminOnly, async (req, res) => {
  try {
    const { name } = req.body;
    if (!name) return res.status(400).json({ message: 'İsim gerekli' });

    const exists = await Brand.findOne({ name });
    if (exists) return res.status(400).json({ message: 'Marka zaten mevcut' });

    const brand = new Brand({ name });
    await brand.save();
    res.status(201).json(brand);
  } catch (err) {
    res.status(500).json({ message: 'Sunucu hatası', error: err.message });
  }
});

// PUT /:id - update brand (admin only)
router.put('/:id', authRequired, adminOnly, async (req, res) => {
  try {
    const { name } = req.body;
    if (!name) return res.status(400).json({ message: 'İsim gerekli' });
    const brand = await Brand.findById(req.params.id);
    if (!brand) return res.status(404).json({ message: 'Marka bulunamadı' });
    brand.name = name;
    await brand.save();
    res.json(brand);
  } catch (err) {
    res.status(500).json({ message: 'Sunucu hatası', error: err.message });
  }
});

// DELETE /:id - delete brand (admin only)
router.delete('/:id', authRequired, adminOnly, async (req, res) => {
  try {
    const brand = await Brand.findById(req.params.id);
    if (!brand) return res.status(404).json({ message: 'Marka bulunamadı' });
    await brand.remove();
    res.json({ message: 'Marka silindi' });
  } catch (err) {
    res.status(500).json({ message: 'Sunucu hatası', error: err.message });
  }
});

module.exports = router;
