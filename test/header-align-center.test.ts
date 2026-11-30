import { fileURLToPath } from 'node:url'
import { describe, it, expect } from 'vitest'
import { setup, $fetch } from '@nuxt/test-utils/e2e'

describe('header nav default center alignment', async () => {
  await setup({
    rootDir: fileURLToPath(new URL('./fixtures/basic', import.meta.url)),
    nuxtConfig: {
      vuetify: {
        vuetifyOptions: {
          ssr: {
            clientWidth: 1280,
          },
        },
      },
    },
  })

  it('renders center-aligned desktop nav by default without divider', async () => {
    const html = await $fetch('/')
    const body = html.split('<body>')[1] ?? html
    expect(body).toContain('nav-align-center')
    expect(body).toContain('nav-primary d-flex align-center')
    expect(body).not.toContain('nav-primary d-flex align-center ml-auto')
    expect(body).not.toContain('nav-divider')
  })
})
