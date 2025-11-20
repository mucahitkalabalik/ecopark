const express = require('express');
const router = express.Router();
const Task = require('../models/Task');
const TaskTemplate = require('../models/TaskTemplate');
const User = require('../models/User');
const { authRequired, adminOnly } = require('../middleware/auth');

// kullanıcının görevleri veya admin hepsini görebilir
router.get('/', authRequired, async (req, res) => {
  const { userId } = req.query;
  if (req.user.role === 'admin' && userId) {
    const tasks = await Task.find({ userId }).populate('templateId');
    return res.json(tasks);
  }
  // normal kullanıcı sadece kendi görevlerini görür
  const filter = req.user.role === 'admin' && !userId ? {} : { userId: req.user._id };
  const tasks = await Task.find(filter).populate('templateId');
  res.json(tasks);
});

// admin: haftalık görev oluştur - tüm çalışanlara uygun template'leri dağıt
router.post('/generate-weekly', authRequired, adminOnly, async (req, res) => {
  // body: { weekStartDate: '2025-11-17' } gibi
  const { weekStartDate } = req.body;
  const date = new Date(weekStartDate);

  // tüm şablonları al
  const templates = await TaskTemplate.find({ isWeekly: true });
  const users = await User.find(); // istersen departmana göre filtrele

  const created = [];
  for (const u of users) {
    for (const t of templates) {
      if (t.departments && t.departments.length && !t.departments.includes(u.role)) continue;
      const task = new Task({
        userId: u._id,
        templateId: t._id,
        weekStartDate: date
      });
      await task.save();
      created.push(task);
    }
  }

  res.json({ createdCount: created.length });
});

// kullanıcı görevi tamamla
router.put('/:id/complete', authRequired, async (req, res) => {
  const task = await Task.findById(req.params.id);
  if (!task) return res.status(404).json({ message: 'Task yok' });
  if (req.user.role !== 'admin' && task.userId.toString() !== req.user._id.toString()) {
    return res.status(403).json({ message: 'Yetkin yok' });
  }
  task.status = 'done';
  task.completedAt = new Date();
  task.note = req.body.note || task.note;
  await task.save();
  res.json(task);
});

module.exports = router;
