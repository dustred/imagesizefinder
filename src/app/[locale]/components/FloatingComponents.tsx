'use client'

import React from 'react'
import { usePathname } from 'next/navigation'
import { useMemo } from 'react'
import BackToTop from './BackToTop'
import CompactShareButtons from './CompactShareButtons'
import { locales } from '@/src/config'
import { useTranslations } from 'next-intl'

interface FloatingComponentsProps {
    locale: string
}

const FloatingComponents: React.FC<FloatingComponentsProps> = ({ locale }) => {
    const pathname = usePathname()
    const tHome = useTranslations('HomePage')

    const shareData = useMemo(() => {
        const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://imagesizefinder.com'
        const fullUrl = `${baseUrl}${pathname}`
        
        // Define page-specific share data using translations
        const pageConfigs: Record<string, { title?: string; description?: string }> = {
            '/': {
                title: tHome('seoTitle') ?? '',
                description: tHome('seoDescription') ?? ''
            },
        }
        
        // Get the path without locale for both /en and other locales
        let pathWithoutLocale = pathname
        for (const locale of locales) {
            if (pathname.startsWith(`/${locale}`)) {
                pathWithoutLocale = pathname.substring(locale.length + 1)
                break
            }
        }
        const normalizedPath = pathWithoutLocale || '/'
        // Get page config or default
        const config = pageConfigs[normalizedPath] || {
            title: tHome('seoTitle') ?? 'Image Size Finder',
            description: tHome('seoDescription') ?? ''
        }
        
        return {
            url: fullUrl,
            title: config.title ?? '',
            description: config.description ?? ''
        }
    }, [pathname, tHome])

    return (
        <>
            <BackToTop />
            <CompactShareButtons 
                url={shareData.url}
                title={shareData.title}
                key={pathname} // Force re-render when path changes
            />
        </>
    )
}

export default FloatingComponents