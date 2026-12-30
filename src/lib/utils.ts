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
