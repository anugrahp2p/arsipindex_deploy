import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Optimisasi performa: CSS hasil build disisipkan (inline) ke index.html supaya
// browser tidak perlu menunggu file .css terpisah sebelum menampilkan halaman
// (menjawab rekomendasi Lighthouse "Render-blocking requests").
function inlineCss() {
  return {
    name: 'inline-css',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        const bundle = ctx.bundle ?? {}
        return html.replace(
          /<link rel="stylesheet"[^>]*href="([^"]+\.css)"[^>]*>/g,
          (tag, href) => {
            const asset = bundle[href.replace(/^\//, '')]
            if (!asset || asset.type !== 'asset') return tag
            return `<style>${asset.source}</style>`
          },
        )
      },
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), inlineCss()],
})
