const mongoose = require('mongoose');

const TaskSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  templateId: { type: mongoose.Schema.Types.ObjectId, ref: 'TaskTemplate' },
  status: { type: String, enum: ['pending','done'], default: 'pending' },
  note: String,
  weekStartDate: Date,
  date: Date, // Görevin günü (günlük görevler için)
  completedAt: Date,
  attachments: [String] // basit: URL veya path
});

module.exports = mongoose.model('Task', TaskSchema);
