import type { ModuleOptions as CoreModuleOptions } from '@nuxtify/core'

export type HeaderNavAlign = 'left' | 'center' | 'right'

// Page interface
export interface PageModuleOptions {
  /**
   * Header options
   */
  header?: {
    nav?: {
      /**
       * Horizontal alignment of primary desktop navigation items.
       *
       * @default 'center'
       */
      align?: HeaderNavAlign
    }
  }

  /**
   * Footer options
   */
  footer?: {
    cta?: {
      show?: boolean
      title?: string
      subtitle?: string
      color?: string
    }
  }

  /**
   * Email options
   */
  email?: {
    general?: string
    support?: string
    provider?: {
      defaultSubmitUrl?: string
    }
  }

  /**
   * Style options
   */
  style?: {
    btn?: {
      rounded?: boolean
    }
  }
}

export type ModuleOptions = Omit<CoreModuleOptions, keyof PageModuleOptions> & PageModuleOptions
