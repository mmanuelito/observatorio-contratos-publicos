import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},

      // Proxy: reencaminha /api/base-gov para base.gov.pt a partir da máquina local
      // (IP residencial → passa no F5 WAF que bloqueia datacenters cloud)
      proxy: {
        '/api/base-gov': {
          target: 'https://www.base.gov.pt',
          changeOrigin: true,
          secure: false, // aceitar certificado auto-assinado se necessário
          rewrite: (reqPath) => {
            // /api/base-gov?nif=501155996 → /base2/rest/entidades?nif=501155996
            // A lógica de resolução NIF→ID→contratos é feita no cliente
            const url = new URL(reqPath, 'http://localhost');
            const nif = url.searchParams.get('nif') ?? '';
            return `/base2/rest/entidades?nif=${nif}`;
          },
          headers: {
            'User-Agent':
              'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36',
            'Accept': 'application/json, text/plain, */*',
            'Accept-Language': 'pt-PT,pt;q=0.9,en;q=0.8',
            'Referer': 'https://www.base.gov.pt/',
            'Origin': 'https://www.base.gov.pt',
          },
        },
        '/api/base-gov-contratos': {
          target: 'https://www.base.gov.pt',
          changeOrigin: true,
          secure: false,
          rewrite: (reqPath) => {
            const url = new URL(reqPath, 'http://localhost');
            const id = url.searchParams.get('adjudicanteid') ?? '';
            const range = url.searchParams.get('range') ?? 'items=0-499';
            return `/base2/rest/contratos?adjudicanteid=${id}`;
          },
          headers: {
            'User-Agent':
              'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36',
            'Accept': 'application/json, text/plain, */*',
            'Accept-Language': 'pt-PT,pt;q=0.9,en;q=0.8',
            'Referer': 'https://www.base.gov.pt/',
            'Origin': 'https://www.base.gov.pt',
            'Range': 'items=0-499',
          },
        },
      },
    },
  };
});
