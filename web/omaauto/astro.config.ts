import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';
import { SITE_URL } from './src/constants/site.ts';
import { DEFAULT_LOCALE, LOCALE_SETTINGS, LOCALES } from './src/i18n/locales.ts';

export default defineConfig({
  site: SITE_URL,
  trailingSlash: 'never',
  build: {
    format: 'file',
  },
  integrations: [
    sitemap({
      lastmod: new Date(),
      i18n: {
        defaultLocale: DEFAULT_LOCALE,
        locales: Object.fromEntries(LOCALES.map((locale) => [locale, LOCALE_SETTINGS[locale].languageTag])),
      },
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
