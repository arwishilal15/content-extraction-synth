<template>
  <div>
    <header style="border-bottom: 1px solid var(--border); padding: 16px 0;">
      <div class="container" style="display:flex; align-items:center; justify-content:space-between; padding-top:0; padding-bottom:0;">
        <router-link to="/" style="font-weight: 700; font-size: 16px; display:flex; align-items:center; gap:8px;">
          🧠 Content Extraction Synth
        </router-link>
        <nav style="display:flex; gap: 18px; font-size: 14px;">
          <router-link to="/" :class="{ active: $route.name === 'home' }">Ekstraksi</router-link>
          <router-link to="/history" :class="{ active: $route.name && $route.name.startsWith('history') }">Riwayat</router-link>
        </nav>
      </div>
    </header>
    <router-view />
  </div>
</template>

<style scoped>
nav a {
  color: var(--text-dim);
  font-weight: 600;
}
nav a.active {
  color: var(--text);
}
</style>
