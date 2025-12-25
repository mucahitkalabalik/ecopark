const express = require('express');
const router = express.Router();
const StockIssue = require('../models/StockIssue');
const User = require('../models/User');
const { authRequired, adminOnly } = require('../middleware/auth');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// ensure upload directory exists
const uploadDir = path.join(__dirname, '..', 'uploads', 'stock-issues');
fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname);
    const name = `${Date.now()}-${Math.random().toString(36).slice(2,8)}${ext}`;
    cb(null, name);
  }
});
const upload = multer({ storage });

// create a new stock issue (store/depo user)
router.post('/', authRequired, async (req, res) => {
  try {
    const { type, productId, productName, color, size, quantity, note, store, brandId } = req.body;
    if (!type) return res.status(400).json({ message: 'type required' });

    const issue = new StockIssue({
      userId: req.user._id,
      brandId: brandId || null,
      type,
      productId,
      productName,
      color,
      size,
      quantity: quantity || 1,
      note: note || '',
      store: store || ''
    });

    await issue.save();
    const populated = await StockIssue.findById(issue._id).populate('userId', '-passwordHash').populate('brandId');
    res.json(populated);
  } catch (err) {
    res.status(500).json({ message: 'Sunucu hatası', error: err.message });
  }
});

// admin: list issues with optional status filter
router.get('/', authRequired, adminOnly, async (req, res) => {
  try {
    const { status } = req.query;
    const filter = {};
    if (status) filter.status = status;
      const issues = await StockIssue.find(filter).sort({ createdAt: -1 }).populate('userId', '-passwordHash').populate('brandId');
    res.json(issues);
  } catch (err) {
    res.status(500).json({ message: 'Sunucu hatası', error: err.message });
  }
});

// get issues relevant to the current user
router.get('/for-me', authRequired, async (req, res) => {
  try {
    const role = req.user.role;
    if (role === 'admin') {
      // admin: show all issues
      const issues = await StockIssue.find({}).sort({ createdAt: -1 }).populate('userId', '-passwordHash').populate('brandId');
      return res.json(issues);
    }

    if (role === 'yonetici') {
      // manager: show issues reported by users who have this managerId
      const managed = await User.find({ managerId: req.user._id }).select('_id');
      const ids = managed.map(m => m._id);
      const issues = await StockIssue.find({ userId: { $in: ids } }).sort({ createdAt: -1 }).populate('userId', '-passwordHash').populate('brandId');
      return res.json(issues);
    }

    if (role === 'patron') {
      // patron: show issues acknowledged by manager (approved)
      const issues = await StockIssue.find({ status: 'acknowledged' }).sort({ createdAt: -1 }).populate('userId', '-passwordHash').populate('brandId');
      return res.json(issues);
    }

    // other roles: return own issues
    const issues = await StockIssue.find({ userId: req.user._id }).sort({ createdAt: -1 }).populate('userId', '-passwordHash').populate('brandId');
    res.json(issues);
  } catch (err) {
    res.status(500).json({ message: 'Sunucu hatası', error: err.message });
  }
});

// update status or note - admins or managers (for their personnel)
router.put('/:id', authRequired, upload.single('image'), async (req, res) => {
  try {
    const issue = await StockIssue.findById(req.params.id).populate('userId');
    if (!issue) return res.status(404).json({ message: 'Issue not found' });

    // admin can update anything
    if (req.user.role === 'admin') {
      if (req.body.status) issue.status = req.body.status;
      if (Object.prototype.hasOwnProperty.call(req.body, 'note')) issue.note = req.body.note;
      if (Object.prototype.hasOwnProperty.call(req.body, 'brandId')) issue.brandId = req.body.brandId;
      // handle uploaded image
      if (req.file) {
        issue.imageUrl = `${req.protocol}://${req.get('host')}/uploads/stock-issues/${req.file.filename}`;
      }
      issue.updatedAt = new Date();
      await issue.save();
      const populated = await StockIssue.findById(issue._id).populate('userId', '-passwordHash').populate('brandId');
      return res.json(populated);
    }

    // managers can acknowledge/resolve issues for their direct reports
    if (req.user.role === 'yonetici') {
      // ensure the issue reporter has this manager
      const reporter = issue.userId;
      const reporterManagerId = reporter.managerId ? reporter.managerId.toString() : null;
      if (reporterManagerId !== req.user._id.toString()) return res.status(403).json({ message: 'Yetkiniz yok' });

      // allow updating status and note only
      if (req.body.status) issue.status = req.body.status;
      if (Object.prototype.hasOwnProperty.call(req.body, 'note')) issue.note = req.body.note;
      if (req.file) {
        issue.imageUrl = `${req.protocol}://${req.get('host')}/uploads/stock-issues/${req.file.filename}`;
      }
      issue.updatedAt = new Date();
      await issue.save();
      const populated = await StockIssue.findById(issue._id).populate('userId', '-passwordHash').populate('brandId');
      return res.json(populated);
    }

    return res.status(403).json({ message: 'Yetkiniz yok' });
  } catch (err) {
    res.status(500).json({ message: 'Sunucu hatası', error: err.message });
  }
});

module.exports = router;
