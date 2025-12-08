const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { authRequired, adminOnly } = require('../middleware/auth');

// (routes are defined below with proper error handling)
// tüm kullanıcılar (admin)
router.get('/', authRequired, adminOnly, async (req, res) => {
  try {
    const users = await User.find().select('-passwordHash');
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: 'Sunucu hatası', error: err.message });
  }
});

// ekleme (admin)
router.post('/', authRequired, adminOnly, async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'name, email ve password gerekli' });
    }

    const bcrypt = require('bcrypt');
    const hash = await bcrypt.hash(password, 10);
    const user = new User({ name, email, passwordHash: hash, role });
    await user.save();

    const obj = user.toObject();
    delete obj.passwordHash;
    res.json(obj);
  } catch (err) {
    // duplicate key (email) handling
    if (err.code === 11000) {
      return res.status(400).json({ message: 'Email kayıtlı' });
    }
    res.status(500).json({ message: 'Sunucu hatası', error: err.message });
  }
});

// düzenle, sil gibi ekleyebilirsin
module.exports = router;
