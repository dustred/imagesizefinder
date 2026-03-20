import { locales } from '../config';
import { getLinkHref } from '../utils/buildLink';


export default function sitemap() {
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://imagesizefinder.com';
    const initialDate = "2025-08-08";

    const pages = [
        { path: '', lastModified: '2025-12-27' },
        { path: 'ai-image-detector', lastModified: '2025-12-29' },
    ];

    const urls = locales.flatMap(locale =>
        pages.map(page => ({
            url: `${siteUrl}${getLinkHref(locale, page.path)}`,
            lastModified: page.lastModified,
        }))
    );

    return urls;
}
