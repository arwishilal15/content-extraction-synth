// src/middlewares/upload.middleware.js
const multer = require('multer');

const storage = multer.memoryStorage();

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // max 10MB
  fileFilter: (req, file, cb) => {
    const allowed = ['application/pdf', 'text/plain'];
    const isAllowedExt = /\.(pdf|txt)$/i.test(file.originalname);
    if (allowed.includes(file.mimetype) || isAllowedExt) {
      cb(null, true);
    } else {
      cb(new Error('Hanya file .txt atau .pdf yang diperbolehkan.'));
    }
  },
});

module.exports = upload;
