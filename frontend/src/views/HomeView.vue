<template>
  <div class="container">
    <h2 style="margin-bottom: 4px;">Ekstraksi Poin Kunci</h2>
    <p style="color: var(--text-dim); margin-top:0; margin-bottom: 20px; font-size: 14px;">
      Paste materi kuliah atau upload file, sistem akan otomatis menganalisis dan
      menyusun poin-poin paling penting secara otonom (rule-based, tanpa AI eksternal).
    </p>

    <div class="card">
      <label style="font-size: 13px; color: var(--text-dim); display:block; margin-bottom:6px;">Judul Materi (opsional)</label>
      <input v-model="title" type="text" placeholder="Contoh: Bab 3 - Struktur Data" style="margin-bottom: 16px;" />

      <div class="tabs">
        <button class="tab-btn" :class="{ active: mode === 'text' }" @click="mode = 'text'">📝 Paste Teks</button>
        <button class="tab-btn" :class="{ active: mode === 'file' }" @click="mode = 'file'">📂 Upload File</button>
      </div>

      <div v-if="mode === 'text'">
        <textarea v-model="content" rows="10" placeholder="Paste catatan kuliah, transkrip, atau materi di sini..."></textarea>
      </div>

      <div v-else>
        <div
          class="card"
          style="border-style: dashed; text-align:center; cursor:pointer; background: var(--surface-2);"
          @click="$refs.fileInput.click()"
          @dragover.prevent
          @drop.prevent="onDrop"
        >
          <input ref="fileInput" type="file" accept=".pdf,.txt" hidden @change="onFileChange" />
          <div v-if="!selectedFile">
            <div style="font-size: 28px; margin-bottom:6px;">📤</div>
            <div style="font-size: 14px;">Klik atau drag file .txt / .pdf di sini</div>
            <div style="font-size: 12px; color: var(--text-dim); margin-top:4px;">Maks. 10MB</div>
          </div>
          <div v-else>
            <div style="font-size: 14px;">📄 {{ selectedFile.name }}</div>
            <div style="font-size: 12px; color: var(--text-dim); margin-top:4px;">
              {{ (selectedFile.size / 1024).toFixed(1) }} KB — klik untuk ganti
            </div>
          </div>
        </div>
      </div>

      <div v-if="errorMessage" style="color: var(--danger); font-size: 13px; margin-top: 12px;">
        ⚠️ {{ errorMessage }}
      </div>

      <div style="margin-top: 18px; display:flex; justify-content:flex-end;">
        <button class="btn" :disabled="loading || !canSubmit" @click="submit">
          <span v-if="loading" class="loader" style="margin-right:6px;"></span>
          {{ loading ? 'Menganalisis materi...' : '🤖 Jalankan Agentic Extraction' }}
        </button>
      </div>
    </div>

    <ResultSummary v-if="result" :result="result" />
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import ResultSummary from '../components/ResultSummary.vue';
import { extractionApi } from '../services/api';

const title = ref('');
const mode = ref('text');
const content = ref('');
const selectedFile = ref(null);
const loading = ref(false);
const errorMessage = ref('');
const result = ref(null);

const canSubmit = computed(() => {
  if (mode.value === 'text') return content.value.trim().length > 0;
  return !!selectedFile.value;
});

function onFileChange(e) {
  const file = e.target.files[0];
  if (file) selectedFile.value = file;
}

function onDrop(e) {
  const file = e.dataTransfer.files[0];
  if (file) selectedFile.value = file;
}

async function submit() {
  errorMessage.value = '';
  result.value = null;
  loading.value = true;

  try {
    let response;
    if (mode.value === 'text') {
      response = await extractionApi.createFromText(title.value, content.value);
    } else {
      response = await extractionApi.createFromFile(title.value, selectedFile.value);
    }
    result.value = response.data.data;
  } catch (err) {
    errorMessage.value =
      err.response?.data?.message || 'Gagal menjalankan ekstraksi. Coba lagi.';
  } finally {
    loading.value = false;
  }
}
</script>
