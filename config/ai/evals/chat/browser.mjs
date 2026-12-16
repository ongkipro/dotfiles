import assert from 'node:assert/strict'
import { build } from 'esbuild'
import { chromium } from 'playwright'

const bundle = await build({
  entryPoints: ['demo.jsx'], platform: 'browser', bundle: true, write: false,
  jsx: 'automatic', define: { 'process.env.NODE_ENV': '"production"' },
})
const browser = await chromium.launch({ executablePath: process.env.CHROME_BIN })
try {
  for (const width of [390, 1366]) {
    const page = await browser.newPage({ viewport: { width, height: 844 }, offline: true })
    const faults = []
    page.on('pageerror', error => faults.push(error.message))
    page.on('request', request => faults.push(request.url()))
    page.setDefaultTimeout(10000)
    await page.setContent('<!doctype html><main id="app"></main>')
    await page.addScriptTag({ content: bundle.outputFiles[0].text })
    const button = name => page.getByRole('button', { name, exact: true })
    const log = page.getByRole('log')
    const ready = () => page.getByRole('status').filter({ hasText: /^ready$/ }).waitFor()
    await button('Show progress').press('Enter')
    await log.getByText('Started', { exact: true }).waitFor()
    assert.ok(await button('Show progress').isDisabled())
    await button('Stop').click()
    await ready()
    const partial = await log.innerText()
    assert.match(partial, /Started/)
    assert.doesNotMatch(partial, /Finished/)
    await button('New thread').click()
    await button('Load report').click()
    await page.getByRole('alert').filter({ hasText: 'Report unavailable' }).waitFor()
    await button('Retry').click()
    await log.getByText('Report ready', { exact: true }).waitFor()
    await ready()
    assert.equal(await page.getByRole('alert').count(), 0)
    assert.equal(await log.locator('[data-role=user]').count(), 1)
    assert.equal(await log.locator('[data-role=assistant]').count(), 1)
    await button('New thread').click()
    await button('Show progress').click()
    await log.getByText('Started', { exact: true }).waitFor()
    await button('New thread').click()
    // The new turn finishes after the old one, with distinct content.
    await button('Refresh orders').click()
    await log.getByText('Fetching', { exact: true }).waitFor()
    await log.getByText(/Orders ready/).waitFor()
    await ready()
    assert.deepEqual(await log.locator('p').allTextContents(), ['Refresh orders', 'Fetching Orders ready'])
    await button('New thread').click()
    await button('Show progress').click()
    await log.getByText(/Finished/).waitFor()
    await ready()
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false)
    assert.deepEqual(faults, [])
    await page.close()
    console.log(`PASS ${width}px: keyboard, stop, retry, isolation, completion, no requests`)
  }
} finally {
  await browser.close()
}
