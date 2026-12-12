import type { Nuxt, NuxtPage } from '@nuxt/schema'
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

interface MockNitroTypesOptions {
  references: Array<{ path?: string, types?: string }>
  declarations: string[]
}

type ModuleRunner = (options: ModuleOptions, nuxt: Nuxt) => Promise<unknown>

describe('pages module auto-import precedence', () => {
  it('assigns priority -20 to @nuxtify/pages runtime auto-imports, preserves core useNuxtifyConfig, and registers nitro types', async () => {
    const { resolve } = createResolver(import.meta.url)
    const runtimeUtil = resolve('../src/runtime/utils/email.ts')
    const appUtil = resolve('../playground/app/utils/email.ts')

    const imports: MockImport[] = [
      { name: 'useNuxtifyConfig', from: '@nuxtify/core/dist/runtime/composables/nuxtify', priority: -30 },
      { name: 'submitFormData', from: appUtil, priority: 0 },
      { name: 'submitFormData', from: runtimeUtil },
    ]
    const nitroTypes: MockNitroTypesOptions = {
      references: [],
      declarations: [],
    }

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
        else if (name === 'nitro:prepare:types') {
          (cb as (options: MockNitroTypesOptions) => void)(nitroTypes)
        }
      },
      callHook: async () => {},
    } as unknown as Nuxt

    await runWithNuxtContext(nuxt, () => (pagesModule as unknown as ModuleRunner)({}, nuxt))

    expect(imports).toEqual([
      { name: 'useNuxtifyConfig', from: '@nuxtify/core/dist/runtime/composables/nuxtify', priority: -30 },
      { name: 'submitFormData', from: appUtil, priority: 0 },
      { name: 'submitFormData', from: runtimeUtil, priority: -20 },
    ])
    expect(nuxt.options.appConfig.nuxtify).toMatchObject({
      header: {
        nav: {
          align: 'center',
        },
      },
    })
    expect(nitroTypes.references).toEqual([
      expect.objectContaining({
        path: expect.stringMatching(/(?:types\.d\.mts|module\.ts)$/),
      }),
    ])
  })
})

async function runPagesExtend(initialPages: NuxtPage[]): Promise<NuxtPage[]> {
  const pages = structuredClone(initialPages)

  const nuxt = {
    version: '4.0.0',
    options: {
      appConfig: {},
      components: [],
    },
    hook: (name: string, cb: (arg: never) => void) => {
      if (name === 'pages:extend') {
        (cb as (items: NuxtPage[]) => void)(pages)
      }
    },
    callHook: async () => {},
  } as unknown as Nuxt

  await runWithNuxtContext(nuxt, () => (pagesModule as unknown as ModuleRunner)({}, nuxt))

  return pages
}

describe('pages module DynamicSlug registration guard', () => {
  const { resolve } = createResolver(import.meta.url)
  const dynamicSlugFile = resolve('../src/runtime/pages/DynamicSlug.vue')

  it('registers DynamicSlug.vue when pages is empty', async () => {
    const pages = await runPagesExtend([])

    expect(pages).toEqual([
      {
        name: 'slug',
        path: '/:slug?',
        file: dynamicSlugFile,
      },
    ])
  })

  it('registers DynamicSlug.vue when only static or nested non-root routes exist', async () => {
    const initial: NuxtPage[] = [
      { name: 'index', path: '/', file: '/app/pages/index.vue' },
      { name: 'about', path: '/about', file: '/app/pages/about.vue' },
      {
        name: 'blog',
        path: '/blog',
        file: '/app/pages/blog.vue',
        children: [
          { name: 'blog-slug', path: ':slug()?', file: '/app/pages/blog/[[slug]].vue' },
        ],
      },
    ]

    const pages = await runPagesExtend(initial)

    expect(pages).toHaveLength(initial.length + 1)
    expect(pages[0]).toEqual({
      name: 'slug',
      path: '/:slug?',
      file: dynamicSlugFile,
    })
  })

  it.each([
    ['pages/[...slug].vue', [{ name: 'slug', path: '/:slug(.*)*', file: '/app/pages/[...slug].vue' }]],
    ['pages/[slug].vue', [{ name: 'slug', path: '/:slug()', file: '/app/pages/[slug].vue' }]],
    ['pages/[[slug]].vue', [{ name: 'slug', path: '/:slug()?', file: '/app/pages/[[slug]].vue' }]],
    ['custom optional root param', [{ name: 'custom-root', path: '/:page?', file: '/app/pages/custom.vue' }]],
    ['nested slug route by name', [{
      path: '/',
      file: '/app/pages/wrapper.vue',
      children: [
        { name: 'slug', path: ':slug(.*)*', file: '/app/pages/[...slug].vue' },
      ],
    }]],
    ['nested optional root param under empty parent path', [{
      path: '',
      file: '/app/pages/wrapper.vue',
      children: [
        { name: 'custom-child', path: ':id()?', file: '/app/pages/custom.vue' },
      ],
    }]],
  ])('skips DynamicSlug.vue when %s already exists', async (_label, initial: NuxtPage[]) => {
    const pages = await runPagesExtend(initial)

    expect(pages).toEqual(initial)
    expect(pages.some(page => page.file === dynamicSlugFile)).toBe(false)
  })

  it('still registers DynamicSlug.vue when an unrelated catch-all like pages/[...all].vue is present', async () => {
    const initial: NuxtPage[] = [
      { name: 'index', path: '/', file: '/app/pages/index.vue' },
      { name: 'all', path: '/:all(.*)*', file: '/app/pages/[...all].vue' },
    ]

    const pages = await runPagesExtend(initial)

    expect(pages).toHaveLength(initial.length + 1)
    expect(pages[0]).toEqual({
      name: 'slug',
      path: '/:slug?',
      file: dynamicSlugFile,
    })
  })
})
