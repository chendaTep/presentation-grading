import { useState } from 'react'
import {
  AlertTriangle,
  CheckCircle2,
  RotateCcw,
  SlidersHorizontal,
} from 'lucide-react'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { formatCompactNumber, formatScore } from '@/lib/utils'

interface ScoreSummaryBarProps {
  earned: number
  maxTotal: number
  targetTotal: number
  gradedCount: number
  totalCriteria: number
  isBalanced: boolean
  percentage: number
  onChangeTargetTotal: (value: number) => void
  onResetScores: (clearPresenterDetails: boolean) => void
  onResetTemplate: () => void
}

export function ScoreSummaryBar({
  earned,
  maxTotal,
  targetTotal,
  gradedCount,
  totalCriteria,
  isBalanced,
  percentage,
  onChangeTargetTotal,
  onResetScores,
  onResetTemplate,
}: ScoreSummaryBarProps) {
  const [clearDetailsOnReset, setClearDetailsOnReset] = useState(false)
  const [editingTarget, setEditingTarget] = useState(false)
  const [targetInput, setTargetInput] = useState(formatCompactNumber(targetTotal))

  const commitTarget = () => {
    const parsed = parseFloat(targetInput)
    if (!Number.isNaN(parsed) && parsed > 0) {
      onChangeTargetTotal(parsed)
    } else {
      setTargetInput(formatCompactNumber(targetTotal))
    }
    setEditingTarget(false)
  }

  return (
    <div className="sticky top-0 z-20 border-b bg-white/95 backdrop-blur-sm shadow-2xs print:hidden">
      <div className="mx-auto max-w-5xl px-4 py-3 sm:px-6">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          {/* Score readout */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <div className="flex items-baseline gap-2">
              <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Total Score
              </span>
              <span
                className="text-2xl font-bold tabular-nums tracking-tight text-slate-900 sm:text-3xl"
                data-testid="live-total-score"
              >
                {formatScore(earned)}
              </span>
              <span className="text-base font-medium tabular-nums text-slate-500">
                / {formatScore(maxTotal)}
              </span>
              <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold tabular-nums text-slate-700">
                {percentage.toFixed(0)}%
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {isBalanced ? (
                <Badge variant="success">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Max points: {formatCompactNumber(maxTotal)} / {formatCompactNumber(targetTotal)}
                </Badge>
              ) : (
                <Badge variant="warning" data-testid="weight-warning-badge">
                  <AlertTriangle className="h-3.5 w-3.5" />
                  Max points total {formatCompactNumber(maxTotal)} /{' '}
                  {formatCompactNumber(targetTotal)} — adjust weights to reach{' '}
                  {formatCompactNumber(targetTotal)}
                </Badge>
              )}

              <span className="text-xs text-muted-foreground">
                {gradedCount}/{totalCriteria} scored
              </span>
            </div>
          </div>

          {/* Right controls: Target total & Reset buttons */}
          <div className="flex flex-wrap items-center gap-2">
            {editingTarget ? (
              <div className="flex items-center gap-1.5 rounded-md border bg-slate-50 px-2 py-1">
                <span className="text-xs text-muted-foreground">Target:</span>
                <Input
                  type="number"
                  min={1}
                  max={1000}
                  step={0.5}
                  value={targetInput}
                  onChange={(e) => setTargetInput(e.target.value)}
                  onBlur={commitTarget}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') commitTarget()
                    if (e.key === 'Escape') {
                      setTargetInput(formatCompactNumber(targetTotal))
                      setEditingTarget(false)
                    }
                  }}
                  autoFocus
                  className="h-6 w-16 px-1.5 text-xs tabular-nums"
                />
              </div>
            ) : (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="text-xs text-muted-foreground"
                onClick={() => {
                  setTargetInput(formatCompactNumber(targetTotal))
                  setEditingTarget(true)
                }}
                title="Change target total score (default 10)"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                Target: {formatCompactNumber(targetTotal)}
              </Button>
            )}

            {/* Reset Scores Dialog */}
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button type="button" variant="outline" size="sm">
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset Scores
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Reset all scores?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This clears all given scores, per-criterion notes, and overall feedback
                    while keeping your rubric criteria and point weights intact.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <label className="flex items-center gap-2 rounded-md border bg-slate-50 px-3 py-2.5 text-sm text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={clearDetailsOnReset}
                    onChange={(e) => setClearDetailsOnReset(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 accent-slate-900"
                  />
                  <span>Also clear presentation topic, student/team name &amp; members</span>
                </label>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={() => {
                      onResetScores(clearDetailsOnReset)
                      setClearDetailsOnReset(false)
                    }}
                  >
                    Reset Scores
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>

            {/* Reset Template Dialog */}
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button type="button" variant="ghost" size="sm" className="text-slate-600">
                  Reset Template
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Restore default rubric template?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This replaces your current grading criteria with the default 5 criteria
                    summing to 10 points and clears current criterion scores. Saved items in
                    History will not be affected.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={onResetTemplate}>
                    Restore Default Template
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>

        {/* Progress bar */}
        <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-slate-900 transition-all duration-200"
            style={{ width: `${Math.min(100, Math.max(0, percentage))}%` }}
          />
        </div>
      </div>
    </div>
  )
}
