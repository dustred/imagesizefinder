'use client'

import React, { useState, useRef, useEffect } from 'react'
import { useTranslations, useMessages, useLocale } from 'next-intl'
import NextImage from 'next/image'
import Link from 'next/link'
import { Upload, X, Download, ArrowUp, SortAsc, SortDesc, Shield, Search, ChevronRight, Maximize2 } from 'lucide-react'

// Dynamic import of EXIF library to avoid SSR issues
let EXIF: any
if (typeof window !== 'undefined') {
    import('exif-js').then(module => {
        EXIF = module.default
    })
}

// Dynamic import of ExifReader library to support IPTC metadata
let ExifReader: any
if (typeof window !== 'undefined') {
    import('exifreader').then(module => {
        ExifReader = module.default
    })
}

interface ImageResult {
    id: string
    name: string
    size: number
    width: number
    height: number
    type: string
    lastModified: number
    objectUrl: string
    metadata?: {
        dpi?: number
        dateTaken?: string
        camera?: string
        location?: string
        colors?: string[]
        averageColor?: string
        exif?: {
            make?: string
            model?: string
            lens?: string
            aperture?: string
            exposureTime?: string
            shutterSpeed?: string
            iso?: number
            focalLength?: string
            flash?: boolean
            whiteBalance?: string
            exposureMode?: string
            meteringMode?: string
            orientation?: number
            software?: string
            artist?: string
            copyright?: string
            description?: string
            // Extended fields
            exposureProgram?: string
            maxAperture?: string
            xResolution?: number
            yResolution?: number
            resolutionUnit?: string
            colorSpaceName?: string
            colorProfile?: string
            flashDescription?: string
            creator?: string
            // IPTC / AI metadata fields
            digitalSourceFileType?: string
            digitalSourceType?: string
            credit?: string
        }
        gps?: {
            latitude?: number
            longitude?: number
            altitude?: number
            timestamp?: string
            address?: string
        }
        technical?: {
            width?: string
            height?: string
            bitDepth?: number
            colorSpace?: string
            compression?: string
            hasTransparency?: boolean
            hasAlphaChannel?: boolean
            isProgressive?: boolean
            isAnimated?: boolean
            frameCount?: number
            duration?: number
            fileSizeBytes?: number
            fileSizePixels?: number
            fileSizeMegapixels?: number
            aspectRatio?: string
            pixelDensity?: string
        }
    }
}

interface HomeProps {
    locale: string
}

interface ExpandedSections {
    [key: string]: {
        basic: boolean
        technical: boolean
        camera: boolean
        gps: boolean
        date: boolean
        colors: boolean
    }
}

