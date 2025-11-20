const jwt = require('jsonwebtoken');
const User = require('../models/User');

exports.authRequired = async (req, res, next) => {
  const header = req.headers.authorization;
  if (!header) return res.status(401).json({ message: 'Token yok' });
  const token = header.split(' ')[1];
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(payload.id).select('-passwordHash');
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Token geçersiz' });
  }
};

exports.adminOnly = (req, res, next) => {
  if (!req.user) return res.status(401).json({ message: 'Yetkisiz' });
  if (req.user.role !== 'admin') return res.status(403).json({ message: 'Admin değil' });
  next();
};
