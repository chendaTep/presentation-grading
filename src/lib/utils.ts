import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function roundScore(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100
}

export function formatScore(value: number, alwaysTwoDecimals = true): string {
  const rounded = roundScore(value)
  if (alwaysTwoDecimals) {
    return rounded.toFixed(2)
  }
  return Number.isInteger(rounded) ? rounded.toString() : rounded.toString()
}

export function formatCompactNumber(value: number): string {
  const rounded = roundScore(value)
  return parseFloat(rounded.toFixed(2)).toString()
}

export function getTodayDateString(): string {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
]

export function getOrdinalSuffix(day: number): string {
  const mod100 = day % 100
  if (mod100 >= 11 && mod100 <= 13) return 'th'
  switch (day % 10) {
    case 1:
      return 'st'
    case 2:
      return 'nd'
    case 3:
      return 'rd'
    default:
      return 'th'
  }
}

export function parseFormalDate(
  dateStr: string,
): { month: string; day: number; suffix: string; year: number } | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim())
  if (!match) return null
  const year = Number(match[1])
  const monthIdx = Number(match[2]) - 1
  const day = Number(match[3])
  if (monthIdx < 0 || monthIdx > 11 || day < 1 || day > 31) return null
  return {
    month: MONTH_NAMES[monthIdx],
    day,
    suffix: getOrdinalSuffix(day),
    year,
  }
}

export function generateId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}

/**
 * Resize an uploaded logo image file cleanly so it prints sharply
 * while remaining lightweight in localStorage.
 */
export function processLogoImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('Failed to read image file'))
    reader.onload = () => {
      const rawDataUrl = reader.result as string
      // Keep SVG directly as data URL for razor-sharp vector printing
      if (file.type === 'image/svg+xml') {
        resolve(rawDataUrl)
        return
      }

      const img = new Image()
      img.onerror = () => reject(new Error('Invalid image file'))
      img.onload = () => {
        const maxDimension = 480
        let { width, height } = img
        if (width > maxDimension || height > maxDimension) {
          const scale = Math.min(maxDimension / width, maxDimension / height)
          width = Math.round(width * scale)
          height = Math.round(height * scale)
        }
        const canvas = document.createElement('canvas')
        canvas.width = width
        canvas.height = height
        const ctx = canvas.getContext('2d')
        if (!ctx) {
          resolve(rawDataUrl)
          return
        }
        ctx.drawImage(img, 0, 0, width, height)
        resolve(canvas.toDataURL('image/png'))
      }
      img.src = rawDataUrl
    }
    reader.readAsDataURL(file)
  })
}
