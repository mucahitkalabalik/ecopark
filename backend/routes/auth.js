const express = require('express');
const router = express.Router();
const User = require('../models/User');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

// ===== REGISTER =====
// İlk aşamada admin oluşturmak için veya test amaçlı kullan
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    // Email kontrol
    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ message: 'Email kayıtlı' });

    // Şifre hash
    const hash = await bcrypt.hash(password, 10);

    // Kullanıcı oluştur
    const user = new User({ name, email, passwordHash: hash, role });
    await user.save();

    res.json({ message: 'Kullanıcı oluşturuldu', user: { id: user._id, name: user.name, email: user.email, role: user.role } });
  } catch (err) {
    res.status(500).json({ message: 'Sunucu hatası', error: err.message });
  }
});

// ===== LOGIN =====
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Kullanıcıyı bul
    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ message: 'Kullanıcı/şifre hatalı' });

    // Şifreyi karşılaştır
    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return res.status(401).json({ message: 'Kullanıcı/şifre hatalı' });

    // JWT oluştur
    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      message: 'Giriş başarılı',
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role }
    });
  } catch (err) {
    res.status(500).json({ message: 'Sunucu hatası', error: err.message });
  }
});

module.exports = router;
