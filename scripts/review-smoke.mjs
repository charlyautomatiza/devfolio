import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { mkdir } from 'node:fs/promises'
import { resolve } from 'node:path'

const toolRoot = process.env.HALLMARK_PUPPETEER
const executablePath = process.env.CHROME_PATH
const base = process.env.REVIEW_URL || 'http://127.0.0.1:3000'
if (!toolRoot || !executablePath) throw new Error('Set HALLMARK_PUPPETEER and CHROME_PATH (see DESIGN.md).')
const require = createRequire(resolve(toolRoot, 'package.json'))
const { default: puppeteer } = await import(require.resolve('puppeteer-core'))
const browser = await puppeteer.launch({ executablePath, headless: true })
await mkdir('.hallmark', { recursive: true })
const pause = ms => new Promise(resolve => setTimeout(resolve, ms))

async function tabTo(page, selector, max = 30) {
  for (let i = 0; i < max; i += 1) {
    if (await page.evaluate(sel => document.activeElement?.matches(sel), selector)) return
    await page.keyboard.press('Tab')
  }
  assert.fail('Cannot reach ' + selector + ' by keyboard')
}

async function focusedStyle(page) {
  return page.evaluate(() => {
    const el = document.activeElement
    const css = getComputedStyle(el)
    return {
      focusVisible: el.matches(':focus-visible'),
      outlineWidth: Number.parseFloat(css.outlineWidth),
      outlineColor: css.outlineColor,
      boxShadow: css.boxShadow,
      ringColor: css.getPropertyValue('--tw-ring-color').trim(),
      opacity: css.opacity
    }
  })
}

try {
  for (const [width, height] of [[1280, 800], [390, 844], [320, 720]]) {
    const page = await browser.newPage()
    const pageErrors = []
    page.on('pageerror', error => pageErrors.push(error.message))
    await page.setRequestInterception(true)
    page.on('request', request => {
      const url = request.url()
      if (url.startsWith(base) || url.startsWith('data:')) request.continue()
      else request.abort()
    })
    await page.setViewport({ width, height })
    await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }])
    await page.goto(base, { waitUntil: 'networkidle0', timeout: 40000 })
    await page.waitForSelector('#home h1', { visible: true })
    await page.evaluate(() => document.fonts.ready)
    const fonts = await page.evaluate(() => {
      const body = getComputedStyle(document.body)
      return { family: body.fontFamily, geist: body.getPropertyValue('--font-geist').trim() }
    })
    assert.ok(fonts.geist && fonts.family.toLowerCase().includes('geist'), JSON.stringify(fonts))
    assert.ok(!fonts.family.toLowerCase().includes('inter'), JSON.stringify(fonts))

    await tabTo(page, '[aria-label="Go to home"]')
    const plain = await focusedStyle(page)
    assert.ok(plain.focusVisible && plain.outlineWidth === 2 && plain.outlineColor !== 'rgba(0, 0, 0, 0)', JSON.stringify(plain))
    await tabTo(page, '[aria-label="Toggle theme mode"]')
    const shared = await focusedStyle(page)
    assert.ok(shared.focusVisible && shared.outlineColor === 'rgba(0, 0, 0, 0)' && shared.boxShadow !== 'none', JSON.stringify(shared))

    await tabTo(page, '#portfolio a[aria-label]')
    await pause(30)
    const project = await focusedStyle(page)
    assert.ok(project.focusVisible && project.opacity === '1', JSON.stringify(project))

    const reduced = await page.evaluate(() => [...document.querySelectorAll('.gsap-reveal')].every(el => el.style.opacity === '' && el.style.transform === ''))
    assert.ok(reduced, 'Reduced motion should not install animation styles')

    for (const theme of ['light', 'dark']) {
      if (await page.evaluate(() => document.documentElement.classList.contains('dark')) !== (theme === 'dark')) {
        await page.click('[aria-label="Toggle theme mode"]')
        await page.waitForFunction(dark => document.documentElement.classList.contains('dark') === dark, {}, theme === 'dark')
      }
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'Horizontal overflow: ' + width + ' ' + theme)
      await page.evaluate(() => { document.activeElement.blur(); window.scrollTo({ top: 0, behavior: 'instant' }) })
      await page.screenshot({ path: '.hallmark/review-' + width + '-' + theme + '.png', fullPage: true })
    }

    if (width === 1280) {
      await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'no-preference' }])
      await page.waitForFunction(() => [...document.querySelectorAll('.gsap-reveal')].some(el => el.style.opacity !== '' || el.style.transform !== ''))
      await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }])
      await page.waitForFunction(() => [...document.querySelectorAll('.gsap-reveal')].every(el => el.style.opacity === '' && el.style.transform === ''))
    }

    assert.deepEqual(pageErrors, [])
    console.log(width + '×' + height + ': local Geist, plain outline vs component ring, keyboard-visible project action, reduced-motion cleanup, both themes; no page errors')
    await page.close()
  }
} finally {
  await browser.close()
}
