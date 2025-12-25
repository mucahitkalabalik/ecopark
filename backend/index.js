require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const templateRoutes = require('./routes/taskTemplates');
const taskRoutes = require('./routes/tasks');
const stockRoutes = require('./routes/stockIssues');
const reportsRoutes = require('./routes/reports');
const brandRoutes = require('./routes/brands');

const app = express();
app.use(cors());
app.use(express.json());

const path = require('path');
// serve uploaded files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/task-templates', templateRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/reports', reportsRoutes);
app.use('/api/stock-issues', stockRoutes);
app.use('/api/brands', brandRoutes);

const PORT = process.env.PORT || 4000;
const mongoUri = process.env.MONGO_URI;
if (!mongoUri) {
  console.error('MONGO_URI environment variable is not set.');
  process.exit(1);
}

mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 10000 })
  .then(() => {
    console.log('MongoDB bağlı');
    app.listen(PORT, () => console.log(`Server ${PORT} portunda`));
  })
  .catch(err => {
    console.error('Mongo bağlanamadı', err);
    // keep process alive for platform to show logs; optionally exit
  });
