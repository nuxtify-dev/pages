import type { Nuxt } from '@nuxt/schema'
import { createResolver, runWithNuxtContext } from '@nuxt/kit'
import { describe, expect, it } from 'vitest'
import pagesModule from '../src/module'
import type { ModuleOptions } from '../src/types/module'

interface MockImport {
  name: string
  as?: string
  from: string
  priority?: number
}

type ModuleRunner = (options: ModuleOptions, nuxt: Nuxt) => Promise<unknown>

describe('pages module auto-import precedence', () => {
  it('assigns priority -20 to @nuxtify/pages runtime auto-imports and overrides core useNuxtifyConfig', async () => {
    const { resolve } = createResolver(import.meta.url)
    const runtimeComposable = resolve('../src/runtime/composables/nuxtify.ts')
    const runtimeUtil = resolve('../src/runtime/utils/email.ts')
    const appUtil = resolve('../playground/app/utils/email.ts')

    const imports: MockImport[] = [
      { name: 'useNuxtifyConfig', from: '@nuxtify/core/dist/runtime/composables/nuxtify', priority: -30 },
      { name: 'submitFormData', from: appUtil, priority: 0 },
      { name: 'useNuxtifyConfig', from: runtimeComposable },
      { name: 'submitFormData', from: runtimeUtil },
    ]

    const nuxt = {
      version: '4.0.0',
      options: {
        appConfig: {},
        components: [],
      },
      hook: (name: string, cb: (arg: never) => void) => {
        if (name === 'imports:extend') {
          (cb as (items: MockImport[]) => void)(imports)
        }
      },
      callHook: async () => {},
    } as unknown as Nuxt

    await runWithNuxtContext(nuxt, () => (pagesModule as unknown as ModuleRunner)({}, nuxt))

    expect(imports).toEqual([
      { name: 'submitFormData', from: appUtil, priority: 0 },
      { name: 'useNuxtifyConfig', from: runtimeComposable, priority: -20 },
      { name: 'submitFormData', from: runtimeUtil, priority: -20 },
    ])
    expect(nuxt.options.appConfig.nuxtify).toMatchObject({
      header: {
        nav: {
          align: 'center',
        },
      },
    })
  })
})
