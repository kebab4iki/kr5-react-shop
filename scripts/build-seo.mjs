import { readFile, writeFile } from 'node:fs/promises';
import { getSeo, renderPage, seoPages, siteUrl } from '../.vite/ssr/prerender.js';

const dist = new URL('../dist/', import.meta.url);
const escape = (text) => String(text).replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[char]);
const json = (value) => JSON.stringify(value).replaceAll('<', '\\u003c');
const template = await readFile(new URL('index.html', dist), 'utf8');
const rootElement = '<div id="root"></div>';
if (!template.includes(rootElement)) throw new Error('В шаблоне отсутствует контейнер React');

const urls = new Set();
for (const { entry, filename, query } of seoPages()) {
  const { title, description, image, canonical, index, structured } = getSeo(entry, query);
  const tags = [
    `<title>${escape(title)}</title>`,
    `<meta name="description" content="${escape(description)}">`,
    ...(!index ? ['<meta name="robots" content="noindex, follow">'] : []),
    ...(canonical ? [`<link rel="canonical" href="${escape(canonical)}">`] : []),
    ...Object.entries({
      'og:site_name': 'Corekit', 'og:locale': 'ru_RU', 'og:type': 'website', 'og:title': title,
      'og:description': description, 'og:image': image, 'og:url': canonical,
    }).filter(([, value]) => value).map(([property, value]) => `<meta property="${property}" content="${escape(value)}">`),
    '<meta name="twitter:card" content="summary_large_image">',
    ...(index && structured ? [`<script type="application/ld+json">${json({ '@context': 'https://schema.org', '@graph': structured })}</script>`] : []),
  ].join('\n    ');
  const withHead = template.replace(/<meta name="description"[^>]*>\s*/i, '').replace(/<title>[^<]*<\/title>/i, () => tags);
  const rootMarkup = renderPage({ entry, query });
  const document = withHead.replace(rootElement, () => `<div id="root">${rootMarkup}</div>`);
  await writeFile(new URL(filename, dist), document);
  if (index && canonical) urls.add(canonical);
}

await writeFile(new URL('sitemap.xml', dist), [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...[...urls].map((url) => `  <url><loc>${escape(url)}</loc></url>`),
  '</urlset>', '',
].join('\n'));
await writeFile(new URL('robots.txt', dist), `User-agent: *\nAllow: /\nSitemap: ${siteUrl}sitemap.xml\n`);
console.log(`SEO: ${urls.size} адресов в sitemap.xml`);
