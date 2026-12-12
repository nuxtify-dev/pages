import type { AppConfig as NuxtSchemaAppConfig } from 'nuxt/schema'
import type { AppConfig, AppConfigInput, NuxtifyConfig } from '@nuxt/schema'
import { describe, expectTypeOf, it } from 'vitest'
import type { HeaderNavAlign } from '../src/types/module'
import type { useAppConfig, useNuxtifyConfig } from '#imports'

declare module '@nuxt/schema' {
  interface NuxtifyEmailOptions {
    __testReply?: string
  }

  interface NuxtifyEmailConfig {
    __testReply?: string
  }

  interface NuxtifyConfigInput {
    __testContent?: { enabled?: boolean }
  }

  interface NuxtifyConfig {
    __testContent?: { enabled: boolean }
  }
}

describe('nuxtify pages config types', () => {
  it('types guaranteed core and pages defaults as non-optional on useNuxtifyConfig()', () => {
    type Config = ReturnType<typeof useNuxtifyConfig>

    expectTypeOf<Config['verboseLogs']>().toEqualTypeOf<boolean>()
    expectTypeOf<Config['brand']['name']>().toEqualTypeOf<string>()
    expectTypeOf<Config['routes']['privacy']>().toEqualTypeOf<string>()
    expectTypeOf<Config['email']['support']>().toEqualTypeOf<string>()
    expectTypeOf<Config['email']['provider']['defaultSubmitUrl']>().toEqualTypeOf<string>()
    expectTypeOf<Config['header']['nav']['align']>().toEqualTypeOf<HeaderNavAlign>()
    expectTypeOf<Config['footer']['cta']['show']>().toEqualTypeOf<boolean>()
    expectTypeOf<Config['footer']['cta']['color']>().toEqualTypeOf<string>()
    expectTypeOf<Config['style']['btn']['rounded']>().toEqualTypeOf<boolean>()
  })

  it('keeps useNuxtifyConfig() and useAppConfig().nuxtify aligned across schema surfaces', () => {
    type FromComposable = ReturnType<typeof useNuxtifyConfig>
    type FromUseAppConfig = ReturnType<typeof useAppConfig>['nuxtify']

    expectTypeOf<FromComposable>().toEqualTypeOf<NuxtifyConfig>()
    expectTypeOf<FromComposable>().toEqualTypeOf<AppConfig['nuxtify']>()
    expectTypeOf<FromComposable>().toEqualTypeOf<NuxtSchemaAppConfig['nuxtify']>()
    expectTypeOf<FromUseAppConfig>().toEqualTypeOf<NuxtifyConfig>()
  })

  it('allows partial overrides in AppConfigInput while reflecting downstream @nuxt/schema augmentations', () => {
    const partialInput: NonNullable<AppConfigInput['nuxtify']> = {
      brand: { name: 'Pages Demo' },
      header: { nav: { align: 'right' } },
      footer: { cta: { show: true } },
      email: { provider: { defaultSubmitUrl: 'https://example.com' }, __testReply: 'reply@example.com' },
      style: { btn: { rounded: false } },
      __testContent: { enabled: true },
    }

    expectTypeOf(partialInput).toMatchTypeOf<NonNullable<AppConfigInput['nuxtify']>>()
    expectTypeOf<ReturnType<typeof useNuxtifyConfig>['email']['__testReply']>().toEqualTypeOf<string | undefined>()
    expectTypeOf<ReturnType<typeof useNuxtifyConfig>['__testContent']>().toEqualTypeOf<{ enabled: boolean } | undefined>()
    expectTypeOf<ReturnType<typeof useAppConfig>['nuxtify']['email']['__testReply']>().toEqualTypeOf<string | undefined>()
  })
})
