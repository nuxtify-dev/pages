import { fileURLToPath } from 'node:url'
import { describe, it, expect } from 'vitest'
import { setup, $fetch } from '@nuxt/test-utils/e2e'

describe('ssr', async () => {
  await setup({
    rootDir: fileURLToPath(new URL('./fixtures/basic', import.meta.url)),
  })

  it('renders the index page', async () => {
    // Get response to a server-rendered page with `$fetch`.
    const html = await $fetch('/')
    const body = html.split('<body>')[1] ?? html
    expect(body).toContain('<div>basic</div>')
    expect(body).toContain('Features')
    expect(body).toContain('Use Cases')
    expect(body).toContain('Resources')
    expect(body).toContain('Sign Up')
    expect(body).toContain('Sign In')
    expect(body).toContain('<footer')
    expect(body).toContain('id="v-list-group--id-use-cases"')
    expect(body).toContain('aria-labelledby="v-list-group--id-use-cases"')
    expect(body).toContain('id="v-list-group--id-resources"')
    expect(body).toContain('aria-labelledby="v-list-group--id-resources"')
    expect(body).not.toContain('v-list-group--id-Use Cases')
    // Without desktop SSR width hints, Vuetify defaults to mobile (`smAndDown`), so desktop-only nav classes are omitted
    expect(body).not.toContain('nav-align-')
    expect(body).not.toContain('nav-primary')
    expect(body).not.toContain('nav-divider')
  })

  it('renders dynamic slug pages', async () => {
    const html = await $fetch('/features')
    expect(html).toContain('Features')
  })
})
