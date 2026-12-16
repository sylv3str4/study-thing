/// <reference types="vitest/config" />
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import mdx from '@mdx-js/rollup'
import remarkMath from 'remark-math'
import rehypeKatex from 'rehype-katex'
import remarkFrontmatter from 'remark-frontmatter'
import remarkMdxFrontmatter from 'remark-mdx-frontmatter'

const mdxPlugin = mdx({
  remarkPlugins: [remarkFrontmatter, remarkMdxFrontmatter, remarkMath],
  rehypePlugins: [rehypeKatex],
  providerImportSource: '@mdx-js/react',
}) as Plugin
// Fonts every page draws above the fold. Preloaded so they arrive alongside the JS, not after the CSS that names them:
// late fonts reflow text (and KaTeX glyphs have no metric-matched fallback). Matched by the start of the bundled file name.
const PRELOAD_FONTS = ['inter-latin-wght-normal', 'source-serif-4-latin-opsz-normal', 'KaTeX_Main-Regular', 'KaTeX_Math-Italic', 'KaTeX_Size1-Regular']
const preloadFonts: Plugin = {
  name: 'preload-fonts',
  apply: 'build',
  transformIndexHtml(_html, ctx) {
    const files = Object.keys(ctx.bundle ?? {}).filter((f) => f.endsWith('.woff2'))
    return PRELOAD_FONTS.map((name) => {
      const file = files.find((f) => f.split('/').pop()!.startsWith(name + '-'))
      if (!file) throw new Error(`preload-fonts: no bundled font matches ${name}`)
      return { tag: 'link', attrs: { rel: 'preload', as: 'font', type: 'font/woff2', href: '/' + file, crossorigin: '' }, injectTo: 'head' as const }
    })
  },
}

const transform = mdxPlugin.transform as (this: unknown, code: string, id: string) => unknown

export default defineConfig({
  plugins: [
    {
      ...mdxPlugin,
      enforce: 'pre',
      // @mdx-js/rollup strips the query before filtering, which would compile `?raw` imports too.
      transform(code, id) {
        return id.includes('?') ? undefined : transform.call(this, code, id)
      },
    } as Plugin,
    preloadFonts,
    react({ include: /\.(jsx|js|mdx|md|tsx|ts)$/ }),
  ],
  test: { environment: 'jsdom', setupFiles: ['./src/test-setup.ts'], globals: true },
})
