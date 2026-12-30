import { useEffect, useState } from 'react'
import {
  ArrowDown,
  ArrowUp,
  GripVertical,
  Minus,
  Plus,
  Trash2,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { cn, formatCompactNumber, roundScore } from '@/lib/utils'
import type { Criterion, ScoreStep } from '@/types/grading'

interface CriterionRowProps {
  criterion: Criterion
  index: number
  totalCount: number
  scoreStep: ScoreStep
  isDragOver: boolean
  onUpdate: (id: string, patch: Partial<Omit<Criterion, 'id'>>) => void
  onDelete: (id: string) => void
  onMoveUp: () => void
  onMoveDown: () => void
  onDragStart: () => void
  onDragOver: (e: React.DragEvent) => void
  onDrop: () => void
  onDragEnd: () => void
}

export function CriterionRow({
  criterion,
  index,
  totalCount,
  scoreStep,
  isDragOver,
  onUpdate,
  onDelete,
  onMoveUp,
  onMoveDown,
  onDragStart,
  onDragOver,
  onDrop,
  onDragEnd,
}: CriterionRowProps) {
  const [scoreDraft, setScoreDraft] = useState<string>(
    criterion.score !== null ? formatCompactNumber(criterion.score) : '',
  )
  const [maxDraft, setMaxDraft] = useState<string>(
    formatCompactNumber(criterion.maxPoints),
  )
  const [validationHint, setValidationHint] = useState<string | null>(null)

  useEffect(() => {
    setScoreDraft((prev) => {
      const parsed = prev.trim() === '' ? null : parseFloat(prev)
      const matches =
        (criterion.score === null && parsed === null) ||
        (criterion.score !== null &&
          parsed !== null &&
          !Number.isNaN(parsed) &&
          Math.abs(parsed - criterion.score) < 0.0001)
      if (matches) return prev
      return criterion.score !== null ? formatCompactNumber(criterion.score) : ''
    })
  }, [criterion.score])

  useEffect(() => {
    setMaxDraft((prev) => {
      const parsed = parseFloat(prev)
      if (!Number.isNaN(parsed) && Math.abs(parsed - criterion.maxPoints) < 0.0001) {
        return prev
      }
      return formatCompactNumber(criterion.maxPoints)
    })
  }, [criterion.maxPoints])

  const showHint = (message: string) => {
    setValidationHint(message)
    window.setTimeout(() => {
      setValidationHint((prev) => (prev === message ? null : prev))
    }, 2400)
  }

  const handleScoreChange = (raw: string) => {
    setScoreDraft(raw)
    if (raw.trim() === '') {
      onUpdate(criterion.id, { score: null })
      return
    }
    const parsed = parseFloat(raw)
    if (Number.isNaN(parsed)) return

    if (parsed < 0) {
      onUpdate(criterion.id, { score: 0 })
      setScoreDraft('0')
      showHint('Score cannot be below 0')
      return
    }
    if (parsed > criterion.maxPoints) {
      onUpdate(criterion.id, { score: criterion.maxPoints })
      setScoreDraft(formatCompactNumber(criterion.maxPoints))
      showHint(`Max score is ${formatCompactNumber(criterion.maxPoints)}`)
      return
    }

    onUpdate(criterion.id, { score: roundScore(parsed) })
  }

  const handleScoreBlur = () => {
    if (scoreDraft.trim() === '') {
      onUpdate(criterion.id, { score: null })
      return
    }
    const parsed = parseFloat(scoreDraft)
    if (Number.isNaN(parsed)) {
      setScoreDraft(criterion.score !== null ? formatCompactNumber(criterion.score) : '')
      return
    }
    const clamped = roundScore(Math.min(Math.max(0, parsed), criterion.maxPoints))
    onUpdate(criterion.id, { score: clamped })
    setScoreDraft(formatCompactNumber(clamped))
  }

  const handleStepScore = (delta: number) => {
    const current = criterion.score ?? 0
    const next = roundScore(
      Math.min(Math.max(0, current + delta), criterion.maxPoints),
    )
    onUpdate(criterion.id, { score: next })
  }

  const handleMaxChange = (raw: string) => {
    setMaxDraft(raw)
    const parsed = parseFloat(raw)
    if (Number.isNaN(parsed)) return
    if (parsed < 0) {
      onUpdate(criterion.id, { maxPoints: 0 })
      setMaxDraft('0')
      return
    }
    onUpdate(criterion.id, { maxPoints: roundScore(parsed) })
  }

  const handleMaxBlur = () => {
    const parsed = parseFloat(maxDraft)
    if (Number.isNaN(parsed) || parsed < 0) {
      setMaxDraft(formatCompactNumber(criterion.maxPoints))
      return
    }
    const safe = roundScore(parsed)
    onUpdate(criterion.id, { maxPoints: safe })
    setMaxDraft(formatCompactNumber(safe))
  }

  return (
    <div
      draggable
      onDragStart={onDragStart}
      onDragOver={onDragOver}
      onDrop={onDrop}
      onDragEnd={onDragEnd}
      className={cn(
        'group rounded-xl border bg-white p-4 transition-all',
        isDragOver
          ? 'border-slate-900 ring-2 ring-slate-900/10 bg-slate-50/70'
          : 'border-slate-200 hover:border-slate-300',
      )}
    >
      <div className="flex flex-col gap-4 md:flex-row md:items-start">
        {/* Reorder & Index column */}
        <div className="flex items-center justify-between md:flex-col md:items-center md:gap-1 md:pt-1">
          <div className="flex items-center gap-1.5 md:flex-col">
            <span
              className="flex h-6 w-6 cursor-grab items-center justify-center rounded text-slate-400 hover:bg-slate-100 hover:text-slate-600 active:cursor-grabbing"
              title="Drag to reorder"
            >
              <GripVertical className="h-4 w-4" />
            </span>
            <span className="text-xs font-semibold tabular-nums text-slate-400">
              #{index + 1}
            </span>
          </div>

          <div className="flex items-center gap-1 md:flex-col">
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              disabled={index === 0}
              onClick={onMoveUp}
              aria-label={`Move ${criterion.name || 'criterion'} up`}
              title="Move up"
            >
              <ArrowUp className="h-3.5 w-3.5" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              disabled={index === totalCount - 1}
              onClick={onMoveDown}
              aria-label={`Move ${criterion.name || 'criterion'} down`}
              title="Move down"
            >
              <ArrowDown className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>

        {/* Editable criterion metadata */}
        <div className="min-w-0 flex-1 space-y-2">
          <Input
            value={criterion.name}
            onChange={(e) => onUpdate(criterion.id, { name: e.target.value })}
            placeholder="Criterion name (e.g., Content & Accuracy)"
            aria-label="Criterion name"
            className="h-9 border-transparent bg-slate-50/70 px-2.5 text-sm font-semibold text-slate-900 hover:border-slate-200 focus:border-slate-400 focus:bg-white"
          />

          <Input
            value={criterion.description}
            onChange={(e) => onUpdate(criterion.id, { description: e.target.value })}
            placeholder="Rubric description / grading guideline (saved in template)"
            aria-label="Criterion description"
            className="h-8 border-transparent bg-transparent px-2.5 text-xs text-slate-600 hover:border-slate-200 hover:bg-slate-50/50 focus:border-slate-300 focus:bg-white"
          />

          <Input
            value={criterion.note}
            onChange={(e) => onUpdate(criterion.id, { note: e.target.value })}
            placeholder="Evaluator note for this criterion (optional — appears on PDF)"
            aria-label="Evaluator note for this criterion"
            className="h-8 border-dashed border-slate-200 bg-white px-2.5 text-xs text-slate-700 placeholder:text-slate-400"
          />
        </div>

        {/* Points & Score panel */}
        <div className="flex flex-wrap items-end justify-between gap-3 border-t pt-3 md:w-64 md:shrink-0 md:flex-nowrap md:border-t-0 md:pt-0">
          {/* Max points */}
          <div className="w-20 space-y-1">
            <label
              htmlFor={`max-${criterion.id}`}
              className="block text-[11px] font-medium uppercase tracking-wide text-muted-foreground"
            >
              Max Pts
            </label>
            <Input
              id={`max-${criterion.id}`}
              type="number"
              min={0}
              max={1000}
              step={0.25}
              value={maxDraft}
              onChange={(e) => handleMaxChange(e.target.value)}
              onBlur={handleMaxBlur}
              className="h-9 text-center font-medium tabular-nums"
            />
          </div>

          {/* Given score with +/- quick stepper */}
          <div className="flex-1 space-y-1">
            <label
              htmlFor={`score-${criterion.id}`}
              className="block text-[11px] font-medium uppercase tracking-wide text-slate-700"
            >
              Score
            </label>
            <div className="flex items-center gap-1">
              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                className="h-9 w-7 shrink-0"
                disabled={(criterion.score ?? 0) <= 0}
                onClick={() => handleStepScore(-scoreStep)}
                aria-label={`Decrease score by ${scoreStep}`}
              >
                <Minus className="h-3.5 w-3.5" />
              </Button>
              <Input
                id={`score-${criterion.id}`}
                type="number"
                min={0}
                max={criterion.maxPoints}
                step={scoreStep}
                placeholder="0"
                value={scoreDraft}
                onChange={(e) => handleScoreChange(e.target.value)}
                onBlur={handleScoreBlur}
                className="h-9 min-w-[64px] text-center text-base font-bold tabular-nums text-slate-900"
              />
              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                className="h-9 w-7 shrink-0"
                disabled={
                  criterion.score !== null && criterion.score >= criterion.maxPoints
                }
                onClick={() => handleStepScore(scoreStep)}
                aria-label={`Increase score by ${scoreStep}`}
              >
                <Plus className="h-3.5 w-3.5" />
              </Button>
            </div>
            {validationHint && (
              <p className="text-[11px] font-medium text-amber-700">{validationHint}</p>
            )}
          </div>

          {/* Delete */}
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => onDelete(criterion.id)}
            aria-label={`Delete ${criterion.name || 'criterion'}`}
            title="Delete criterion"
            className="h-9 w-9 shrink-0 text-slate-400 hover:bg-red-50 hover:text-destructive"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  )
}
