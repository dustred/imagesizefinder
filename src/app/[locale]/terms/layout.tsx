import { generateLanguageAlternates } from '@/src/config';
import { getLinkHref } from '@/src/utils/buildLink';
import { getTranslations } from 'next-intl/server';
import { ReactNode } from 'react'

interface LayoutProps {
  children: ReactNode
  params: Promise<{ locale: string }>
}

export async function generateMetadata({ params }: LayoutProps) {

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
  const locale = (await params).locale;
  const siteCanonical = siteUrl + getLinkHref('en', 'terms');

  return {
    title: 'Terms of Service - ImageSizeFinder.com',
    description: 'Terms of Service - ImageSizeFinder.com',
    alternates: {
      canonical: siteCanonical,
    },
    keywords: [],
  };
}

export default function TermsLayout({ children, params }: LayoutProps) {
  return (
    <>
      {children}
    </>
  )
}
