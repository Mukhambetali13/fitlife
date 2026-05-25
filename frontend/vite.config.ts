import path from 'path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  root: path.resolve(__dirname, 'web'),
  resolve: {
    alias: {
      'react-native': path.resolve(__dirname, 'web/shims/react-native.ts'),
      '@react-native-async-storage/async-storage': path.resolve(__dirname, 'web/shims/async-storage.ts'),
    },
  },
  server: {
    port: 3000,
    host: true,
  },
});
