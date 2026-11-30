import { fileURLToPath } from 'node:url'
import { describe, it, expect } from 'vitest'
import { setup, $fetch } from '@nuxt/test-utils/e2e'

describe('header nav right alignment', async () => {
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
      nuxtifyPages: {
        header: {
          nav: {
            align: 'right',
          },
        },
      },
    },
  })

  it('renders right-aligned desktop nav with a vertical divider', async () => {
    const html = await $fetch('/')
    const body = html.split('<body>')[1] ?? html
    expect(body).toContain('nav-align-right')
    expect(body).toContain('nav-primary d-flex align-center ml-auto')
    expect(body).toContain('nav-divider')
  })
})