const HomeComponent: React.FC<HomeProps> = ({ locale }) => {

    const t = useTranslations('HomePage')
    const fieldReferenceT = useTranslations('HomePage.fieldReference')
    const fieldsT = useTranslations('HomePage.fieldReference.fields')
    const commonT = useTranslations('common')
    const currentLocale = useLocale()
    const messages = useMessages() as any
    const faqsList: { question: string; answer: string }[] = messages?.HomePage?.faqs?.questions ?? []
    const [imageResults, setImageResults] = useState<ImageResult[]>([])
    const [isLoading, setIsLoading] = useState(false)
    const [currentSort, setCurrentSort] = useState<'none' | 'asc' | 'desc'>('none')
    const [sortField, setSortField] = useState<'none' | 'size' | 'width' | 'height' | 'name' | 'date'>('none')
    const [showSortDropdown, setShowSortDropdown] = useState(false)
    const [expandedSections, setExpandedSections] = useState<ExpandedSections>({})
    const [modalImage, setModalImage] = useState<{ url: string; name: string } | null>(null)
    const [expandedCards, setExpandedCards] = useState<{ [key: string]: boolean }>({})

    const fileInputRef = useRef<HTMLInputElement>(null)
    const dropzoneRef = useRef<HTMLDivElement>(null)
    const sortDropdownRef = useRef<HTMLDivElement>(null)

    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://imagesizefinder.com'
    const detailRowGrid = 'grid grid-cols-[minmax(88px,120px)_1fr] sm:grid-cols-[minmax(110px,160px)_1fr] items-start gap-1.5 sm:gap-2 pl-1 text-[10px] sm:text-sm'

    // Only treat real user-facing values as present (no undefined/null/empty/'N/A')
    const hasValue = (value: any): boolean => {
        if (value === null || value === undefined) return false
        if (typeof value === 'string' && value.trim() === '') return false
        if (value === 'N/A') return false
        return true
    }

    // Handle paste events
    useEffect(() => {
        const handlePaste = (e: ClipboardEvent) => {
            const items = e.clipboardData?.items
            if (!items) return

            const imageItems = Array.from(items).filter(item => item.type.startsWith('image/'))
            if (imageItems.length > 0) {
                e.preventDefault()
                const files = imageItems.map(item => item.getAsFile()).filter(file => file !== null) as File[]
                if (files.length > 0) {
                    // Add files to DataTransfer
                    const dataTransfer = new DataTransfer()
                    files.forEach(file => dataTransfer.items.add(file))
                    handleFiles(dataTransfer.files)
                }
            }
        }

        document.addEventListener('paste', handlePaste)
        return () => document.removeEventListener('paste', handlePaste)
    }, [])

    // Keep track of current image results for cleanup
    const imageResultsRef = useRef<ImageResult[]>([])

    // Update ref when imageResults changes
    useEffect(() => {
        imageResultsRef.current = imageResults
    }, [imageResults])

    // Clean up object URLs when component unmounts
    useEffect(() => {
        return () => {
            // Clean up all object URLs to prevent memory leaks
            imageResultsRef.current.forEach(result => URL.revokeObjectURL(result.objectUrl))
        }
    }, [])

    // Close sort dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (sortDropdownRef.current && !sortDropdownRef.current.contains(event.target as Node)) {
                setShowSortDropdown(false)
            }
        }
        document.addEventListener('mousedown', handleClickOutside)
        return () => document.removeEventListener('mousedown', handleClickOutside)
    }, [])

    const formatFileSize = (bytes: number): string => {
        if (bytes === 0) return '0 Bytes'
        const k = 1024
        const sizes = ['Bytes', 'KB', 'MB', 'GB']
        const i = Math.floor(Math.log(bytes) / Math.log(k))
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
    }

    const formatDate = (timestamp: number): string => {
        const date = new Date(timestamp)

        // Get day of the week
        const weekday = date.toLocaleDateString(currentLocale, { weekday: 'long' })

        // Get full date and time
        const year = date.getFullYear()
        const month = date.toLocaleDateString(currentLocale, { month: 'long' })
        const day = date.getDate()
        const hours = date.getHours().toString().padStart(2, '0')
        const minutes = date.getMinutes().toString().padStart(2, '0')
        const seconds = date.getSeconds().toString().padStart(2, '0')

        // Format date based on locale
        // Use Intl.DateTimeFormat for better localization support
        const formatter = new Intl.DateTimeFormat(currentLocale, {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            weekday: 'long',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: false
        })

        return formatter.format(date)
    }

    const processFile = (file: File): Promise<ImageResult> => {
        return new Promise((resolve) => {
            const objectUrl = URL.createObjectURL(file)
            const img = new Image()

            img.onload = async () => {
                // Extract basic colors and technical information first
                const colorData = extractColors(img)
                const baseTechnical = extractTechnicalInfo(file, img)
                const technical = {
                    ...baseTechnical,
                    ...(colorData.hasTransparency !== undefined ? { hasTransparency: colorData.hasTransparency } : {}),
                    ...(colorData.hasAlphaChannel !== undefined ? { hasAlphaChannel: colorData.hasAlphaChannel } : {})
                }

                // Parse bitDepth, file header prioritized, EXIF can override later
                try {
                    const detectedBitDepth = await detectBitDepth(file)
                    if (detectedBitDepth != null) {
                        (technical as any).bitDepth = detectedBitDepth
                    }
                } catch { }

                // 构建基础结果对象
                const result: ImageResult = {
                    id: Date.now().toString() + Math.random().toString(36),
                    name: file.name,
                    size: file.size,
                    width: img.width,
                    height: img.height,
                    type: file.type,
                    lastModified: file.lastModified,
                    objectUrl,
                    metadata: {
                        dateTaken: formatDate(file.lastModified),
                        colors: colorData.colors,
                        averageColor: colorData.averageColor,
                        technical
                    }
                }

                // Try to extract EXIF data
                extractEXIFData(file, result).then((enhancedResult) => {
                    resolve(enhancedResult)
                }).catch(() => {
                    // If EXIF extraction fails, return basic result
                    resolve(result)
                })
            }

            img.onerror = () => {
                URL.revokeObjectURL(objectUrl)
                resolve({
                    id: Date.now().toString() + Math.random().toString(36),
                    name: file.name,
                    size: file.size,
                    width: 0,
                    height: 0,
                    type: file.type,
                    lastModified: file.lastModified,
                    objectUrl,
                    metadata: {
                        dateTaken: formatDate(file.lastModified),
                        colors: ['#EF4444', '#F59E0B', '#8B5CF6']
                    }
                })
            }

            img.src = objectUrl
        })
    }

    const extractColors = (img: HTMLImageElement): { colors: string[]; averageColor: string; hasTransparency?: boolean; hasAlphaChannel?: boolean } => {
        try {
            const canvas = document.createElement('canvas')
            const ctx = canvas.getContext('2d')
            if (!ctx) return { colors: ['#3B82F6', '#10B981', '#F59E0B'], averageColor: '#3B82F6' }

            canvas.width = img.width
            canvas.height = img.height
            ctx.drawImage(img, 0, 0)

            const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
            const data = imageData.data

            const colorMap: { [key: string]: number } = {}
            let totalR = 0, totalG = 0, totalB = 0
            let pixelCount = 0
            let foundTransparent = false

            // Sample every 4th pixel for performance
            for (let i = 0; i < data.length; i += 16) {
                const r = data[i]
                const g = data[i + 1]
                const b = data[i + 2]
                const a = data[i + 3]

                if (a < 255) {
                    foundTransparent = true
                }
                if (a > 128) { // Only consider non-transparent pixels for palette
                    // Group similar colors
                    const key = `${Math.floor(r / 32) * 32},${Math.floor(g / 32) * 32},${Math.floor(b / 32) * 32}`
                    colorMap[key] = (colorMap[key] || 0) + 1

                    // Calculate average color
                    totalR += r
                    totalG += g
                    totalB += b
                    pixelCount++
                }
            }

            // Calculate average color
            const avgR = Math.round(totalR / pixelCount)
            const avgG = Math.round(totalG / pixelCount)
            const avgB = Math.round(totalB / pixelCount)
            const averageColor = `#${avgR.toString(16).padStart(2, '0')}${avgG.toString(16).padStart(2, '0')}${avgB.toString(16).padStart(2, '0')}`

            // Get top 5 most common colors
            const sortedColors = Object.entries(colorMap)
                .sort(([, a], [, b]) => b - a)
                .slice(0, 5)
                .map(([color]) => {
                    const [r, g, b] = color.split(',').map(Number)
                    return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`
                })

            return {
                colors: sortedColors.length > 0 ? sortedColors : ['#3B82F6', '#10B981', '#F59E0B'],
                averageColor,
                hasTransparency: foundTransparent,
                hasAlphaChannel: foundTransparent
            }
        } catch (error) {
            console.error('Error extracting colors:', error)
            return { colors: ['#3B82F6', '#10B981', '#F59E0B'], averageColor: '#3B82F6' }
        }
    }

    const extractTechnicalInfo = (file: File, img: HTMLImageElement) => {
        const totalPixels = img.width * img.height
        const megapixels = totalPixels / 1000000
        const aspectRatio = img.width && img.height ? `${img.width}:${img.height}` : 'N/A'
        const gcd = (a: number, b: number): number => b === 0 ? a : gcd(b, a % b)
        const divisor = gcd(img.width, img.height)
        const simplifiedAspectRatio = divisor > 0 ? `${img.width / divisor}:${img.height / divisor}` : aspectRatio

        return {
            colorSpace: 'sRGB',
            compression: getCompressionType(file.type),
            hasTransparency: file.type.includes('png') || file.type.includes('webp'),
            hasAlphaChannel: file.type.includes('png') || file.type.includes('webp'),
            isAnimated: file.type.includes('gif'),
            fileSizeBytes: file.size,
            fileSizePixels: totalPixels,
            fileSizeMegapixels: megapixels,
            aspectRatio: simplifiedAspectRatio
        }
    }

    const getCompressionType = (mimeType: string): string => {
        switch (mimeType) {
            case 'image/jpeg':
                return 'JPEG'
            case 'image/png':
                return 'PNG (Lossless)'
            case 'image/webp':
                return 'WebP'
            case 'image/gif':
                return 'GIF'
            case 'image/bmp':
                return 'BMP (Uncompressed)'
            case 'image/tiff':
                return 'TIFF'
            case 'image/svg+xml':
                return 'SVG (Vector)'
            default:
                return 'Unknown'
        }
    }

    // Bit depth detection based on file header (best effort)
    const detectBitDepth = async (file: File): Promise<number | undefined> => {
        const type = (file.type || '').toLowerCase()

        const readBytes = async (start: number, length: number): Promise<Uint8Array> => {
            const blob = file.slice(start, start + length)
            const buffer = await blob.arrayBuffer()
            return new Uint8Array(buffer)
        }

        // PNG: The 9th byte (index 24) in IHDR is the bit depth
        const parsePngBitDepth = async (): Promise<number | undefined> => {
            const bytes = await readBytes(0, 33)
            const sig = [137, 80, 78, 71, 13, 10, 26, 10]
            if (!sig.every((v, i) => bytes[i] === v)) return undefined
            const bitDepth = bytes[24]
            return typeof bitDepth === 'number' ? bitDepth : undefined
        }

        // JPEG: The sample precision in the SOF segment is the bit depth
        const parseJpegBitDepth = async (): Promise<number | undefined> => {
            const max = Math.min(file.size, 65536)
            const ab = await file.slice(0, max).arrayBuffer()
            const view = new DataView(ab)
            if (view.getUint8(0) !== 0xFF || view.getUint8(1) !== 0xD8) return undefined
            let offset = 2
            while (offset + 3 < view.byteLength) {
                if (view.getUint8(offset) !== 0xFF) { offset++; continue }
                const marker = view.getUint8(offset + 1)
                offset += 2
                // Standalone markers
                if (marker === 0xD8 || marker === 0xD9 || marker === 0x01) continue
                const length = view.getUint16(offset, false)
                // SOF0..SOF3, SOF5..SOF7, SOF9..SOF11, SOF13..SOF15
                const isSOF = (marker >= 0xC0 && marker <= 0xC3) || (marker >= 0xC5 && marker <= 0xC7) || (marker >= 0xC9 && marker <= 0xCB) || (marker >= 0xCD && marker <= 0xCF)
                if (isSOF) {
                    if (offset + 2 < view.byteLength) {
                        const precision = view.getUint8(offset + 2)
                        return precision
                    }
                    break
                }
                offset += length
            }
            return undefined
        }

        // BMP: Bits Per Pixel at DIB header offset 28 (LE); usually 24/32, single channel bit depth usually 8
        const parseBmpBitDepth = async (): Promise<number | undefined> => {
            const bytes = await readBytes(0, 54)
            if (bytes[0] !== 0x42 || bytes[1] !== 0x4D) return undefined // 'BM'
            const view = new DataView(bytes.buffer)
            const bpp = view.getUint16(28, true)
            // Return common channel bit depth (rough): >=8 treated as 8-bit per channel
            if (bpp >= 8) return 8
            return bpp || undefined
        }

        // GIF: Paletted, equivalent to 8-bit
        const parseGifBitDepth = async (): Promise<number | undefined> => {
            const bytes = await readBytes(0, 13)
            const isGif = bytes[0] === 0x47 && bytes[1] === 0x49 && bytes[2] === 0x46 // 'GIF'
            if (!isGif) return undefined
            return 8
        }

        // WebP: Usually 8-bit
        const parseWebpBitDepth = async (): Promise<number | undefined> => {
            const bytes = await readBytes(0, 12)
            const riff = bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 // 'RIFF'
            const webp = bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50 // 'WEBP'
            if (!riff || !webp) return undefined
            return 8
        }

        if (type.includes('png')) return parsePngBitDepth()
        if (type.includes('jpeg') || type.includes('jpg')) return parseJpegBitDepth()
        if (type.includes('gif')) return parseGifBitDepth()
        if (type.includes('bmp')) return parseBmpBitDepth()
        if (type.includes('webp')) return parseWebpBitDepth()

        // Signature sniffing as fallback
        const sig = await readBytes(0, 12).catch(() => new Uint8Array())
        if (sig.length >= 8 && [137, 80, 78, 71, 13, 10, 26, 10].every((v, i) => sig[i] === v)) return parsePngBitDepth()
        if (sig.length >= 2 && sig[0] === 0xFF && sig[1] === 0xD8) return parseJpegBitDepth()
        if (sig.length >= 3 && sig[0] === 0x47 && sig[1] === 0x49 && sig[2] === 0x46) return parseGifBitDepth()
        if (sig.length >= 2 && sig[0] === 0x42 && sig[1] === 0x4D) return parseBmpBitDepth()
        if (sig.length >= 12 && sig[0] === 0x52 && sig[1] === 0x49 && sig[2] === 0x46 && sig[8] === 0x57 && sig[9] === 0x45 && sig[10] === 0x42 && sig[11] === 0x50) return parseWebpBitDepth()

        return undefined
    }

    // Normalize EXIF numeric values into primitive numbers
    const parseExifNumber = (value: any): number | undefined => {
        if (value == null) return undefined
        if (typeof value === 'number') return value
        if (value instanceof Number) return value.valueOf()
        if (typeof value === 'string') {
            const n = parseFloat(value)
            return Number.isNaN(n) ? undefined : n
        }
        if (Array.isArray(value)) {
            // Handle rational presented as [numerator, denominator]
            if (value.length === 2) {
                const n0 = parseExifNumber(value[0])
                const n1 = parseExifNumber(value[1])
                if (n0 != null && n1 != null && n1 !== 0) return n0 / n1
            }
            return undefined
        }
        if (typeof value === 'object') {
            const numerator = (value as any).numerator ?? (value as any).Numerator ?? (value as any).num
            const denominator = (value as any).denominator ?? (value as any).Denominator ?? (value as any).den
            const n = parseExifNumber(numerator)
            const d = parseExifNumber(denominator)
            if (n != null && d != null && d !== 0) return n / d
        }
        return undefined
    }

    const formatExposureTime = (value: any): string | undefined => {
        const seconds = parseExifNumber(value)
        if (seconds == null) return undefined
        if (seconds >= 1) return `${seconds.toFixed(1)}s`
        const denom = Math.round(1 / seconds)
        return `1/${denom}s`
    }

    const formatAperture = (value: any): string | undefined => {
        const fnum = parseExifNumber(value)
        if (fnum == null) return undefined
        const digits = fnum < 10 ? 1 : 0
        return `f/${fnum.toFixed(digits)}`
    }

    const normalizeGpsDms = (dms: any[]): number[] | undefined => {
        if (!Array.isArray(dms) || dms.length !== 3) return undefined
        const parts = dms.map(v => parseExifNumber(v))
        if (parts.some(v => v == null)) return undefined
        return parts as number[]
    }

    const formatGpsTimestamp = (timeArr: any): string | undefined => {
        if (!Array.isArray(timeArr)) return undefined
        const parts = timeArr
            .map(v => Math.floor(parseExifNumber(v) ?? 0))
            .slice(0, 3)
            .map(n => String(n).padStart(2, '0'))
        return parts.length === 3 ? parts.join(':') : undefined
    }

    const getResolutionUnit = (code: number | undefined): string | undefined => {
        if (typeof code !== 'number') return undefined
        // 2: inch, 3: centimeter
        if (code === 2) return 'inch'
        if (code === 3) return 'cm'
        return undefined
    }

    const getColorSpaceName = (code: number | undefined): string | undefined => {
        if (typeof code !== 'number') return undefined
        if (code === 1) return 'sRGB'
        if (code === 0xFFFF) return 'Uncalibrated'
        return `Space ${code}`
    }

    const getFlashDescription = (flag: number | undefined): string | undefined => {
        if (typeof flag !== 'number') return undefined
        // Simplified common cases
        const fired = (flag & 0x1) === 0x1
        const returnDetected = (flag & 0x6) === 0x6
        const redEye = (flag & 0x40) === 0x40
        let text = fired ? 'Fired' : 'Did not fire'
        if (returnDetected) text += ', return light detected'
        if (redEye) text += ', red-eye reduction'
        return text
    }

    // Extract IPTC metadata (including identifiers for AI-generated images)
    const extractIPTCData = async (file: File): Promise<any> => {
        if (!ExifReader) {
            return {}
        }

        try {
            const arrayBuffer = await file.arrayBuffer()
            const tags = ExifReader.load(arrayBuffer)
            const iptcData: any = {}

            // Access method for IPTC data in ExifReader 4.x
            // Iterate through all tags to find IPTC data
            for (const tagKey in tags) {
                const tag = tags[tagKey]

                // Check if it's an IPTC tag (tag type is 'iptc')
                if (tag && tag.type === 'iptc') {
                    const tagName = tag.name || tagKey

                    // Digital Source Type (IPTC standard field, number 256)
                    // Used to identify digital content source type, e.g., trained AlgorithmicMedia indicates AI-generated
                    if (tagName === 'Digital Source Type' || tagKey === 'DigitalSourceType' || tagKey.includes('DigitalSource')) {
                        iptcData.digitalSourceType = tag.value || tag.description
                    }

                    // Credit (IPTC standard field, number 110)
                    // Used to identify content attribution information
                    if (tagName === 'Credit' || tagKey === 'Credit') {
                        iptcData.credit = tag.value || tag.description
                    }
                }
            }

            // If not found above, try searching from top-level tags
            if (!iptcData.digitalSourceType || !iptcData.credit) {
                for (const key in tags) {
                    const tag = tags[key]

                    // Possible field names for Digital Source Type
                    if ((key.includes('DigitalSource') || key.includes('digitalSource')) && key.includes('Type')) {
                        iptcData.digitalSourceType = iptcData.digitalSourceType || tag.value || tag.description
                    }

                    // Possible field names for Credit
                    if (key.toLowerCase().includes('credit')) {
                        iptcData.credit = iptcData.credit || tag.value || tag.description
                    }
                }
            }

            return iptcData
        } catch (error) {
            console.log('Error extracting IPTC data:', error)
            // IPTC parsing failure shouldn't block overall functionality, return empty object
            return {}
        }
    }

    const extractEXIFData = async (file: File, result: ImageResult): Promise<ImageResult> => {
        return new Promise((resolve, reject) => {
            if (!EXIF) {
                reject(new Error('EXIF library not loaded'))
                return
            }

            EXIF.getData(file, async function () {
                try {
                    const exifData = EXIF.getAllTags(this)
                    // console.log(exifData)
                    if (!exifData) {
                        resolve(result)
                        return
                    }

                    const enhancedResult = { ...result }

                    // Extract IPTC information (including AI metadata)
                    const iptcData = await extractIPTCData(file)

                    // Extract EXIF information
                    const fNumber = parseExifNumber(exifData.FNumber)
                    const exposureFormatted = formatExposureTime(exifData.ExposureTime)
                    const isoValue = parseExifNumber(exifData.ISO) ?? parseExifNumber(exifData.ISOSpeedRatings)
                    const focalLen = parseExifNumber(exifData.FocalLength)
                    const maxAperture = parseExifNumber(exifData.MaxApertureValue)
                    const xRes = parseExifNumber(exifData.XResolution)
                    const yRes = parseExifNumber(exifData.YResolution)
                    const resUnit = getResolutionUnit(parseExifNumber(exifData.ResolutionUnit))
                    const colorSpaceName = getColorSpaceName(parseExifNumber(exifData.ColorSpace))
                    const flashDesc = getFlashDescription(parseExifNumber(exifData.Flash))
                    const exposureProgram = exifData.ExposureProgram

                    const flashVal = parseExifNumber(exifData.Flash)

                    const exifInfo = {
                        make: exifData.Make,
                        model: exifData.Model,
                        lens: exifData.LensModel || exifData.Lens || (exifData as any)['Lens Model'] || (exifData as any)['LensSpecification'] || (exifData as any)['undefined'],
                        aperture: formatAperture(fNumber) || formatAperture(exifData.ApertureValue),
                        exposureTime: exposureFormatted,
                        shutterSpeed: exposureFormatted || (parseExifNumber(exifData.ShutterSpeedValue) != null ? `${parseExifNumber(exifData.ShutterSpeedValue)}` : undefined),
                        iso: isoValue,
                        focalLength: focalLen != null ? `${focalLen}mm` : undefined,
                        flash: typeof flashVal === 'number' ? flashVal > 0 : undefined,
                        whiteBalance: exifData.WhiteBalance,
                        exposureMode: exifData.ExposureMode === 0 ? 'Auto' : exifData.ExposureMode === 1 ? 'Manual' : undefined,
                        meteringMode: exifData.MeteringMode,
                        orientation: exifData.Orientation,
                        software: exifData.Software,
                        artist: exifData.Artist,
                        copyright: exifData.Copyright,
                        description: exifData.ImageDescription || exifData.UserComment,
                        // Extended
                        exposureProgram,
                        maxAperture: formatAperture(maxAperture),
                        xResolution: xRes,
                        yResolution: yRes,
                        resolutionUnit: resUnit,
                        colorSpaceName,
                        colorProfile: exifData.InterColorProfile || exifData.ProfileDescription,
                        flashDescription: flashDesc || (typeof exifData.Flash === 'string' ? exifData.Flash : undefined),
                        creator: exifData.Artist || exifData.Creator || exifData.Author,
                        // IPTC / AI metadata fields - 优先使用从 IPTC 解析的数据
                        digitalSourceFileType: iptcData.digitalSourceFileType || (exifData as any).DigitalSourceFileType || (exifData as any)['Digital Source File Type'],
                        digitalSourceType: iptcData.digitalSourceType || (exifData as any).DigitalSourceType || (exifData as any)['Digital Source Type'],
                        credit: iptcData.credit || (exifData as any).Credit,
                        // Additional fields surfaced without over-conversion
                        exposureBias: parseExifNumber((exifData as any).ExposureBiasValue ?? (exifData as any).ExposureBias),
                        brightnessValue: parseExifNumber((exifData as any).BrightnessValue),
                        focalLength35mm: parseExifNumber((exifData as any).FocalLengthIn35mmFilm),
                        focalPlaneXResolution: parseExifNumber((exifData as any).FocalPlaneXResolution),
                        focalPlaneYResolution: parseExifNumber((exifData as any).FocalPlaneYResolution),
                        focalPlaneResolutionUnit: getResolutionUnit(parseExifNumber((exifData as any).FocalPlaneResolutionUnit)),
                        lightSource: (exifData as any).LightSource,
                        contrast: (exifData as any).Contrast,
                        saturation: (exifData as any).Saturation,
                        sharpness: (exifData as any).Sharpness,
                        fileSource: (exifData as any).FileSource,
                        sceneType: (exifData as any).SceneType,
                        sceneCaptureType: (exifData as any).SceneCaptureType,
                        digitalZoomRatio: parseExifNumber((exifData as any).DigitalZoomRatio ?? (exifData as any).DigitalZoomRation)
                    }

                    // Extract GPS information
                    const latDms = exifData.GPSLatitude ? normalizeGpsDms(exifData.GPSLatitude) : undefined
                    const lonDms = exifData.GPSLongitude ? normalizeGpsDms(exifData.GPSLongitude) : undefined
                    const gpsInfo = {
                        latitude: latDms ? convertDMSToDD(latDms, exifData.GPSLatitudeRef) : undefined,
                        longitude: lonDms ? convertDMSToDD(lonDms, exifData.GPSLongitudeRef) : undefined,
                        altitude: parseExifNumber(exifData.GPSAltitude),
                        timestamp: exifData.GPSDateStamp ?
                            `${exifData.GPSDateStamp}${formatGpsTimestamp(exifData.GPSTimeStamp) ? ' ' + formatGpsTimestamp(exifData.GPSTimeStamp) : ''}` : undefined,
                        address: exifData.GPSLocationInfo || exifData.GPSAreaInformation
                    }

                    // Fetch address information asynchronously
                    if (gpsInfo.latitude && gpsInfo.longitude) {
                        try {
                            gpsInfo.address = await getLocationAddress(gpsInfo.latitude, gpsInfo.longitude)
                        } catch (error) {
                            //   console.error('Error getting address:', error)
                        }
                    }

                    // Update results
                    const exifDpi = parseExifNumber(exifData.XResolution)
                    // Parse bit depth (BitsPerSample) from EXIF, take maximum bit depth for single/multiple channels
                    let exifBitDepth: number | undefined
                    const bitsPerSample = (exifData as any).BitsPerSample
                    if (Array.isArray(bitsPerSample)) {
                        const nums = bitsPerSample
                            .map((v: any) => parseExifNumber(v))
                            .filter((v: number | undefined): v is number => typeof v === 'number')
                        if (nums.length > 0) exifBitDepth = Math.max(...nums)
                    } else {
                        const n = parseExifNumber(bitsPerSample)
                        if (typeof n === 'number') exifBitDepth = n
                    }

                    enhancedResult.metadata = {
                        ...enhancedResult.metadata,
                        ...(exifDpi != null ? { dpi: exifDpi } : {}),
                        dateTaken: exifData.DateTimeOriginal || exifData.DateTime || result.metadata?.dateTaken,
                        camera: exifInfo.make && exifInfo.model ? `${exifInfo.make} ${exifInfo.model}` : undefined,
                        location: gpsInfo.latitude && gpsInfo.longitude ?
                            `${gpsInfo.latitude.toFixed(6)}, ${gpsInfo.longitude.toFixed(6)}` : undefined,
                        exif: exifInfo,
                        gps: gpsInfo
                    }

                    if (exifBitDepth != null) {
                        enhancedResult.metadata.technical = {
                            ...enhancedResult.metadata.technical,
                            bitDepth: exifBitDepth
                        }
                    }

                    resolve(enhancedResult)
                } catch (error) {
                    console.error('Error extracting EXIF data:', error)
                    resolve(result)
                }
            })
        })
    }

    const convertDMSToDD = (dms: number[], ref: string): number => {
        if (!dms || dms.length !== 3) return 0

        const degrees = dms[0]
        const minutes = dms[1]
        const seconds = dms[2]

        let dd = degrees + minutes / 60 + seconds / 3600

        if (ref === 'S' || ref === 'W') {
            dd = dd * -1
        }

        return dd
    }

    const getLocationAddress = async (latitude: number, longitude: number): Promise<string> => {
        try {
            // Use free Nominatim API for reverse geocoding
            const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=18&addressdetails=1`)
            const data = await response.json()

            if (data && data.display_name) {
                return data.display_name
            }

            return ''
        } catch (error) {
            return 'unavailable'
        }
    }

    const handleFiles = async (files: FileList) => {
        if (files.length === 0) return

        setIsLoading(true)

        try {
            const newResults = await Promise.all(
                Array.from(files).map(processFile)
            )

            setImageResults(prev => [...newResults, ...prev])
            // Collapse newly added cards by default
            setExpandedCards(prev => {
                const updated = { ...prev }
                newResults.forEach(r => {
                    if (updated[r.id] === undefined) updated[r.id] = false
                })
                return updated
            })

            // Scroll to results
            setTimeout(() => {
                document.getElementById('results-area')?.scrollIntoView({ behavior: 'smooth' })
            }, 100)
        } catch (error) {
            console.error('Error processing files:', error)
        } finally {
            setIsLoading(false)
        }
    }

    const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            handleFiles(e.target.files)
            e.target.value = '' // Allow re-selecting same files
        }
    }

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault()
        e.stopPropagation()

        if (dropzoneRef.current) {
            dropzoneRef.current.classList.remove('dropzone-active')
        }

        if (e.dataTransfer.files.length > 0) {
            handleFiles(e.dataTransfer.files)
        }
    }

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault()
        e.stopPropagation()

        if (dropzoneRef.current) {
            dropzoneRef.current.classList.add('dropzone-active')
        }
    }

    const handleDragLeave = (e: React.DragEvent) => {
        e.preventDefault()
        e.stopPropagation()

        if (dropzoneRef.current) {
            dropzoneRef.current.classList.remove('dropzone-active')
        }
    }

    const removeImage = (id: string) => {
        setImageResults(prev => {
            const imageToRemove = prev.find(result => result.id === id)
            if (imageToRemove) {
                // Clean up the object URL to prevent memory leaks
                URL.revokeObjectURL(imageToRemove.objectUrl)
            }
            return prev.filter(result => result.id !== id)
        })
    }

    const clearAllResults = () => {
        setImageResults(prev => {
            // Clean up all object URLs to prevent memory leaks
            prev.forEach(result => URL.revokeObjectURL(result.objectUrl))
            return []
        })
    }

    const sortResults = (results: ImageResult[]): ImageResult[] => {
        if (sortField === 'none' || currentSort === 'none') {
            return results
        }

        const sorted = [...results].sort((a, b) => {
            let aValue: any, bValue: any

            switch (sortField) {
                case 'size':
                    aValue = a.size
                    bValue = b.size
                    break
                case 'width':
                    aValue = a.width
                    bValue = b.width
                    break
                case 'height':
                    aValue = a.height
                    bValue = b.height
                    break
                case 'name':
                    aValue = a.name.toLowerCase()
                    bValue = b.name.toLowerCase()
                    break
                case 'date':
                    aValue = a.lastModified
                    bValue = b.lastModified
                    break
                default:
                    return 0
            }

            if (currentSort === 'asc') {
                return aValue < bValue ? -1 : aValue > bValue ? 1 : 0
            } else {
                return aValue > bValue ? -1 : aValue < bValue ? 1 : 0
            }
        })

        return sorted
    }

    const handleSort = (field: 'none' | 'size' | 'width' | 'height' | 'name' | 'date') => {
        setSortField(field)
        if (currentSort === 'none' && field !== 'none') {
            setCurrentSort('desc')
        }
        setShowSortDropdown(false)
    }

    const toggleSortOrder = () => {
        if (currentSort === 'none') {
            setCurrentSort('desc')
            if (sortField === 'none') setSortField('size')
        } else if (currentSort === 'desc') {
            setCurrentSort('asc')
        } else {
            setCurrentSort('none')
        }
    }

    const exportToCSV = () => {
        const headers = [
            'File Name', 'Size', 'Width', 'Height', 'Type', 'Date Modified',
            'Camera', 'Lens', 'Aperture', 'Shutter Speed', 'ISO', 'Focal Length',
            'Location', 'DPI', 'Date Taken', 'Color Space', 'Compression', 'Aspect Ratio'
        ]
        const rows = imageResults.map(result => [
            result.name,
            formatFileSize(result.size),
            result.width.toString(),
            result.height.toString(),
            result.type,
            formatDate(result.lastModified),
            result.metadata?.exif?.make && result.metadata?.exif?.model ?
                `${result.metadata.exif.make} ${result.metadata.exif.model}` : '',
            result.metadata?.exif?.lens || '',
            result.metadata?.exif?.aperture || '',
            result.metadata?.exif?.shutterSpeed || '',
            result.metadata?.exif?.iso?.toString() || '',
            result.metadata?.exif?.focalLength || '',
            result.metadata?.location || '',
            result.metadata?.dpi?.toString() || '',
            result.metadata?.dateTaken || '',
            result.metadata?.technical?.colorSpace || '',
            result.metadata?.technical?.compression || '',
            result.metadata?.technical?.aspectRatio || ''
        ])

        const csvContent = [headers, ...rows]
            .map(row => row.map(cell => `"${cell}"`).join(','))
            .join('\n')

        const blob = new Blob([csvContent], { type: 'text/csv' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = 'image-analysis-results.csv'
        a.click()
        URL.revokeObjectURL(url)
    }

    const exportToJSON = () => {
        const exportData = imageResults.map(result => ({
            name: result.name,
            size: result.size,
            width: result.width,
            height: result.height,
            type: result.type,
            lastModified: result.lastModified,
            metadata: result.metadata
        }))

        const jsonContent = JSON.stringify(exportData, null, 2)
        const blob = new Blob([jsonContent], { type: 'application/json' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = 'image-analysis-results.json'
        a.click()
        URL.revokeObjectURL(url)
    }


    const openImageModal = (url: string, name: string) => {
        setModalImage({ url, name })
    }

    const closeImageModal = () => {
        setModalImage(null)
    }

    const toggleCardExpand = (id: string) => {
        setExpandedCards(prev => ({ ...prev, [id]: !(prev[id] ?? false) }))
    }

    // Close image modal on Escape
    useEffect(() => {
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                closeImageModal()
            }
        }
        if (modalImage) {
            window.addEventListener('keydown', onKeyDown)
        }
        return () => window.removeEventListener('keydown', onKeyDown)
    }, [modalImage])

    const sortedResults = sortResults(imageResults)

    // Field reference data used by the "Field Reference" section
    const fieldReference: { category: string; items: { field: string; keyPath: string; description: string }[] }[] = [
        {
            category: fieldReferenceT('categories.basic'),
            items: [
                { field: fieldReferenceT('fields.fileName'), keyPath: 'name', description: fieldReferenceT('fields.fileNameDesc') },
                { field: fieldReferenceT('fields.fileType'), keyPath: 'type', description: fieldReferenceT('fields.fileTypeDesc') },
                { field: fieldReferenceT('fields.fileSize'), keyPath: 'size', description: fieldReferenceT('fields.fileSizeDesc') },
                { field: fieldReferenceT('fields.width'), keyPath: 'width', description: fieldReferenceT('fields.widthDesc') },
                { field: fieldReferenceT('fields.height'), keyPath: 'height', description: fieldReferenceT('fields.heightDesc') },
                { field: fieldReferenceT('fields.megapixels'), keyPath: '(width × height) / 1,000,000', description: fieldReferenceT('fields.megapixelsDesc') },
                { field: fieldReferenceT('fields.lastModified'), keyPath: 'lastModified', description: fieldReferenceT('fields.lastModifiedDesc') },
                { field: fieldReferenceT('fields.dateTaken'), keyPath: 'metadata.dateTaken', description: fieldReferenceT('fields.dateTakenDesc') }
            ]
        },
        {
            category: fieldReferenceT('categories.technical'),
            items: [
                { field: fieldReferenceT('fields.aspectRatio'), keyPath: 'metadata.technical.aspectRatio', description: fieldReferenceT('fields.aspectRatioDesc') },
                { field: fieldReferenceT('fields.colorSpace'), keyPath: 'metadata.exif.colorSpaceName or metadata.technical.colorSpace', description: fieldReferenceT('fields.colorSpaceDesc') },
                { field: fieldReferenceT('fields.bitDepth'), keyPath: 'metadata.technical.bitDepth', description: fieldReferenceT('fields.bitDepthDesc') },
                { field: fieldReferenceT('fields.compression'), keyPath: 'metadata.technical.compression', description: fieldReferenceT('fields.compressionDesc') },
                { field: fieldReferenceT('fields.hasAlphaChannel'), keyPath: 'metadata.technical.hasAlphaChannel', description: fieldReferenceT('fields.hasAlphaChannelDesc') },
                { field: fieldReferenceT('fields.hasTransparency'), keyPath: 'metadata.technical.hasTransparency', description: fieldReferenceT('fields.hasTransparencyDesc') },
                { field: fieldReferenceT('fields.animated'), keyPath: 'metadata.technical.isAnimated', description: fieldReferenceT('fields.animatedDesc') },
                { field: fieldReferenceT('fields.frameCount'), keyPath: 'metadata.technical.frameCount', description: fieldReferenceT('fields.frameCountDesc') },
                { field: fieldReferenceT('fields.duration'), keyPath: 'metadata.technical.duration', description: fieldReferenceT('fields.durationDesc') },
                { field: fieldReferenceT('fields.dpi'), keyPath: 'metadata.dpi', description: fieldReferenceT('fields.dpiDesc') },
                { field: fieldReferenceT('fields.xyResolution'), keyPath: 'metadata.exif.xResolution / metadata.exif.yResolution + resolutionUnit', description: fieldReferenceT('fields.xyResolutionDesc') },
                { field: fieldReferenceT('fields.pixelDensity'), keyPath: 'metadata.technical.pixelDensity', description: fieldReferenceT('fields.pixelDensityDesc') },
                { field: fieldReferenceT('fields.totalPixels'), keyPath: 'metadata.technical.fileSizePixels', description: fieldReferenceT('fields.totalPixelsDesc') },
                { field: fieldReferenceT('fields.imageMegapixels'), keyPath: 'metadata.technical.fileSizeMegapixels', description: fieldReferenceT('fields.imageMegapixelsDesc') },
                { field: fieldReferenceT('fields.averageColor'), keyPath: 'metadata.averageColor', description: fieldReferenceT('fields.averageColorDesc') }
            ]
        },
        {
            category: fieldReferenceT('categories.exifCamera'),
            items: [
                { field: fieldReferenceT('fields.cameraMake'), keyPath: 'metadata.exif.make', description: fieldReferenceT('fields.cameraMakeDesc') },
                { field: fieldReferenceT('fields.cameraModel'), keyPath: 'metadata.exif.model', description: fieldReferenceT('fields.cameraModelDesc') },
                { field: fieldReferenceT('fields.lens'), keyPath: 'metadata.exif.lens', description: fieldReferenceT('fields.lensDesc') },
                { field: fieldReferenceT('fields.aperture'), keyPath: 'metadata.exif.aperture', description: fieldReferenceT('fields.apertureDesc') },
                { field: fieldReferenceT('fields.exposureTime'), keyPath: 'metadata.exif.exposureTime', description: fieldReferenceT('fields.exposureTimeDesc') },
                { field: fieldReferenceT('fields.shutterSpeed'), keyPath: 'metadata.exif.shutterSpeed', description: fieldReferenceT('fields.shutterSpeedDesc') },
                { field: fieldReferenceT('fields.iso'), keyPath: 'metadata.exif.iso', description: fieldReferenceT('fields.isoDesc') },
                { field: fieldReferenceT('fields.focalLength'), keyPath: 'metadata.exif.focalLength', description: fieldReferenceT('fields.focalLengthDesc') },
                { field: fieldReferenceT('fields.flashFired'), keyPath: 'metadata.exif.flash', description: fieldReferenceT('fields.flashFiredDesc') },
                { field: fieldReferenceT('fields.flashDescription'), keyPath: 'metadata.exif.flashDescription', description: fieldReferenceT('fields.flashDescriptionDesc') },
                { field: fieldReferenceT('fields.whiteBalance'), keyPath: 'metadata.exif.whiteBalance', description: fieldReferenceT('fields.whiteBalanceDesc') },
                { field: fieldReferenceT('fields.exposureMode'), keyPath: 'metadata.exif.exposureMode', description: fieldReferenceT('fields.exposureModeDesc') },
                { field: fieldReferenceT('fields.exposureProgram'), keyPath: 'metadata.exif.exposureProgram', description: fieldReferenceT('fields.exposureProgramDesc') },
                { field: fieldReferenceT('fields.meteringMode'), keyPath: 'metadata.exif.meteringMode', description: fieldReferenceT('fields.meteringModeDesc') },
                { field: fieldReferenceT('fields.orientation'), keyPath: 'metadata.exif.orientation', description: fieldReferenceT('fields.orientationDesc') },
                { field: fieldReferenceT('fields.software'), keyPath: 'metadata.exif.software', description: fieldReferenceT('fields.softwareDesc') },
                { field: fieldReferenceT('fields.artist'), keyPath: 'metadata.exif.artist', description: fieldReferenceT('fields.artistDesc') },
                { field: fieldReferenceT('fields.creator'), keyPath: 'metadata.exif.creator', description: fieldReferenceT('fields.creatorDesc') },
                { field: fieldReferenceT('fields.copyright'), keyPath: 'metadata.exif.copyright', description: fieldReferenceT('fields.copyrightDesc') },
                { field: fieldReferenceT('fields.description'), keyPath: 'metadata.exif.description', description: fieldReferenceT('fields.descriptionDesc') },
                { field: fieldReferenceT('fields.digitalSourceFileType'), keyPath: 'metadata.exif.digitalSourceFileType', description: fieldReferenceT('fields.digitalSourceFileTypeDesc') },
                { field: fieldReferenceT('fields.digitalSourceType'), keyPath: 'metadata.exif.digitalSourceType', description: fieldReferenceT('fields.digitalSourceTypeDesc') },
                { field: fieldReferenceT('fields.credit'), keyPath: 'metadata.exif.credit', description: fieldReferenceT('fields.creditDesc') },
                { field: fieldReferenceT('fields.colorSpaceExif'), keyPath: 'metadata.exif.colorSpaceName', description: fieldReferenceT('fields.colorSpaceExifDesc') },
                { field: fieldReferenceT('fields.colorProfile'), keyPath: 'metadata.exif.colorProfile', description: fieldReferenceT('fields.colorProfileDesc') },
                { field: fieldReferenceT('fields.xResolution'), keyPath: 'metadata.exif.xResolution', description: fieldReferenceT('fields.xResolutionDesc') },
                { field: fieldReferenceT('fields.yResolution'), keyPath: 'metadata.exif.yResolution', description: fieldReferenceT('fields.yResolutionDesc') },
                { field: fieldReferenceT('fields.resolutionUnit'), keyPath: 'metadata.exif.resolutionUnit', description: fieldReferenceT('fields.resolutionUnitDesc') }
            ]
        },
        {
            category: fieldReferenceT('categories.additionalExif'),
            items: [
                { field: fieldReferenceT('fields.exposureBias'), keyPath: 'metadata.exif.exposureBias', description: fieldReferenceT('fields.exposureBiasDesc') },
                { field: fieldReferenceT('fields.brightnessValue'), keyPath: 'metadata.exif.brightnessValue', description: fieldReferenceT('fields.brightnessValueDesc') },
                { field: fieldReferenceT('fields.focalLength35mm'), keyPath: 'metadata.exif.focalLength35mm', description: fieldReferenceT('fields.focalLength35mmDesc') },
                { field: fieldReferenceT('fields.focalPlaneXResolution'), keyPath: 'metadata.exif.focalPlaneXResolution', description: fieldReferenceT('fields.focalPlaneXResolutionDesc') },
                { field: fieldReferenceT('fields.focalPlaneYResolution'), keyPath: 'metadata.exif.focalPlaneYResolution', description: fieldReferenceT('fields.focalPlaneYResolutionDesc') },
                { field: fieldReferenceT('fields.focalPlaneResolutionUnit'), keyPath: 'metadata.exif.focalPlaneResolutionUnit', description: fieldReferenceT('fields.focalPlaneResolutionUnitDesc') },
                { field: fieldReferenceT('fields.lightSource'), keyPath: 'metadata.exif.lightSource', description: fieldReferenceT('fields.lightSourceDesc') },
                { field: fieldReferenceT('fields.contrast'), keyPath: 'metadata.exif.contrast', description: fieldReferenceT('fields.contrastDesc') },
                { field: fieldReferenceT('fields.saturation'), keyPath: 'metadata.exif.saturation', description: fieldReferenceT('fields.saturationDesc') },
                { field: fieldReferenceT('fields.sharpness'), keyPath: 'metadata.exif.sharpness', description: fieldReferenceT('fields.sharpnessDesc') },
                { field: fieldReferenceT('fields.fileSource'), keyPath: 'metadata.exif.fileSource', description: fieldReferenceT('fields.fileSourceDesc') },
                { field: fieldReferenceT('fields.sceneType'), keyPath: 'metadata.exif.sceneType', description: fieldReferenceT('fields.sceneTypeDesc') },
                { field: fieldReferenceT('fields.sceneCaptureType'), keyPath: 'metadata.exif.sceneCaptureType', description: fieldReferenceT('fields.sceneCaptureTypeDesc') },
                { field: fieldReferenceT('fields.digitalZoomRatio'), keyPath: 'metadata.exif.digitalZoomRatio', description: fieldReferenceT('fields.digitalZoomRatioDesc') }
            ]
        },
        {
            category: fieldReferenceT('categories.gps'),
            items: [
                { field: fieldReferenceT('fields.latitude'), keyPath: 'metadata.gps.latitude', description: fieldReferenceT('fields.latitudeDesc') },
                { field: fieldReferenceT('fields.longitude'), keyPath: 'metadata.gps.longitude', description: fieldReferenceT('fields.longitudeDesc') },
                { field: fieldReferenceT('fields.altitude'), keyPath: 'metadata.gps.altitude', description: fieldReferenceT('fields.altitudeDesc') },
                { field: fieldReferenceT('fields.timestamp'), keyPath: 'metadata.gps.timestamp', description: fieldReferenceT('fields.timestampDesc') },
                { field: fieldReferenceT('fields.address'), keyPath: 'metadata.gps.address', description: fieldReferenceT('fields.addressDesc') }
            ]
        },
        {
            category: fieldReferenceT('categories.colors'),
            items: [
                { field: fieldReferenceT('fields.dominantColors'), keyPath: 'metadata.colors[]', description: fieldReferenceT('fields.dominantColorsDesc') },
                { field: fieldReferenceT('fields.averageColor'), keyPath: 'metadata.averageColor', description: fieldReferenceT('fields.averageColorDesc') }
            ]
        }
    ]

    return (
        <div className="flex flex-col min-h-screen bg-gray-50">
            {/* Main Content */}
            <main className="flex-grow">
                <div className="container mx-auto p-4 md:p-8 max-w-7xl">
                    {/* Hero Section */}
                    <section className="text-center py-12" id="about">
                        <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-gray-900 tracking-tight">
                            {t('hero.title')}
                        </h1>
                        <p className="mt-4 text-base sm:text-lg text-gray-600 max-w-2xl mx-auto">
                            {t('hero.description')}
                        </p>

                        {/* Upload Area */}
                        <div className="mt-8 max-w-2xl mx-auto">
                            <div
                                ref={dropzoneRef}
                                className="relative block w-full rounded-lg border-2 border-dashed border-gray-300 p-8 md:p-12 text-center hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors duration-300 cursor-pointer"
                                onDrop={handleDrop}
                                onDragOver={handleDragOver}
                                onDragLeave={handleDragLeave}
                                onClick={() => fileInputRef.current?.click()}
                            >
                                <div className="flex flex-col items-center">
                                    <Upload className="w-12 h-12 text-gray-400 mb-4" />
                                    <span className="block text-sm font-semibold text-gray-900 mb-2">
                                        {t('upload.dropText')}
                                    </span>
                                    <span className="text-xs text-gray-500 mb-3">{t('upload.or')}</span>
                                    <button
                                        type="button"
                                        className="cursor-pointer rounded-md bg-white font-medium text-blue-600 hover:text-blue-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-blue-500 focus-within:ring-offset-2 px-4 py-2 border border-blue-600 hover:bg-blue-50 transition-colors"
                                    >
                                        {t('upload.browseFiles')}
                                    </button>
                                    <span className="text-xs text-gray-500 mt-2">{t('upload.pasteHint')}</span>
                                    <p className="text-xs text-gray-500 mt-3">
                                        {t('upload.supportedFormats')}
                                    </p>
                                </div>
                            </div>
                            <input
                                ref={fileInputRef}
                                type="file"
                                className="hidden"
                                multiple
                                accept="image/*,.svg,.gif,.jpeg,.jpg,.png,.webp,.tiff,.bmp,.heic,.heif,.avif,.ico,.psd,.raw,.cr2,.nef,.arw,.orf,.rw2,.pef,.srw"
                                onChange={handleFileInput}
                            />
                        </div>
                    </section>


                    {/* Results Section */}
                    {imageResults.length > 0 && (
                        <section id="results-area" className="my-8">
                            {/* Sort and Export Controls */}
                            <div className="relative z-40 flex items-center justify-between mb-4 bg-white py-4 rounded-lg shadow-sm">
                                <div className="flex items-center gap-3">
                                    <div className="relative" ref={sortDropdownRef}>
                                        <button
                                            onClick={() => setShowSortDropdown(!showSortDropdown)}
                                            className="flex items-center gap-2 px-3 py-2 text-sm bg-white border rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        >
                                            <SortAsc className="w-4 h-4 text-gray-500" />
                                            <span>
                                                {t('results.sortBy')}: {t(`results.sort.${sortField}` as any)}
                                                {currentSort !== 'none' && ` (${t(`results.sort.${currentSort}` as any)})`}
                                            </span>
                                        </button>

                                        {showSortDropdown && (
                                            <div className="absolute mt-1 w-48 bg-white border rounded-md shadow-lg z-50">
                                                <div className="py-1 text-sm">
                                                    {(['none', 'size', 'width', 'height', 'name', 'date'] as const).map((value) => (
                                                        <button
                                                            key={value}
                                                            onClick={() => handleSort(value)}
                                                            className={`w-full text-left px-3 py-2 hover:bg-gray-100 ${sortField === value ? 'bg-blue-50 text-blue-600' : ''}`}
                                                        >
                                                            {t(`results.sort.${value}` as any)}
                                                        </button>
                                                    ))}
                                                </div>
                                                <div className="border-t px-3 py-2">
                                                    <div className="flex items-center justify-between">
                                                        <span className="text-xs text-gray-500">{t('results.sort.order')}</span>
                                                        <div className="flex gap-1">
                                                            <button
                                                                onClick={toggleSortOrder}
                                                                className={`px-2 py-1 text-xs border rounded hover:bg-gray-50 ${currentSort === 'asc' ? 'bg-blue-50 text-blue-600 border-blue-300' : ''}`}
                                                            >
                                                                {t('results.sort.asc')}
                                                            </button>
                                                            <button
                                                                onClick={toggleSortOrder}
                                                                className={`px-2 py-1 text-xs border rounded hover:bg-gray-50 ${currentSort === 'desc' ? 'bg-blue-50 text-blue-600 border-blue-300' : ''}`}
                                                            >
                                                                {t('results.sort.desc')}
                                                            </button>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <div className="flex gap-2">
                                    <button
                                        onClick={exportToJSON}
                                        className="flex items-center gap-2 px-3 py-2 text-sm bg-indigo-500 text-white rounded-md shadow-sm hover:bg-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                    >
                                        <Download className="w-4 h-4 hidden sm:inline" />
                                        <span className="hidden sm:inline">{t('results.exportJson')}</span>
                                        <span className="sm:hidden text-xs">{t('results.exportJsonShort')}</span>
                                    </button>
                                    <button
                                        onClick={exportToCSV}
                                        className="flex items-center gap-2 px-3 py-2 text-sm bg-green-500 text-white rounded-md shadow-sm hover:bg-green-600 focus:outline-none focus:ring-2 focus:ring-green-500"
                                    >
                                        <Download className="w-4 h-4 hidden sm:inline" />
                                        <span className="hidden sm:inline">{t('results.exportCsv')}</span>
                                        <span className="sm:hidden text-xs">{t('results.exportCsvShort')}</span>
                                    </button>
                                    <button
                                        onClick={clearAllResults}
                                        className="flex items-center gap-2 px-3 py-2 text-sm bg-red-500 text-white rounded-md shadow-sm hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-red-500"
                                    >
                                        <X className="w-4 h-4 hidden sm:inline" />
                                        <span className="hidden sm:inline">{t('results.clearAll')}</span>
                                        <span className="sm:hidden text-xs">{t('results.clearAllShort')}</span>
                                    </button>
                                </div>
                            </div>

                            {/* Loading State */}
                            {isLoading && (
                                <div className="flex flex-col items-center justify-center my-8">
                                    <div className="w-12 h-12 border-4 border-gray-200 border-t-blue-600 rounded-full animate-spin"></div>
                                    <p className="mt-4 text-gray-600">{t('results.processing')}</p>
                                </div>
                            )}

                            {/* Results Grid */}
                            <div className="space-y-6 overflow-x-auto">
                                {sortedResults.map((result) => {
                                    const isExpanded = expandedCards[result.id] ?? false
                                    return (
                                        <div
                                            key={result.id}
                                            className="relative bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow result-item min-w-[350px] sm:min-w-full"
                                        >
                                            {/* Expand/Collapse Button moved into the header row below */}

                                            <div className="flex sm:flex-row items-stretch">
                                                {/* Image Preview */}
                                                <div className={`w-1/3 bg-gray-50 border-r border-gray-200 relative min-w-[96px] sm:min-w-[120px] result-image`}>
                                                    {/* Remove Button */}
                                                    <button
                                                        onClick={() => removeImage(result.id)}
                                                        className="absolute top-2 left-2 sm:top-3 sm:left-3 w-6 h-6 sm:w-8 sm:h-8 bg-red-500 hover:bg-red-600 text-white rounded-full flex items-center justify-center shadow-lg hover:shadow-xl transition-all duration-300 z-20 remove-button"
                                                        title={t('results.removeImage')}
                                                    >
                                                        <X className="w-4 h-4" />
                                                    </button>

                                                    <div
                                                        className={`group absolute inset-4 sm:inset-6 bg-gray-100 rounded-lg overflow-hidden flex items-center justify-center cursor-zoom-in`}
                                                        onClick={() => openImageModal(result.objectUrl, result.name)}
                                                        title={t('results.clickToEnlarge')}
                                                        role="button"
                                                    >
                                                        {result.width > 0 && result.height > 0 ? (
                                                            <img
                                                                src={result.objectUrl}
                                                                alt={result.name}
                                                                className="max-w-full max-h-full object-contain select-none"
                                                            />
                                                        ) : (
                                                            <div className="text-gray-400 text-center">
                                                                <Upload className="w-12 h-12 mx-auto mb-2" />
                                                                <p className="text-sm">{t('results.previewUnavailable')}</p>
                                                            </div>
                                                        )}
                                                        {/* Hover overlay */}
                                                        <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/0 group-hover:bg-black/10 transition">
                                                            <Maximize2 className="w-6 h-6 text-white opacity-0 group-hover:opacity-100" />
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Image Details */}
                                                <div className="w-2/3 p-4 sm:p-4">
                                                    <div className="space-y-4">
                                                        {/* Basic Information */}
                                                        <div>
                                                            <div className="flex items-center justify-between rounded-md mb-2 px-2 py-1 border border-gray-200 bg-gray-50 hover:bg-gray-100 transition-colors group min-w-0">
                                                                <button
                                                                    id={`header-${result.id}`}
                                                                    type="button"
                                                                    onClick={() => toggleCardExpand(result.id)}
                                                                    className="flex-1 flex items-center gap-2 text-left -mx-2 -my-1 px-2 py-1 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded min-w-0"
                                                                    aria-expanded={isExpanded}
                                                                    aria-controls={`details-${result.id}`}
                                                                    title={isExpanded ? commonT('collapseDetails') : commonT('expandDetails')}
                                                                >
                                                                    <div className="flex items-center gap-2 min-w-0">
                                                                        <h4 className="text-xs sm:text-base font-semibold text-blue-600 transition-colors select-none truncate" title={result.name}>{result.name}</h4>
                                                                    </div>
                                                                </button>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => toggleCardExpand(result.id)}
                                                                    className="p-1.5 rounded-md border border-gray-200 bg-white text-gray-600 hover:bg-gray-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ml-2"
                                                                    aria-label={isExpanded ? commonT('collapseDetails') : commonT('expandDetails')}
                                                                    title={isExpanded ? commonT('collapse') : commonT('expand')}
                                                                    aria-controls={`details-${result.id}`}
                                                                    aria-expanded={isExpanded}
                                                                >
                                                                    <ChevronRight className={`w-4 h-4 transition-transform ${isExpanded ? 'rotate-90' : 'rotate-0'}`} />
                                                                </button>
                                                            </div>
                                                            <div className="grid grid-cols-1 gap-2">
                                                                <div className={detailRowGrid}>
                                                                    <span className="text-gray-600">{t('imageCard.fileSize')}</span>
                                                                    <span className="text-gray-900 font-medium">{formatFileSize(result.size)}</span>
                                                                </div>
                                                                <div className={detailRowGrid}>
                                                                    <span className="text-gray-600">{t('imageCard.fileType')}</span>
                                                                    <span className="text-gray-900 font-medium break-all">{result.type}</span>
                                                                </div>
                                                                <div className={detailRowGrid}>
                                                                    <span className="text-gray-600">{t('imageCard.dimensions')}</span>
                                                                    <span className="text-gray-900 font-medium">{result.width} × {result.height} pixels</span>
                                                                </div>
                                                                <div className={detailRowGrid}>
                                                                    <span className="text-gray-600">{t('imageCard.lastModified')}</span>
                                                                    <span className="text-gray-900 font-medium">{formatDate(result.lastModified)}</span>
                                                                </div>
                                                            </div>
                                                        </div>

                                                        {/* Technical Details */}
                                                        {isExpanded && (
                                                            <div>
                                                                <h4 className="font-semibold text-gray-900 mb-3 text-xs sm:text-sm">{t('imageCard.technicalDetails')}</h4>
                                                                <div id={`details-${result.id}`} className="grid grid-cols-1 gap-2">
                                                                    <div className={detailRowGrid}>
                                                                        <span className="text-gray-600">{fieldsT('width')}:</span>
                                                                        <span className="text-gray-900 font-medium">{result.width}px</span>
                                                                    </div>
                                                                    <div className={detailRowGrid}>
                                                                        <span className="text-gray-600">{fieldsT('height')}:</span>
                                                                        <span className="text-gray-900 font-medium">{result.height}px</span>
                                                                    </div>
                                                                    <div className={detailRowGrid}>
                                                                        <span className="text-gray-600">{fieldsT('megapixels')}:</span>
                                                                        <span className="text-gray-900 font-medium">{(result.width * result.height / 1000000).toFixed(2)} MP</span>
                                                                    </div>
                                                                    {hasValue(result.metadata?.technical?.aspectRatio) && (
                                                                        <div className={detailRowGrid}>
                                                                            <span className="text-gray-600">{fieldsT('aspectRatio')}:</span>
                                                                            <span className="text-gray-900 font-medium">{result.metadata?.technical?.aspectRatio}</span>
                                                                        </div>
                                                                    )}
                                                                    {hasValue(result.metadata?.dpi) && (
                                                                        <div className={detailRowGrid}>
                                                                            <span className="text-gray-600">{fieldsT('dpi')}:</span>
                                                                            <span className="text-gray-900 font-medium">{result.metadata?.dpi}</span>
                                                                        </div>
                                                                    )}
                                                                    {hasValue(result.metadata?.technical?.compression) && (
                                                                        <div className={detailRowGrid}>
                                                                            <span className="text-gray-600">{fieldsT('compression')}:</span>
                                                                            <span className="text-gray-900 font-medium">{result.metadata?.technical?.compression}</span>
                                                                        </div>
                                                                    )}
                                                                    {(hasValue(result.metadata?.exif?.colorSpaceName) || hasValue(result.metadata?.technical?.colorSpace)) && (
                                                                        <div className={detailRowGrid}>
                                                                            <span className="text-gray-600">{fieldsT('colorSpace')}:</span>
                                                                            <span className="text-gray-900 font-medium">{result.metadata?.exif?.colorSpaceName || result.metadata?.technical?.colorSpace}</span>
                                                                        </div>
                                                                    )}
                                                                    {result.metadata?.exif?.colorProfile && (
                                                                        <div className={detailRowGrid}>
                                                                            <span className="text-gray-600">{fieldsT('colorProfile')}:</span>
                                                                            <span className="text-gray-900 font-medium break-all">{result.metadata.exif.colorProfile}</span>
                                                                        </div>
                                                                    )}
                                                                    {(result.metadata?.exif?.xResolution || result.metadata?.exif?.yResolution) && (
                                                                        <div className={detailRowGrid}>
                                                                            <span className="text-gray-600">{fieldsT('xyResolution')}:</span>
                                                                            <span className="text-gray-900 font-medium">
                                                                                {result.metadata?.exif?.xResolution || '-'} / {result.metadata?.exif?.yResolution || '-'} {result.metadata?.exif?.resolutionUnit === 'cm' ? 'px/cm' : 'ppi'}
                                                                            </span>
                                                                        </div>
                                                                    )}
                                                                    {hasValue(result.metadata?.technical?.bitDepth) && (
                                                                        <div className={detailRowGrid}>
                                                                            <span className="text-gray-600">{fieldsT('bitDepth')}:</span>
                                                                            <span className="text-gray-900 font-medium">{result.metadata?.technical?.bitDepth}-bit</span>
                                                                        </div>
                                                                    )}
                                                                    {result.metadata?.technical?.hasAlphaChannel !== undefined && (
                                                                        <div className={detailRowGrid}>
                                                                            <span className="text-gray-600">{fieldsT('hasAlphaChannel')}:</span>
                                                                            <span className="text-gray-900 font-medium">{result.metadata?.technical?.hasAlphaChannel ? commonT('yes') : commonT('no')}</span>
                                                                        </div>
                                                                    )}
                                                                    {result.metadata?.technical?.hasTransparency !== undefined && (
                                                                        <div className={detailRowGrid}>
                                                                            <span className="text-gray-600">{fieldsT('hasTransparency')}:</span>
                                                                            <span className="text-gray-900 font-medium">{result.metadata?.technical?.hasTransparency ? commonT('yes') : commonT('no')}</span>
                                                                        </div>
                                                                    )}
                                                                    {/* Progressive intentionally removed: not reliably detectable in-browser */}
                                                                    {result.metadata?.technical?.isAnimated !== undefined && (
                                                                        <div className={detailRowGrid}>
                                                                            <span className="text-gray-600">{fieldsT('animated')}:</span>
                                                                            <span className="text-gray-900 font-medium">{result.metadata?.technical?.isAnimated ? commonT('yes') : commonT('no')}</span>
                                                                        </div>
                                                                    )}
                                                                    {hasValue(result.metadata?.technical?.frameCount) && (
                                                                        <div className={detailRowGrid}>
                                                                            <span className="text-gray-600">{fieldsT('frameCount')}:</span>
                                                                            <span className="text-gray-900 font-medium">{result.metadata?.technical?.frameCount}</span>
                                                                        </div>
                                                                    )}
                                                                    {hasValue(result.metadata?.technical?.duration) && (
                                                                        <div className={detailRowGrid}>
                                                                            <span className="text-gray-600">{fieldsT('duration')}:</span>
                                                                            <span className="text-gray-900 font-medium">{result.metadata?.technical?.duration}s</span>
                                                                        </div>
                                                                    )}
                                                                    {hasValue(result.metadata?.technical?.pixelDensity) && (
                                                                        <div className={detailRowGrid}>
                                                                            <span className="text-gray-600">{fieldsT('pixelDensity')}:</span>
                                                                            <span className="text-gray-900 font-medium">{result.metadata?.technical?.pixelDensity}</span>
                                                                        </div>
                                                                    )}
                                                                    <div className={detailRowGrid}>
                                                                        <span className="text-gray-600">{fieldsT('averageColor')}:</span>
                                                                        <div className="flex items-center gap-2">
                                                                            <div className="w-6 h-6 rounded border border-gray-300" style={{ backgroundColor: result.metadata?.averageColor || '#3B82F6' }} />
                                                                            <span className="text-gray-900 font-medium font-mono">{result.metadata?.averageColor || '#3B82F6'}</span>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        )}

                                                        {/* Camera Information */}
                                                        {isExpanded && result.metadata?.exif && (
                                                            <div>
                                                                <h4 className="font-semibold text-gray-900 mb-3 text-xs sm:text-sm">{t('imageCard.cameraInfo')}</h4>
                                                                <div className="grid grid-cols-1 gap-2">
                                                                    {result.metadata.exif.make && result.metadata.exif.model && (
                                                                        <div className={detailRowGrid}>
                                                                            <span className="text-gray-600">{t('imageCard.cameraLabel')}:</span>
                                                                            <span className="text-gray-900 font-medium">{result.metadata.exif.make} {result.metadata.exif.model}</span>
                                                                        </div>
                                                                    )}
                                                                    {result.metadata.exif.lens && (
                                                                        <div className={detailRowGrid}>
                                                                            <span className="text-gray-600">{fieldsT('lens')}:</span>
                                                                            <span className="text-gray-900 font-medium">{result.metadata.exif.lens}</span>
                                                                        </div>
                                                                    )}
                                                                    {result.metadata.exif.aperture && (
                                                                        <div className={detailRowGrid}>
                                                                            <span className="text-gray-600">{fieldsT('aperture')}:</span>
                                                                            <span className="text-gray-900 font-medium">{result.metadata.exif.aperture}</span>
                                                                        </div>
                                                                    )}
                                                                    {result.metadata.exif.exposureTime && (
                                                                        <div className={detailRowGrid}>
                                                                            <span className="text-gray-600">{fieldsT('exposureTime')}:</span>
                                                                            <span className="text-gray-900 font-medium">{result.metadata.exif.exposureTime}</span>
                                                                        </div>
                                                                    )}
                                                                    {result.metadata.exif.shutterSpeed && (
                                                                        <div className={detailRowGrid}>
                                                                            <span className="text-gray-600">{fieldsT('shutterSpeed')}:</span>
                                                                            <span className="text-gray-900 font-medium">{result.metadata.exif.shutterSpeed}</span>
                                                                        </div>
                                                                    )}
                                                                    {result.metadata.exif.iso && (
                                                                        <div className={detailRowGrid}>
                                                                            <span className="text-gray-600">{fieldsT('iso')}:</span>
                                                                            <span className="text-gray-900 font-medium">ISO {result.metadata.exif.iso}</span>
                                                                        </div>
                                                                    )}
                                                                    {result.metadata.exif.focalLength && (
                                                                        <div className={detailRowGrid}>
                                                                            <span className="text-gray-600">{fieldsT('focalLength')}:</span>
                                                                            <span className="text-gray-900 font-medium">{result.metadata.exif.focalLength}</span>
                                                                        </div>
                                                                    )}
                                                                    {result.metadata.exif.flash !== undefined && (
                                                                        <div className={detailRowGrid}>
                                                                            <span className="text-gray-600">{fieldsT('flashFired')}:</span>
                                                                            <span className="text-gray-900 font-medium">{result.metadata.exif.flash ? commonT('yes') : commonT('no')}</span>
                                                                        </div>
                                                                    )}
                                                                    {result.metadata.exif.whiteBalance && (
                                                                        <div className={detailRowGrid}>
                                                                            <span className="text-gray-600">{fieldsT('whiteBalance')}:</span>
                                                                            <span className="text-gray-900 font-medium">{result.metadata.exif.whiteBalance}</span>
                                                                        </div>
                                                                    )}
                                                                    {hasValue(result.metadata.exif.orientation) && (
                                                                        <div className={detailRowGrid}>
                                                                            <span className="text-gray-600">{fieldsT('orientation')}:</span>
                                                                            <span className="text-gray-900 font-medium">{result.metadata.exif.orientation}</span>
                                                                        </div>
                                                                    )}
                                                                    {result.metadata.exif.exposureProgram && (
                                                                        <div className={detailRowGrid}>
                                                                            <span className="text-gray-600">{fieldsT('exposureProgram')}:</span>
                                                                            <span className="text-gray-900 font-medium">{result.metadata.exif.exposureProgram}</span>
                                                                        </div>
                                                                    )}
                                                                    {result.metadata.exif.meteringMode && (
                                                                        <div className={detailRowGrid}>
                                                                            <span className="text-gray-600">{fieldsT('meteringMode')}:</span>
                                                                            <span className="text-gray-900 font-medium">{result.metadata.exif.meteringMode}</span>
                                                                        </div>
                                                                    )}
                                                                    {result.metadata.exif.maxAperture && (
                                                                        <div className={detailRowGrid}>
                                                                            <span className="text-gray-600">{t('imageCard.maxApertureLabel')}:</span>
                                                                            <span className="text-gray-900 font-medium">{result.metadata.exif.maxAperture}</span>
                                                                        </div>
                                                                    )}
                                                                    {result.metadata.exif.flashDescription && (
                                                                        <div className={detailRowGrid}>
                                                                            <span className="text-gray-600">{fieldsT('flashDescription')}:</span>
                                                                            <span className="text-gray-900 font-medium">{result.metadata.exif.flashDescription}</span>
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        )}

                                                        {/* GPS Information */}
                                                        {isExpanded && result.metadata?.gps && (
                                                            hasValue(result.metadata.gps.latitude) ||
                                                            hasValue(result.metadata.gps.longitude) ||
                                                            hasValue(result.metadata.gps.altitude) ||
                                                            hasValue(result.metadata.gps.timestamp) ||
                                                            hasValue(result.metadata.gps.address)
                                                        ) && (
                                                                <div>
                                                                    <h4 className="font-semibold text-gray-900 mb-3 text-xs sm:text-sm">{t('imageCard.gpsInfo')}</h4>
                                                                    <div className="grid grid-cols-1 gap-2">
                                                                        {typeof result.metadata.gps.latitude === 'number' && (
                                                                            <div className={detailRowGrid}>
                                                                                <span className="text-gray-600">{fieldsT('latitude')}:</span>
                                                                                <span className="text-gray-900 font-medium">{result.metadata.gps.latitude.toFixed(6)}°</span>
                                                                            </div>
                                                                        )}
                                                                        {typeof result.metadata.gps.longitude === 'number' && (
                                                                            <div className={detailRowGrid}>
                                                                                <span className="text-gray-600">{fieldsT('longitude')}:</span>
                                                                                <span className="text-gray-900 font-medium">{result.metadata.gps.longitude.toFixed(6)}°</span>
                                                                            </div>
                                                                        )}
                                                                        {hasValue(result.metadata.gps.altitude) && (
                                                                            <div className={detailRowGrid}>
                                                                                <span className="text-gray-600">{fieldsT('altitude')}:</span>
                                                                                <span className="text-gray-900 font-medium">{result.metadata.gps.altitude}m</span>
                                                                            </div>
                                                                        )}
                                                                        {hasValue(result.metadata.gps.timestamp) && (
                                                                            <div className={detailRowGrid}>
                                                                                <span className="text-gray-600">{t('imageCard.gpsTimeLabel')}:</span>
                                                                                <span className="text-gray-900 font-medium">{result.metadata.gps.timestamp}</span>
                                                                            </div>
                                                                        )}
                                                                        {hasValue(result.metadata.gps.address) && (
                                                                            <div className={detailRowGrid}>
                                                                                <span className="text-gray-600">{t('imageCard.gpsLocationLabel')}:</span>
                                                                                <span className="text-gray-900 font-medium break-words">{result.metadata.gps.address}</span>
                                                                            </div>
                                                                        )}
                                                                    </div>
                                                                </div>
                                                            )}

                                                        {/* Date Taken */}
                                                        {isExpanded && (
                                                            result.metadata?.dateTaken ||
                                                            result.metadata?.exif?.software ||
                                                            result.metadata?.exif?.creator ||
                                                            result.metadata?.exif?.copyright ||
                                                            result.metadata?.exif?.description ||
                                                            result.metadata?.exif?.digitalSourceFileType ||
                                                            result.metadata?.exif?.digitalSourceType ||
                                                            result.metadata?.exif?.credit
                                                        ) && (
                                                                <div>
                                                                    <h4 className="font-semibold text-gray-900 mb-3 text-xs sm:text-sm">{t('imageCard.dateInformation')}</h4>
                                                                    {result.metadata?.dateTaken && (
                                                                        <div className={detailRowGrid}>
                                                                            <span className="text-gray-600">{t('imageCard.dateTaken')}</span>
                                                                            <span className="text-gray-900 font-medium">{result.metadata.dateTaken}</span>
                                                                        </div>
                                                                    )}
                                                                    {result.metadata?.exif?.software && (
                                                                        <div className={detailRowGrid}>
                                                                            <span className="text-gray-600">{fieldsT('software')}:</span>
                                                                            <span className="text-gray-900 font-medium">{result.metadata.exif.software}</span>
                                                                        </div>
                                                                    )}
                                                                    {result.metadata?.exif?.creator && (
                                                                        <div className={detailRowGrid}>
                                                                            <span className="text-gray-600">{fieldsT('creator')}:</span>
                                                                            <span className="text-gray-900 font-medium">{result.metadata.exif.creator}</span>
                                                                        </div>
                                                                    )}
                                                                    {result.metadata?.exif?.copyright && (
                                                                        <div className={detailRowGrid}>
                                                                            <span className="text-gray-600">{fieldsT('copyright')}:</span>
                                                                            <span className="text-gray-900 font-medium">{result.metadata.exif.copyright}</span>
                                                                        </div>
                                                                    )}
                                                                    {result.metadata?.exif?.digitalSourceFileType && (
                                                                        <div className={detailRowGrid}>
                                                                            <span className="text-gray-600">{fieldsT('digitalSourceFileType')}:</span>
                                                                            <span className="text-gray-900 font-medium">{result.metadata.exif.digitalSourceFileType}</span>
                                                                        </div>
                                                                    )}
                                                                    {result.metadata?.exif?.digitalSourceType && (
                                                                        <div className={detailRowGrid}>
                                                                            <span className="text-gray-600">{fieldsT('digitalSourceType')}:</span>
                                                                            <span className="text-gray-900 font-medium">{result.metadata.exif.digitalSourceType}</span>
                                                                        </div>
                                                                    )}
                                                                    {result.metadata?.exif?.credit && (
                                                                        <div className={detailRowGrid}>
                                                                            <span className="text-gray-600">{fieldsT('credit')}:</span>
                                                                            <span className="text-gray-900 font-medium">{result.metadata.exif.credit}</span>
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            )}


                                                        {/* Color Palette */}
                                                        {isExpanded && result.metadata?.colors && result.metadata.colors.length > 0 && (
                                                            <div>
                                                                <h4 className="font-semibold text-gray-900 mb-3 text-xs sm:text-sm">{t('imageCard.colorsPalette')}</h4>
                                                                <div className="flex gap-2 flex-wrap">
                                                                    {result.metadata.colors.map((color, index) => (
                                                                        <div
                                                                            key={index}
                                                                            className="w-8 h-8 rounded border border-gray-300"
                                                                            style={{ backgroundColor: color }}
                                                                            title={color}
                                                                        />
                                                                    ))}
                                                                </div>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    )
                                })}
                            </div>
                        </section>
                    )}

                    {/* Feature Categories Overview */}
                    <section id="overview" className="py-12">
                        <div className="max-w-6xl mx-auto">
                            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 text-center">{t('categories.title')}</h2>
                            <p className="mt-3 text-gray-600 text-center max-w-3xl mx-auto">
                                {t('categories.description')}
                            </p>
                            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                <div className="p-5 bg-white rounded-lg border border-gray-200 shadow-sm">
                                    <h3 className="font-semibold text-gray-900 mb-2">{t('categories.dimensionsSize')}</h3>
                                    <ul className="list-disc list-inside text-sm text-gray-700 space-y-1">
                                        {t('categories.dimensionsSizeDesc').split('\n').map((line, idx) => (
                                            <li key={idx}>{line}</li>
                                        ))}
                                    </ul>
                                </div>
                                <div className="p-5 bg-white rounded-lg border border-gray-200 shadow-sm">
                                    <h3 className="font-semibold text-gray-900 mb-2">{t('categories.printDpi')}</h3>
                                    <ul className="list-disc list-inside text-sm text-gray-700 space-y-1">
                                        {t('categories.printDpiDesc').split('\n').map((line, idx) => (
                                            <li key={idx}>{line}</li>
                                        ))}
                                    </ul>
                                </div>
                                <div className="p-5 bg-white rounded-lg border border-gray-200 shadow-sm">
                                    <h3 className="font-semibold text-gray-900 mb-2">{t('categories.exifCamera')}</h3>
                                    <ul className="list-disc list-inside text-sm text-gray-700 space-y-1">
                                        {t('categories.exifCameraDesc').split('\n').map((line, idx) => (
                                            <li key={idx}>{line}</li>
                                        ))}
                                    </ul>
                                </div>
                                <div className="p-5 bg-white rounded-lg border border-gray-200 shadow-sm">
                                    <h3 className="font-semibold text-gray-900 mb-2">{t('categories.gpsLocation')}</h3>
                                    <ul className="list-disc list-inside text-sm text-gray-700 space-y-1">
                                        {t('categories.gpsLocationDesc').split('\n').map((line, idx) => (
                                            <li key={idx}>{line}</li>
                                        ))}
                                    </ul>
                                </div>
                                <div className="p-5 bg-white rounded-lg border border-gray-200 shadow-sm">
                                    <h3 className="font-semibold text-gray-900 mb-2">{t('categories.colorsProfiles')}</h3>
                                    <ul className="list-disc list-inside text-sm text-gray-700 space-y-1">
                                        {t('categories.colorsProfilesDesc').split('\n').map((line, idx) => (
                                            <li key={idx}>{line}</li>
                                        ))}
                                    </ul>
                                </div>
                                <div className="p-5 bg-white rounded-lg border border-gray-200 shadow-sm">
                                    <h3 className="font-semibold text-gray-900 mb-2">{t('categories.bulkExport')}</h3>
                                    <ul className="list-disc list-inside text-sm text-gray-700 space-y-1">
                                        {t('categories.bulkExportDesc').split('\n').map((line, idx) => (
                                            <li key={idx}>{line}</li>
                                        ))}
                                    </ul>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* How It Works Section */}
                    <section className="py-16" id="how-it-works">
                        <div className="text-center">
                            <h2 className="text-3xl font-bold text-gray-900">{t('howItWorks.title')}</h2>
                            <p className="mt-4 text-lg text-gray-600 max-w-2xl mx-auto">
                                {t('howItWorks.description')}
                            </p>
                        </div>
                        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-8">
                            <div className="text-center">
                                <div className="w-16 h-16 bg-blue-600 text-white rounded-full flex items-center justify-center mx-auto mb-4 text-2xl font-bold">
                                    1
                                </div>
                                <h3 className="font-semibold text-gray-900 mb-2">{t('howItWorks.step1')}</h3>
                                <p className="text-gray-600 text-sm">
                                    {t('howItWorks.step1Desc')}
                                </p>
                            </div>

                            <div className="text-center">
                                <div className="w-16 h-16 bg-blue-600 text-white rounded-full flex items-center justify-center mx-auto mb-4 text-2xl font-bold">
                                    2
                                </div>
                                <h3 className="font-semibold text-gray-900 mb-2">{t('howItWorks.step2')}</h3>
                                <p className="text-gray-600 text-sm">
                                    {t('howItWorks.step2Desc')}
                                </p>
                            </div>

                            <div className="text-center">
                                <div className="w-16 h-16 bg-blue-600 text-white rounded-full flex items-center justify-center mx-auto mb-4 text-2xl font-bold">
                                    3
                                </div>
                                <h3 className="font-semibold text-gray-900 mb-2">{t('howItWorks.step3')}</h3>
                                <p className="text-gray-600 text-sm">
                                    {t('howItWorks.step3Desc')}
                                </p>
                            </div>
                        </div>
                    </section>

                    {/* Key Features Section */}
                    <section className="py-16" id="features">
                        <div className="text-center">
                            <h2 className="text-3xl font-bold tracking-tight text-gray-900">{t('features.title')}</h2>
                            <p className="mt-4 text-lg text-gray-600">
                                {t('features.description')}
                            </p>
                        </div>
                        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-8">
                            <div className="p-6 bg-white rounded-lg shadow-sm text-center">
                                <Upload className="h-8 w-8 text-blue-600 mx-auto mb-3" />
                                <h3 className="font-semibold text-gray-900 mb-2">{t('features.bulkProcessing')}</h3>
                                <p className="text-gray-600 text-sm">
                                    {t('features.bulkProcessingDesc')}
                                </p>
                            </div>

                            <div className="p-6 bg-white rounded-lg shadow-sm text-center">
                                <Shield className="h-8 w-8 text-green-600 mx-auto mb-3" />
                                <h3 className="font-semibold text-gray-900 mb-2">{t('features.privacyFirst')}</h3>
                                <p className="text-gray-600 text-sm">
                                    {t('features.privacyFirstDesc')}
                                </p>
                            </div>

                            <div className="p-6 bg-white rounded-lg shadow-sm text-center">
                                <Download className="h-8 w-8 text-purple-600 mx-auto mb-3" />
                                <h3 className="font-semibold text-gray-900 mb-2">{t('features.exportOptions')}</h3>
                                <p className="text-gray-600 text-sm">
                                    {t('features.exportOptionsDesc')}
                                </p>
                            </div>

                            <div className="p-6 bg-white rounded-lg shadow-sm text-center">
                                <svg className="h-8 w-8 text-indigo-600 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                </svg>
                                <h3 className="font-semibold text-gray-900 mb-2">{t('features.universalSupport')}</h3>
                                <p className="text-gray-600 text-sm">
                                    {t('features.universalSupportDesc')}
                                </p>
                            </div>

                            <div className="p-6 bg-white rounded-lg shadow-sm text-center">
                                <svg className="h-8 w-8 text-orange-600 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                                </svg>
                                <h3 className="font-semibold text-gray-900 mb-2">{t('features.comprehensiveData')}</h3>
                                <p className="text-gray-600 text-sm">
                                    {t('features.comprehensiveDataDesc')}
                                </p>
                            </div>
                        </div>
                    </section>

                    {/* Field Reference Section */}
                    <section id='field-reference' className="py-16">
                        <div className="max-w-6xl mx-auto">
                            <h2 className="text-3xl font-bold tracking-tight text-gray-900 text-center">{t('fieldReference.title')}</h2>
                            <p className="mt-4 text-lg text-gray-600 text-center max-w-3xl mx-auto">
                                {t('fieldReference.description')}
                            </p>
                            <div className="mt-10 space-y-10">
                                {fieldReference.map((group) => (
                                    <div key={group.category} className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                                        <div className="px-4 py-3 border-b border-gray-200 bg-gray-50">
                                            <h3 className="text-base sm:text-lg font-semibold text-gray-900">{group.category}</h3>
                                        </div>
                                        <div className="overflow-x-auto">
                                            <table className="min-w-full divide-y divide-gray-200">
                                                <thead className="bg-gray-50">
                                                    <tr>
                                                        <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('fieldReference.table.field')}</th>
                                                        <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('fieldReference.table.description')}</th>
                                                    </tr>
                                                </thead>
                                                <tbody className="bg-white divide-y divide-gray-200">
                                                    {group.items.map((item, idx) => (
                                                        <tr key={`${group.category}-${idx}`}
                                                            className={idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                                                            <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900">{item.field}</td>
                                                            <td className="px-4 py-3 text-sm text-gray-700">{item.description}</td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </section>

                    {/* FAQ Section */}
                    <section className="py-16" id="faq">
                        <div className="max-w-4xl mx-auto">
                            <h2 className="text-3xl font-bold text-center text-gray-900">{t('faqs.title')}</h2>
                            <div className="mt-8 space-y-4">
                                {faqsList.map((item, idx) => (
                                    <details key={idx} className="p-6 bg-white rounded-lg shadow-sm group">
                                        <summary className="flex items-center justify-between cursor-pointer font-medium text-gray-900">
                                            {item.question}
                                            <span className="arrow transition-transform duration-300">
                                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                                </svg>
                                            </span>
                                        </summary>
                                        <div className="mt-4 text-gray-600">
                                            {item.answer}
                                        </div>
                                    </details>
                                ))}
                            </div>
                        </div>
                    </section>

                    {/* CTA Section */}
                    <section className="py-16" id="cta">
                        <div className="max-w-4xl mx-auto text-center bg-white border border-gray-200 rounded-lg shadow-sm p-8">
                            <h2 className="text-2xl md:text-3xl font-bold text-gray-900">{t('cta.title')}</h2>
                            <p className="mt-4 text-gray-600 max-w-2xl mx-auto">{t('cta.description')}</p>
                            <div className="mt-8 flex items-center justify-center gap-3">
                                <button
                                    type="button"
                                    onClick={() => fileInputRef.current?.click()}
                                    className="inline-flex items-center justify-center px-5 py-2.5 rounded-md bg-blue-600 text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-sm"
                                >
                                    {t('cta.primary')}
                                </button>
                                <Link
                                    href="#field-reference"
                                    className="inline-flex items-center justify-center px-5 py-2.5 rounded-md border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-sm"
                                >
                                    {t('cta.secondary')}
                                </Link>
                            </div>
                        </div>
                    </section>
                </div>
            </main>

            {/* Image Preview Modal */}
            {modalImage && (
                <div className="fixed inset-0 z-[100]">
                    <div className="absolute inset-0 bg-black/60" onClick={closeImageModal} />
                    <div className="relative z-[101] h-full w-full flex items-center justify-center p-4" onClick={closeImageModal}>
                        <div className="relative max-w-[95vw] max-h-[90vh]" onClick={(e) => e.stopPropagation()}>
                            <button
                                onClick={closeImageModal}
                                className="absolute -top-3 -right-3 bg-white text-gray-700 hover:text-gray-900 border border-gray-200 rounded-full w-8 h-8 flex items-center justify-center shadow"
                                aria-label="Close"
                                title="Close"
                            >
                                <X className="w-4 h-4" />
                            </button>
                            <img
                                src={modalImage.url}
                                alt={modalImage.name}
                                className="block max-w-[95vw] max-h-[90vh] object-contain rounded-md bg-white"
                            />
                            <div className="mt-2 text-center text-xs text-gray-200 line-clamp-1">{modalImage.name}</div>
                        </div>
                    </div>
                </div>
            )}

        </div>
    )
}

export default HomeComponent