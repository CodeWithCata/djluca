// Astro integration: moves every inline <script> in the built HTML into a content-hashed file in /_astro/.
//
// Why: it lets the site ship a strict Content-Security-Policy (script-src 'self', no 'unsafe-inline'),
// see vercel.json. Astro may inline small scripts into the HTML; this makes the result the same no matter
// what Astro decides. The files are content-hashed, so they are cached forever (immutable) like the rest of /_astro/.
// JSON-LD (<script type="application/ld+json">) is data, not code, and is left alone.
// One script is deliberately kept inline: the one marked data-keep-inline (the language boot script in the <head>), because it has to run
// before the first paint and a blocking external file would delay it. It is allowed by its SHA-256 hash in the CSP in vercel.json;
// this integration checks that the hash there matches what was built and warns with the right value if not.
import { createHash } from 'node:crypto';
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join, relative, dirname, posix } from 'node:path';

const SCRIPT_RE = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
const REL_IMPORT_RE = /(\bfrom\s*|\bimport\s*\(?\s*)(["'])(\.{1,2}\/[^"']*)\2/g;

const typeOf = (attrs) => {
  const m = /\btype\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i.exec(attrs);
  return (m?.[1] ?? m?.[2] ?? m?.[3] ?? '').trim().toLowerCase();
};
const isExecutable = (attrs) => ['', 'module', 'text/javascript', 'application/javascript'].includes(typeOf(attrs));
const hasSrc = (attrs) => /\bsrc\s*=/i.test(attrs);
const keepInline = (attrs) => /\bdata-keep-inline\b/i.test(attrs);

async function* htmlFiles(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, entry.name);
    if (entry.isDirectory()) yield* htmlFiles(p);
    else if (entry.name.endsWith('.html')) yield p;
  }
}

export default function externalizeInlineScripts() {
  let base = '/';
  let assets = '_astro';
  let configOutDir;
  let projectRoot;

  return {
    name: 'externalize-inline-scripts',
    hooks: {
      'astro:config:done': ({ config }) => {
        base = config.base || '/';
        assets = config.build?.assets || '_astro';
        configOutDir = config.outDir;
        projectRoot = config.root;
      },
      'astro:build:done': async ({ dir, logger }) => {
        const outDir = fileURLToPath(dir ?? configOutDir);
        const prefix = base.endsWith('/') ? base : `${base}/`;
        await mkdir(join(outDir, assets), { recursive: true });

        let vercelJson = '';
        try {
          vercelJson = await readFile(fileURLToPath(new URL('vercel.json', projectRoot)), 'utf8');
        } catch {}

        let moved = 0;
        for await (const file of htmlFiles(outDir)) {
          const html = await readFile(file, 'utf8');
          // directory of this page, as a site-absolute path (relative imports inside the script were written for the page)
          const pageDir = '/' + relative(outDir, dirname(file)).split('\\').join('/');
          const jobs = [];

          const out = html.replace(SCRIPT_RE, (whole, attrs, code) => {
            if (hasSrc(attrs) || !isExecutable(attrs) || !code.trim()) return whole;
            if (keepInline(attrs)) {
              const hash = createHash('sha256').update(code).digest('base64');
              if (vercelJson && !vercelJson.includes(`'sha256-${hash}'`)) {
                logger.warn(
                  `The inline script in ${relative(outDir, file)} has hash 'sha256-${hash}', which is not in the Content-Security-Policy in vercel.json. ` +
                    `Replace the old 'sha256-...' in script-src with this one, or the browser will block the script (the language flash for Romanian visitors comes back).`,
                );
              }
              return whole;
            }
            const fixed = code.replace(REL_IMPORT_RE, (_m, kw, q, spec) => {
              const abs = posix.resolve(pageDir, spec);
              return `${kw}${q}${prefix.slice(0, -1)}${abs}${q}`;
            });
            const hash = createHash('sha256').update(fixed).digest('base64url').slice(0, 10);
            const name = `inline.${hash}.js`;
            jobs.push(writeFile(join(outDir, assets, name), fixed));
            moved++;
            return `<script${attrs} src="${prefix}${assets}/${name}"></script>`;
          });

          if (jobs.length) {
            await Promise.all(jobs);
            await writeFile(file, out);
          }

          // the CSP blocks inline event handlers too; there should be none
          if (/<[a-z][^>]*\son[a-z]+\s*=\s*["']/i.test(out)) {
            logger.warn(`${relative(outDir, file)} has an inline event handler (onclick=...). The CSP in vercel.json will block it.`);
          }
        }
        logger.info(`moved ${moved} inline script(s) into /${assets}/ (strict CSP: script-src 'self')`);
      },
    },
  };
}
