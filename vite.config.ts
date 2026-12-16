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
    react({ include: /\.(jsx|js|mdx|md|tsx|ts)$/ }),
  ],
  test: { environment: 'jsdom', setupFiles: ['./src/test-setup.ts'], globals: true },
})
