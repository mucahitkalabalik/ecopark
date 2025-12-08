const express = require('express');
const router = express.Router();
const Task = require('../models/Task');
const TaskTemplate = require('../models/TaskTemplate');
const User = require('../models/User');
const { authRequired, adminOnly } = require('../middleware/auth');

// kullanıcının görevleri veya admin hepsini görebilir
router.get('/', authRequired, async (req, res) => {
  try {
    const { userId, date, weekStartDate } = req.query;
    const filter = {};
    // admin can request for any user
    if (req.user.role !== 'admin') {
      filter.userId = req.user._id;
    } else if (userId) {
      filter.userId = userId;
    }

    if (date) {
      // filter by exact date (day)
      const d = new Date(date);
      const d1 = new Date(d.setHours(0,0,0,0));
      const d2 = new Date(d1);
      d2.setDate(d1.getDate()+1);
      filter.date = { $gte: d1, $lt: d2 };
    }

    if (weekStartDate) {
      // filter by weekStartDate
      const ws = new Date(weekStartDate);
      const ws1 = new Date(ws.setHours(0,0,0,0));
      const ws2 = new Date(ws1);
      ws2.setDate(ws1.getDate()+7);
      filter.date = { $gte: ws1, $lt: ws2 };
    }

    const tasks = await Task.find(filter).populate('templateId').populate('userId', '-passwordHash');
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ message: 'Sunucu hatası', error: err.message });
  }
});

// admin: haftalık görev oluştur - tüm çalışanlara uygun template'leri dağıt
router.post('/generate-weekly', authRequired, adminOnly, async (req, res) => {
  // body: { weekStartDate: '2025-11-17' } gibi
  const { weekStartDate } = req.body;
  const startDate = new Date(weekStartDate);

  // tüm şablonları al
  const templates = await TaskTemplate.find({ isWeekly: true });
  const users = await User.find(); 

  const created = [];
  for (const u of users) {
    for (const t of templates) {
      // Map template department names to user roles when needed
      // department -> role mapping: kasa -> kasiyer, reyon -> satis, depo -> depo
      if (t.departments && t.departments.length) {
        const deptToRole = { kasa: 'kasiyer', reyon: 'satis', depo: 'depo' };
        const allowedRoles = t.departments.map(d => deptToRole[d] || d);
        if (!allowedRoles.includes(u.role)) continue;
      }
      // Haftanın 7 günü için görev oluştur
      for (let i = 0; i < 7; i++) {
        const day = new Date(startDate)
        day.setDate(startDate.getDate() + i)
        const task = new Task({
          userId: u._id,
          templateId: t._id,
          weekStartDate: startDate,
          date: day
        });
        await task.save();
        created.push(task);
      }
    }
  }

  res.json({ createdCount: created.length });
});

// tekil görev oluşturma
router.post('/', authRequired, async (req, res) => {
  try {
    const { userId, templateId, weekStartDate, note, attachments } = req.body;

    // Eğer admin değilse, kendi için görev oluşturabilir
    let targetUserId = userId;
    if (req.user.role !== 'admin') {
      targetUserId = req.user._id;
    }

    if (!templateId) return res.status(400).json({ message: 'templateId gerekli' });

    const template = await TaskTemplate.findById(templateId);
    if (!template) return res.status(404).json({ message: 'Template bulunamadı' });

    // Basit weekStartDate parsing
    const date = weekStartDate ? new Date(weekStartDate) : undefined;

    const task = new Task({
      userId: targetUserId,
      templateId,
      weekStartDate: date,
      note: note || '',
      attachments: Array.isArray(attachments) ? attachments : []
    });

    await task.save();
    const t = await Task.findById(task._id).populate('templateId').populate('userId', '-passwordHash');
    res.json(t);
  } catch (err) {
    res.status(500).json({ message: 'Sunucu hatası', error: err.message });
  }
});

// kullanıcı görevi tamamla
router.put('/:id/complete', authRequired, async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task yok' });
    if (req.user.role !== 'admin' && task.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Yetkin yok' });
    }
    task.status = 'done';
    task.completedAt = new Date();
    task.note = req.body.note || task.note;
    await task.save();
    const t = await Task.findById(task._id).populate('templateId').populate('userId', '-passwordHash');
    res.json(t);
  } catch (err) {
    res.status(500).json({ message: 'Sunucu hatası', error: err.message });
  }
});

module.exports = router;
