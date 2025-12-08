const mongoose = require('mongoose');

const TaskTemplateSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: String,
  departments: [{ type: String }],
  isWeekly: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('TaskTemplate', TaskTemplateSchema);