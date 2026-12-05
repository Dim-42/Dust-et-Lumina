// @ts-check
import { defineConfig } from 'astro/config';
import { satteri } from '@astrojs/markdown-satteri';
import { contentSyntax } from './src/markdown/index.ts';

const base = '/Dust-et-Lumina';

// https://astro.build/config
export default defineConfig({
    site: 'https://dim-42.github.io',
    base,
    i18n: {
        locales: ['zh', 'en'],
        defaultLocale: 'zh',
        routing: {
        prefixDefaultLocale: true,     // Chinese pages live under /zh/ too
        redirectToDefaultLocale: false, // src/pages/index.astro handles the root itself
        },
    },
    // Extra syntax for the text of content files, see src/markdown/index.ts
    markdown: {
        processor: satteri({ mdastPlugins: [contentSyntax({ base })] }),
    },
});