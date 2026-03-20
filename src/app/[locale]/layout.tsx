import {
  AbstractIntlMessages,
  NextIntlClientProvider
} from 'next-intl'
import { Rubik, Playpen_Sans } from 'next/font/google'
import NextTopLoader from 'nextjs-toploader'
import Header from './components/Header'
import {
  getMessages,
  getTranslations,
  unstable_setRequestLocale
} from 'next-intl/server'
import { getLinkHref } from '@/src/utils/buildLink'
import dynamic from 'next/dynamic'

// Dynamic import of non-critical components
const Footer = dynamic(() => import('./components/Footer'))
const FloatingComponents = dynamic(() => import('./components/FloatingComponents'))

import { generateLanguageAlternates, locales } from '@/src/config'
import Script from 'next/script'
import { Toaster } from 'react-hot-toast'

const rubik = Rubik({
  subsets: ['arabic'],
  variable: '--rubik'
})
const playpenSans = Playpen_Sans({
  subsets: ['latin'],
  variable: '--playpen-sans'
})

export function generateStaticParams() {
  return locales.map(locale => ({ locale }))
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {

  const locale = (await params).locale;
  const t = await getTranslations({ locale: locale, namespace: 'HomePage' })

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'
  const siteName = process.env.NEXT_PUBLIC_WEBSITE_NAME || 'ImageSizeFinder.com'
  const siteCanonical = siteUrl + getLinkHref(locale, '')

  const title = t('seoTitle') || 'ImageSizeFinder'
  const description = t('seoDescription') || ''
  const imageUrl = `${siteUrl}/opengraph.webp`

  // Use generateLanguageAlternates function to generate alternates.languages
  const languageAlternates = generateLanguageAlternates(siteUrl, '', locale)

  return {
    title: title,
    description: description,
    alternates: {
      canonical: siteCanonical,
      languages: languageAlternates
    },
    openGraph: {
      title: title,
      description: description,
      url: siteCanonical,
      siteName: siteName,
      type: 'website',
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 675,
          alt: title
        }
      ]
    },
    twitter: {
      site: siteCanonical,
      card: 'summary_large_image',
      title: title + ' | ' + siteName,
      description: description,
      images: [imageUrl]
    },
    keywords: []
  }
}

export default async function LocaleLayout({
  children,
  params
}: {
  children: React.ReactNode
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params;
  // Enable static rendering
  unstable_setRequestLocale(locale)

  const messages = await getMessages()
  const t = await getTranslations('HomePage')
  const seoDescription = t('seoDescription') || ""

  // Create structured data
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": process.env.NEXT_PUBLIC_WEBSITE_NAME || "ImageSizeFinder.com",
    "url": process.env.NEXT_PUBLIC_SITE_URL || "https://imagesizefinder.com",
    "description": seoDescription,
    "inLanguage": locale,
    "applicationCategory": "UtilityApplication",
    "operatingSystem": "Web Browser",
    "offers": {
      "@type": "Offer",
      "price": "0",
      "priceCurrency": "USD"
    },
    "featureList": [
      "Image dimension analysis",
      "EXIF metadata extraction",
      "Bulk image processing",
      "Multiple format support",
      "Privacy-first local processing",
      "Export to CSV/JSON"
    ],
    "softwareRequirements": "Modern web browser with JavaScript enabled"
  }
  return (
    <html
      lang={locale}
      dir={locale === 'ar' || locale == 'fa' ? 'rtl' : 'ltr'}
      className={`${rubik.variable} ${playpenSans.variable} scroll-smooth`}
      suppressHydrationWarning
    >
      <head>
        <Script
          id="structured-data"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
        <meta name="apple-mobile-web-app-title" content="Image Size Finder" />
        <link rel="icon" href="/favicon.ico" />

      </head>
      <body>
        <NextIntlClientProvider
          locale={locale}
          messages={messages as AbstractIntlMessages}
        >
          <NextTopLoader
            initialPosition={0.08}
            crawlSpeed={200}
            height={3}
            crawl={true}
            easing='ease'
            speed={200}
            shadow='0 0 10px #2299DD,0 0 5px #2299DD'
            color='var(--primary)'
            showSpinner={false}
          />
          <Header locale={locale} />
          <main className=''>{children}</main>
          <Footer locale={locale} />
          <Toaster position='top-center' />
          <FloatingComponents locale={locale} />
        </NextIntlClientProvider>
      </body>
    </html>
  )
}
