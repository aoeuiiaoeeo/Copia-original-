import express from 'express';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getSeoMetaForRoute, type AppLocale } from './src/i18n/dictionary.ts';
import { getPartSlug, parseLocalizedRoutePath } from './src/utils/urlRouter.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const isProd = process.env.NODE_ENV === 'production';
const PORT = Number(process.env.PORT || 3000);

function escapeHtmlAttr(str: string): string {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeHtmlText(str: string): string {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function safeJsonForInlineScript(obj: unknown): string {
  return JSON.stringify(obj)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

/**
 * Dynamic SSR / HTML Injection Middleware:
 * Reads the locale from the URL (/es/... or /en/...), looks up localized metadata
 * from the server dictionary (strictly allowlisted to 'es' | 'en'), injects localized
 * <html lang>, <title>, meta/OG tags, hreflang alternates, and window.__INITIAL_I18N__
 * on the fly without duplicating HTML files on disk.
 */
export function injectLocalizedHtml(
  template: string,
  pathname: string,
  acceptLanguageHeader?: string,
): { html: string; locale: AppLocale; part: number | null } {
  const parsed = parseLocalizedRoutePath(pathname);

  // Strict allowlist: URL prefix wins; fallback defaults to Spanish ('es') to keep base intact
  let locale: AppLocale = 'es';
  if (parsed.locale === 'en') {
    locale = 'en';
  } else if (parsed.locale === 'es') {
    locale = 'es';
  } else if (
    typeof acceptLanguageHeader === 'string' &&
    /^en\b/i.test(acceptLanguageHeader.trim()) &&
    !/^es\b/i.test(acceptLanguageHeader.trim())
  ) {
    // Only default to 'es' unless user explicitly requests /en/... (keep Spanish default intact)
    locale = 'es';
  }

  const part = parsed.part;
  const seo = getSeoMetaForRoute(locale, part);
  const canonicalSlug = part ? `/${getPartSlug(part)}` : '';
  const altEsHref = `/es${canonicalSlug}`;
  const altEnHref = `/en${canonicalSlug}`;

  const initialPayload = {
    locale,
    part,
    siteName: seo.siteName,
    title: seo.title,
    description: seo.description,
    ssrInjected: true,
  };

  let html = template;

  // 1. Set <html lang="es|en">
  html = html.replace(/<html\s+lang="[^"]*"/i, `<html lang="${locale}"`);

  // 2. Inject localized <title>
  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtmlText(seo.title)}</title>`);

  // 3. Inject localized meta description & OG tags
  html = html.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="description" content="${escapeHtmlAttr(seo.description)}" />`,
  );
  html = html.replace(
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:title" content="${escapeHtmlAttr(seo.title)}" />`,
  );
  html = html.replace(
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:description" content="${escapeHtmlAttr(seo.description)}" />`,
  );

  // 4. Inject hreflang alternates + safe serialized SSR i18n payload before </head>
  const headInjection = [
    `    <link rel="alternate" hreflang="es" href="${escapeHtmlAttr(altEsHref)}" />`,
    `    <link rel="alternate" hreflang="en" href="${escapeHtmlAttr(altEnHref)}" />`,
    `    <script>window.__INITIAL_I18N__=${safeJsonForInlineScript(initialPayload)};</script>`,
  ].join('\n');

  html = html.replace(/<\/head>/i, `${headInjection}\n  </head>`);

  return { html, locale, part };
}

async function createServer() {
  const app = express();
  app.disable('x-powered-by');

  // Dynamic server-side i18n metadata API (strictly allowlisted query parameters)
  app.get('/api/i18n/meta', (req, res) => {
    const rawLang = typeof req.query.lang === 'string' ? req.query.lang.toLowerCase() : 'es';
    const locale: AppLocale = rawLang === 'en' ? 'en' : 'es';
    const rawPart = typeof req.query.part === 'string' ? Number.parseInt(req.query.part, 10) : NaN;
    const part = Number.isInteger(rawPart) && rawPart >= 1 && rawPart <= 15 ? rawPart : null;
    const seo = getSeoMetaForRoute(locale, part);
    res.setHeader('Content-Language', locale);
    res.json({ locale, part, ...seo });
  });

  let vite: import('vite').ViteDevServer | null = null;
  let distTemplate: string | null = null;

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: 'custom',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir, { index: false }));
    distTemplate = await fs.readFile(path.join(distDir, 'index.html'), 'utf-8');
  }

  // Catch-all SSR HTML middleware for SPA routes (/es/..., /en/..., /circulo-de-quintas, etc.)
  app.get('*', async (req, res, next) => {
    try {
      // Let non-HTML asset requests 404 naturally if not handled by Vite/static
      const accept = req.headers.accept || '';
      if (
        req.path.startsWith('/api/') ||
        /\.(js|mjs|cjs|ts|tsx|css|map|png|jpg|jpeg|gif|svg|ico|webp|woff2?|ttf|eot|pdf|mp3|wav|json)$/i.test(
          req.path,
        )
      ) {
        return next();
      }
      if (accept && !accept.includes('text/html') && !accept.includes('*/*')) {
        return next();
      }

      let rawTemplate: string;
      if (!isProd && vite) {
        const indexPath = path.resolve(__dirname, 'index.html');
        rawTemplate = await fs.readFile(indexPath, 'utf-8');
        rawTemplate = await vite.transformIndexHtml(req.originalUrl, rawTemplate);
      } else {
        rawTemplate = distTemplate || (await fs.readFile(path.resolve(__dirname, 'dist/index.html'), 'utf-8'));
      }

      const { html, locale } = injectLocalizedHtml(
        rawTemplate,
        req.path,
        typeof req.headers['accept-language'] === 'string' ? req.headers['accept-language'] : undefined,
      );

      res.status(200);
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.setHeader('Content-Language', locale);
      res.setHeader('Vary', 'Accept-Language');
      res.end(html);
    } catch (err) {
      if (!isProd && vite && err instanceof Error) {
        vite.ssrFixStacktrace(err);
      }
      next(err);
    }
  });

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[SSR i18n Server] Listening on http://0.0.0.0:${PORT} (${isProd ? 'prod' : 'dev'})`);
  });
}

// Only start server when executed directly (so unit tests can import injectLocalizedHtml cleanly)
const isDirectExecution =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename);

if (isDirectExecution) {
  createServer().catch((err) => {
    console.error('Failed to start server:', err);
    process.exit(1);
  });
}
