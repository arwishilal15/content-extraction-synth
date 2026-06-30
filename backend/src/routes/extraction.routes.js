// src/routes/extraction.routes.js
const express = require('express');
const router = express.Router();
const upload = require('../middlewares/upload.middleware');
const {
  createExtraction,
  getAllExtractions,
  getExtractionById,
  deleteExtraction,
} = require('../controllers/extraction.controller');

// POST /api/extractions -> jalankan agentic extraction (paste teks ATAU upload file)
router.post('/', upload.single('file'), createExtraction);

// GET /api/extractions -> daftar riwayat
router.get('/', getAllExtractions);

// GET /api/extractions/:id -> detail satu riwayat
router.get('/:id', getExtractionById);

// DELETE /api/extractions/:id -> hapus riwayat
router.delete('/:id', deleteExtraction);

module.exports = router;
