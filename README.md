# 🧠 Content Extraction Synth

Modul **Agentic Edutech Platform** — fitur asisten belajar yang otomatis mengekstrak
poin-poin kunci dari materi pembelajaran (teks atau file PDF/TXT) menggunakan
**algoritma rule-based internal** (bukan API AI eksternal seperti OpenAI/Gemini).

## 📁 Struktur Project

```
content-extraction-synth/
├── backend/     -> Node.js (Express) MVC + Sequelize + Supabase (Postgres)
└── frontend/    -> Vue.js 3 (Composition API) + Vite
```

## 🤖 Kenapa Ini "Agentic"?

Sistem ini **tidak menunggu** user menentukan kalimat mana yang penting. Dia sendiri
yang:
1. Membaca & memecah seluruh dokumen jadi kalimat
2. Menghitung pola statistik kata (frequency mapping)
3. Memberi skor ke setiap kalimat berdasarkan kombinasi frekuensi, posisi, dan
   penanda fakta (kata definisi/angka)
4. **Memutuskan sendiri** kalimat mana yang masuk top 30% paling penting

Semua proses ini murni logika internal di `backend/src/services/extraction.service.js`
— tidak ada panggilan API AI eksternal sama sekali.

## 🛠 Tech Stack

| Layer       | Teknologi                                   |
|-------------|----------------------------------------------|
| Backend     | Node.js, Express, MVC architecture           |
| Database    | Supabase (PostgreSQL)                        |
| ORM         | Sequelize                                    |
| Frontend    | Vue.js 3 (Composition API), Vite             |
| File Parse  | pdf-parse (extract teks dari PDF)            |
| Deployment  | Vercel (Serverless Functions)                |

## 🚀 Cara Jalanin Lokal

### 1. Setup Database (Supabase)
1. Buat project baru di [supabase.com](https://supabase.com)
2. Buka **Settings > Database > Connection String > URI**
3. Copy connection string-nya (pakai mode **Session pooling** untuk lokal, atau
   **Transaction pooling** kalau nanti deploy ke Vercel)

### 2. Backend
```bash
cd backend
cp .env.example .env
# isi DATABASE_URL di .env dengan connection string Supabase lo
npm install
npm run dev
```
Server jalan di `http://localhost:5000`. Tabel `extractions` otomatis dibuat saat
server pertama kali start (lewat `sequelize.sync()`).

### 3. Frontend
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```
Buka `http://localhost:5173`.

## 🌐 Deploy ke Vercel

### Backend
```bash
cd backend
vercel
```
Set environment variable `DATABASE_URL` di Vercel dashboard (Project Settings >
Environment Variables) — pakai connection string **Transaction Pooling** (port 6543)
dari Supabase, karena Vercel pakai serverless function.

### Frontend
```bash
cd frontend
vercel
```
Set environment variable `VITE_API_BASE_URL` = URL backend Vercel lo + `/api`
(contoh: `https://nama-backend.vercel.app/api`)

## 🌐 Live Demo

- **Frontend**: https://content-extraction-synth-frontend.vercel.app
- **Backend API**: https://backend-nu-teal-29.vercel.app

## 📡 API Endpoints

| Method | Endpoint                | Deskripsi                                  |
|--------|--------------------------|---------------------------------------------|
| POST   | `/api/extractions`       | Jalankan agentic extraction (teks/file)     |
| GET    | `/api/extractions`       | Daftar riwayat ekstraksi                    |
| GET    | `/api/extractions/:id`   | Detail satu riwayat ekstraksi               |
| DELETE | `/api/extractions/:id`   | Hapus satu riwayat ekstraksi                |

### Contoh request (paste teks)
```bash
curl -X POST http://localhost:5000/api/extractions \
  -H "Content-Type: application/json" \
  -d '{"title": "Bab 1 - Pengantar", "content": "Algoritma adalah ... "}'
```

### Contoh request (upload file)
```bash
curl -X POST http://localhost:5000/api/extractions \
  -F "title=Materi Kuliah" \
  -F "file=@materi.pdf"
```

## 🧩 Penjelasan Algoritma

Lokasi: `backend/src/services/extraction.service.js`

1. **Preprocessing** — `preprocess()`: split kalimat, tokenisasi, buang stopword
2. **Frequency Mapping** — `buildFrequencyMap()`: hitung frekuensi tiap kata bermakna
   di seluruh dokumen
3. **Sentence Scoring** — `scoreSentences()`: skor = `(0.5 × freqScore) + (0.3 ×
   positionScore) + (0.15 × definitionBonus) + (0.05 × numberBonus)`
4. **Ranking & Selection** — `rankAndSelect()`: ambil top 30% kalimat dengan skor
   tertinggi, lalu disusun ulang sesuai urutan asli di dokumen

Tidak ada satupun tahap di atas yang memanggil API AI eksternal — semuanya pure
JavaScript logic yang berjalan otonom begitu fungsi `runAgenticExtraction()`
dipanggil.

## 👥 Tim

Arwis Hilal Ramadhan - 411231003 |
Michael Marshall - 411231188 |
Charis Yoga Mahendra - 411231190
