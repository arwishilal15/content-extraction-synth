<template>
  <div class="container">
    <h2 style="margin-bottom: 4px;">Riwayat Ekstraksi</h2>
    <p style="color: var(--text-dim); margin-top:0; margin-bottom: 20px; font-size: 14px;">
      Semua hasil ekstraksi yang pernah dijalankan, tersimpan otomatis di database.
    </p>

    <div v-if="loading" class="empty-state">Memuat riwayat...</div>

    <div v-else-if="items.length === 0" class="empty-state card">
      Belum ada riwayat ekstraksi. <router-link to="/" style="color: var(--primary);">Coba ekstraksi pertama lo</router-link>.
    </div>

    <div v-else>
      <router-link
        v-for="item in items"
        :key="item.id"
        :to="`/history/${item.id}`"
        class="card"
        style="display:block; margin-bottom: 12px;"
      >
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap: 12px;">
          <div>
            <div style="font-weight: 600; margin-bottom: 4px;">{{ item.title }}</div>
            <div style="font-size: 12.5px; color: var(--text-dim);">
              {{ item.source_type === 'file' ? '📂 ' + (item.original_filename || 'File') : '📝 Teks' }}
              · {{ formatDate(item.created_at) }}
            </div>
          </div>
          <span class="badge">{{ item.selected_sentences }}/{{ item.total_sentences }}</span>
        </div>
      </router-link>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { extractionApi } from '../services/api';

const items = ref([]);
const loading = ref(true);

function formatDate(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' });
}

onMounted(async () => {
  try {
    const res = await extractionApi.getAll();
    items.value = res.data.data;
  } catch (err) {
    console.error(err);
  } finally {
    loading.value = false;
  }
});
</script>
