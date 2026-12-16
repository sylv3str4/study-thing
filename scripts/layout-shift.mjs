// Layout-shift harness: loads pages on throttled Slow 4G with the cache off, at phone and desktop widths,
// records every layout shift (and a video with each shift outlined in red), then writes a report.
// Usage: npm run build && npx vite preview --port 4173   then   node scripts/layout-shift.mjs <label> [baseUrl]
import { chromium } from 'playwright-core'
import fs from 'node:fs'
import path from 'node:path'

const label = process.argv[2] ?? 'before'
const base = process.argv[3] ?? 'http://localhost:4173'
const out = path.join('out', 'layout-shift', label)
fs.mkdirSync(out, { recursive: true })

// Every non-lesson route, plus lessons that together use every shared component and every kind of sim.
const ROUTES = [
  '/', '/login', '/connections', '/calc1', '/linalg',
  '/calc1/04-limits', '/calc1/12-ftc', '/calc1/18-differential-equations', '/calc1/21-power-series',
  '/linalg/06-matrices', '/linalg/24-low-rank', '/linalg/25-pca',
]
const WIDTHS = {
  mobile: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, cpu: 4 },
  desktop: { viewport: { width: 1440, height: 900 }, isMobile: false, hasTouch: false, cpu: 1 },
}
const SLOW_4G = { offline: false, latency: 562.5, downloadThroughput: ((1.6 * 1e6) / 8) * 0.9, uploadThroughput: ((750 * 1e3) / 8) * 0.9 }

function observer() {
  window.__shifts = []
  window.__phase = 'load'
  const sel = (n) => {
    const parts = []
    for (let el = n?.nodeType === 1 ? n : n?.parentElement, i = 0; el && i < 3; el = el.parentElement, i++) {
      let s = el.tagName.toLowerCase()
      if (el.id) s += '#' + el.id
      s += [...el.classList].slice(0, 3).map((c) => '.' + c).join('')
      if (el.dataset?.testid) s += `[data-testid=${el.dataset.testid}]`
      parts.unshift(s)
    }
    return parts.join(' > ')
  }
  const flash = (r) => {
    const d = document.createElement('div')
    Object.assign(d.style, { position: 'fixed', left: r.x + 'px', top: r.y + 'px', width: r.width + 'px', height: r.height + 'px', outline: '3px solid red', pointerEvents: 'none', zIndex: 2147483647, transition: 'opacity 600ms', opacity: '1' })
    document.documentElement.appendChild(d)
    setTimeout(() => (d.style.opacity = '0'), 400)
    setTimeout(() => d.remove(), 1100)
  }
  new PerformanceObserver((list) => {
    for (const e of list.getEntries()) {
      window.__shifts.push({
        t: Math.round(e.startTime), value: e.value, afterInput: e.hadRecentInput, phase: window.__phase,
        sources: e.sources.map((s) => ({
          node: sel(s.node),
          interactive: !!s.node?.parentElement?.closest('a, button, input, select, textarea, [role=button], [role=tab]'),
          from: s.previousRect && { x: s.previousRect.x, y: s.previousRect.y, w: s.previousRect.width, h: s.previousRect.height },
          to: s.currentRect && { x: s.currentRect.x, y: s.currentRect.y, w: s.currentRect.width, h: s.currentRect.height },
        })),
      })
      e.sources.forEach((s) => s.currentRect && flash(s.currentRect))
    }
  }).observe({ type: 'layout-shift', buffered: true })
}

// Interactions a reader does on a lesson page: check answers, reveal a solution, open an example, move a slider.
async function lessonFlow(page) {
  const prob = page.locator('.problem').filter({ has: page.getByLabel('Your answer') }).first()
  if (await prob.count()) {
    await prob.scrollIntoViewIfNeeded()
    await prob.getByLabel('Your answer').fill('999')
    await prob.getByRole('button', { name: 'Check' }).click()
    await page.waitForTimeout(600)
    await prob.getByLabel('Your answer').fill('[1,2')
    await prob.getByRole('button', { name: 'Check' }).click()
    await page.waitForTimeout(600)
    const sol = prob.getByRole('button', { name: 'Show solution' })
    if (await sol.count()) await sol.click()
  }
  const ex = page.locator('details.example summary').first()
  if (await ex.count()) { await ex.scrollIntoViewIfNeeded(); await ex.click() }
  const slider = page.locator('input[type=range]').first()
  if (await slider.count()) {
    await slider.scrollIntoViewIfNeeded()
    await slider.focus()
    for (let i = 0; i < 15; i++) { await page.keyboard.press('ArrowRight'); await page.waitForTimeout(80) }
  }
}

