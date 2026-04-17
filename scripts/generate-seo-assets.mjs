import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { config as loadEnv } from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const publicDir = path.join(rootDir, 'public');
const fallbackContentPath = path.join(rootDir, 'cms', 'src', 'seed', 'initial-content.json');
const defaultStrapiUrl = 'http://127.0.0.1:1337';
const defaultSiteUrl = 'https://www.xingbo-nav.example';

for (const envFile of ['.env', '.env.local']) {
  loadEnv({ path: path.join(rootDir, envFile), override: false });
}

function trimTrailingSlash(value) {
  return value.replace(/\/+$/, '');
}

function normalizeDate(value) {
  if (!value) {
    return '';
  }

  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return value;
  }

  const parsed = new Date(value);

  if (Number.isNaN(parsed.getTime())) {
    return '';
  }

  return parsed.toISOString().slice(0, 10);
}

function unwrapEntry(entry) {
  if (!entry || typeof entry !== 'object') {
    return entry;
  }

  if ('attributes' in entry && entry.attributes && typeof entry.attributes === 'object') {
    return {
      id: entry.id,
      documentId: entry.documentId ?? entry.attributes.documentId,
      ...entry.attributes,
    };
  }

  return entry;
}

function unwrapCollection(payload) {
  return Array.isArray(payload?.data) ? payload.data.map((entry) => unwrapEntry(entry)) : [];
}

function buildUrl(siteUrl, pathname = '/') {
  const normalizedPath = pathname.startsWith('/') ? pathname : `/${pathname}`;
  return new URL(normalizedPath, `${siteUrl}/`).toString();
}

async function fetchJson(url) {
  const response = await fetch(url, {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(5000),
  });

  if (!response.ok) {
    throw new Error(`${response.status} ${response.statusText}`);
  }

  return response.json();
}

async function loadRouteData(strapiUrl) {
  try {
    const [categoryPayload, toolPayload] = await Promise.all([
      fetchJson(`${strapiUrl}/api/categories?pagination[pageSize]=200&sort[0]=sort_order:asc`),
      fetchJson(`${strapiUrl}/api/tools?pagination[pageSize]=200&sort[0]=featured_score:desc&sort[1]=updatedAt:desc`),
    ]);

    const categories = unwrapCollection(categoryPayload);
    const tools = unwrapCollection(toolPayload);

    if (categories.length && tools.length) {
      return { categories, tools, source: 'strapi' };
    }
  } catch (error) {
    console.warn(`[seo] Strapi sitemap source unavailable, fallback to seed data: ${error.message}`);
  }

  const fallback = JSON.parse(await readFile(fallbackContentPath, 'utf8'));
  return {
    categories: Array.isArray(fallback.categories) ? fallback.categories : [],
    tools: Array.isArray(fallback.tools) ? fallback.tools : [],
    source: 'seed',
  };
}

function createSitemapXml(routes) {
  const lines = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ];

  for (const route of routes) {
    lines.push('  <url>');
    lines.push(`    <loc>${route.loc}</loc>`);

    if (route.lastmod) {
      lines.push(`    <lastmod>${route.lastmod}</lastmod>`);
    }

    if (route.changefreq) {
      lines.push(`    <changefreq>${route.changefreq}</changefreq>`);
    }

    if (route.priority) {
      lines.push(`    <priority>${route.priority}</priority>`);
    }

    lines.push('  </url>');
  }

  lines.push('</urlset>');
  return `${lines.join('\n')}\n`;
}

async function main() {
  const siteUrl = trimTrailingSlash(process.env.VITE_SITE_URL || process.env.APP_URL || defaultSiteUrl);
  const strapiUrl = trimTrailingSlash(process.env.VITE_STRAPI_URL || defaultStrapiUrl);
  const { categories, tools, source } = await loadRouteData(strapiUrl);
  const today = new Date().toISOString().slice(0, 10);

  if (siteUrl === defaultSiteUrl) {
    console.warn('[seo] VITE_SITE_URL is missing. Generated canonical and sitemap URLs still use https://www.xingbo-nav.example.');
  }

  const routes = [
    {
      loc: buildUrl(siteUrl, '/'),
      lastmod: today,
      changefreq: 'daily',
      priority: '1.0',
    },
    ...categories
      .filter((category) => typeof category.slug === 'string' && category.slug.trim())
      .map((category) => ({
        loc: buildUrl(siteUrl, `/category/${category.slug}`),
        lastmod: normalizeDate(category.updatedAt ?? category.updated_at ?? category.createdAt ?? category.created_at),
        changefreq: 'weekly',
        priority: '0.8',
      })),
    ...tools
      .filter((tool) => typeof tool.slug === 'string' && tool.slug.trim())
      .map((tool) => ({
        loc: buildUrl(siteUrl, `/tool/${tool.slug}`),
        lastmod: normalizeDate(tool.updatedAt ?? tool.updated_at ?? tool.createdAt ?? tool.created_at),
        changefreq: 'weekly',
        priority: '0.7',
      })),
  ];

  const robotsTxt = `User-agent: *\nAllow: /\n\nSitemap: ${buildUrl(siteUrl, '/sitemap.xml')}\n`;
  const sitemapXml = createSitemapXml(routes);

  await mkdir(publicDir, { recursive: true });
  await Promise.all([
    writeFile(path.join(publicDir, 'robots.txt'), robotsTxt, 'utf8'),
    writeFile(path.join(publicDir, 'sitemap.xml'), sitemapXml, 'utf8'),
  ]);

  console.log(`[seo] Generated robots.txt and sitemap.xml from ${source} (${routes.length} URLs).`);
}

await main();
