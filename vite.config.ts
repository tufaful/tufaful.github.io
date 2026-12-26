import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

const GITHUB_USERNAME_RE = /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i;

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export default defineConfig(() => {
  const buildOwnerRaw = (
    process.env.VITE_GITHUB_OWNER ||
    process.env.GITHUB_REPOSITORY_OWNER ||
    ''
  ).trim();
  const buildOwner = GITHUB_USERNAME_RE.test(buildOwnerRaw) ? buildOwnerRaw : '';

  return {
    base: './',
    plugins: [
      react(),
      tailwindcss(),
      // Rewrite static SEO / OpenGraph / JSON-LD metadata in index.html when built for a forked owner.
      {
        name: 'dynamic-owner-meta',
        transformIndexHtml(html: string): string {
          if (!buildOwner || buildOwner.toLowerCase() === 'tufaful') {
            return html;
          }
          const safeOwner = escapeHtmlAttr(buildOwner);
          const encodedOwner = encodeURIComponent(buildOwner);
          const title = `${safeOwner} — Developer Portfolio`;
          const desc = `Engineering portfolio of ${safeOwner} — shipped projects, documentation, releases, and source code synced from GitHub.`;
          const url = `https://${encodedOwner}.github.io/`;
          const githubUrl = `https://github.com/${encodedOwner}`;
          const bannerUrl = `${url}src/assets/images/hero_developer_banner.webp`;
          const keywords = `${safeOwner}, Developer Portfolio, Software Engineering, Open Source, GitHub Projects`;
          const jsonLd = JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'ProfilePage',
            name: `${buildOwner} — Developer Portfolio`,
            url,
            mainEntity: {
              '@type': 'Person',
              name: buildOwner,
              alternateName: buildOwner,
              jobTitle: 'Software Developer',
              url,
              sameAs: [githubUrl],
              knowsAbout: [
                'Software Engineering',
                'Open Source',
                'Web Development',
                'GitHub Projects',
              ],
            },
          });

          return html
            .replace(/<title>[\s\S]*?<\/title>/, `<title>${title}</title>`)
            .replace(
              /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/,
              `<meta name="description" content="${desc}" />`
            )
            .replace(
              /<meta\s+name="author"\s+content="[^"]*"\s*\/?>/,
              `<meta name="author" content="${safeOwner}" />`
            )
            .replace(
              /<meta\s+name="keywords"[\s\S]*?content="[^"]*"\s*\/?>/,
              `<meta name="keywords" content="${keywords}" />`
            )
            .replace(
              /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/,
              `<link rel="canonical" href="${url}" />`
            )
            .replace(
              /<link\s+rel="me"\s+href="[^"]*"\s*\/?>/,
              `<link rel="me" href="${githubUrl}" />`
            )
            .replace(
              /<meta\s+property="og:site_name"\s+content="[^"]*"\s*\/?>/,
              `<meta property="og:site_name" content="${safeOwner}" />`
            )
            .replace(
              /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/,
              `<meta property="og:title" content="${title}" />`
            )
            .replace(
              /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/,
              `<meta property="og:description" content="${desc}" />`
            )
            .replace(
              /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/,
              `<meta property="og:url" content="${url}" />`
            )
            .replace(
              /<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/,
              `<meta property="og:image" content="${bannerUrl}" />`
            )
            .replace(
              /<meta\s+property="og:image:alt"\s+content="[^"]*"\s*\/?>/,
              `<meta property="og:image:alt" content="${title}" />`
            )
            .replace(
              /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/,
              `<meta name="twitter:title" content="${title}" />`
            )
            .replace(
              /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/,
              `<meta name="twitter:description" content="${desc}" />`
            )
            .replace(
              /<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/?>/,
              `<meta name="twitter:image" content="${bannerUrl}" />`
            )
            .replace(
              /<script type="application\/ld\+json" id="ld-json-profile">[\s\S]*?<\/script>/,
              `<script type="application/ld+json" id="ld-json-profile">${jsonLd}</script>`
            );
        },
      },
      // Copies src/assets into dist/ so relative URLs like
      // "./src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds, disables Jekyll on GitHub Pages, and writes fresh sitemap/robots.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const rootDir = import.meta.dirname;
          const distDir = path.resolve(rootDir, 'dist');
          const srcAssets = path.resolve(rootDir, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir)) {
            fs.writeFileSync(path.join(distDir, '.nojekyll'), '');
            if (fs.existsSync(srcAssets)) {
              fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
            }
            const effectiveOwner = buildOwner || 'tufaful';
            if (effectiveOwner.toLowerCase() !== 'tufaful') {
              fs.rmSync(path.join(distDir, 'googlef8c85b2cab01a2c8.html'), {force: true});
            }
            const siteOrigin = `https://${encodeURIComponent(effectiveOwner)}.github.io`;
            const todayIso = new Date().toISOString().slice(0, 10);
            fs.writeFileSync(
              path.join(distDir, 'robots.txt'),
              `User-agent: *\nAllow: /\n\nSitemap: ${siteOrigin}/sitemap.xml\n`
            );
            fs.writeFileSync(
              path.join(distDir, 'sitemap.xml'),
              `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url>\n    <loc>${siteOrigin}/</loc>\n    <lastmod>${todayIso}</lastmod>\n    <changefreq>daily</changefreq>\n    <priority>1.0</priority>\n  </url>\n</urlset>\n`
            );
          }
        },
      },
    ],
    build: {
      rolldownOptions: {
        output: {
          codeSplitting: {
            groups: [
              {
                name: 'vendor-react',
                test: /[\\/]node_modules[\\/](react|react-dom|scheduler)[\\/]/,
              },
              {
                name: 'vendor-markdown',
                test: /[\\/]node_modules[\\/](marked|dompurify)[\\/]/,
              },
              {
                name: 'vendor-icons',
                test: /[\\/]node_modules[\\/]lucide-react[\\/]/,
              },
            ],
          },
        },
      },
    },
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
    },
    server: {
      host: '0.0.0.0',
      port: 3000,
      allowedHosts: true as const,
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
