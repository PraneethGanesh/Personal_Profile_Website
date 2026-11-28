import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { productionContactConfig } from './scripts/configure-contact.mjs';

export default defineConfig(({ mode }) => {
  // Load only this public setting. SMTP credentials must stay on the backend.
  const env = loadEnv(mode, process.cwd(), 'CONTACT_API_URL');
  const apiBaseUrl = mode === 'development'
    ? 'http://localhost:8080'
    : productionContactConfig(env.CONTACT_API_URL).apiBaseUrl;
  return {
    plugins: [react()],
    define: { __CONTACT_API_URL__: JSON.stringify(apiBaseUrl) },
    build: { outDir: 'dist' },
  };
});
