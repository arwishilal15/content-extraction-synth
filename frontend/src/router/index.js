// src/router/index.js
import { createRouter, createWebHistory } from 'vue-router';
import HomeView from '../views/HomeView.vue';
import HistoryView from '../views/HistoryView.vue';
import HistoryDetailView from '../views/HistoryDetailView.vue';

const routes = [
  { path: '/', name: 'home', component: HomeView },
  { path: '/history', name: 'history', component: HistoryView },
  { path: '/history/:id', name: 'history-detail', component: HistoryDetailView },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

export default router;
