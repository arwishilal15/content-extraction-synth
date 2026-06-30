// server.js
// Entry point untuk menjalankan server secara lokal (development).
// Di Vercel, yang dipakai adalah api/index.js (serverless function).
require('dotenv').config();
const app = require('./src/app');
const sequelize = require('./src/config/database');

const PORT = process.env.PORT || 5000;

async function start() {
  try {
    await sequelize.authenticate();
    console.log('✅ Koneksi ke database Supabase (Postgres) berhasil.');

    // Sync model ke database (buat development; di production sebaiknya pakai migration)
    await sequelize.sync();
    console.log('✅ Model berhasil disinkronkan dengan tabel `extractions`.');

    app.listen(PORT, () => {
      console.log(`🚀 Server berjalan di http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('❌ Gagal konek ke database:', error.message);
    process.exit(1);
  }
}

start();
