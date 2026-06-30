// src/controllers/extraction.controller.js
const Extraction = require('../models/extraction.model');
const { runAgenticExtraction } = require('../services/extraction.service');
const { extractTextFromFile } = require('../services/fileParser.service');

/**
 * POST /api/extractions
 * Mode 1 (paste teks)  -> body: { title, content }
 * Mode 2 (upload file) -> multipart/form-data: { title, file }
 */
async function createExtraction(req, res) {
  try {
    let { title, content } = req.body;
    let sourceType = 'text';
    let originalFilename = null;

    // Dual Input Mode: kalau ada file yang diupload, override content
    if (req.file) {
      content = await extractTextFromFile(req.file);
      sourceType = 'file';
      originalFilename = req.file.originalname;
    }

    if (!content || content.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Konten materi (teks atau file) wajib diisi.',
      });
    }

    // ===== AGENTIC CORE: dijalankan otonom, tanpa intervensi manual =====
    const result = runAgenticExtraction(content);
    // =======================================================================

    const extraction = await Extraction.create({
      title: title && title.trim().length > 0 ? title.trim() : 'Materi Tanpa Judul',
      source_type: sourceType,
      original_filename: originalFilename,
      original_content: content,
      key_points: result.keyPoints,
      total_sentences: result.totalSentences,
      selected_sentences: result.selectedCount,
    });

    return res.status(201).json({
      success: true,
      message: 'Ekstraksi berhasil dijalankan.',
      data: {
        id: extraction.id,
        title: extraction.title,
        source_type: extraction.source_type,
        total_sentences: result.totalSentences,
        selected_sentences: result.selectedCount,
        key_points: result.keyPoints,
        detail: result.detail, // breakdown skor, buat keperluan "Ownership" ke dosen
        created_at: extraction.created_at,
      },
    });
  } catch (error) {
    console.error('[createExtraction] Error:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Terjadi kesalahan saat memproses ekstraksi.',
    });
  }
}

/**
 * GET /api/extractions
 * Mengambil daftar riwayat ekstraksi (tanpa isi original_content biar ringan)
 */
async function getAllExtractions(req, res) {
  try {
    const extractions = await Extraction.findAll({
      attributes: [
        'id',
        'title',
        'source_type',
        'original_filename',
        'total_sentences',
        'selected_sentences',
        'created_at',
      ],
      order: [['created_at', 'DESC']],
    });

    return res.status(200).json({
      success: true,
      data: extractions,
    });
  } catch (error) {
    console.error('[getAllExtractions] Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Gagal mengambil riwayat ekstraksi.',
    });
  }
}

/**
 * GET /api/extractions/:id
 * Mengambil detail satu hasil ekstraksi spesifik.
 */
async function getExtractionById(req, res) {
  try {
    const { id } = req.params;
    const extraction = await Extraction.findByPk(id);

    if (!extraction) {
      return res.status(404).json({
        success: false,
        message: 'Riwayat ekstraksi tidak ditemukan.',
      });
    }

    return res.status(200).json({
      success: true,
      data: extraction,
    });
  } catch (error) {
    console.error('[getExtractionById] Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Gagal mengambil detail ekstraksi.',
    });
  }
}

/**
 * DELETE /api/extractions/:id
 */
async function deleteExtraction(req, res) {
  try {
    const { id } = req.params;
    const deleted = await Extraction.destroy({ where: { id } });

    if (deleted === 0) {
      return res.status(404).json({
        success: false,
        message: 'Riwayat ekstraksi tidak ditemukan.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Riwayat ekstraksi berhasil dihapus.',
    });
  } catch (error) {
    console.error('[deleteExtraction] Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Gagal menghapus riwayat ekstraksi.',
    });
  }
}

module.exports = {
  createExtraction,
  getAllExtractions,
  getExtractionById,
  deleteExtraction,
};
