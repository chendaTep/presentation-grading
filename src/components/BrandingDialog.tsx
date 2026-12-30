import { useRef, useState } from 'react'
import { Building2, ImagePlus, RotateCcw, Trash2, Upload } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { DEFAULT_SCHOOL_LOGO } from '@/data/defaultRubric'
import { processLogoImage } from '@/lib/utils'
import type { SchoolBranding } from '@/types/grading'

interface BrandingDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  branding: SchoolBranding
  onUpdateBranding: (patch: Partial<SchoolBranding>) => void
}

export function BrandingDialog({
  open,
  onOpenChange,
  branding,
  onUpdateBranding,
}: BrandingDialogProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [error, setError] = useState<string | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)

  const handleFileChange = async (file: File | undefined) => {
    if (!file) return
    setError(null)
    if (!file.type.startsWith('image/')) {
      setError('Please select an image file (PNG, JPG, SVG, or WebP).')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Image is too large. Please choose a file under 5 MB.')
      return
    }
    try {
      setIsProcessing(true)
      const dataUrl = await processLogoImage(file)
      onUpdateBranding({ logoDataUrl: dataUrl })
    } catch {
      setError('Could not read that image. Please try another PNG, JPG, or SVG file.')
    } finally {
      setIsProcessing(false)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Building2 className="h-5 w-5 text-slate-700" />
            School Logo &amp; PDF Header
          </DialogTitle>
          <DialogDescription>
            Add your school logo and institution name. They are saved locally in your browser
            and automatically appear at the top of every printed PDF grading sheet.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="space-y-2">
            <Label>School Logo</Label>
            <div className="flex flex-col sm:flex-row items-center gap-4 rounded-lg border border-dashed border-slate-300 bg-slate-50/70 p-4">
              <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-lg border bg-white p-2">
                {branding.logoDataUrl ? (
                  <img
                    src={branding.logoDataUrl}
                    alt="School logo preview"
                    className="max-h-full max-w-full object-contain"
                  />
                ) : (
                  <ImagePlus className="h-7 w-7 text-slate-400" />
                )}
              </div>

              <div className="flex-1 space-y-2 text-center sm:text-left">
                <p className="text-xs text-slate-600">
                  PNG, SVG, JPG, or WebP. Transparent PNG or SVG looks sharpest when printing.
                </p>
                <div className="flex flex-wrap justify-center sm:justify-start gap-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/svg+xml,image/webp"
                    className="hidden"
                    onChange={(e) => void handleFileChange(e.target.files?.[0])}
                  />
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={isProcessing}
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Upload className="h-3.5 w-3.5" />
                    {branding.logoDataUrl ? 'Replace Logo' : 'Upload Logo'}
                  </Button>
                  {branding.logoDataUrl !== DEFAULT_SCHOOL_LOGO && (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        onUpdateBranding({ logoDataUrl: DEFAULT_SCHOOL_LOGO })
                      }
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Use Default Logo
                    </Button>
                  )}
                  {branding.logoDataUrl && (
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      className="text-destructive hover:text-destructive"
                      onClick={() => onUpdateBranding({ logoDataUrl: null })}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Hide Logo
                    </Button>
                  )}
                </div>
                {error && <p className="text-xs font-medium text-destructive">{error}</p>}
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="school-name">School / Institution Name (optional)</Label>
            <Input
              id="school-name"
              placeholder="e.g., Faculty of Computer Science, National University"
              value={branding.schoolName}
              onChange={(e) => onUpdateBranding({ schoolName: e.target.value })}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="school-subtitle">Department / Course Subtitle (optional)</Label>
            <Input
              id="school-subtitle"
              placeholder="e.g., CS401 — Senior Capstone Presentations"
              value={branding.subtitle}
              onChange={(e) => onUpdateBranding({ subtitle: e.target.value })}
            />
          </div>
        </div>

        <DialogFooter>
          <Button type="button" onClick={() => onOpenChange(false)}>
            Done
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
