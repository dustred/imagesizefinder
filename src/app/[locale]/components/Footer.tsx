'use client'

import { useTranslations } from 'next-intl'
import { HiOutlineMail } from "react-icons/hi"
import { SiBuymeacoffee } from "react-icons/si";
import { FaXTwitter, FaYoutube, FaDiscord, FaInstagram, FaReddit, FaItchIo, FaSteam, FaBilibili, FaGithub, FaLinkedin } from "react-icons/fa6";
import Link from 'next/link'
import { usePathname, useSelectedLayoutSegments } from 'next/navigation'
import { getLinkHref } from '@/src/utils/buildLink';
import { LangOptions } from '@/src/config';
import { setCookie } from 'cookies-next';
import { Upload, Shield, Globe, Download } from 'lucide-react';
import Image from 'next/image'

const EMAIL = process.env.DEV_EMAIL
const supportedLanguages = LangOptions

const socialLinks = [
  { label: 'GitHub', href: 'https://github.com', icon: FaGithub },
  { label: 'Twitter', href: 'https://twitter.com', icon: FaXTwitter },
  { label: 'LinkedIn', href: 'https://linkedin.com', icon: FaLinkedin },
];

export default function Footer({ locale }: { locale: string }) {
  const t = useTranslations('Footer')
  
  const toolLinks = [
    { label: t('links.privacyPolicy'), href: 'privacy' },
    { label: t('links.termsOfService'), href: 'terms' },
    // { label: 'Contact Us', href: 'contact' },
  ];

  const featureLinks = [
    { label: t('links.imageMetadataViewer'), href: '#metadata' },
    { label: t('links.bulkImageProcessing'), href: '#features' },
    { label: t('links.exportToCsvJson'), href: '#features' },
  ];

  const currentYear = new Date().getFullYear()
  const pathname = usePathname()
  const urlSegments = useSelectedLayoutSegments()
  const currentLocale = pathname.split('/')[1] || locale
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'

  const handleLocaleChange = (langCode: string) => {
    const expirationDate = new Date();
    expirationDate.setDate(expirationDate.getDate() + 30);
    setCookie('userSelectedLocale', langCode, { expires: expirationDate });
  };

  return (
    <footer className='bg-gray-900 text-white border-t border-gray-800'>
      <div className='container max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12'>

        {/* Main Footer Content */}
        <div className='grid grid-cols-1 md:grid-cols-4 gap-8 mb-8'>

          {/* Tool Info */}
          <div className='md:col-span-2'>
            <div className='flex items-center space-x-3 mb-4'>
              <div className='w-10 h-10 rounded-lg flex items-center justify-center'>
                <Image src='/logo.svg' alt="Image Size Finder" width={32} height={32} />
              </div>
              <div>
                <h3 className='text-xl font-bold text-white'>Image Size Finder</h3>
                <p className='text-sm text-gray-400'>{t('tagline')}</p>
              </div>
            </div>
            <p className='text-gray-300 text-sm leading-relaxed mb-6'>
              {t('description')}
            </p>
            
          </div>

          {/* Features */}
          <div>
            <h4 className='text-lg font-semibold text-white mb-4 flex items-center gap-2'>
              {t('sections.features')}
            </h4>
            <div className='space-y-3'>
              {featureLinks.map((link) => (
                <span
                  key={link.label}
                  className='block text-sm text-gray-300 hover:text-blue-400 transition-colors duration-200'
                >
                  {link.label}
                </span>
              ))}
            </div>
          </div>

          {/* Support */}
          <div>
            <h4 className='text-lg font-semibold text-white mb-4 flex items-center gap-2'>
              {t('sections.support')}
            </h4>
            <div className='space-y-3'>
              {toolLinks.map((link) => (
                <Link
                  key={link.label}
                  href={getLinkHref('en', link.href)}
                  className='block text-sm text-gray-300 hover:text-blue-400 transition-colors duration-200'
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Section */}
        <div className='border-t border-gray-800 pt-6'>
          <div className='flex flex-col md:flex-row justify-between items-center'>

            {/* Language Switcher */}
            <div className='flex flex-wrap justify-center gap-2'>
              {supportedLanguages.map((lang) => (
                <Link
                  prefetch={false}
                  key={lang.code}
                  href={getLinkHref(lang.code, '')}
                  onClick={() => handleLocaleChange(lang.code)}
                  title={lang.country}
                  className={`px-3 py-1 rounded-full text-xs border transition-all duration-200 hover:scale-105 ${currentLocale === lang.code
                    ? 'bg-blue-600 text-white border-blue-600 font-semibold'
                    : 'bg-gray-800 text-gray-300 border-gray-700 hover:border-blue-500 hover:text-blue-400'
                    }`}
                >
                  {lang.country}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
