'use client'

import { Fragment, useEffect, useRef, useState } from 'react'
import { useTranslations } from 'next-intl'
import LangSwitcher from './LangSwitcher'
import { Bars3Icon, XMarkIcon, ChevronDownIcon } from '@heroicons/react/24/outline'
import { getLinkHref } from '@/src/utils/buildLink'
import Image from 'next/image'
import { AnimatePresence, motion } from 'framer-motion'

interface SubItem {
  name: string;
  href?: string;
}

interface BaseMenuItem {
  name: string;
  href: string;
}

interface MenuItemWithChildren extends BaseMenuItem {
  children: SubItem[];
}

interface SimpleMenuItem extends BaseMenuItem {
  children?: never;
}

type MenuItem = MenuItemWithChildren | SimpleMenuItem;

export default function Header({ locale }) {
  const t = useTranslations('Header')
  const siteName = process.env.NEXT_PUBLIC_WEBSITE_NAME || 'Image Size Finder'

  const navigation: MenuItem[] = [
    {
      name: t('navigation.imageSizeFinder'),
      href: '',
    },
    {
      name: t('navigation.aiImageDetector'),
      href: 'ai-image-detector',
    },
  ]

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const panelRef = useRef<HTMLDivElement | null>(null)

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.documentElement.classList.add('overflow-hidden')
    } else {
      document.documentElement.classList.remove('overflow-hidden')
    }
    return () => document.documentElement.classList.remove('overflow-hidden')
  }, [mobileMenuOpen])

  // Close on Escape and focus the panel when opened
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false)
    }
    if (mobileMenuOpen) {
      document.addEventListener('keydown', onKeyDown)
      // Focus panel for accessibility
      setTimeout(() => panelRef.current?.focus(), 0)
    }
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [mobileMenuOpen])

  return (
    <header className='bg-white shadow-sm top-0 z-50 border-b border-gray-200'>
      <nav className='container max-w-7xl mx-auto flex justify-between items-center p-3 lg:px-6' aria-label='Global'>
        <div className='flex-1'>
          <a
            title={siteName}
            href={getLinkHref(locale, '')}
            className='inline-flex items-center -m-1.5 p-1.5 group'
          >
            <span className='sr-only'>{siteName}</span>
            <div className='flex items-center space-x-3'>
              <div className='w-8 h-8 rounded-lg flex items-center justify-center'>
                <Image src='/logo.svg' alt={siteName} width={32} height={32} />
              </div>
              <div className='flex flex-col'>
                <span className='sm:text-xl font-bold text-gray-900 group-hover:text-blue-600 transition-all duration-300'>
                  Image Size Finder
                </span>
              </div>
            </div>
          </a>
        </div>
        <div className='hidden lg:flex lg:gap-x-2'>
          {navigation.length > 0 && navigation.map((item) => (
            'children' in item ? (
              <div key={item.name} className='relative group'>
                <a
                  href={item.href.startsWith('http') ? item.href : getLinkHref(locale, item.href)}
                  className='flex items-center gap-x-1 px-3 py-1.5 text-base font-medium text-gray-700 hover:text-blue-600 hover:bg-gray-50 rounded-lg transition-colors duration-200'
                >
                  {item.name}
                  <ChevronDownIcon className='h-4 w-4 text-gray-500' aria-hidden='true' />
                </a>
                <div className='absolute left-0 top-full z-20 w-max overflow-hidden rounded-xl bg-white shadow-lg border border-gray-200 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300'>
                  <div className='p-2'>
                    {(item as MenuItemWithChildren).children.map((subItem: SubItem) => (
                      <a
                        key={subItem.name}
                        href={getLinkHref(locale, subItem.href ?? '')}
                        className='block rounded-lg px-4 py-3 text-base font-medium text-gray-700 hover:text-blue-600 hover:bg-gray-50 transition-colors duration-200 whitespace-normal'
                      >
                        {subItem.name}
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <a
                title={item.name}
                key={item.name}
                href={item.href.startsWith('http') ? item.href : getLinkHref(locale, item.href)}
                className='px-4 py-2 text-base font-medium text-gray-700 hover:text-blue-600 hover:bg-gray-50 rounded-lg transition-colors duration-200'
              >
                {item.name}
              </a>
            )
          ))}
        </div>
        <div className='flex flex-1 justify-end items-center gap-x-2'>
          <div className='hidden lg:flex lg:flex-1 lg:justify-end lg:gap-x-6'>
            <LangSwitcher />
          </div>
          <button
            type='button'
            className='lg:hidden rounded-lg p-2 text-gray-700 hover:text-blue-600 hover:bg-gray-50 transition-colors duration-200'
            aria-label={t('ariaLabels.openMenu')}
            aria-expanded={mobileMenuOpen}
            aria-controls='mobile-menu'
            onClick={() => setMobileMenuOpen(true)}
          >
            <Bars3Icon className='h-6 w-6' aria-hidden='true' />
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            key='mobile-menu-root'
            className='lg:hidden fixed inset-0 z-50'
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
          >
            <motion.div
              className='fixed inset-0 bg-black/60 backdrop-blur-sm'
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              onClick={() => setMobileMenuOpen(false)}
            />

            <motion.aside
              role='dialog'
              aria-modal='true'
              aria-labelledby='mobile-menu-label'
              id='mobile-menu'
              ref={panelRef}
              tabIndex={-1}
              className='fixed inset-y-0 right-0 h-full w-full sm:max-w-sm overflow-y-auto bg-white px-4 py-4 border-l border-gray-200 pb-[max(1rem,env(safe-area-inset-bottom))] pt-[max(0.75rem,env(safe-area-inset-top))] focus:outline-none'
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
            >
              <div className='sticky top-0 -mx-4 px-4 py-2.5 bg-white/80 backdrop-blur supports-[backdrop-filter]:bg-white/60 flex items-center justify-between border-b border-gray-100'>
                <div className='flex-1'>
                  <a title={siteName} href={getLinkHref(locale, '')} className='inline-flex items-center group'>
                    <span className='sr-only'>{siteName}</span>
                    <div className='flex items-center space-x-3'>
                      <div className='w-8 h-8 rounded-lg flex items-center justify-center'>
                        <Image src='/logo.svg' alt={siteName} width={32} height={32} />
                      </div>
                      <div className='flex flex-col'>
                        <span id='mobile-menu-label' className='sm:text-xl font-bold text-gray-900 group-hover:text-blue-600 transition-all duration-300'>
                          Image Size Finder
                        </span>
                      </div>
                    </div>
                  </a>
                </div>
                <button
                  type='button'
                  className='rounded-lg p-2.5 text-gray-700 hover:text-blue-600 hover:bg-gray-50 transition-colors duration-200'
                  aria-label={t('ariaLabels.closeMenu')}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <XMarkIcon className='h-6 w-6' aria-hidden='true' />
                </button>
              </div>

              <div className='mt-4 flow-root'>
                <div className='divide-y divide-gray-200'>
                  <div className='space-y-1 py-4'>
                    {navigation.map((item) => (
                      'children' in item ? (
                        <div key={item.name} className='space-y-1'>
                          <a
                            href={getLinkHref(locale, item.href)}
                            className='block px-3 py-2 text-base font-medium text-gray-700 hover:text-blue-600 hover:bg-gray-50 rounded-lg transition-colors duration-200'
                            onClick={() => setMobileMenuOpen(false)}
                          >
                            {item.name}
                          </a>
                          {(item as MenuItemWithChildren).children.map((subItem: SubItem) => (
                            <a
                              key={subItem.name}
                              href={getLinkHref(locale, subItem.href ?? '')}
                              className='block rounded-lg py-2 pl-6 pr-3 text-base font-medium text-gray-700 hover:text-blue-600 hover:bg-gray-50 transition-colors duration-200'
                              onClick={() => setMobileMenuOpen(false)}
                            >
                              {subItem.name}
                            </a>
                          ))}
                        </div>
                      ) : (
                        <a
                          key={item.name}
                          href={getLinkHref(locale, item.href)}
                          className='block rounded-lg px-3 py-2 text-lg font-medium text-gray-700 hover:text-blue-600 hover:bg-gray-50 transition-colors duration-200'
                          onClick={() => setMobileMenuOpen(false)}
                        >
                          {item.name}
                        </a>
                      )
                    ))}
                  </div>
                  <div className='py-4'>
                    <LangSwitcher />
                  </div>
                </div>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
