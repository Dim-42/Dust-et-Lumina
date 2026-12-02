// Prefixes a site path with the base path from astro.config.mjs.
// url('favicon.svg')  ->  /Dust-et-Lumina/favicon.svg
export function url(path = ''): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  const clean = path.replace(/^\//, '');
  return `${base}/${clean}`;
}