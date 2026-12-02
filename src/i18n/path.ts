import { langs, type Lang } from './config';

export function translatePath(pathname: string, target: Lang): string {
    const base = import.meta.env.BASE_URL.replace(/\/$/, '');
    const afterBase = pathname.slice(base.length);           // /zh/story/a
    const pattern = new RegExp(`^/(${langs.join('|')})(?=/|$)`);
    const rest = afterBase.replace(pattern, '') || '/';      // /story/a
    return `${base}/${target}${rest}`;
}