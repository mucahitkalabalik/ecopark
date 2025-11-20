const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { authRequired, adminOnly } = require('../middleware/auth');

// tüm kullanıcılar (admin)
router.get('/', authRequired, adminOnly, async (req, res) => {
  const users = await User.find().select('-passwordHash');
  res.json(users);
});

// ekleme (admin)
router.post('/', authRequired, adminOnly, async (req, res) => {
  const { name, email, password, role } = req.body;
  const hash = await require('bcrypt').hash(password, 10);
  const user = new User({ name, email, passwordHash: hash, role });
  await user.save();
  res.json(user);
});

// düzenle, sil gibi ekleyebilirsin
module.exports = router;
