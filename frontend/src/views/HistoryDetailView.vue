<template>
  <div class="container">
    <router-link to="/history" style="font-size: 13px; color: var(--text-dim); display:inline-block; margin-bottom: 14px;">← Kembali ke Riwayat</router-link>

    <div v-if="loading" class="empty-state">Memuat detail...</div>

    <div v-else-if="!item" class="empty-state card">Riwayat tidak ditemukan.</div>

    <div v-else>
      <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom: 16px;">
        <div>
          <h2 style="margin:0 0 4px;">{{ item.title }}</h2>
          <div style="font-size: 12.5px; color: var(--text-dim);">
            {{ item.source_type === 'file' ? '📂 ' + (item.original_filename || 'File') : '📝 Teks langsung' }}
            · {{ formatDate(item.created_at) }}
          </div>
        </div>
        <button class="btn-danger" style="padding:8px 14px; border-radius:8px; font-size:13px;" @click="remove">🗑 Hapus</button>
      </div>

      <div class="card" style="margin-bottom: 16px;">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 12px;">
          <h3 style="margin:0;">📌 Poin-Poin Kunci</h3>
          <span class="badge">{{ item.selected_sentences }} dari {{ item.total_sentences }} kalimat</span>
        </div>
        <div v-for="(point, i) in item.key_points" :key="i" class="key-point-item">
          <strong style="color: var(--primary); margin-right:6px;">{{ i + 1 }}.</strong>{{ point }}
        </div>
      </div>

      <details class="card">
        <summary style="cursor:pointer; font-weight:600;">📄 Lihat Materi Asli</summary>
        <p style="font-size: 13.5px; color: var(--text-dim); margin-top: 12px; white-space: pre-wrap; line-height:1.6;">{{ item.original_content }}</p>
      </details>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { extractionApi } from '../services/api';

const route = useRoute();
const router = useRouter();
const item = ref(null);
const loading = ref(true);

function formatDate(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' });
}

async function remove() {
  if (!confirm('Hapus riwayat ekstraksi ini?')) return;
  try {
    await extractionApi.remove(route.params.id);
    router.push('/history');
  } catch (err) {
    alert('Gagal menghapus riwayat.');
  }
}

onMounted(async () => {
  try {
    const res = await extractionApi.getById(route.params.id);
    item.value = res.data.data;
  } catch (err) {
    console.error(err);
  } finally {
    loading.value = false;
  }
});
</script>
