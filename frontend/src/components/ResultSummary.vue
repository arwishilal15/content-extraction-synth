<template>
  <div class="card" style="margin-top: 20px;">
    <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom: 14px;">
      <h3 style="margin:0;">📌 Poin-Poin Kunci</h3>
      <span class="badge">{{ result.selected_sentences }} dari {{ result.total_sentences }} kalimat</span>
    </div>

    <div v-if="result.key_points && result.key_points.length">
      <div v-for="(point, i) in result.key_points" :key="i" class="key-point-item">
        <strong style="color: var(--primary); margin-right:6px;">{{ i + 1 }}.</strong>{{ point }}
      </div>
    </div>
    <div v-else class="empty-state">Tidak ada poin kunci yang terdeteksi.</div>

    <details style="margin-top: 16px;">
      <summary style="cursor:pointer; color: var(--text-dim); font-size: 13px;">
        Lihat detail skor (untuk penjelasan ke dosen)
      </summary>
      <div style="margin-top: 10px; font-size: 12.5px; color: var(--text-dim);">
        <div v-for="d in result.detail" :key="d.index" style="border-bottom: 1px solid var(--border); padding: 6px 0;">
          <div>Kalimat #{{ d.index + 1 }} — skor akhir: <strong>{{ d.score }}</strong></div>
          <div>freq: {{ d.breakdown.freqScore }} · posisi: {{ d.breakdown.positionScore }} · definisi: {{ d.breakdown.definitionBonus }} · angka: {{ d.breakdown.numberBonus }}</div>
        </div>
      </div>
    </details>
  </div>
</template>

<script setup>
defineProps({
  result: {
    type: Object,
    required: true,
  },
});
</script>
