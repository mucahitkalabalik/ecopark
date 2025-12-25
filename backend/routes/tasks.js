const express = require('express');
const router = express.Router();
const Task = require('../models/Task');
const TaskTemplate = require('../models/TaskTemplate');
const User = require('../models/User');
const { authRequired, adminOnly } = require('../middleware/auth');

// kullanıcının görevleri veya admin hepsini görebilir
router.get('/', authRequired, async (req, res) => {
  try {
    const { userId, date, weekStartDate, dateStart, dateEnd } = req.query;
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

    if (dateStart || dateEnd) {
      // filter by date range (inclusive)
      const ds = dateStart ? new Date(dateStart) : null;
      const de = dateEnd ? new Date(dateEnd) : null;
      const range = {};
      if (ds) {
        const d1 = new Date(ds.setHours(0,0,0,0));
        range.$gte = d1;
      }
      if (de) {
        const d2 = new Date(de.setHours(0,0,0,0));
        const d2end = new Date(d2);
        d2end.setDate(d2.getDate()+1);
        range.$lt = d2end;
      }
      if (Object.keys(range).length) filter.date = range;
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

// admin: create tasks for a date range (inclusive) based on weekly templates
// Accepts body: { startDate: 'YYYY-MM-DD', endDate: 'YYYY-MM-DD' }
// Backwards compatible: if only weekStartDate provided, will create for 7 days from that date
router.post('/generate-weekly', authRequired, adminOnly, async (req, res) => {
  try {
    const { startDate: startDateStr, endDate: endDateStr, weekStartDate, userIds, templateIds, note } = req.body;

    let start = null;
    let end = null;
    if (startDateStr && endDateStr) {
      start = new Date(startDateStr);
      end = new Date(endDateStr);
    } else if (weekStartDate) {
      start = new Date(weekStartDate);
      end = new Date(start);
      end.setDate(start.getDate() + 6);
    } else {
      return res.status(400).json({ message: 'startDate and endDate or weekStartDate required' });
    }

    // normalize to midnight
    start.setHours(0,0,0,0);
    end.setHours(0,0,0,0);
    if (end < start) return res.status(400).json({ message: 'endDate must be >= startDate' });

    // tüm şablonları al (eğer templateIds verilmişse sadece onlar)
    let templates = [];
    if (templateIds && Array.isArray(templateIds) && templateIds.length) {
      templates = await TaskTemplate.find({ _id: { $in: templateIds } });
    } else {
      templates = await TaskTemplate.find({ isWeekly: true });
    }
    // If userIds provided, limit to those users, otherwise all users
    let users = [];
    if (userIds && Array.isArray(userIds) && userIds.length) {
      users = await User.find({ _id: { $in: userIds } });
    } else {
      users = await User.find();
    }

    const created = [];
    let skipped = 0;

    // Build list of dates in range
    const dates = [];
    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      dates.push(new Date(d));
    }

    for (const u of users) {
      for (const t of templates) {
        // Map template department names to user roles when needed
        // department -> role mapping: kasa -> kasiyer, reyon -> satis, depo -> depo
        if (t.departments && t.departments.length) {
          const deptToRole = { kasa: 'kasiyer', reyon: 'satis', depo: 'depo' };
          const allowedRoles = t.departments.map(d => deptToRole[d] || d);
          if (!allowedRoles.includes(u.role)) continue;
        }

        for (const day of dates) {
          // normalize day to midnight for consistent comparison
          const dayStart = new Date(day);
          dayStart.setHours(0,0,0,0);
          const dayEnd = new Date(dayStart);
          dayEnd.setDate(dayStart.getDate()+1);

          const exists = await Task.findOne({ userId: u._id, templateId: t._id, date: { $gte: dayStart, $lt: dayEnd } });
          if (exists) {
            skipped++;
            continue;
          }

          const task = new Task({
            userId: u._id,
            templateId: t._id,
            weekStartDate: start,
            date: dayStart,
            note: note || ''
          });
          await task.save();
          created.push(task);
        }
      }
    }

    res.json({ createdCount: created.length, skippedCount: skipped });
  } catch (err) {
    res.status(500).json({ message: 'Sunucu hatası', error: err.message });
  }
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
    // set note only if provided in body (allow empty string)
    if (Object.prototype.hasOwnProperty.call(req.body, 'note')) {
      task.note = req.body.note;
    }
    await task.save();
    const t = await Task.findById(task._id).populate('templateId').populate('userId', '-passwordHash');
    res.json(t);
  } catch (err) {
    res.status(500).json({ message: 'Sunucu hatası', error: err.message });
  }
});

module.exports = router;
