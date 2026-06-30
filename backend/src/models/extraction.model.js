// src/models/extraction.model.js
// Model untuk tabel `extractions` di Supabase (Postgres).
const { DataTypes, Model } = require('sequelize');
const sequelize = require('../config/database');

class Extraction extends Model {}

Extraction.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    title: {
      type: DataTypes.STRING(255),
      allowNull: false,
      defaultValue: 'Materi Tanpa Judul',
    },
    source_type: {
      // 'text' = paste manual, 'file' = upload .txt/.pdf
      type: DataTypes.ENUM('text', 'file'),
      allowNull: false,
      defaultValue: 'text',
    },
    original_filename: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    original_content: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    key_points: {
      // disimpan sebagai array of string (JSONB di Postgres)
      type: DataTypes.JSONB,
      allowNull: false,
      defaultValue: [],
    },
    total_sentences: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    selected_sentences: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
  },
  {
    sequelize,
    modelName: 'Extraction',
    tableName: 'extractions',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
  }
);

module.exports = Extraction;
