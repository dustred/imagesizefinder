'use client'

import React, { useState, useRef, useEffect } from 'react'
import { useTranslations, useLocale } from 'next-intl'
import NextImage from 'next/image'
import { Upload, X, CheckCircle2, AlertCircle, AlertTriangle, Sparkles, Shield, Info, Zap, Eye, Lock, Scan, Fingerprint, Image as ImageIcon, Globe } from 'lucide-react'

// Dynamic import of ExifReader library to support IPTC metadata
let ExifReader: any
if (typeof window !== 'undefined') {
  import('exifreader').then(module => {
    ExifReader = module.default
  })
}

interface DetectionResult {
  isAI: boolean
  confidence: 'high' | 'medium' | 'low'
  credit?: string
  tool?: string
  rawMetadata?: any
}

interface ImageItem {
  id: string
  file: File
  objectUrl: string
  result?: DetectionResult
  error?: string
  isDetecting?: boolean
}

interface AIDetectorProps {
  locale: string
}

const AIDetectorComponent: React.FC<AIDetectorProps> = ({ locale }) => {
  const t = useTranslations('AIDetector')

  const [images, setImages] = useState<ImageItem[]>([])
  const [isDetectingAll, setIsDetectingAll] = useState(false)

  const fileInputRef = useRef<HTMLInputElement>(null)
  const dropzoneRef = useRef<HTMLDivElement>(null)

  // Clean up object URLs
  useEffect(() => {
    return () => {
      images.forEach(img => {
        URL.revokeObjectURL(img.objectUrl)
      })
    }
  }, [images])

  // Drag and drop handling
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    if (dropzoneRef.current) {
      dropzoneRef.current.classList.add('border-primary', 'scale-105')
    }
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    if (dropzoneRef.current) {
      dropzoneRef.current.classList.remove('border-primary', 'scale-105')
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    if (dropzoneRef.current) {
      dropzoneRef.current.classList.remove('border-primary', 'scale-105')
    }

    const files = Array.from(e.dataTransfer.files)
    processFiles(files)
  }

  // File selection handling
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    processFiles(files)
  }

  // Process multiple files
  const processFiles = (files: File[]) => {
    const validFiles = files.filter(file => file.type.startsWith('image/'))

    if (validFiles.length === 0) {
      return
    }

    const newImages: ImageItem[] = validFiles.map(file => ({
      id: `${file.name}-${Date.now()}-${Math.random()}`,
      file,
      objectUrl: URL.createObjectURL(file),
    }))

    setImages(prev => [...prev, ...newImages])

    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  // Detect single image
  const detectSingleImage = async (imageItem: ImageItem) => {
    if (!ExifReader) return

    setImages(prev =>
      prev.map(img =>
        img.id === imageItem.id
          ? { ...img, isDetecting: true, result: undefined, error: undefined }
          : img
      )
    )

    try {
      const arrayBuffer = await imageItem.file.arrayBuffer()
      const tags = ExifReader.load(arrayBuffer)

      const credit = tags['Credit']?.description || tags['Credit']?.value || ''

      const isGoogleAI = credit.toLowerCase().includes('made with google ai') ||
        credit.toLowerCase().includes('google ai')

      const aiTools = [
        'midjourney',
        'dall-e',
        'dalle',
        'stable diffusion',
        'firefly',
        'leonardo.ai',
        'leonardo ai',
        'bing image creator',
        'microsoft designer'
      ]

      const detectedTool = aiTools.find(tool =>
        credit.toLowerCase().includes(tool)
      )

      let confidence: 'high' | 'medium' | 'low' = 'low'
      if (isGoogleAI) {
        confidence = 'high'
      } else if (detectedTool) {
        confidence = 'medium'
      }

      const result: DetectionResult = {
        isAI: isGoogleAI || !!detectedTool,
        confidence,
        credit: credit || 'No credit information found',
        tool: isGoogleAI ? 'Google SynthID' : detectedTool || 'Unknown',
        rawMetadata: tags
      }

      setImages(prev =>
        prev.map(img =>
          img.id === imageItem.id
            ? { ...img, result, isDetecting: false }
            : img
        )
      )
    } catch (err) {
      console.error('Error detecting AI:', err)
      setImages(prev =>
        prev.map(img =>
          img.id === imageItem.id
            ? { ...img, error: t('errors.detectionFailed'), isDetecting: false }
            : img
        )
      )
    }
  }

  // Batch detect all images
  const detectAllImages = async () => {
    setIsDetectingAll(true)

    for (const imageItem of images) {
      if (!imageItem.result && !imageItem.isDetecting) {
        await detectSingleImage(imageItem)
      }
    }

    setIsDetectingAll(false)
  }

  // Remove single image
  const removeImage = (id: string) => {
    setImages(prev => {
      const item = prev.find(img => img.id === id)
      if (item) {
        URL.revokeObjectURL(item.objectUrl)
      }
      return prev.filter(img => img.id !== id)
    })
  }

  // Clear all
  const clearAll = () => {
    images.forEach(img => {
      URL.revokeObjectURL(img.objectUrl)
    })
    setImages([])
  }

  return (
    <>
      {/* Hero Section - Detection Tool */}
      <section className="relative overflow-hidden py-12 sm:py-16 md:py-20 bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-800">
        {/* Background decoration */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 h-96 w-96 rounded-full bg-primary/20 blur-3xl animate-pulse" />
          <div className="absolute -bottom-40 -left-40 h-96 w-96 rounded-full bg-accent-200/10 blur-3xl animate-pulse delay-700" />
        </div>

        <div className="container relative mx-auto px-4 sm:px-6 lg:px-8">
          {/* Title area */}
          <div className="mb-6 text-center sm:mb-10">
            {/* <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2 sm:px-6 sm:py-3">
              <Shield className="h-4 w-4 text-primary sm:h-5 sm:w-5" />
              <span className="text-xs font-semibold text-primary sm:text-sm">
                {t('hero.badge')}
              </span>
            </div> */}
            <h1 className="mb-3 text-3xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-4xl md:text-5xl lg:text-6xl">
              {t('hero.title')}
            </h1>
            <p className="mx-auto max-w-3xl text-base leading-relaxed text-gray-600 dark:text-gray-300 sm:text-lg">
              {t('hero.description')}
            </p>
          </div>

          {/* Detection tool box */}
          <div className="mx-auto max-w-6xl">
            <div className="relative overflow-hidden rounded-3xl bg-white/90 backdrop-blur-xl shadow-2xl ring-1 ring-black/5 dark:bg-gray-900/90">
              {/* Tool box header */}
              <div className="border-b border-gray-200/50 bg-gradient-to-r from-primary/5 to-accent-200/5 px-4 py-4 sm:px-6 sm:py-5 dark:border-gray-800">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 sm:gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-accent-200 shadow-lg sm:h-14 sm:w-14">
                      <Shield className="h-6 w-6 text-white sm:h-7 sm:w-7" />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-gray-900 dark:text-white sm:text-2xl">
                        {t('tool.title')}
                      </h2>
                      <p className="text-sm text-gray-600 dark:text-gray-300 sm:text-base">
                        {t('tool.subtitle')}
                      </p>
                    </div>
                  </div>
                  {images.length > 0 && (
                    <div className="flex items-center gap-2 sm:gap-3">
                      <span className="text-sm font-semibold text-gray-600 dark:text-gray-300">
                        {images.length} {t('tool.images')}
                      </span>
                      <button
                        onClick={clearAll}
                        className="rounded-xl bg-red-100 px-3 py-1.5 text-xs font-semibold text-red-700 transition-all hover:bg-red-200 dark:bg-red-900/30 dark:text-red-300 dark:hover:bg-red-900/50 sm:px-4 sm:py-2 sm:text-sm"
                      >
                        {t('tool.clearAll')}
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Tool box content */}
              <div className="p-4 sm:p-6 lg:p-10">
                {images.length === 0 ? (
                  /* Upload area */
                  <div
                    ref={dropzoneRef}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    className="group relative cursor-pointer rounded-2xl border-3 border-dashed border-gray-300 bg-gradient-to-br from-gray-50 to-gray-100 p-8 transition-all duration-500 hover:border-primary hover:shadow-2xl dark:border-gray-700 dark:from-gray-800 dark:to-gray-900 sm:p-12 lg:p-16"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleFileSelect}
                      className="hidden"
                    />

                    <div className="text-center">
                      <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-accent-200 shadow-xl transition-all duration-300 group-hover:scale-110 group-hover:rotate-3 sm:h-20 sm:w-20">
                        <Upload className="h-8 w-8 text-white sm:h-10 sm:w-10" />
                      </div>
                      <h3 className="mb-3 text-xl font-bold text-gray-900 dark:text-white sm:text-2xl">
                        {t('upload.title')}
                      </h3>
                      <p className="mb-4 text-base text-gray-600 dark:text-gray-300 sm:text-lg">
                        {t('upload.description')}
                      </p>
                      <div className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3 shadow-lg transition-all duration-300 hover:shadow-xl hover:bg-primary/90 hover:scale-105 sm:gap-3 sm:px-8 sm:py-4">
                        <span className="text-sm font-semibold text-white sm:text-base">
                          {t('upload.button')}
                        </span>
                      </div>
                      <p className="mt-4 text-xs text-gray-500 dark:text-gray-400 sm:mt-6 sm:text-sm">
                        {t('upload.supportedFormats')}
                      </p>
                    </div>
                  </div>
                ) : (
                  /* Image list and batch operations */
                  <div className="space-y-4 sm:space-y-6">
                    /* Batch operation buttons */
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-center gap-2 sm:gap-3">
                        <button
                          onClick={() => fileInputRef.current?.click()}
                          className="flex items-center gap-2 rounded-xl bg-gray-100 px-4 py-2 text-sm font-semibold text-gray-700 transition-all hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700 sm:px-5 sm:py-2.5"
                        >
                          <Upload className="h-4 w-4" />
                          {t('upload.addMore')}
                        </button>
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept="image/*"
                          multiple
                          onChange={handleFileSelect}
                          className="hidden"
                        />
                      </div>
                      <button
                        onClick={detectAllImages}
                        disabled={isDetectingAll || images.every(img => img.result || img.isDetecting)}
                        className="flex items-center justify-center gap-2 rounded-xl bg-primary px-6 py-2.5 text-sm font-bold text-white shadow-lg transition-all duration-300 hover:shadow-xl hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50 sm:gap-3 sm:px-8 sm:py-3 sm:text-base"
                      >
                        {isDetectingAll ? (
                          <>
                            <div className="h-4 w-4 animate-spin rounded-full border-3 border-white/30 border-t-white sm:h-5 sm:w-5" />
                            {t('detect.analyzing')}
                          </>
                        ) : (
                          <>
                            <Scan className="h-4 w-4 sm:h-5 sm:w-5" />
                            {t('detect.detectAll')}
                          </>
                        )}
                      </button>
                    </div>

                    /* Image grid */
                    <div className="grid gap-4 sm:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
                      {images.map((imageItem) => (
                        <div
                          key={imageItem.id}
                          className="group relative overflow-hidden rounded-2xl bg-white border-2 border-gray-200 shadow-lg transition-all duration-300 hover:shadow-xl dark:bg-gray-900 dark:border-gray-800"
                        >
                          /* Image preview */
                          <div className="relative aspect-video overflow-hidden bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-900">
                            <NextImage
                              src={imageItem.objectUrl}
                              alt={imageItem.file.name}
                              fill
                              className="object-contain p-2"
                            />
                            <button
                              onClick={() => removeImage(imageItem.id)}
                              className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 shadow-lg opacity-0 transition-all duration-300 group-hover:opacity-100 hover:bg-red-500 hover:text-white hover:scale-110 dark:bg-gray-900/90"
                            >
                              <X className="h-4 w-4" />
                            </button>
                          </div>

                          {/* File name */}
                          <div className="px-4 py-3 border-b border-gray-200 dark:border-gray-800">
                            <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                              {imageItem.file.name}
                            </p>
                          </div>

                          {/* Status area */}
                          <div className="p-4">
                            {imageItem.isDetecting ? (
                              /* Analyzing */
                              <div className="flex items-center justify-center gap-2 py-4">
                                <div className="h-5 w-5 animate-spin rounded-full border-3 border-primary/30 border-t-primary" />
                                <span className="text-sm font-medium text-gray-600 dark:text-gray-300">
                                  {t('detect.analyzing')}
                                </span>
                              </div>
                            ) : imageItem.result ? (
                              /* Detection result - single line display */
                              <div className={`rounded-xl p-3 ${imageItem.result.isAI
                                ? 'bg-gradient-to-r from-red-50 to-orange-50 ring-1 ring-red-200 dark:from-red-950/30 dark:to-orange-950/30 dark:ring-red-800'
                                : 'bg-gradient-to-r from-green-50 to-emerald-50 ring-1 ring-green-200 dark:from-green-950/30 dark:to-emerald-950/30 dark:ring-green-800'
                                }`}>
                                <div className="flex items-center justify-between gap-2">
                                  <div className="flex items-center gap-2 flex-1 min-w-0">
                                    {imageItem.result.isAI ? (
                                      <AlertCircle className="h-5 w-5 shrink-0 text-red-600 dark:text-red-400" />
                                    ) : (
                                      <CheckCircle2 className="h-5 w-5 shrink-0 text-green-600 dark:text-green-400" />
                                    )}
                                    <span className={`text-sm font-bold truncate ${imageItem.result.isAI
                                      ? 'text-red-900 dark:text-red-100'
                                      : 'text-green-900 dark:text-green-100'
                                      }`}>
                                      {imageItem.result.isAI ? t('result.aiDetected') : t('result.notAIDetected')}
                                    </span>
                                  </div>
                                  <span className={`rounded-full px-2 py-1 text-xs font-bold shrink-0 ${imageItem.result.confidence === 'high'
                                    ? 'bg-red-500 text-white'
                                    : imageItem.result.confidence === 'medium'
                                      ? 'bg-yellow-500 text-white'
                                      : 'bg-gray-500 text-white'
                                    }`}>
                                    {imageItem.result.confidence === 'high' ? t('result.high') : imageItem.result.confidence === 'medium' ? t('result.medium') : t('result.low')}
                                  </span>
                                </div>
                              </div>
                            ) : imageItem.error ? (
                              /* Error message */
                              <div className="rounded-xl bg-red-50 p-3 ring-1 ring-red-200 dark:bg-red-950/30 dark:ring-red-800">
                                <div className="flex items-center gap-2">
                                  <AlertCircle className="h-4 w-4 text-red-600 dark:text-red-400" />
                                  <span className="text-xs font-semibold text-red-900 dark:text-red-100">
                                    {imageItem.error}
                                  </span>
                                </div>
                              </div>
                            ) : (
                              /* Not detected state */
                              <button
                                onClick={() => detectSingleImage(imageItem)}
                                className="w-full rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white shadow-lg transition-all duration-300 hover:shadow-xl hover:bg-primary/90 hover:scale-105"
                              >
                                {t('detect.detectSingle')}
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Tool box footer information */}
              <div className="border-t border-gray-200/50 bg-gradient-to-r from-gray-50 to-gray-100 px-4 py-4 dark:border-gray-800 dark:from-gray-800 dark:to-gray-900 sm:px-6 sm:py-5">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:gap-3">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                    <Info className="h-4 w-4 text-primary" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm leading-relaxed text-gray-700 dark:text-gray-300 mb-2">
                      {t('tool.footerInfo')}
                    </p>
                    {/* Disclaimer - moved to bottom */}
                    <div className="rounded-lg bg-amber-50 border border-amber-200 p-3 dark:bg-amber-950/30 dark:border-amber-800">
                      <div className="flex items-start gap-2">
                        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
                        <div className="text-left">
                          <p className="text-xs font-semibold text-amber-900 dark:text-amber-100 mb-1">
                            {t('disclaimer.title')}
                          </p>
                          <p className="text-xs leading-relaxed text-amber-800 dark:text-amber-200">
                            {t('disclaimer.content')}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="relative py-12 sm:py-16 md:py-20 bg-gradient-to-b from-white to-gray-50 dark:from-gray-900 dark:to-gray-800">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-6xl">
            <div className="mb-10 text-center sm:mb-16">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2 sm:px-5 sm:py-2">
                <Zap className="h-4 w-4 text-primary" />
                <span className="text-xs font-semibold text-primary sm:text-sm">How It Works</span>
              </div>
              <h2 className="mb-3 text-3xl font-bold text-gray-900 dark:text-white sm:text-4xl md:text-5xl">
                {t('info.title')}
              </h2>
              <p className="mx-auto max-w-2xl text-lg text-gray-600 dark:text-gray-300 sm:text-xl">
                {t('info.description')}
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 sm:gap-8">
               {/* Step 1 */}
              <div className="group relative overflow-hidden rounded-2xl border-2 border-gray-200 bg-white p-4 shadow-lg transition-all duration-500 hover:border-primary hover:shadow-2xl hover:-translate-y-2 dark:border-gray-800 dark:bg-gray-900 sm:p-6 sm:rounded-3xl">
                <div className="mb-3 flex items-center justify-between gap-3 sm:mb-4">
                  <div className="flex items-center gap-2">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary shadow-lg group-hover:scale-110 transition-transform sm:h-12 sm:w-12">
                      <Upload className="h-5 w-5 text-white sm:h-6 sm:w-6" />
                    </div>
                    <span className="text-3xl font-black text-primary/20 sm:text-4xl">01</span>
                  </div>
                  <h3 className="text-base font-bold text-gray-900 dark:text-white text-right sm:text-lg sm:text-left">{t('steps.upload.title')}</h3>
                </div>
                <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-300 sm:text-base">
                  {t('steps.upload.description')}
                </p>
              </div>

               {/* Step 2 */}
              <div className="group relative overflow-hidden rounded-2xl border-2 border-gray-200 bg-white p-4 shadow-lg transition-all duration-500 hover:border-primary hover:shadow-2xl hover:-translate-y-2 dark:border-gray-800 dark:bg-gray-900 sm:p-6 sm:rounded-3xl">
                <div className="mb-3 flex items-center justify-between gap-3 sm:mb-4">
                  <div className="flex items-center gap-2">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary shadow-lg group-hover:scale-110 transition-transform sm:h-12 sm:w-12">
                      <Scan className="h-5 w-5 text-white sm:h-6 sm:w-6" />
                    </div>
                    <span className="text-3xl font-black text-primary/20 sm:text-4xl">02</span>
                  </div>
                  <h3 className="text-base font-bold text-gray-900 dark:text-white text-right sm:text-lg sm:text-left">{t('steps.analyze.title')}</h3>
                </div>
                <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-300 sm:text-base">
                  {t('steps.analyze.description')}
                </p>
              </div>

               {/* Step 3 */}
              <div className="group relative overflow-hidden rounded-2xl border-2 border-gray-200 bg-white p-4 shadow-lg transition-all duration-500 hover:border-primary hover:shadow-2xl hover:-translate-y-2 dark:border-gray-800 dark:bg-gray-900 sm:p-6 sm:rounded-3xl">
                <div className="mb-3 flex items-center justify-between gap-3 sm:mb-4">
                  <div className="flex items-center gap-2">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary shadow-lg group-hover:scale-110 transition-transform sm:h-12 sm:w-12">
                      <Eye className="h-5 w-5 text-white sm:h-6 sm:w-6" />
                    </div>
                    <span className="text-3xl font-black text-primary/20 sm:text-4xl">03</span>
                  </div>
                  <h3 className="text-base font-bold text-gray-900 dark:text-white text-right sm:text-lg sm:text-left">{t('steps.results.title')}</h3>
                </div>
                <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-300 sm:text-base">
                  {t('steps.results.description')}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Technical Description */}
      <section className="py-12 sm:py-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-6xl">
            <div className="mb-10 text-center sm:mb-16">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-accent-200/10 px-4 py-2 sm:px-5 sm:py-2">
                <Shield className="h-4 w-4 text-accent-200" />
                <span className="text-xs font-semibold text-accent-200 sm:text-sm">Technology</span>
              </div>
              <h2 className="mb-4 text-3xl font-bold text-gray-900 dark:text-white sm:text-4xl md:text-5xl">
                {t('technology.title')}
              </h2>
            </div>

            <div className="grid gap-6 md:grid-cols-2 sm:gap-8">
              {/* Detection Method */}
              <div className="group overflow-hidden rounded-2xl bg-white p-4 shadow-xl transition-all duration-500 hover:shadow-2xl dark:bg-gray-900 sm:p-6 sm:rounded-3xl">
                <div className="mb-3 flex items-center gap-3 sm:mb-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary shadow-lg group-hover:scale-110 transition-transform sm:h-12 sm:w-12">
                    <ImageIcon className="h-5 w-5 text-white sm:h-6 sm:w-6" />
                  </div>
                  <h3 className="text-base font-bold text-gray-900 dark:text-white sm:text-lg">
                    {t('technology.metadata.title')}
                  </h3>
                </div>
                <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-300 mb-3 sm:text-base sm:mb-4">
                  {t('technology.metadata.description')}
                </p>
                <div className="rounded-xl bg-primary/10 border border-primary/20 p-2.5 dark:bg-primary/5 dark:border-primary/10 sm:p-3">
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary dark:text-primary/80" />
                    <div>
                      <p className="text-xs font-semibold text-gray-900 dark:text-gray-100 mb-1">
                        {t('technology.metadata.status.title')}
                      </p>
                      <p className="text-xs leading-relaxed text-gray-700 dark:text-gray-300">
                        {t('technology.metadata.status.description')}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Limitations Description */}
              <div className="group overflow-hidden rounded-2xl bg-white p-4 shadow-xl transition-all duration-500 hover:shadow-2xl dark:bg-gray-900 sm:p-6 sm:rounded-3xl">
                <div className="mb-3 flex items-center gap-3 sm:mb-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gray-600 shadow-lg group-hover:scale-110 transition-transform sm:h-12 sm:w-12">
                    <AlertTriangle className="h-5 w-5 text-white sm:h-6 sm:w-6" />
                  </div>
                  <h3 className="text-base font-bold text-gray-900 dark:text-white sm:text-lg">
                    {t('technology.limitations.title')}
                  </h3>
                </div>
                <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-300 mb-3 sm:text-base sm:mb-4">
                  {t('technology.limitations.description')}
                </p>
                <div className="rounded-xl bg-gray-100 border border-gray-200 p-2.5 dark:bg-gray-800 dark:border-gray-700 sm:p-3">
                  <div className="flex items-start gap-2">
                    <Info className="mt-0.5 h-4 w-4 shrink-0 text-gray-600 dark:text-gray-400" />
                    <div>
                      <p className="text-xs font-semibold text-gray-900 dark:text-gray-100 mb-1">
                        {t('technology.limitations.note.title')}
                      </p>
                      <p className="text-xs leading-relaxed text-gray-700 dark:text-gray-300">
                        {t('technology.limitations.note.description')}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Cards */}
      <section className="py-12 sm:py-20 bg-gradient-to-b from-gray-50 to-white dark:from-gray-800 dark:to-gray-900">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-6xl">
            <div className="mb-10 text-center sm:mb-16">
              <h2 className="mb-3 text-3xl font-bold text-gray-900 dark:text-white sm:mb-4 sm:text-4xl md:text-5xl">
                {t('features.title')}
              </h2>
              <p className="mx-auto max-w-2xl text-lg text-gray-600 dark:text-gray-300 sm:text-xl">
                {t('features.subtitle')}
              </p>
            </div>

            <div className="grid gap-4 sm:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
              {/* Privacy protection */}
              <div className="rounded-2xl bg-white p-4 shadow-lg transition-all duration-300 hover:shadow-xl hover:-translate-y-1 dark:bg-gray-900 sm:p-5 sm:rounded-3xl">
                <div className="mb-2 flex items-center gap-3 sm:mb-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary shadow-lg sm:h-11 sm:w-11">
                    <Lock className="h-5 w-5 text-white sm:h-6 sm:w-6" />
                  </div>
                  <h3 className="text-base font-bold text-gray-900 dark:text-white sm:text-lg">{t('features.privacy.title')}</h3>
                </div>
                <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-300">
                  {t('features.privacy.description')}
                </p>
              </div>

              {/* Fast detection */}
              <div className="rounded-2xl bg-white p-4 shadow-lg transition-all duration-300 hover:shadow-xl hover:-translate-y-1 dark:bg-gray-900 sm:p-5 sm:rounded-3xl">
                <div className="mb-2 flex items-center gap-3 sm:mb-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary shadow-lg sm:h-11 sm:w-11">
                    <Zap className="h-5 w-5 text-white sm:h-6 sm:w-6" />
                  </div>
                  <h3 className="text-base font-bold text-gray-900 dark:text-white sm:text-lg">{t('features.batch.title')}</h3>
                </div>
                <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-300">
                  {t('features.batch.description')}
                </p>
              </div>

              {/* Free to use */}
              <div className="rounded-2xl bg-white p-4 shadow-lg transition-all duration-300 hover:shadow-xl hover:-translate-y-1 dark:bg-gray-900 sm:p-5 sm:rounded-3xl">
                <div className="mb-2 flex items-center gap-3 sm:mb-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary shadow-lg sm:h-11 sm:w-11">
                    <Sparkles className="h-5 w-5 text-white sm:h-6 sm:w-6" />
                  </div>
                  <h3 className="text-base font-bold text-gray-900 dark:text-white sm:text-lg">{t('features.free.title')}</h3>
                </div>
                <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-300">
                  {t('features.free.description')}
                </p>
              </div>

              {/* Accurate detection */}
              <div className="rounded-2xl bg-white p-4 shadow-lg transition-all duration-300 hover:shadow-xl hover:-translate-y-1 dark:bg-gray-900 sm:p-5 sm:rounded-3xl">
                <div className="mb-2 flex items-center gap-3 sm:mb-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary shadow-lg sm:h-11 sm:w-11">
                    <Scan className="h-5 w-5 text-white sm:h-6 sm:w-6" />
                  </div>
                  <h3 className="text-base font-bold text-gray-900 dark:text-white sm:text-lg">{t('features.accurate.title')}</h3>
                </div>
                <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-300">
                  {t('features.accurate.description')}
                </p>
              </div>

              {/* Format support */}
              <div className="rounded-2xl bg-white p-4 shadow-lg transition-all duration-300 hover:shadow-xl hover:-translate-y-1 dark:bg-gray-900 sm:p-5 sm:rounded-3xl">
                <div className="mb-2 flex items-center gap-3 sm:mb-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary shadow-lg sm:h-11 sm:w-11">
                    <ImageIcon className="h-5 w-5 text-white sm:h-6 sm:w-6" />
                  </div>
                  <h3 className="text-base font-bold text-gray-900 dark:text-white sm:text-lg">{t('features.formats.title')}</h3>
                </div>
                <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-300">
                  {t('features.formats.description')}
                </p>
              </div>

              {/* Simple to use */}
              <div className="rounded-2xl bg-white p-4 shadow-lg transition-all duration-300 hover:shadow-xl hover:-translate-y-1 dark:bg-gray-900 sm:p-5 sm:rounded-3xl">
                <div className="mb-2 flex items-center gap-3 sm:mb-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary shadow-lg sm:h-11 sm:w-11">
                    <Eye className="h-5 w-5 text-white sm:h-6 sm:w-6" />
                  </div>
                  <h3 className="text-base font-bold text-gray-900 dark:text-white sm:text-lg">{t('features.simple.title')}</h3>
                </div>
                <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-300">
                  {t('features.simple.description')}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-12 sm:py-20 bg-gradient-to-b from-white to-gray-50 dark:from-gray-900 dark:to-gray-800">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-4xl">
            <div className="mb-8 text-center sm:mb-12">
              <h2 className="mb-4 text-3xl font-bold text-gray-900 dark:text-white sm:text-4xl md:text-5xl">
                {t('faq.title')}
              </h2>
            </div>

            <div className="space-y-3 sm:space-y-4">
              {[
                {
                  q: t('faq.q1'),
                  a: t('faq.a1')
                },
                {
                  q: t('faq.q2'),
                  a: t('faq.a2')
                },
                {
                  q: t('faq.q3'),
                  a: t('faq.a3')
                },
                {
                  q: t('faq.q4'),
                  a: t('faq.a4')
                }
              ].map((faq, index) => (
                <div
                  key={index}
                  className="rounded-2xl bg-white p-5 shadow-lg dark:bg-gray-900 sm:p-6"
                >
                  <h3 className="mb-2 text-base font-bold text-gray-900 dark:text-white sm:text-lg">{faq.q}</h3>
                  <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-300 sm:text-base">{faq.a}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

    </>
  )
}

export default AIDetectorComponent
