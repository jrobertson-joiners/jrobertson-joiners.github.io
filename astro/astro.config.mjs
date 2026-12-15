// @ts-check
import { defineConfig, fontProviders } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { SITE } from './src/data/site';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const projectDir = fileURLToPath(new URL('.', import.meta.url));
const git = (/** @type {string[]} */ args) =>
  execFileSync('git', args, { cwd: projectDir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();

// Sitemap <lastmod>: the date of the last commit that touched a page's own
// source. Left out when git history is missing or shallow (a depth-1 clone
// would stamp every page with the same date), so the workflow checks out
// full history.
let historyAvailable = false;
try {
  historyAvailable = git(['rev-parse', '--is-shallow-repository']) === 'false';
} catch {
  historyAvailable = false;
}

/** @param {string} pathname e.g. '/services/kitchens/' */
function sourcesFor(pathname) {
  const parts = pathname.split('/').filter(Boolean);
  if (parts.length === 0) return ['src/pages/index.astro'];
  const collection = { services: 'services', areas: 'areas', portfolio: 'projects' }[parts[0]];
  if (collection && parts.length === 1) return [`src/pages/${parts[0]}/index.astro`, `src/content/${collection}`];
  if (collection) return [`src/content/${collection}/${parts[1]}.md`];
  return [`src/pages/${parts[0]}.astro`];
}

/** @param {string} pathname */
function lastModified(pathname) {
  if (!historyAvailable) return undefined;
  try {
    const date = git(['log', '-1', '--format=%cI', '--', ...sourcesFor(pathname)]);
    return date ? new Date(date).toISOString() : undefined;
  } catch {
    return undefined;
  }
}

// Google Analytics 4 hosts, per Google's CSP guide for gtag.js
// (developers.google.com/tag-platform/security/guides/csp). Only added when a
// measurement ID is configured so the policy stays tight otherwise.
const gaEnabled = Boolean(SITE.gaMeasurementId);

// Cloudflare Web Analytics beacon. The domain is proxied through Cloudflare,
// whose "automatic setup" injects the beacon script into HTML responses. Hosts
// per Cloudflare's CSP reference (fundamentals > content-security-policies).
// Remove these two if Web Analytics is switched off in the Cloudflare dashboard.
const cfInsightsScript = 'https://static.cloudflareinsights.com';
const cfInsightsConnect = 'https://cloudflareinsights.com';
const gaImgSrc = gaEnabled ? ' https://*.google-analytics.com https://www.googletagmanager.com' : '';
const gaConnectSrc = gaEnabled ? ' https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com' : '';

// https://astro.build/config
export default defineConfig({
  site: 'https://jrobertson-joiners.co.uk',
  base: '/',

  // Legacy URL redirects. With static output Astro emits an HTML page containing a
  // <meta http-equiv="refresh"> at dist/about-us/index.html, which GitHub Pages
  // serves for both /about-us and /about-us/.
  redirects: {
    '/about-us': '/about/',
  },

  // Integrations
  integrations: [
    sitemap({
      filter: (page) => !page.includes('/404'),
      serialize(item) {
        const lastmod = lastModified(new URL(item.url).pathname);
        return lastmod ? { ...item, lastmod } : item;
      },
    }),
  ],

  // Self-hosted Inter via the Fonts API (stable in Astro 6). Astro fingerprints
  // the file, manages the <link rel="preload">, and generates a metric-matched
  // fallback font to minimise layout shift (CLS) while Inter loads.
  fonts: [
    {
      provider: fontProviders.local(),
      name: 'Inter',
      cssVariable: '--font-inter',
      fallbacks: ['sans-serif'],   // last generic entry → optimized fallback metrics
      options: {
        variants: [
          {
            weight: '100 900',     // single variable font covers the full weight range
            style: 'normal',
            src: ['./src/assets/fonts/Inter.woff2'],
          },
        ],
      },
    },
  ],

  // Image optimization with Sharp
  image: {
    // Responsive images (stable in Astro 6): auto-generate srcset/sizes so each
    // device downloads an appropriately sized image. `responsiveStyles` adds the
    // low-specificity layout CSS (author classes still win).
    layout: 'constrained',
    responsiveStyles: true,
    service: {
      entrypoint: 'astro/assets/services/sharp',
      config: {
        // Bounded ceiling (generous for legitimate project photos) rather than
        // disabling Sharp's decompression-bomb guard entirely.
        limitInputPixels: 100_000_000,
      },
    },
  },

  // Content Security Policy. GitHub Pages cannot send response headers, so the
  // <meta http-equiv="content-security-policy"> Astro emits is the only option.
  // Astro adds sha256 hashes for the inline scripts/styles it generates; 'self'
  // covers the externally bundled /_astro/*.js and /_astro/*.css. default-src is
  // deliberately not set, and frame-ancestors is ignored in a meta CSP.
  security: {
    csp: {
      scriptDirective: {
        resources: ["'self'", cfInsightsScript, ...(gaEnabled ? ['https://www.googletagmanager.com'] : [])],
      },
      styleDirective: {
        resources: ["'self'"],
      },
      directives: [
        `img-src 'self' data:${gaImgSrc}`,                        // wood-grain background is a data: SVG in global.css
        "font-src 'self'",
        `connect-src 'self' https://formspree.io ${cfInsightsConnect}${gaConnectSrc}`, // contact form fetch, CF beacon, GA
        "form-action 'self' https://formspree.io",     // no-JS fallback POST
        "base-uri 'self'",
        "object-src 'none'",
      ],
    },
  },

  // No content file uses fenced code blocks, and Shiki's inline styles would
  // conflict with the CSP hashes above, so syntax highlighting is off.
  markdown: {
    syntaxHighlight: false,
  },

  // Build optimizations
  compressHTML: true,           // Minify HTML output
  build: {
    inlineStylesheets: 'auto',  // Inline only small CSS; keep the shared bundle external and cacheable across pages
  },

  // Prefetch links on hover for faster navigation
  prefetch: {
    prefetchAll: true,          // Prefetch all links for instant navigation
    defaultStrategy: 'hover',   // Prefetch on hover (good for mobile)
  },

  vite: {
    // Cast: @tailwindcss/vite and Astro can resolve different Vite type
    // versions, producing a spurious Plugin-type mismatch under `astro check`.
    plugins: [/** @type {any} */ (tailwindcss())],
    build: {
      // Improve CSS output
      cssMinify: 'lightningcss',
      rollupOptions: {
        onwarn(warning, warn) {
          // Suppress unused import warnings from Astro internals
          if (warning.code === 'UNUSED_EXTERNAL_IMPORT') return;
          warn(warning);
        }
      }
    }
  }
});