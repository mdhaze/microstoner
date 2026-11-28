import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// host: true prints a Network URL so a phone on the same Wi-Fi can open the dev server.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    host: true,
  },
})
