const express = require('express');
const router = express.Router();
const Task = require('../models/Task');
const User = require('../models/User');
const mongoose = require('mongoose');
const { authRequired, adminOnly } = require('../middleware/auth');

// GET /api/reports?weekStartDate=YYYY-MM-DD&userId=...&dateStart=YYYY-MM-DD&dateEnd=YYYY-MM-DD
router.get('/', authRequired, adminOnly, async (req, res) => {
  try {
    const { weekStartDate, userId, dateStart, dateEnd } = req.query;
    const match = {};

    if (userId) {
      // validate and construct ObjectId using `new` to avoid "cannot be invoked without 'new'" errors
      try {
        match.userId = new mongoose.Types.ObjectId(userId);
      } catch (e) {
        return res.status(400).json({ message: 'Geçersiz userId' });
      }
    }

    if (weekStartDate) {
      const ws = new Date(weekStartDate);
      const ws1 = new Date(ws.setHours(0,0,0,0));
      const ws2 = new Date(ws1);
      ws2.setDate(ws1.getDate() + 7);
      match.date = { $gte: ws1, $lt: ws2 };
    } else if (dateStart || dateEnd) {
      match.date = {};
      if (dateStart) {
        const ds = new Date(dateStart);
        ds.setHours(0,0,0,0);
        match.date.$gte = ds;
      }
      if (dateEnd) {
        const de = new Date(dateEnd);
        de.setHours(0,0,0,0);
        const de2 = new Date(de);
        de2.setDate(de.getDate() + 1);
        match.date.$lt = de2;
      }
    }

    const pipeline = [];
    if (Object.keys(match).length) pipeline.push({ $match: match });

    // normalize date to day-string
    pipeline.push({
      $addFields: { dateKey: { $dateToString: { format: '%Y-%m-%d', date: '$date' } } }
    });

    pipeline.push({
      $group: {
        _id: { date: '$dateKey', user: '$userId' },
        total: { $sum: 1 },
        done: { $sum: { $cond: [{ $eq: ['$status', 'done'] }, 1, 0] } },
        pending: { $sum: { $cond: [{ $eq: ['$status', 'done'] }, 0, 1] } }
      }
    });

    pipeline.push({
      $lookup: {
        from: 'users',
        localField: '_id.user',
        foreignField: '_id',
        as: 'user'
      }
    });

    pipeline.push({ $unwind: { path: '$user', preserveNullAndEmptyArrays: true } });

    pipeline.push({
      $project: {
        _id: 0,
        date: '$_id.date',
        user: { _id: '$user._id', name: '$user.name', email: '$user.email', role: '$user.role' },
        total: 1,
        done: 1,
        pending: 1
      }
    });

    const rows = await Task.aggregate(pipeline).exec();

    // Also prepare grouped by user structure
    const byUser = {};
    for (const r of rows) {
      const uid = r.user?._id ? r.user._id.toString() : 'unknown';
      if (!byUser[uid]) byUser[uid] = { user: r.user || { _id: uid, name: '—' }, dates: [] };
      byUser[uid].dates.push({ date: r.date, total: r.total, done: r.done, pending: r.pending });
    }

    res.json({ rows, byUser: Object.values(byUser) });
  } catch (err) {
    res.status(500).json({ message: 'Sunucu hatası', error: err.message });
  }
});

module.exports = router;
