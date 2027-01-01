import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Mengisi %SITE_URL% di index.html serta membuat robots.txt dan sitemap.xml.
const seo = (siteUrl) => ({
  name: 'seo-files',
  transformIndexHtml: (html) => html.replaceAll('%SITE_URL%', siteUrl),
  generateBundle() {
    const sitemapLine = siteUrl ? `Sitemap: ${siteUrl}/sitemap.xml\n` : ''
    this.emitFile({ type: 'asset', fileName: 'robots.txt', source: `User-agent: *\nAllow: /\n${sitemapLine}` })
    if (siteUrl) {
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${siteUrl}/</loc></url></urlset>\n`,
      })
    }
  },
})

// Menjalankan api/chat.js saat `npm run dev`, sama seperti di Vercel.
const devApi = () => ({
  name: 'dev-api',
  configureServer(server) {
    server.middlewares.use('/api/chat', async (req, res) => {
      if (req.method !== 'POST') { res.statusCode = 405; return res.end() }
      const chunks = []
      for await (const chunk of req) chunks.push(chunk)
      const { POST } = await server.ssrLoadModule('/api/chat.js')
      const response = await POST(new Request(`http://${req.headers.host}/api/chat`, { method: 'POST', headers: req.headers, body: Buffer.concat(chunks) }))
      res.writeHead(response.status, Object.fromEntries(response.headers))
      res.end(await response.text())
    })
  },
})

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_')
  const siteUrl = (env.VITE_SITE_URL || '').replace(/\/$/, '')
  const secrets = loadEnv(mode, process.cwd(), 'GROQ_')
  Object.assign(process.env, secrets)
  return { plugins: [react(), tailwindcss(), seo(siteUrl), devApi()] }
})
