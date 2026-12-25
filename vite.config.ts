import { readFileSync } from 'node:fs';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

// Alles landet in einer einzigen Datei: So läuft die App ohne jeden Netzwerkaufruf.
// chrome64: auch ältere Android-Geräte sollen die App öffnen können.
export default defineConfig({
  define: { __VERSION__: JSON.stringify(JSON.parse(readFileSync('package.json', 'utf8')).version) },
  plugins: [react(), viteSingleFile()],
  build: { target: 'chrome64', cssTarget: 'chrome64' },
});
