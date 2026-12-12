import { existsSync } from 'node:fs'
import {
  addComponentsDir,
  addImportsDir,
  createResolver,
  defineNuxtModule,
  extendPages,
} from '@nuxt/kit'
import type { NuxtifyConfig, NuxtifyEmailConfig, NuxtPage } from '@nuxt/schema'
import { defu } from 'defu'
import { name, version } from '../package.json'

// Types
import type {
  EmailProviderOptions,
  FooterOptions,
  HeaderOptions,
  ModuleOptions,
  ResolvedFooterConfig,
  ResolvedHeaderConfig,
  ResolvedStyleConfig,
  StyleOptions,
} from './types/module'

export type {
  NuxtifyConfig,
  NuxtifyConfigInput,
  NuxtifyEmailConfig,
  NuxtifyEmailOptions,
  NuxtifyFooterConfig,
  NuxtifyFooterOptions,
  NuxtifyHeaderConfig,
  NuxtifyHeaderOptions,
  NuxtifyStyleConfig,
  NuxtifyStyleOptions,
} from '@nuxt/schema'
export type {
  EmailProviderOptions,
  FooterCtaOptions,
  FooterOptions,
  HeaderNavAlign,
  HeaderNavOptions,
  HeaderOptions,
  Link,
  ModuleOptions,
  NavigationItem,
  PageModuleOptions,
  PagesEmailOptions,
  ResolvedFooterConfig,
  ResolvedHeaderConfig,
  ResolvedStyleConfig,
  StyleBtnOptions,
  StyleOptions,
  TitledLinks,
} from './types/module'

/* eslint-disable @typescript-eslint/no-empty-object-type */
declare module '@nuxt/schema' {
  /** Augmentable header input shape (for `app.config.ts` / `defineAppConfig`). */
  interface NuxtifyHeaderOptions extends HeaderOptions {}

  /** Augmentable footer input shape (for `app.config.ts` / `defineAppConfig`). */
  interface NuxtifyFooterOptions extends FooterOptions {}

  /** Augmentable style input shape (for `app.config.ts` / `defineAppConfig`). */
  interface NuxtifyStyleOptions extends StyleOptions {}

  interface NuxtifyEmailOptions {
    provider?: EmailProviderOptions
  }

  interface NuxtifyConfigInput {
    header?: NuxtifyHeaderOptions
    footer?: NuxtifyFooterOptions
    style?: NuxtifyStyleOptions
  }

  /** Augmentable resolved runtime header shape. */
  interface NuxtifyHeaderConfig extends ResolvedHeaderConfig {}

  /** Augmentable resolved runtime footer shape. */
  interface NuxtifyFooterConfig extends ResolvedFooterConfig {}

  /** Augmentable resolved runtime style shape. */
  interface NuxtifyStyleConfig extends ResolvedStyleConfig {}

  interface NuxtifyEmailConfig {
    provider: Required<EmailProviderOptions>
  }

  interface NuxtifyConfig {
    header: NuxtifyHeaderConfig
    footer: NuxtifyFooterConfig
    style: NuxtifyStyleConfig
  }
}
/* eslint-enable @typescript-eslint/no-empty-object-type */

function hasSlugPage(pages: NuxtPage[], parentPath = ''): boolean {
  for (const page of pages) {
    const fullPath = !page.path
      ? (parentPath || '/')
      : page.path.startsWith('/')
        ? page.path
        : `${parentPath.replace(/\/$/, '')}/${page.path}`

    if (page.name === 'slug' || /^\/:[^/()]+(?:\(\))?\?$/.test(fullPath)) {
      return true
    }
    if (page.children?.length && hasSlugPage(page.children, fullPath)) {
      return true
    }
  }
  return false
}

export default defineNuxtModule<ModuleOptions>().with({
  meta: {
    name,
    version,
    configKey: 'nuxtifyPages',
    compatibility: {
      nuxt: '>=4.0.0',
    },
  },
  moduleDependencies: {
    '@nuxtify/core': {
      version: '>=0.11.0',
    },
  },
  defaults: {
    // Header
    header: {
      nav: {
        align: 'center',
      },
    },

    // Footer
    footer: {
      cta: {
        show: false,
        title: '',
        subtitle: '',
        color: 'indigo',
      },
    },

    // Email
    email: {
      provider: {
        defaultSubmitUrl: '',
      },
    },

    // Style
    style: {
      btn: {
        rounded: true,
      },
    },
  } satisfies Pick<NuxtifyConfig, 'header' | 'footer' | 'style'> & { email: Pick<NuxtifyEmailConfig, 'provider'> },
  async setup(resolvedOptions, nuxt) {
    const { resolve } = createResolver(import.meta.url)
    // const logger = useLogger('nuxtify-pages')

    // Expose module options to app config
    nuxt.options.appConfig.nuxtify = defu(nuxt.options.appConfig.nuxtify || {}, {
      ...resolvedOptions,
    }) as NuxtifyConfig

    // Ensure Nitro server TypeScript project loads @nuxtify/pages's NuxtifyConfig augmentations
    const moduleTypesPath = existsSync(resolve('./types.d.mts'))
      ? resolve('./types.d.mts')
      : resolve('./module.ts')
    nuxt.hook('nitro:prepare:types', ({ references }) => {
      references.push({ path: moduleTypesPath })
    })

    // Layouts
    const defaultLayoutFile = resolve('./runtime/layouts/DefaultLayout.vue')
    nuxt.hook('app:resolve', (app) => {
      app.layouts.default ||= {
        name: 'default',
        file: defaultLayoutFile,
      }
    })

    // Components
    addComponentsDir({
      path: resolve('./runtime/components'),
    })

    const runtimeImportDirs = [
      `${resolve('./runtime/utils')}/`,
    ]

    // Utils
    addImportsDir(resolve('./runtime/utils'))

    // Pages
    extendPages((pages) => {
      if (!hasSlugPage(pages)) {
        pages.unshift({
          name: 'slug',
          path: '/:slug?',
          file: resolve('./runtime/pages/DynamicSlug.vue'),
        })
      }
    })

    // Lower module import priority so higher-level modules, layers, and host app overrides always win
    nuxt.hook('imports:extend', (imports) => {
      for (const imp of imports) {
        if (runtimeImportDirs.some(dir => imp.from.startsWith(dir))) {
          imp.priority = -20
        }
      }
    })
  },
})
