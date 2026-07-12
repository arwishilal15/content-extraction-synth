// src/config/database.js
// Koneksi ke Supabase (PostgreSQL) menggunakan Sequelize.
require('dotenv').config();
const { Sequelize } = require('sequelize');
const pg = require('pg');

const DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL) {
  console.warn(
    '[WARNING] DATABASE_URL belum di-set di .env. Isi dengan connection string Supabase (Postgres) lo.'
  );
}

const sequelize = new Sequelize(DATABASE_URL, {
  dialect: 'postgres',
  protocol: 'postgres',
  logging: false,
  dialectModule: pg,
  dialectOptions: {
    ssl: {
      require: true,
      rejectUnauthorized: false, // dibutuhkan supabase pooled connection
    },
  },
  pool: {
    max: 5,
    min: 0,
    acquire: 30000,
    idle: 10000,
  },
});

module.exports = sequelize;
