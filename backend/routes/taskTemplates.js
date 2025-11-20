const express = require('express');
const router = express.Router();
const TaskTemplate = require('../models/TaskTemplate');
const { authRequired, adminOnly } = require('../middleware/auth');

router.get('/', authRequired, async (req, res) => {
  const t = await TaskTemplate.find();
  res.json(t);
});

router.post('/', authRequired, adminOnly, async (req, res) => {
  const t = new TaskTemplate(req.body);
  await t.save();
  res.json(t);
});

router.put('/:id', authRequired, adminOnly, async (req, res) => {
  const t = await TaskTemplate.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json(t);
});

router.delete('/:id', authRequired, adminOnly, async (req, res) => {
  await TaskTemplate.findByIdAndDelete(req.params.id);
  res.json({ message: 'Silindi' });
});

module.exports = router;
