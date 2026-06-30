// api/index.js
// Entry point untuk Vercel Serverless Function.
// Vercel akan rewrite semua request /api/* ke file ini (lihat vercel.json).
require('dotenv').config();
const app = require('../src/app');
const sequelize = require('../src/config/database');

let isDbReady = false;

async function ensureDb() {
  if (isDbReady) return;
  await sequelize.authenticate();
  await sequelize.sync();
  isDbReady = true;
}

module.exports = async (req, res) => {
  try {
    await ensureDb();
  } catch (error) {
    console.error('❌ Gagal konek ke database (serverless):', error.message);
    res.status(500).json({ success: false, message: 'Gagal konek ke database.' });
    return;
  }
  return app(req, res);
};
