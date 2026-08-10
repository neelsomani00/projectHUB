import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Injects runtime values into dist/index.html AFTER bundling.
// esbuild would constant-fold any JS string literal it sees at build time,
// so we can't put these in .js source files — they go into a raw <script>
// tag that the bundler never touches, then the workflow replaces placeholders.
function injectRuntimePlugin() {
  return {
    name: 'inject-runtime-values',
    transformIndexHtml(html) {
      const tag = [
        '<script>',
        `window.__PH_HASH__="__PASSWORD_HASH__";`,
        `window.__PH_SUPABASE_URL__="__SUPABASE_URL__";`,
        `window.__PH_SUPABASE_ANON__="__SUPABASE_ANON__";`,
        '</script>',
      ].join('\n');
      return html.replace('</head>', `${tag}\n</head>`);
    },
  };
}

// If your site is at username.github.io/reponame/ set base: '/reponame/'
export default defineConfig({
  plugins: [react(), injectRuntimePlugin()],
  base: '/projectHUB/',
});
