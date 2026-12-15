import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vite.dev/config/
// Backend is Supabase now, so no /api proxy to the old Java server.
export default defineConfig({
  plugins: [react()],
});
