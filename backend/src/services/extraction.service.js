// src/services/extraction.service.js
//
// =============================================================
// AGENTIC EXTRACTION ENGINE
// =============================================================
// Ini adalah "otak" dari Content Extraction Synth. Murni algoritma
// internal (rule-based), TIDAK memanggil API AI eksternal apapun
// (bukan OpenAI/Gemini). Sistem ini sendiri yang menganalisis
// dokumen, menghitung statistik kata, dan MEMUTUSKAN kalimat mana
// yang dianggap "penting" tanpa campur tangan manual per kasus.
//
// 4 Tahap proses (sesuai requirement tugas):
//   1. Preprocessing      -> split kalimat, tokenisasi, stopword removal
//   2. Frequency Mapping  -> hitung frekuensi tiap kata di seluruh dokumen
//   3. Sentence Scoring   -> skor gabungan: frekuensi + posisi + bonus kata kunci
//   4. Ranking & Selection-> ambil top N%, urutkan ulang sesuai posisi asli
// =============================================================

// Daftar stopword Bahasa Indonesia (kata umum yang tidak bermakna untuk scoring)
const STOPWORDS = new Set([
  'yang', 'dan', 'di', 'ke', 'dari', 'untuk', 'pada', 'dengan', 'adalah',
  'ini', 'itu', 'atau', 'juga', 'akan', 'telah', 'sudah', 'bisa', 'dapat',
  'ada', 'tidak', 'tidaklah', 'saya', 'kita', 'kami', 'mereka', 'dia',
  'ia', 'kamu', 'anda', 'sebagai', 'oleh', 'karena', 'jika', 'maka',
  'agar', 'supaya', 'namun', 'tetapi', 'tapi', 'sehingga', 'serta',
  'antara', 'dalam', 'luar', 'atas', 'bawah', 'tentang', 'terhadap',
  'secara', 'yaitu', 'merupakan', 'satu', 'dua', 'tiga', 'lebih',
  'kurang', 'sangat', 'paling', 'hanya', 'saja', 'pun', 'lah', 'kah',
  'apa', 'siapa', 'kapan', 'dimana', 'mengapa', 'bagaimana', 'para',
  'si', 'sang', 'per', 'guna', 'demi', 'tanpa', 'hingga', 'sampai',
  'masih', 'lagi', 'pula', 'begitu', 'seperti', 'bahwa', 'jadi',
]);

// Kata-kata "definisi" yang menandakan kalimat berisi fakta penting
const DEFINITION_MARKERS = ['adalah', 'merupakan', 'yaitu', 'ialah', 'disebut', 'didefinisikan'];

// Bobot-bobot scoring (bisa di-tune)
const WEIGHTS = {
  frequency: 0.5,
  position: 0.3,
  definitionBonus: 0.15,
  numberBonus: 0.05,
};

const TOP_PERCENTAGE = 0.3; // ambil top 30% kalimat
const MIN_SELECTED = 3; // minimal kalimat yang diambil walau dokumen pendek

/**
 * STAGE 1: Preprocessing
 * Memecah teks mentah jadi array kalimat, lalu tiap kalimat
 * ditokenisasi jadi kata dan dibuang stopword-nya.
 */
function preprocess(rawText) {
  const cleanedText = rawText.replace(/\s+/g, ' ').trim();

  // Split kalimat berdasarkan tanda baca akhir kalimat (. ! ?)
  // sambil tetap menjaga tanda bacanya untuk hasil akhir.
  const rawSentences = cleanedText
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);

  const sentences = rawSentences.map((sentence, index) => {
    const tokens = tokenize(sentence);
    const meaningfulTokens = tokens.filter((t) => !STOPWORDS.has(t) && t.length > 2);
    return {
      index,
      text: sentence,
      tokens,
      meaningfulTokens,
    };
  });

  return sentences;
}

function tokenize(sentence) {
  return sentence
    .toLowerCase()
    .replace(/[^a-z0-9\u00C0-\u017F\s]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length > 0);
}

/**
 * STAGE 2: Frequency Mapping
 * Hitung berapa kali tiap kata bermakna muncul di SELURUH dokumen.
 * Kata yang sering muncul dianggap mewakili tema utama dokumen.
 */
function buildFrequencyMap(sentences) {
  const freqMap = new Map();

  sentences.forEach((sentence) => {
    sentence.meaningfulTokens.forEach((token) => {
      freqMap.set(token, (freqMap.get(token) || 0) + 1);
    });
  });

  return freqMap;
}

