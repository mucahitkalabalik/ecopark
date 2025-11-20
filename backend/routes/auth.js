const express = require('express');
const router = express.Router();
const User = require('../models/User');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

// login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (!user) return res.status(401).json({ message: 'Kullanıcı/şifre hatalı' });
  const ok = await user.comparePassword(password);
  if (!ok) return res.status(401).json({ message: 'Kullanıcı/şifre hatalı' });

  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
  res.json({ token, user: { id: user._id, name: user.name, email: user.email, role: user.role } });
});

// register (ilk aşamada admin oluşturmak için veya kapat)
router.post('/register', async (req, res) => {
  const { name, email, password, role } = req.body;
  const exists = await User.findOne({ email });
  if (exists) return res.status(400).json({ message: 'Email kayıtlı' });

  const hash = await bcrypt.hash(password, 10);
  const user = new User({ name, email, passwordHash: hash, role });
  await user.save();
  res.json({ message: 'Kullanıcı oluşturuldu' });
});

module.exports = router;
