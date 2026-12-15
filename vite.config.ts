import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      input: {
        main: fileURLToPath(new URL('index.html', import.meta.url)),
        clientEngine: fileURLToPath(new URL('client-engine/index.html', import.meta.url)),
        clientEngineThanks: fileURLToPath(new URL('client-engine/thanks/index.html', import.meta.url)),
        kit: fileURLToPath(new URL('kit/index.html', import.meta.url)),
        privacy: fileURLToPath(new URL('privacy/index.html', import.meta.url)),
        terms: fileURLToPath(new URL('terms/index.html', import.meta.url)),
        pvbmodernwellness: fileURLToPath(new URL('pvbmodernwellness/index.html', import.meta.url)),
      },
    },
  },
})
