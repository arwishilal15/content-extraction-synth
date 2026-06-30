// src/services/fileParser.service.js
// Util buat extract teks dari file upload (.txt atau .pdf).
const pdfParse = require('pdf-parse');

async function extractTextFromFile(file) {
  const { mimetype, buffer, originalname } = file;

  if (mimetype === 'application/pdf' || originalname.toLowerCase().endsWith('.pdf')) {
    const data = await pdfParse(buffer);
    return data.text;
  }

  if (
    mimetype === 'text/plain' ||
    originalname.toLowerCase().endsWith('.txt')
  ) {
    return buffer.toString('utf-8');
  }

  throw new Error('Tipe file tidak didukung. Hanya .txt dan .pdf yang diperbolehkan.');
}

module.exports = { extractTextFromFile };
