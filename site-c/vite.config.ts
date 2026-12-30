import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, type Plugin } from 'vite';
import { renderLlms, renderPage } from './src/render.ts';

/** Renders the style library from src/data/styles.ts into static HTML and llms.txt. */
function styleLibrary(): Plugin {
  return {
    name: 'scrollscenes-style-library',
    configResolved() {
      const file = fileURLToPath(new URL('./public/llms.txt', import.meta.url));
      const before = readFileSync(file, 'utf8');
      const after = renderLlms(before);
      if (after !== before) writeFileSync(file, after);
    },
    transformIndexHtml: { order: 'pre', handler: renderPage },
  };
}

/**
 * Puts the one small stylesheet (about 8 KB gzipped) into the page. As a separate
 * file it is render-blocking and shares a phone connection with the fonts and the
 * hero art, which holds back the first paint.
 */
function inlineStyles(): Plugin {
  return {
    name: 'scrollscenes-inline-styles',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(html, { bundle = {} }) {
        return html.replace(/<link rel="stylesheet"[^>]*href="\/([^"]+\.css)"[^>]*>/g, (_tag, file: string) => {
          const css = bundle[file];
          if (css?.type !== 'asset') throw new Error(`Stylesheet ${file} is not in the bundle.`);
          delete bundle[file];
          return `<style>${String(css.source).trim()}</style>`;
        });
      },
    },
  };
}

/** Fails the build if a style-library placeholder reaches any file in dist. */
function placeholderGuard(): Plugin {
  let outDir = '';
  return {
    name: 'scrollscenes-placeholder-guard',
    apply: 'build',
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir);
    },
    // closeBundle runs after public/ is copied, so llms.txt and the rest are covered too.
    closeBundle() {
      const left = readdirSync(outDir, { recursive: true, withFileTypes: true })
        .filter((entry) => entry.isFile())
        .flatMap((entry) => {
          const file = join(entry.parentPath, entry.name);
          const found = readFileSync(file, 'latin1').match(/%STYLE_\w*%?|%NEXT_CODE%|%HERO_KB%|%ZIP_URL%/g) ?? [];
          return [...new Set(found)].map((name) => `${name} in ${file}`);
        });
      if (left.length) throw new Error(`Unfilled placeholders in the build:\n  ${left.join('\n  ')}`);
    },
  };
}

export default defineConfig({
  plugins: [styleLibrary(), inlineStyles(), placeholderGuard()],
  build: { target: 'es2022', assetsInlineLimit: 0 },
});
