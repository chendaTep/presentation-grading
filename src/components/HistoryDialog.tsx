import { useMemo, useState } from 'react'
import {
  Calendar,
  FolderOpen,
  Search,
  Trash2,
  User,
  Users,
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Separator } from '@/components/ui/separator'
import { cn, formatScore } from '@/lib/utils'
import type { SavedEvaluation } from '@/types/grading'

interface HistoryDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  history: SavedEvaluation[]
  activeSavedId: string | null
  onLoad: (evaluation: SavedEvaluation) => void
  onDelete: (id: string) => void
  onClearAll: () => void
}

export function HistoryDialog({
  open,
  onOpenChange,
  history,
  activeSavedId,
  onLoad,
  onDelete,
  onClearAll,
}: HistoryDialogProps) {
  const [query, setQuery] = useState('')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return history
    return history.filter((item) => {
      const memberNames = (item.details.teamMembers ?? [])
        .map((m) => `${m.name} ${m.studentId}`)
        .join(' ')
      const haystack = [
        item.details.title,
        item.details.level,
        item.details.presenterName,
        item.details.evaluatorName,
        item.details.date,
        memberNames,
      ]
        .join(' ')
        .toLowerCase()
      return haystack.includes(q)
    })
  }, [history, query])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>Saved Evaluations ({history.length})</DialogTitle>
          <DialogDescription>
            Stored locally in your browser. Load any saved evaluation to view, edit, or print
            as PDF.
          </DialogDescription>
        </DialogHeader>

        {history.length > 0 && (
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by topic, level, team, student, or evaluator..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="pl-8"
              />
            </div>

            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="text-destructive hover:bg-red-50 hover:text-destructive"
                >
                  Clear All
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete all saved evaluations?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This permanently removes all {history.length} saved presentations from
                    local browser history. Your current working draft will stay open.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                    onClick={onClearAll}
                  >
                    Delete All
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        )}

        <Separator />

        <div className="flex-1 space-y-2.5 overflow-y-auto pr-1 min-h-[160px] max-h-[52vh]">
          {history.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <p className="text-sm font-medium text-slate-700">No saved evaluations yet</p>
              <p className="mt-1 max-w-xs text-xs text-muted-foreground">
                Click the Save button in the top bar after grading a presentation to store it
                here.
              </p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="py-10 text-center text-sm text-muted-foreground">
              No saved presentations match &ldquo;{query}&rdquo;.
            </div>
          ) : (
            filtered.map((item) => {
              const isActive = item.id === activeSavedId
              const isTeam = item.details.gradingMode === 'team'
              const memberList = (item.details.teamMembers ?? [])
                .map((m) => m.name)
                .filter(Boolean)

              return (
                <div
                  key={item.id}
                  className={cn(
                    'flex flex-col gap-3 rounded-lg border p-3.5 transition-colors sm:flex-row sm:items-center sm:justify-between',
                    isActive ? 'border-slate-900 bg-slate-50' : 'bg-white hover:bg-slate-50/70',
                  )}
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="truncate text-sm font-semibold text-slate-900">
                        {item.details.title || 'Untitled Presentation'}
                      </span>
                      <Badge variant="outline" className="text-[11px]">
                        {isTeam ? (
                          <>
                            <Users className="h-3 w-3" /> Team
                          </>
                        ) : (
                          <>
                            <User className="h-3 w-3" /> Individual
                          </>
                        )}
                      </Badge>
                      {item.details.level && (
                        <Badge variant="secondary" className="text-[11px]">
                          {item.details.level}
                        </Badge>
                      )}
                      {isActive && <Badge variant="secondary">Active</Badge>}
                    </div>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600">
                      <span>
                        <strong>{isTeam ? 'Team:' : 'Student:'}</strong>{' '}
                        {item.details.presenterName || '—'}
                      </span>
                      {item.details.evaluatorName && (
                        <span>
                          <strong>Evaluator:</strong> {item.details.evaluatorName}
                        </span>
                      )}
                      {item.details.date && (
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {item.details.date}
                        </span>
                      )}
                    </div>

                    {isTeam && memberList.length > 0 && (
                      <p className="truncate text-xs text-muted-foreground">
                        Members: {memberList.join(', ')}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-2 sm:shrink-0">
                    <Badge
                      variant="default"
                      className="px-2.5 py-1 text-xs font-semibold tabular-nums"
                    >
                      {formatScore(item.totalScore)} / {formatScore(item.maxScore)}
                    </Badge>

                    <div className="flex items-center gap-1.5">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          onLoad(item)
                          onOpenChange(false)
                        }}
                      >
                        <FolderOpen className="h-3.5 w-3.5" />
                        Load
                      </Button>

                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button
                            type="button"
                            size="icon-sm"
                            variant="ghost"
                            className="text-slate-400 hover:bg-red-50 hover:text-destructive"
                            aria-label="Delete saved evaluation"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Delete saved evaluation?</AlertDialogTitle>
                            <AlertDialogDescription>
                              Remove &ldquo;{item.details.title || 'Untitled Presentation'}
                              &rdquo; ({item.details.presenterName || 'Unnamed'}) from saved
                              history?
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction
                              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                              onClick={() => onDelete(item.id)}
                            >
                              Delete
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </div>
                </div>
              )
            })
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
