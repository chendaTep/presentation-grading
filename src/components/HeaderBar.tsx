import { useState } from 'react'
import {
  Check,
  ClipboardCheck,
  CopyPlus,
  History,
  ImagePlus,
  Printer,
  Save,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import type { SchoolBranding } from '@/types/grading'

interface HeaderBarProps {
  branding: SchoolBranding
  historyCount: number
  isEditingSaved: boolean
  onSaveNew: () => void
  onUpdateSaved: () => void
  onOpenHistory: () => void
  onOpenBranding: () => void
  onPrint: () => void
}

export function HeaderBar({
  branding,
  historyCount,
  isEditingSaved,
  onSaveNew,
  onUpdateSaved,
  onOpenHistory,
  onOpenBranding,
  onPrint,
}: HeaderBarProps) {
  const [justSaved, setJustSaved] = useState(false)

  const triggerSaveFeedback = () => {
    setJustSaved(true)
    window.setTimeout(() => setJustSaved(false), 1800)
  }

  const handlePrimarySave = () => {
    if (isEditingSaved) {
      onUpdateSaved()
    } else {
      onSaveNew()
    }
    triggerSaveFeedback()
  }

  const handleSaveCopy = () => {
    onSaveNew()
    triggerSaveFeedback()
  }

  return (
    <header className="border-b bg-white print:hidden">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3 min-w-0">
          {branding.logoDataUrl ? (
            <button
              type="button"
              onClick={onOpenBranding}
              title="Change school logo"
              className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border bg-white p-1 hover:border-slate-400 transition-colors cursor-pointer"
            >
              <img
                src={branding.logoDataUrl}
                alt="School logo"
                className="max-h-full max-w-full object-contain"
              />
            </button>
          ) : (
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-900 text-white">
              <ClipboardCheck className="h-5 w-5" />
            </div>
          )}
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="truncate text-base font-semibold tracking-tight text-slate-900 sm:text-lg">
                Presentation Grader
              </h1>
              {isEditingSaved && (
                <Badge variant="secondary" className="hidden sm:inline-flex">
                  Loaded from History
                </Badge>
              )}
            </div>
            <p className="truncate text-xs text-muted-foreground">
              {branding.schoolName || 'Fast rubric evaluation with auto-save & PDF export'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onOpenBranding}
            title="Configure school logo and header for PDF"
          >
            <ImagePlus className="h-4 w-4" />
            <span className="hidden md:inline">
              {branding.logoDataUrl ? 'School Logo' : 'Add School Logo'}
            </span>
          </Button>

          <Button type="button" variant="outline" size="sm" onClick={handlePrimarySave}>
            {justSaved ? (
              <>
                <Check className="h-4 w-4 text-emerald-600" />
                <span>Saved</span>
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                <span>{isEditingSaved ? 'Update Saved' : 'Save'}</span>
              </>
            )}
          </Button>

          {isEditingSaved && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleSaveCopy}
              title="Save as a separate new entry in history"
            >
              <CopyPlus className="h-4 w-4" />
              <span className="hidden sm:inline">Save New</span>
            </Button>
          )}

          <Button type="button" variant="outline" size="sm" onClick={onOpenHistory}>
            <History className="h-4 w-4" />
            <span>History</span>
            {historyCount > 0 && (
              <Badge variant="secondary" className="ml-0.5 px-1.5 py-0 text-[11px]">
                {historyCount}
              </Badge>
            )}
          </Button>

          <Button type="button" size="sm" onClick={onPrint}>
            <Printer className="h-4 w-4" />
            <span>Print / Save as PDF</span>
          </Button>
        </div>
      </div>
    </header>
  )
}
