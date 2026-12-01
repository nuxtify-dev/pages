import {
  addComponentsDir,
  addImportsDir,
  createResolver,
  defineNuxtModule,
  extendPages,
  useLogger,
} from '@nuxt/kit'
import type { NuxtPage } from '@nuxt/schema'
import { defu } from 'defu'
import { name, version } from '../package.json'

// Types
import type { ModuleOptions } from './types/module'

export type { HeaderNavAlign, Link, ModuleOptions, NavigationItem, PageModuleOptions, TitledLinks } from './types/module'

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
      version: '>=0.10.0',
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
  },
  async setup(resolvedOptions, nuxt) {
    const { resolve } = createResolver(import.meta.url)
    const logger = useLogger('nuxtify-pages')

    // Expose module options to app config
    nuxt.options.appConfig.nuxtify = defu(nuxt.options.appConfig.nuxtify || {}, {
      ...resolvedOptions,
    }) as ModuleOptions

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
      `${resolve('./runtime/composables')}/`,
      `${resolve('./runtime/utils')}/`,
    ]

    // Composables
    addImportsDir(resolve('./runtime/composables'))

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

    // Lower module import priority so higher-level modules, layers, and host app overrides win,
    // and remove duplicate useNuxtifyConfig from older @nuxtify/core versions
    nuxt.hook('imports:extend', (imports) => {
      for (const imp of imports) {
        if (runtimeImportDirs.some(dir => imp.from.startsWith(dir))) {
          imp.priority = -20
        }
      }

      // Find and remove the 'useNuxtifyConfig' import that comes from '@nuxtify/core'
      const coreImportIndex = imports.findIndex(
        (imp) => {
          // The 'name' property refers to the exported name of the composable.
          // The 'from' property is the path to the source file.
          return (imp.as || imp.name) === 'useNuxtifyConfig' && imp.from.includes('@nuxtify/core')
        },
      )

      if (coreImportIndex > -1) {
        imports.splice(coreImportIndex, 1)
        if (resolvedOptions.verboseLogs) logger.info('Intentionally overriding useNuxtifyConfig from @nuxtify/core.')
      }
    })
  },
})
