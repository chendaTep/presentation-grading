import { useEffect, useRef, useState } from 'react'
import { Eraser, PenTool, Upload } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { processLogoImage } from '@/lib/utils'

interface EvaluatorSignatureCardProps {
  signatureDataUrl: string | null
  evaluatorName: string
  evaluatorTitle: string
  signatureLocation: string
  onChange: (dataUrl: string | null) => void
  onChangeTitle: (title: string) => void
  onChangeLocation: (location: string) => void
}

export function EvaluatorSignatureCard({
  signatureDataUrl,
  evaluatorName,
  evaluatorTitle,
  signatureLocation,
  onChange,
  onChangeTitle,
  onChangeLocation,
}: EvaluatorSignatureCardProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const isDrawingRef = useRef(false)
  const lastPointRef = useRef<{ x: number; y: number } | null>(null)
  const lastDrawnDataUrlRef = useRef<string | null>(null)
  const [uploadError, setUploadError] = useState<string | null>(null)
  const [isDrawingMode, setIsDrawingMode] = useState(!signatureDataUrl)

  // Sync mode when signature is cleared or loaded externally (e.g., from History)
  useEffect(() => {
    if (!signatureDataUrl) {
      lastDrawnDataUrlRef.current = null
      setIsDrawingMode(true)
    } else if (signatureDataUrl !== lastDrawnDataUrlRef.current) {
      setIsDrawingMode(false)
    }
  }, [signatureDataUrl])

  // Prepare HiDPI canvas whenever drawing pad is shown
  useEffect(() => {
    if (!isDrawingMode) return
    const canvas = canvasRef.current
    if (!canvas) return
    const rect = canvas.getBoundingClientRect()
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = Math.max(1, Math.floor(rect.width * dpr))
    canvas.height = Math.max(1, Math.floor(rect.height * dpr))
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.scale(dpr, dpr)
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.strokeStyle = '#0f172a'
    ctx.lineWidth = 2.2
  }, [isDrawingMode])

  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    if (!canvas) return { x: 0, y: 0 }
    const rect = canvas.getBoundingClientRect()
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    }
  }

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    e.preventDefault()
    canvas.setPointerCapture(e.pointerId)
    isDrawingRef.current = true
    const pt = getCanvasPoint(e)
    lastPointRef.current = pt

    // Draw initial dot in case user taps
    ctx.beginPath()
    ctx.arc(pt.x, pt.y, 1.1, 0, Math.PI * 2)
    ctx.fillStyle = '#0f172a'
    ctx.fill()
  }

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx || !lastPointRef.current) return

    e.preventDefault()
    const pt = getCanvasPoint(e)
    ctx.beginPath()
    ctx.moveTo(lastPointRef.current.x, lastPointRef.current.y)
    ctx.lineTo(pt.x, pt.y)
    ctx.stroke()
    lastPointRef.current = pt
  }

  const finishStroke = () => {
    if (!isDrawingRef.current) return
    isDrawingRef.current = false
    lastPointRef.current = null
    const canvas = canvasRef.current
    if (!canvas) return
    const dataUrl = canvas.toDataURL('image/png')
    lastDrawnDataUrlRef.current = dataUrl
    onChange(dataUrl)
  }

  const handleClear = () => {
    setUploadError(null)
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (canvas && ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
    }
    onChange(null)
    setIsDrawingMode(true)
  }

  const handleUpload = async (file: File | undefined) => {
    if (!file) return
    setUploadError(null)
    if (!file.type.startsWith('image/')) {
      setUploadError('Please select an image file (PNG, JPG, SVG, or WebP).')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setUploadError('Image must be under 5 MB.')
      return
    }
    try {
      const dataUrl = await processLogoImage(file)
      onChange(dataUrl)
      setIsDrawingMode(false)
    } catch {
      setUploadError('Could not read that image. Please try another file.')
    } finally {
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <CardTitle className="flex items-center gap-2">
              <PenTool className="h-4 w-4 text-slate-700" />
              Evaluator Signature
            </CardTitle>
            <p className="mt-1 text-xs text-muted-foreground">
              Optional — draw or upload your signature to appear on the printed PDF, or leave
              blank to sign by hand.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/svg+xml,image/webp"
              className="hidden"
              onChange={(e) => void handleUpload(e.target.files?.[0])}
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="h-3.5 w-3.5" />
              Upload Image
            </Button>

            {signatureDataUrl && !isDrawingMode && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  onChange(null)
                  setIsDrawingMode(true)
                }}
              >
                <PenTool className="h-3.5 w-3.5" />
                Redraw
              </Button>
            )}

            {signatureDataUrl && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="text-slate-600 hover:text-destructive"
                onClick={handleClear}
              >
                <Eraser className="h-3.5 w-3.5" />
                Clear
              </Button>
            )}
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-3">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="space-y-1">
            <Label htmlFor="signature-location">Location (for PDF date line)</Label>
            <Input
              id="signature-location"
              placeholder="e.g., Phnom Penh"
              value={signatureLocation}
              onChange={(e) => onChangeLocation(e.target.value)}
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="evaluator-title">Title / Role (above signature)</Label>
            <Input
              id="evaluator-title"
              placeholder="e.g., Classroom Teacher"
              value={evaluatorTitle}
              onChange={(e) => onChangeTitle(e.target.value)}
            />
          </div>
        </div>

        {isDrawingMode ? (
          <div className="relative overflow-hidden rounded-lg border border-dashed border-slate-300 bg-white">
            <canvas
              ref={canvasRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={finishStroke}
              onPointerCancel={finishStroke}
              className="block h-32 w-full touch-none cursor-crosshair"
            />
            {!signatureDataUrl && (
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-xs text-slate-400">
                <span>Sign here with mouse, trackpad, or touch</span>
              </div>
            )}
            <div className="pointer-events-none absolute bottom-4 left-6 right-6 border-b border-slate-200" />
          </div>
        ) : (
          <div className="flex h-32 items-center justify-center rounded-lg border bg-slate-50/60 p-4">
            {signatureDataUrl && (
              <img
                src={signatureDataUrl}
                alt="Evaluator signature"
                className="max-h-full max-w-full object-contain"
              />
            )}
          </div>
        )}

        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>
            {evaluatorName ? `Signed by: ${evaluatorName}` : 'Evaluator signature line'}
          </span>
          {signatureDataUrl && (
            <span className="font-medium text-emerald-700">Ready for PDF</span>
          )}
        </div>

        {uploadError && (
          <p className="text-xs font-medium text-destructive">{uploadError}</p>
        )}
      </CardContent>
    </Card>
  )
}
