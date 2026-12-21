
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const app = express();

// CORS configuration
const configuredOrigins = process.env.CLIENT_URL
  ? process.env.CLIENT_URL.split(',').map((s) => s.trim())
  : [];

const allowedOrigins = [
  'http://localhost:5173',
  'https://social-app-silk-five.vercel.app',
  ...configuredOrigins
];

app.use(cors({
  origin: allowedOrigins,
  credentials: true
}));

// Middleware
app.use(express.json({ limit: '6mb' }));

// Routes
app.get('/', (req, res) => res.send('Social API is running'));

app.use('/api/auth', require('./routes/auth'));
app.use('/api/posts', require('./routes/posts'));

// Central error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({
    message: 'Something went wrong on the server'
  });
});

const PORT = process.env.PORT || 5000;

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log('MongoDB connected');
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error('MongoDB connection failed:', err.message);
    process.exit(1);
  });
