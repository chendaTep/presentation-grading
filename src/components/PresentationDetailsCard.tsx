import { useState } from 'react'
import { ImagePlus, Plus, User, UserPlus, Users, X } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'
import type {
  GradingMode,
  PresentationDetails,
  SchoolBranding,
  TeamMember,
} from '@/types/grading'

interface PresentationDetailsCardProps {
  details: PresentationDetails
  branding: SchoolBranding
  onUpdateDetails: <K extends keyof PresentationDetails>(
    field: K,
    value: PresentationDetails[K],
  ) => void
  onAddTeamMember: (name: string, studentId?: string) => void
  onUpdateTeamMember: (id: string, patch: Partial<Omit<TeamMember, 'id'>>) => void
  onRemoveTeamMember: (id: string) => void
  onOpenBranding: () => void
}

export function PresentationDetailsCard({
  details,
  branding,
  onUpdateDetails,
  onAddTeamMember,
  onUpdateTeamMember,
  onRemoveTeamMember,
  onOpenBranding,
}: PresentationDetailsCardProps) {
  const [newMemberName, setNewMemberName] = useState('')
  const [newMemberId, setNewMemberId] = useState('')

  const handleAddMember = (e?: React.FormEvent) => {
    e?.preventDefault()
    const raw = newMemberName.trim()
    if (!raw) return

    // Support quick comma-separated entry if multiple names are pasted at once
    if (raw.includes(',') && !newMemberId.trim()) {
      raw
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .forEach((name) => onAddTeamMember(name, ''))
    } else {
      onAddTeamMember(raw, newMemberId)
    }

    setNewMemberName('')
    setNewMemberId('')
  }

  const setMode = (mode: GradingMode) => {
    onUpdateDetails('gradingMode', mode)
  }

  return (
    <Card>
      <CardHeader className="pb-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Presentation Details</CardTitle>
            <p className="mt-1 text-xs text-muted-foreground">
              Enter topic, presenter or team members, evaluator, and date.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* School logo quick pill */}
            <button
              type="button"
              onClick={onOpenBranding}
              className="inline-flex h-8 items-center gap-2 rounded-md border border-dashed border-slate-300 bg-slate-50 px-2.5 text-xs font-medium text-slate-700 hover:border-slate-400 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              {branding.logoDataUrl ? (
                <>
                  <img
                    src={branding.logoDataUrl}
                    alt="School logo"
                    className="h-5 w-5 object-contain"
                  />
                  <span>Logo Ready</span>
                </>
              ) : (
                <>
                  <ImagePlus className="h-3.5 w-3.5 text-slate-500" />
                  <span>Add School Logo</span>
                </>
              )}
            </button>

            {/* Team vs Individual mode toggle */}
            <div
              className="inline-flex rounded-lg border bg-slate-100 p-0.5"
              role="group"
              aria-label="Grading mode"
            >
              <button
                type="button"
                onClick={() => setMode('team')}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer',
                  details.gradingMode === 'team'
                    ? 'bg-white text-slate-900 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900',
                )}
              >
                <Users className="h-3.5 w-3.5" />
                Team
              </button>
              <button
                type="button"
                onClick={() => setMode('individual')}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer',
                  details.gradingMode === 'individual'
                    ? 'bg-white text-slate-900 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900',
                )}
              >
                <User className="h-3.5 w-3.5" />
                Individual
              </button>
            </div>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-6">
          {/* Topic / Title */}
          <div className="space-y-1.5 sm:col-span-6">
            <Label htmlFor="presentation-title">Presentation Title / Topic</Label>
            <Input
              id="presentation-title"
              placeholder="e.g., Smart Campus Energy Monitoring System"
              value={details.title}
              onChange={(e) => onUpdateDetails('title', e.target.value)}
            />
          </div>

          {/* Presenter / Team Name */}
          <div className="space-y-1.5 sm:col-span-3">
            <Label htmlFor="presenter-name">
              {details.gradingMode === 'team' ? 'Team / Group Name' : 'Student Name'}
            </Label>
            <Input
              id="presenter-name"
              placeholder={
                details.gradingMode === 'team'
                  ? 'e.g., Team Alpha / Group 3'
                  : 'e.g., Nguyen Minh Anh'
              }
              value={details.presenterName}
              onChange={(e) => onUpdateDetails('presenterName', e.target.value)}
            />
          </div>

          {details.gradingMode === 'individual' ? (
            <>
              <div className="space-y-1.5 sm:col-span-3">
                <Label htmlFor="student-id">Student ID (optional)</Label>
                <Input
                  id="student-id"
                  placeholder="e.g., STU-2026-014"
                  value={details.studentId}
                  onChange={(e) => onUpdateDetails('studentId', e.target.value)}
                />
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="student-level">Level / Grade</Label>
                <Input
                  id="student-level"
                  list="level-suggestions"
                  placeholder="e.g., Level 1, Beginner, Grade 10"
                  value={details.level}
                  onChange={(e) => onUpdateDetails('level', e.target.value)}
                />
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="evaluator-name">Evaluator Name</Label>
                <Input
                  id="evaluator-name"
                  placeholder="e.g., Dr. Sarah Chen"
                  value={details.evaluatorName}
                  onChange={(e) => onUpdateDetails('evaluatorName', e.target.value)}
                />
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="evaluation-date">Date</Label>
                <Input
                  id="evaluation-date"
                  type="date"
                  value={details.date}
                  onChange={(e) => onUpdateDetails('date', e.target.value)}
                />
              </div>
            </>
          ) : (
            <>
              <div className="space-y-1.5 sm:col-span-3">
                <Label htmlFor="student-level">Level / Grade</Label>
                <Input
                  id="student-level"
                  list="level-suggestions"
                  placeholder="e.g., Level 1, Beginner, Intermediate, Grade 10"
                  value={details.level}
                  onChange={(e) => onUpdateDetails('level', e.target.value)}
                />
              </div>

              <div className="space-y-1.5 sm:col-span-3">
                <Label htmlFor="evaluator-name">Evaluator Name</Label>
                <Input
                  id="evaluator-name"
                  placeholder="e.g., Dr. Sarah Chen"
                  value={details.evaluatorName}
                  onChange={(e) => onUpdateDetails('evaluatorName', e.target.value)}
                />
              </div>

              <div className="space-y-1.5 sm:col-span-3">
                <Label htmlFor="evaluation-date">Date</Label>
                <Input
                  id="evaluation-date"
                  type="date"
                  value={details.date}
                  onChange={(e) => onUpdateDetails('date', e.target.value)}
                />
              </div>
            </>
          )}

          <datalist id="level-suggestions">
            <option value="Beginner" />
            <option value="Intermediate" />
            <option value="Advanced" />
            <option value="Level 1" />
            <option value="Level 2" />
            <option value="Level 3" />
            <option value="Level 4" />
            <option value="Junior" />
            <option value="Senior" />
          </datalist>
        </div>

        {/* Team Members section (shown in Team mode) */}
        {details.gradingMode === 'team' && (
          <div className="rounded-lg border bg-slate-50/70 p-3.5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <UserPlus className="h-4 w-4 text-slate-600" />
                <span className="text-xs font-semibold text-slate-800">
                  Team Members ({details.teamMembers.length})
                </span>
              </div>
              <Badge variant="outline" className="text-[11px] font-normal text-slate-600">
                Scored as a team — all listed members receive the team score
              </Badge>
            </div>

            {details.teamMembers.length > 0 && (
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {details.teamMembers.map((member, index) => (
                  <div
                    key={member.id}
                    className="flex items-center gap-1.5 rounded-md border bg-white px-2.5 py-1.5"
                  >
                    <span className="w-5 shrink-0 text-xs font-medium text-muted-foreground tabular-nums">
                      {index + 1}.
                    </span>
                    <input
                      type="text"
                      value={member.name}
                      onChange={(e) =>
                        onUpdateTeamMember(member.id, { name: e.target.value })
                      }
                      aria-label={`Team member ${index + 1} name`}
                      placeholder="Student name"
                      className="min-w-0 flex-1 bg-transparent text-sm text-slate-900 focus:outline-none"
                    />
                    <input
                      type="text"
                      value={member.studentId}
                      onChange={(e) =>
                        onUpdateTeamMember(member.id, { studentId: e.target.value })
                      }
                      aria-label={`Team member ${index + 1} ID`}
                      placeholder="ID (opt.)"
                      className="w-20 shrink-0 rounded bg-slate-50 px-1.5 py-0.5 text-xs text-slate-600 placeholder:text-slate-400 focus:bg-slate-100 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => onRemoveTeamMember(member.id)}
                      className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-destructive cursor-pointer"
                      aria-label={`Remove ${member.name}`}
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <form
              onSubmit={handleAddMember}
              className="flex flex-col gap-2 sm:flex-row sm:items-center"
            >
              <Input
                placeholder="Add student name (or paste comma-separated names)..."
                value={newMemberName}
                onChange={(e) => setNewMemberName(e.target.value)}
                className="flex-1 bg-white"
              />
              <Input
                placeholder="Student ID (optional)"
                value={newMemberId}
                onChange={(e) => setNewMemberId(e.target.value)}
                className="sm:w-40 bg-white"
              />
              <Button type="submit" variant="secondary" size="sm" className="shrink-0">
                <Plus className="h-4 w-4" />
                Add Member
              </Button>
            </form>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
