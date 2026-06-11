import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

function seoBuildPlugin(siteUrl) {
  const baseUrl = (siteUrl || 'https://salwasheikh.dev').replace(/\/$/, '')

  return {
    name: 'seo-build-files',
    closeBundle() {
      const lastmod = new Date().toISOString().slice(0, 10)
      const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
  <url>
    <loc>${baseUrl}/</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>1.0</priority>
    <image:image>
      <image:loc>${baseUrl}/Salwa.jpeg</image:loc>
      <image:title>Salwa Sheikh — Electronics Engineer</image:title>
      <image:caption>Portrait of Salwa Sheikh, Electronics Engineer based in Pakistan</image:caption>
    </image:image>
  </url>
</urlset>
`
      const robots = `User-agent: *
Allow: /

User-agent: GPTBot
Allow: /

User-agent: Google-Extended
Allow: /

Sitemap: ${baseUrl}/sitemap.xml
`
      const outDir = resolve(process.cwd(), 'dist')
      writeFileSync(resolve(outDir, 'sitemap.xml'), sitemap, 'utf8')
      writeFileSync(resolve(outDir, 'robots.txt'), robots, 'utf8')
    },
  }
}

function htmlSeoEnvPlugin(siteUrl) {
  const baseUrl = (siteUrl || 'https://salwasheikh.dev').replace(/\/$/, '')

  return {
    name: 'html-seo-env',
    transformIndexHtml(html) {
      return html.replaceAll('%VITE_SITE_URL%', baseUrl)
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const siteUrl = env.VITE_SITE_URL || 'https://salwasheikh.dev'

  return {
    plugins: [react(), htmlSeoEnvPlugin(siteUrl), seoBuildPlugin(siteUrl)],
  }
})
