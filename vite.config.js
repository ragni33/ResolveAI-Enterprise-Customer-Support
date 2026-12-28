import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

/** Three targets: normal web app, one self-contained HTML file, and a library that uses the host's React. */
export default defineConfig(({ mode }) => {
  if (mode === 'embed') return {
    plugins: [react({ jsxRuntime: 'classic' })],
    define: { 'process.env.NODE_ENV': '"production"' },
    build: { outDir: 'dist-embed', cssCodeSplit: false, lib: { entry: 'src/embed.jsx', name: 'ResolveAI', formats: ['iife'], fileName: () => 'resolveai.js', cssFileName: 'resolveai' }, rollupOptions: { external: ['react'], output: { globals: { react: 'React' } } } },
  };
  return { base: './', plugins: [react(), mode === 'single' && viteSingleFile()].filter(Boolean), build: { outDir: mode === 'single' ? 'dist-single' : 'dist' } };
});
