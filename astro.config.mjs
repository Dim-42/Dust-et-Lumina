// @ts-check
import { defineConfig } from 'astro/config';

// https://astro.build/config
export default defineConfig({
    site: 'https://dim-42.github.io',
    base: '/Dust-et-Lumina',
    i18n: {
        locales: ['zh', 'en'],
        defaultLocale: 'zh',
        routing: {
        prefixDefaultLocale: true,     // Chinese pages live under /zh/ too
        redirectToDefaultLocale: false, // src/pages/index.astro handles the root itself
        },
    },
});