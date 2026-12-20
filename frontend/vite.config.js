import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

function inlineSingleBundlePlugin() {
  return {
    name: 'inline-single-bundle',
    apply: 'build',
    enforce: 'post',
    generateBundle(_, bundle) {
      const htmlAsset = bundle['index.html']
      if (!htmlAsset || htmlAsset.type !== 'asset') return

      let html = String(htmlAsset.source)

      for (const [fileName, chunk] of Object.entries(bundle)) {
        if (chunk.type === 'asset' && fileName.endsWith('.css')) {
          const escaped = fileName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
          const linkPattern = new RegExp(`<link[^>]+href="[^"]*${escaped}"[^>]*>`)
          if (linkPattern.test(html)) {
            html = html.replace(
              linkPattern,
              () => `<style>${String(chunk.source)}</style>`,
            )
            delete bundle[fileName]
          }
        }
      }

      const jsChunks = Object.values(bundle).filter((item) => item.type === 'chunk')
      if (
        jsChunks.length === 1 &&
        jsChunks[0].isEntry &&
        jsChunks[0].imports.length === 0
      ) {
        const entry = jsChunks[0]
        const escaped = entry.fileName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
        const scriptPattern = new RegExp(
          `<script[^>]+src="[^"]*${escaped}"[^>]*></script>`,
        )
        if (scriptPattern.test(html)) {
          const safeCode = entry.code.replace(/<\/script>/gi, '<\\/script>')
          html = html.replace(scriptPattern, '')
          html = html.replace(
            '</body>',
            () => `<script type="module">${safeCode}</script>\n  </body>`,
          )
          delete bundle[entry.fileName]
        }
      }

      htmlAsset.source = html
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), inlineSingleBundlePlugin()],
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: false,
      },
    },
  },
})
