// src/app.js
const express = require('express');
const cors = require('cors');
const extractionRoutes = require('./routes/extraction.routes');

const app = express();

app.use(cors());
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true }));

app.get('/', (req, res) => {
  res.json({
    message: 'Content Extraction Synth API is running 🚀',
    module: 'Agentic Edutech Platform - Content Extraction Synth',
  });
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use('/api/extractions', extractionRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Endpoint tidak ditemukan.' });
});

// Global error handler (misal error dari multer)
app.use((err, req, res, next) => {
  console.error('[Global Error Handler]', err);
  res.status(500).json({ success: false, message: err.message || 'Internal server error.' });
});

module.exports = app;
