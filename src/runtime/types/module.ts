import type { EmailOptions as CoreEmailOptions, ModuleOptions as CoreModuleOptions } from '@nuxtify/core'

export type HeaderNavAlign = 'left' | 'center' | 'right'

export interface HeaderNavOptions {
  /**
   * Horizontal alignment of primary desktop navigation items.
   *
   * @default 'center'
   */
  align?: HeaderNavAlign
}

export interface HeaderOptions {
  nav?: HeaderNavOptions
}

export interface FooterCtaOptions {
  show?: boolean
  title?: string
  subtitle?: string
  color?: string
}

export interface FooterOptions {
  cta?: FooterCtaOptions
}

export interface EmailProviderOptions {
  defaultSubmitUrl?: string
}

export interface PagesEmailOptions extends CoreEmailOptions {
  provider?: EmailProviderOptions
}

export interface StyleBtnOptions {
  rounded?: boolean
}

export interface StyleOptions {
  btn?: StyleBtnOptions
}

// Page interface
export interface PageModuleOptions {
  /**
   * Header options
   */
  header?: HeaderOptions

  /**
   * Footer options
   */
  footer?: FooterOptions

  /**
   * Email options
   */
  email?: PagesEmailOptions

  /**
   * Style options
   */
  style?: StyleOptions
}

export type ModuleOptions = Omit<CoreModuleOptions, keyof PageModuleOptions> & PageModuleOptions

/**
 * Resolved runtime header shape (matches `defaults.header` merged via `defu`).
 */
export interface ResolvedHeaderConfig {
  nav: Required<HeaderNavOptions>
}

/**
 * Resolved runtime footer shape (matches `defaults.footer` merged via `defu`).
 */
export interface ResolvedFooterConfig {
  cta: Required<FooterCtaOptions>
}

/**
 * Resolved runtime style shape (matches `defaults.style` merged via `defu`).
 */
export interface ResolvedStyleConfig {
  btn: Required<StyleBtnOptions>
}
