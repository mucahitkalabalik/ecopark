const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { authRequired, adminOnly } = require('../middleware/auth');

// tüm kullanıcılar - görünürlük: admin/patron => tümü, yonetici => kendi personeli, diğerleri => sadece kendisi
router.get('/', authRequired, async (req, res) => {
  try {
    if (req.user.role === 'admin' || req.user.role === 'patron') {
      const users = await User.find().select('-passwordHash').populate('managerId', '-passwordHash');
      return res.json(users);
    }

    if (req.user.role === 'yonetici') {
      const users = await User.find({ managerId: req.user._id }).select('-passwordHash').populate('managerId', '-passwordHash');
      return res.json(users);
    }

    // normal kullanıcılar sadece kendilerini görür
    const user = await User.findById(req.user._id).select('-passwordHash').populate('managerId', '-passwordHash');
    return res.json([user]);
  } catch (err) {
    res.status(500).json({ message: 'Sunucu hatası', error: err.message });
  }
});

// ekleme (admin)
router.post('/', authRequired, adminOnly, async (req, res) => {
  try {
    const { name, email, password, role, managerId } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'name, email ve password gerekli' });
    }

    const bcrypt = require('bcrypt');
    const hash = await bcrypt.hash(password, 10);
    const user = new User({ name, email, passwordHash: hash, role, managerId });
    await user.save();

    const obj = await User.findById(user._id).select('-passwordHash').populate('managerId', '-passwordHash');
    res.json(obj);
  } catch (err) {
    // duplicate key (email) handling
    if (err.code === 11000) {
      return res.status(400).json({ message: 'Email kayıtlı' });
    }
    res.status(500).json({ message: 'Sunucu hatası', error: err.message });
  }
});

// admin: toplu olarak kullanıcıların yöneticisini ata
router.post('/assign-manager', authRequired, adminOnly, async (req, res) => {
  try {
    const { managerId, userIds } = req.body;
    if (!managerId || !Array.isArray(userIds)) return res.status(400).json({ message: 'managerId ve userIds gerekli' });

    const result = await User.updateMany({ _id: { $in: userIds } }, { managerId });
    return res.json({ modifiedCount: result.modifiedCount ?? result.nModified ?? 0 });
  } catch (err) {
    res.status(500).json({ message: 'Sunucu hatası', error: err.message });
  }
});

// update user (admin)
router.put('/:id', authRequired, adminOnly, async (req, res) => {
  try {
    const { name, email, role, managerId } = req.body;
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'Kullanıcı bulunamadı' });
    if (name) user.name = name;
    if (email) user.email = email;
    if (role) user.role = role;
    if (Object.prototype.hasOwnProperty.call(req.body, 'managerId')) user.managerId = managerId || null;
    await user.save();
    const obj = await User.findById(user._id).select('-passwordHash').populate('managerId', '-passwordHash');
    res.json(obj);
  } catch (err) {
    res.status(500).json({ message: 'Sunucu hatası', error: err.message });
  }
});

// reset password (admin) - sets password to default (env DEFAULT_RESET_PASSWORD or '123456')
router.post('/:id/reset', authRequired, adminOnly, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'Kullanıcı bulunamadı' });
    const bcrypt = require('bcrypt');
    const defaultPassword = process.env.DEFAULT_RESET_PASSWORD || '123456';
    user.passwordHash = await bcrypt.hash(defaultPassword, 10);
    await user.save();
    res.json({ message: 'Şifre sıfırlandı', defaultPassword });
  } catch (err) {
    res.status(500).json({ message: 'Sunucu hatası', error: err.message });
  }
});

// düzenle, sil gibi ekleyebilirsin
module.exports = router;
