import { fileURLToPath } from 'node:url'
import { describe, it, expect } from 'vitest'
import { setup, $fetch } from '@nuxt/test-utils/e2e'

describe('footer custom override', async () => {
  await setup({
    rootDir: fileURLToPath(new URL('./fixtures/footer-custom', import.meta.url)),
  })

  it('renders downstream FooterCustom between primary and secondary footer links', async () => {
    const html = await $fetch('/')
    const body = html.split('<body>')[1] ?? html
    const footerStart = body.indexOf('<footer')
    const footerEnd = body.indexOf('</footer>')

    expect(footerStart).toBeGreaterThan(-1)
    expect(footerEnd).toBeGreaterThan(footerStart)

    const footerHtml = body.slice(footerStart, footerEnd)
    expect(footerHtml).toContain('data-testid="footer-custom"')
    expect(footerHtml).toContain('Footer Custom For')
    expect(footerHtml).toContain('Agencies')

    const primaryIdx = footerHtml.indexOf('Primary Footer Link')
    const customIdx = footerHtml.indexOf('data-testid="footer-custom"')
    const secondaryIdx = footerHtml.indexOf('Secondary Footer Link')

    expect(primaryIdx).toBeGreaterThan(-1)
    expect(customIdx).toBeGreaterThan(primaryIdx)
    expect(secondaryIdx).toBeGreaterThan(customIdx)
  })
})
