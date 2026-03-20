'use client'
import { capitalize } from '@/src/libs/utils'
import { usePathname, useSelectedLayoutSegments } from 'next/navigation'
import React, { useState, useMemo, useEffect, useCallback, useRef } from 'react'
import { FiGlobe } from 'react-icons/fi'
import { useRouter } from 'next/navigation'
import { LangOptions } from '@/src/config'
import { setCookie } from 'cookies-next'

const LangSwitcher: React.FC = () => {
  interface Option {
    country: string
    code: string
  }
  const pathname = usePathname()
  const urlSegments = useSelectedLayoutSegments()
  const router = useRouter()
  const [isChangingLang, setIsChangingLang] = useState(false)
  const [isOptionsExpanded, setIsOptionsExpanded] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setIsChangingLang(false)
  }, [pathname])

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOptionsExpanded(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [])

  const options: Option[] = useMemo(() => LangOptions, [])

  const currentLang = useMemo(() => {
    const langCode = pathname.split('/')[1] || 'en'
    return options.find(lang => lang.code === langCode) || options.find(lang => lang.code === 'en')
  }, [pathname, options])

  const handleLanguageChange = useCallback((langCode: string) => {
    if (isChangingLang) return
    setIsChangingLang(true)
    setIsOptionsExpanded(false)
    
    const expirationDate = new Date()
    expirationDate.setDate(expirationDate.getDate() + 30)
    setCookie('userSelectedLocale', langCode, { expires: expirationDate })
    
    router.push(`/${langCode}/${urlSegments.join('/')}`)
  }, [isChangingLang, router, urlSegments])

  return (
    <div className='relative z-50 inline-block text-left' ref={dropdownRef}>
      <button
        className='flex items-center gap-x-1 px-3 py-2 text-sm lg:text-base font-medium leading-none h-9 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 hover:text-blue-600 hover:border-blue-500 transition-colors duration-200 shadow-sm'
        onClick={() => setIsOptionsExpanded(!isOptionsExpanded)}
      >
        <FiGlobe className='mr-1 h-4 w-4 text-blue-600' />
        <span className='hidden sm:inline truncate max-w-[60px] lg:max-w-[80px]'>{currentLang?.country}</span>
        <span className='sm:hidden'>{currentLang?.code.toUpperCase()}</span>
      </button>
      {isOptionsExpanded && (
        <div className='fixed sm:absolute left-4 sm:left-auto right-4 sm:right-0 top-12 sm:top-auto sm:mt-1 w-[calc(100%-2rem)] sm:w-48 max-h-[50vh] overflow-y-auto bg-white border border-gray-200 rounded-md shadow-lg ring-1 ring-gray-200 focus:outline-none'>
          <div className='py-1' role='menu' aria-orientation='vertical' aria-labelledby='options-menu'>
            {options.map(lang => (
              <button
                key={lang.code}
                lang={lang.code}
                onClick={() => handleLanguageChange(lang.code)}
                className={`block w-full text-left px-4 py-2 text-sm font-medium ${
                  pathname.split('/')[1] === lang.code
                    ? 'bg-blue-50 text-blue-600'
                    : 'text-gray-700 hover:bg-gray-50 hover:text-blue-600'
                } transition-colors duration-200`}
                role='menuitem'
              >
                <span className='hidden sm:inline'>{capitalize(lang.country)}</span>
                <span className='sm:hidden'>{lang.code.toUpperCase()} - {capitalize(lang.country)}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default LangSwitcher