/**
 * STAGE 3: Sentence Scoring
 * Tiap kalimat dapat skor gabungan dari:
 *  (a) rata-rata frekuensi kata-kata di dalamnya (normalisasi)
 *  (b) posisi kalimat (kalimat awal dapat bobot lebih tinggi)
 *  (c) bonus kalau ada kata definisi atau angka
 */
function scoreSentences(sentences, freqMap) {
  const totalSentences = sentences.length;
  const maxFreq = Math.max(...Array.from(freqMap.values()), 1);

  return sentences.map((sentence) => {
    // (a) Frequency score: rata-rata frekuensi kata (dinormalisasi 0-1)
    let freqScore = 0;
    if (sentence.meaningfulTokens.length > 0) {
      const totalFreq = sentence.meaningfulTokens.reduce(
        (sum, token) => sum + (freqMap.get(token) || 0),
        0
      );
      const avgFreq = totalFreq / sentence.meaningfulTokens.length;
      freqScore = avgFreq / maxFreq; // normalisasi
    }

    // (b) Position score: kalimat di awal teks dapat bobot lebih tinggi
    // menggunakan fungsi menurun linear dari posisi
    const positionScore = 1 - sentence.index / Math.max(totalSentences - 1, 1);

    // (c) Definition bonus
    const lowerText = sentence.text.toLowerCase();
    const hasDefinitionMarker = DEFINITION_MARKERS.some((marker) =>
      lowerText.includes(marker)
    );
    const definitionBonus = hasDefinitionMarker ? 1 : 0;

    // (c) Number bonus: kalimat yang mengandung angka cenderung fakta penting
    const hasNumber = /\d/.test(sentence.text);
    const numberBonus = hasNumber ? 1 : 0;

    const finalScore =
      freqScore * WEIGHTS.frequency +
      positionScore * WEIGHTS.position +
      definitionBonus * WEIGHTS.definitionBonus +
      numberBonus * WEIGHTS.numberBonus;

    return {
      ...sentence,
      score: finalScore,
      breakdown: {
        freqScore: round(freqScore),
        positionScore: round(positionScore),
        definitionBonus,
        numberBonus,
      },
    };
  });
}

/**
 * STAGE 4: Ranking & Selection
 * Urutkan kalimat berdasarkan skor (tertinggi dulu), ambil top N%,
 * lalu susun ULANG sesuai posisi asli di dokumen biar hasilnya
 * tetap koheren/nyambung dibaca (bukan random urutan skor).
 */
function rankAndSelect(scoredSentences) {
  const totalSentences = scoredSentences.length;
  const selectionCount = Math.max(
    Math.ceil(totalSentences * TOP_PERCENTAGE),
    Math.min(MIN_SELECTED, totalSentences)
  );

  const ranked = [...scoredSentences].sort((a, b) => b.score - a.score);
  const topSelected = ranked.slice(0, selectionCount);

  // Susun ulang sesuai posisi asli (index) agar urutan baca logis
  const reordered = topSelected.sort((a, b) => a.index - b.index);

  return {
    totalSentences,
    selectedCount: reordered.length,
    keyPoints: reordered.map((s) => s.text),
    detail: reordered.map((s) => ({
      index: s.index,
      text: s.text,
      score: round(s.score),
      breakdown: s.breakdown,
    })),
  };
}

function round(num) {
  return Math.round(num * 1000) / 1000;
}

/**
 * Fungsi utama yang dipanggil controller.
 * Menjalankan keempat tahap secara berurutan dan otonom.
 */
function runAgenticExtraction(rawText) {
  if (!rawText || rawText.trim().length === 0) {
    throw new Error('Konten materi tidak boleh kosong.');
  }

  // STAGE 1
  const sentences = preprocess(rawText);

  if (sentences.length === 0) {
    throw new Error('Tidak ada kalimat yang bisa diekstrak dari materi ini.');
  }

  // STAGE 2
  const freqMap = buildFrequencyMap(sentences);

  // STAGE 3
  const scoredSentences = scoreSentences(sentences, freqMap);

  // STAGE 4
  const result = rankAndSelect(scoredSentences);

  return result;
}

module.exports = {
  runAgenticExtraction,
  // diekspor juga buat keperluan testing/penjelasan ke dosen
  preprocess,
  buildFrequencyMap,
  scoreSentences,
  rankAndSelect,
};