// Chrome's CLS: largest session window (gaps < 1s, window ≤ 5s) of shifts without recent input.
function cls(shifts) {
  let best = 0, cur = 0, start = -Infinity, prev = -Infinity
  for (const s of shifts.filter((x) => !x.afterInput)) {
    if (s.t - prev > 1000 || s.t - start > 5000) { cur = 0; start = s.t }
    cur += s.value; prev = s.t; best = Math.max(best, cur)
  }
  return best
}

async function run(browser, route, wname) {
  const w = WIDTHS[wname]
  const name = (route === '/' ? 'home' : route.slice(1).replace(/\//g, '_')) + '-' + wname
  const ctx = await browser.newContext({ viewport: w.viewport, isMobile: w.isMobile, hasTouch: w.hasTouch, recordVideo: { dir: path.join(out, 'raw'), size: w.viewport } })
  const page = await ctx.newPage()
  await page.addInitScript(observer)
  const cdp = await ctx.newCDPSession(page)
  await cdp.send('Network.enable')
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true })
  await cdp.send('Network.emulateNetworkConditions', SLOW_4G)
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: w.cpu })
  const t0 = Date.now()
  await page.goto(base + route, { waitUntil: 'load', timeout: 600_000 })
  await page.waitForLoadState('networkidle', { timeout: 600_000 })
  const loadMs = Date.now() - t0
  await page.waitForTimeout(3000)
  if (/^\/(calc1|linalg)\/./.test(route)) {
    await page.evaluate(() => (window.__phase = 'flow'))
    await lessonFlow(page)
    await page.waitForTimeout(3000)
  }
  const shifts = await page.evaluate(() => window.__shifts)
  const video = page.video()
  await ctx.close()
  fs.renameSync(await video.path(), path.join(out, name + '.webm'))
  return { name, route, width: wname, loadMs, shifts }
}

const browser = await chromium.launch({ channel: 'msedge' })
const jobs = ROUTES.flatMap((r) => Object.keys(WIDTHS).map((w) => [r, w]))
const results = []
const PARALLEL = 3
for (let i = 0; i < jobs.length; i += PARALLEL) {
  results.push(...(await Promise.all(jobs.slice(i, i + PARALLEL).map(([r, w]) => run(browser, r, w)))))
  console.log(`${Math.min(i + PARALLEL, jobs.length)}/${jobs.length}`)
}
await browser.close()
fs.rmSync(path.join(out, 'raw'), { recursive: true, force: true })

const r4 = (n) => n.toFixed(4)
let md = `# Layout shift: ${label}\n\nSlow 4G (562.5ms, 1.44/0.675 Mbps), cache off; mobile 390×844 with 4× CPU throttle, desktop 1440×900.\n\n`
md += '| page | width | load (s) | CLS on load | load shifts | moved interactive | flow shifts | after input |\n|---|---|---|---|---|---|---|---|\n'
for (const r of results) {
  const load = r.shifts.filter((s) => s.phase === 'load'), flow = r.shifts.filter((s) => s.phase === 'flow')
  md += `| ${r.route} | ${r.width} | ${(r.loadMs / 1000).toFixed(1)} | ${r4(cls(load))} | ${load.length} | ${r.shifts.filter((s) => s.sources.some((x) => x.interactive)).length} | ${flow.length} | ${r.shifts.filter((s) => s.afterInput).length} |\n`
}
md += '\n## Every shift\n'
for (const r of results) {
  if (!r.shifts.length) continue
  md += `\n### ${r.route} (${r.width}) — ${r.name}.webm\n`
  for (const s of r.shifts) {
    md += `- ${s.phase} t=${s.t}ms score=${r4(s.value)}${s.afterInput ? ' (after input)' : ''}\n`
    for (const x of s.sources) md += `  - \`${x.node}\`${x.interactive ? ' **interactive**' : ''}: ${x.from ? `${Math.round(x.from.x)},${Math.round(x.from.y)} ${Math.round(x.from.w)}×${Math.round(x.from.h)}` : '—'} → ${x.to ? `${Math.round(x.to.x)},${Math.round(x.to.y)} ${Math.round(x.to.w)}×${Math.round(x.to.h)}` : '—'}\n`
  }
}
fs.writeFileSync(path.join(out, 'report.md'), md)
fs.writeFileSync(path.join(out, 'results.json'), JSON.stringify(results, null, 1))
console.log('wrote', path.join(out, 'report.md'))
