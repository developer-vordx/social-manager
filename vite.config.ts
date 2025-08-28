import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    allowedHosts: [
      "192.168.100.225", 
      "machine-entertaining-cnet-bookstore.trycloudflare.com"
    ],
    host: true, // allow access from external devices/tunnels
    port: 3000,
  },
  optimizeDeps: {
    exclude: ["lucide-react"],
  },
});
