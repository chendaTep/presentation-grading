import { useState } from 'react'
import { Plus } from 'lucide-react'
import { CriterionRow } from '@/components/CriterionRow'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'
import type { Criterion, ScoreStep } from '@/types/grading'

interface RubricEditorProps {
  criteria: Criterion[]
  scoreStep: ScoreStep
  onChangeScoreStep: (step: ScoreStep) => void
  onAddCriterion: (name: string, description: string, maxPoints: number) => void
  onUpdateCriterion: (id: string, patch: Partial<Omit<Criterion, 'id'>>) => void
  onDeleteCriterion: (id: string) => void
  onMoveCriterion: (fromIndex: number, toIndex: number) => void
}

export function RubricEditor({
  criteria,
  scoreStep,
  onChangeScoreStep,
  onAddCriterion,
  onUpdateCriterion,
  onDeleteCriterion,
  onMoveCriterion,
}: RubricEditorProps) {
  const [newName, setNewName] = useState('')
  const [newDescription, setNewDescription] = useState('')
  const [newMaxPoints, setNewMaxPoints] = useState('1')
  const [formError, setFormError] = useState<string | null>(null)

  const [dragIndex, setDragIndex] = useState<number | null>(null)
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null)

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault()
    const trimmedName = newName.trim()
    const parsedMax = parseFloat(newMaxPoints)

    if (!trimmedName) {
      setFormError('Please enter a criterion name.')
      return
    }
    if (Number.isNaN(parsedMax) || parsedMax <= 0) {
      setFormError('Max points must be greater than 0.')
      return
    }

    setFormError(null)
    onAddCriterion(trimmedName, newDescription, parsedMax)
    setNewName('')
    setNewDescription('')
    setNewMaxPoints('1')
  }

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h2 className="text-base font-semibold tracking-tight text-slate-900">
            Grading Criteria
          </h2>
          <Badge variant="secondary">{criteria.length}</Badge>
        </div>

        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span>Score step:</span>
          <div className="inline-flex rounded-md border bg-white p-0.5">
            {([0.25, 0.5] as ScoreStep[]).map((step) => (
              <button
                key={step}
                type="button"
                onClick={() => onChangeScoreStep(step)}
                className={cn(
                  'rounded px-2 py-0.5 text-xs font-medium tabular-nums transition-colors cursor-pointer',
                  scoreStep === step
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:text-slate-900',
                )}
              >
                {step}
              </button>
            ))}
          </div>
        </div>
      </div>

      {criteria.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="py-10 text-center text-sm text-muted-foreground">
            No criteria yet. Add a grading criterion below or restore the default template.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {criteria.map((criterion, index) => (
            <CriterionRow
              key={criterion.id}
              criterion={criterion}
              index={index}
              totalCount={criteria.length}
              scoreStep={scoreStep}
              isDragOver={dragOverIndex === index && dragIndex !== index}
              onUpdate={onUpdateCriterion}
              onDelete={onDeleteCriterion}
              onMoveUp={() => onMoveCriterion(index, index - 1)}
              onMoveDown={() => onMoveCriterion(index, index + 1)}
              onDragStart={() => setDragIndex(index)}
              onDragOver={(e) => {
                e.preventDefault()
                if (dragOverIndex !== index) setDragOverIndex(index)
              }}
              onDrop={() => {
                if (dragIndex !== null && dragIndex !== index) {
                  onMoveCriterion(dragIndex, index)
                }
                setDragIndex(null)
                setDragOverIndex(null)
              }}
              onDragEnd={() => {
                setDragIndex(null)
                setDragOverIndex(null)
              }}
            />
          ))}
        </div>
      )}

      {/* Add new grading criterion form */}
      <Card className="border-dashed bg-slate-50/70">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold text-slate-800">
            Add Grading Criterion
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAdd} className="space-y-3">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
              <div className="space-y-1 sm:col-span-5">
                <Label htmlFor="new-criterion-name">Criterion Name</Label>
                <Input
                  id="new-criterion-name"
                  placeholder="e.g., Innovation & Creativity"
                  value={newName}
                  onChange={(e) => {
                    setNewName(e.target.value)
                    if (formError) setFormError(null)
                  }}
                />
              </div>

              <div className="space-y-1 sm:col-span-5">
                <Label htmlFor="new-criterion-desc">Description / Rubric Note</Label>
                <Input
                  id="new-criterion-desc"
                  placeholder="Optional guidelines for this criterion"
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                />
              </div>

              <div className="space-y-1 sm:col-span-2">
                <Label htmlFor="new-criterion-max">Max Points</Label>
                <Input
                  id="new-criterion-max"
                  type="number"
                  min={0.25}
                  max={1000}
                  step={0.25}
                  value={newMaxPoints}
                  onChange={(e) => {
                    setNewMaxPoints(e.target.value)
                    if (formError) setFormError(null)
                  }}
                  className="tabular-nums"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              {formError ? (
                <p className="text-xs font-medium text-destructive">{formError}</p>
              ) : (
                <p className="text-xs text-muted-foreground">
                  New criteria are saved automatically to your local rubric template.
                </p>
              )}
              <Button type="submit" size="sm" variant="secondary">
                <Plus className="h-4 w-4" />
                Add Criterion
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </section>
  )
}
