const mongoose = require('mongoose');

const StockIssueSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  brandId: { type: mongoose.Schema.Types.ObjectId, ref: 'Brand' },
  store: String, // optional store identifier
  type: { type: String, enum: ['color','size','product'], required: true },
  productId: { type: String },
  productName: { type: String },
  color: { type: String },
  size: { type: String },
  quantity: { type: Number, default: 1 },
  note: String,
  imageUrl: String,
  status: { type: String, enum: ['new','acknowledged','resolved'], default: 'new' },
  createdAt: { type: Date, default: Date.now },
  updatedAt: Date
});

module.exports = mongoose.model('StockIssue', StockIssueSchema);
