import { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import { getLinkHref } from '@/src/utils/buildLink'
import { generateLanguageAlternates } from '@/src/config'

interface AiImageDetectorLayoutProps {
  children: React.ReactNode
  params: Promise<{ locale: string }>
}

export async function generateMetadata({ params }: AiImageDetectorLayoutProps): Promise<Metadata> {
  const locale = (await params).locale
  const t = await getTranslations({ locale, namespace: 'AIDetector' })

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'
  const siteName = process.env.NEXT_PUBLIC_WEBSITE_NAME || 'ImageSizeFinder.com'
  const pagePath = 'ai-image-detector'
  const canonical = siteUrl + getLinkHref(locale, pagePath)

  const title = t('seoTitle')
  const description = t('seoDescription')
  const keywords = t('seoKeywords')

  // Generate language alternates
  const languageAlternates = generateLanguageAlternates(siteUrl, pagePath, locale)

  return {
    title: title,
    description: description,
    keywords: keywords,
    alternates: {
      canonical: canonical,
      languages: languageAlternates,
    },
    openGraph: {
      title: title,
      description: description,
      url: canonical,
      siteName: siteName,
      type: 'website',
      locale: locale,
      images: [
        {
          url: `${siteUrl}/opengraph.webp`,
          width: 1200,
          height: 675,
          alt: title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: title,
      description: description,
      images: [`${siteUrl}/opengraph.webp`],
    },
  }
}

export default async function AiImageDetectorLayout({
  children,
}: AiImageDetectorLayoutProps) {
  return <>{children}</>
}
