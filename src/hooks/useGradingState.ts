import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  createDefaultCriteria,
  createInitialDraft,
  DEFAULT_BRANDING,
  DEFAULT_TARGET_TOTAL,
} from '@/data/defaultRubric'
import { generateId, getTodayDateString, roundScore } from '@/lib/utils'
import type {
  Criterion,
  GradingDraft,
  PresentationDetails,
  SavedEvaluation,
  SchoolBranding,
  ScoreStep,
  TeamMember,
} from '@/types/grading'

const DRAFT_STORAGE_KEY = 'presentation-grader:draft:v1'
const HISTORY_STORAGE_KEY = 'presentation-grader:history:v1'
const BRANDING_STORAGE_KEY = 'presentation-grader:branding:v2'

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

function normalizeDraft(raw: Partial<GradingDraft> | null): GradingDraft {
  const initial = createInitialDraft()
  if (!raw || typeof raw !== 'object') return initial

  const details = raw.details
    ? {
        ...initial.details,
        ...raw.details,
        teamMembers: Array.isArray(raw.details.teamMembers) ? raw.details.teamMembers : [],
        date: raw.details.date || getTodayDateString(),
      }
    : initial.details

  const criteria =
    Array.isArray(raw.criteria) && raw.criteria.length > 0
      ? raw.criteria.map((c) => ({
          id: c.id || generateId(),
          name: typeof c.name === 'string' ? c.name : '',
          description: typeof c.description === 'string' ? c.description : '',
          maxPoints: typeof c.maxPoints === 'number' && c.maxPoints >= 0 ? roundScore(c.maxPoints) : 0,
          score: typeof c.score === 'number' && !Number.isNaN(c.score) ? roundScore(c.score) : null,
          note: typeof c.note === 'string' ? c.note : '',
        }))
      : initial.criteria

  return {
    activeSavedId: raw.activeSavedId ?? null,
    targetTotal:
      typeof raw.targetTotal === 'number' && raw.targetTotal > 0
        ? roundScore(raw.targetTotal)
        : DEFAULT_TARGET_TOTAL,
    scoreStep: raw.scoreStep === 0.5 ? 0.5 : 0.25,
    details,
    criteria,
  }
}

export function useGradingState() {
  const [draft, setDraft] = useState<GradingDraft>(() =>
    normalizeDraft(loadFromStorage<Partial<GradingDraft> | null>(DRAFT_STORAGE_KEY, null)),
  )

  const [history, setHistory] = useState<SavedEvaluation[]>(() =>
    loadFromStorage<SavedEvaluation[]>(HISTORY_STORAGE_KEY, []),
  )

  const [branding, setBranding] = useState<SchoolBranding>(() => ({
    ...DEFAULT_BRANDING,
    ...loadFromStorage<Partial<SchoolBranding>>(BRANDING_STORAGE_KEY, DEFAULT_BRANDING),
  }))

  // Persist active draft
  useEffect(() => {
    try {
      window.localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft))
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [draft])

  // Persist saved evaluation history
  useEffect(() => {
    try {
      window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history))
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [history])

  // Persist school branding (logo & institution name)
  useEffect(() => {
    try {
      window.localStorage.setItem(BRANDING_STORAGE_KEY, JSON.stringify(branding))
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [branding])

  const totals = useMemo(() => {
    const earned = roundScore(
      draft.criteria.reduce((sum, item) => sum + (item.score ?? 0), 0),
    )
    const maxTotal = roundScore(
      draft.criteria.reduce((sum, item) => sum + (item.maxPoints || 0), 0),
    )
    const gradedCount = draft.criteria.filter((item) => item.score !== null).length
    const isBalanced = Math.abs(maxTotal - draft.targetTotal) < 0.001
    const percentage = maxTotal > 0 ? roundScore((earned / maxTotal) * 100) : 0
    return {
      earned,
      maxTotal,
      gradedCount,
      totalCriteria: draft.criteria.length,
      isBalanced,
      percentage,
    }
  }, [draft.criteria, draft.targetTotal])

  const updateDetails = useCallback(
    <K extends keyof PresentationDetails>(field: K, value: PresentationDetails[K]) => {
      setDraft((prev) => ({
        ...prev,
        details: {
          ...prev.details,
          [field]: value,
        },
      }))
    },
    [],
  )

  const addTeamMember = useCallback((name: string, studentId = '') => {
    const trimmed = name.trim()
    if (!trimmed) return
    const member: TeamMember = {
      id: generateId(),
      name: trimmed,
      studentId: studentId.trim(),
    }
    setDraft((prev) => ({
      ...prev,
      details: {
        ...prev.details,
        teamMembers: [...prev.details.teamMembers, member],
      },
    }))
  }, [])

  const updateTeamMember = useCallback(
    (id: string, patch: Partial<Omit<TeamMember, 'id'>>) => {
      setDraft((prev) => ({
        ...prev,
        details: {
          ...prev.details,
          teamMembers: prev.details.teamMembers.map((m) =>
            m.id === id ? { ...m, ...patch } : m,
          ),
        },
      }))
    },
    [],
  )

  const removeTeamMember = useCallback((id: string) => {
    setDraft((prev) => ({
      ...prev,
      details: {
        ...prev.details,
        teamMembers: prev.details.teamMembers.filter((m) => m.id !== id),
      },
    }))
  }, [])

  const updateBranding = useCallback((patch: Partial<SchoolBranding>) => {
    setBranding((prev) => ({ ...prev, ...patch }))
  }, [])

  const setTargetTotal = useCallback((value: number) => {
    if (Number.isNaN(value) || value <= 0) return
    setDraft((prev) => ({
      ...prev,
      targetTotal: roundScore(Math.min(value, 1000)),
    }))
  }, [])

  const setScoreStep = useCallback((step: ScoreStep) => {
    setDraft((prev) => ({
      ...prev,
      scoreStep: step,
    }))
  }, [])

  const addCriterion = useCallback(
    (name: string, description: string, maxPoints: number) => {
      const safeMax = roundScore(Math.max(0.25, maxPoints))
      const newCriterion: Criterion = {
        id: generateId(),
        name: name.trim(),
        description: description.trim(),
        maxPoints: safeMax,
        score: null,
        note: '',
      }
      setDraft((prev) => ({
        ...prev,
        criteria: [...prev.criteria, newCriterion],
      }))
    },
    [],
  )

  const updateCriterion = useCallback(
    (id: string, patch: Partial<Omit<Criterion, 'id'>>) => {
      setDraft((prev) => ({
        ...prev,
        criteria: prev.criteria.map((c) => {
          if (c.id !== id) return c
          const nextMax =
            patch.maxPoints !== undefined
              ? roundScore(Math.max(0, patch.maxPoints))
              : c.maxPoints

          let nextScore = patch.score !== undefined ? patch.score : c.score
          if (nextScore !== null) {
            nextScore = roundScore(Math.min(Math.max(0, nextScore), nextMax))
          }

          return {
            ...c,
            ...patch,
            maxPoints: nextMax,
            score: nextScore,
          }
        }),
      }))
    },
    [],
  )

  const deleteCriterion = useCallback((id: string) => {
    setDraft((prev) => ({
      ...prev,
      criteria: prev.criteria.filter((c) => c.id !== id),
    }))
  }, [])

  const moveCriterion = useCallback((fromIndex: number, toIndex: number) => {
    setDraft((prev) => {
      if (
        fromIndex < 0 ||
        toIndex < 0 ||
        fromIndex >= prev.criteria.length ||
        toIndex >= prev.criteria.length ||
        fromIndex === toIndex
      ) {
        return prev
      }
      const next = [...prev.criteria]
      const [moved] = next.splice(fromIndex, 1)
      next.splice(toIndex, 0, moved)
      return {
        ...prev,
        criteria: next,
      }
    })
  }, [])

  const resetScores = useCallback((clearPresenterDetails = false) => {
    setDraft((prev) => ({
      ...prev,
      activeSavedId: clearPresenterDetails ? null : prev.activeSavedId,
      details: clearPresenterDetails
        ? {
            ...prev.details,
            title: '',
            level: '',
            presenterName: '',
            studentId: '',
            teamMembers: [],
            date: getTodayDateString(),
            overallNotes: '',
          }
        : {
            ...prev.details,
            overallNotes: '',
          },
      criteria: prev.criteria.map((c) => ({
        ...c,
        score: null,
        note: '',
      })),
    }))
  }, [])

  const resetTemplate = useCallback(() => {
    setDraft((prev) => ({
      ...prev,
      activeSavedId: null,
      targetTotal: DEFAULT_TARGET_TOTAL,
      criteria: createDefaultCriteria(),
    }))
  }, [])

  const saveEvaluation = useCallback(
    (mode: 'new' | 'update' = 'new'): SavedEvaluation => {
      const now = new Date().toISOString()
      const snapshot: SavedEvaluation = {
        id:
          mode === 'update' && draft.activeSavedId
            ? draft.activeSavedId
            : generateId(),
        savedAt: now,
        targetTotal: draft.targetTotal,
        totalScore: totals.earned,
        maxScore: totals.maxTotal,
        details: {
          ...draft.details,
          teamMembers: draft.details.teamMembers.map((m) => ({ ...m })),
        },
        criteria: draft.criteria.map((c) => ({ ...c })),
      }

      setHistory((prev) => {
        const exists = prev.some((item) => item.id === snapshot.id)
        if (exists) {
          return prev.map((item) => (item.id === snapshot.id ? snapshot : item))
        }
        return [snapshot, ...prev]
      })

      setDraft((prev) => ({
        ...prev,
        activeSavedId: snapshot.id,
      }))

      return snapshot
    },
    [draft, totals.earned, totals.maxTotal],
  )

  const loadEvaluation = useCallback((evaluation: SavedEvaluation) => {
    setDraft((prev) => ({
      ...prev,
      activeSavedId: evaluation.id,
      targetTotal: evaluation.targetTotal,
      details: {
        ...evaluation.details,
        level: evaluation.details.level ?? '',
        evaluatorTitle: evaluation.details.evaluatorTitle ?? 'Classroom Teacher',
        signatureLocation: evaluation.details.signatureLocation ?? 'Phnom Penh',
        evaluatorSignature: evaluation.details.evaluatorSignature ?? null,
        teamMembers: (evaluation.details.teamMembers ?? []).map((m) => ({ ...m })),
      },
      criteria: evaluation.criteria.map((c) => ({ ...c })),
    }))
  }, [])

  const deleteEvaluation = useCallback((id: string) => {
    setHistory((prev) => prev.filter((item) => item.id !== id))
    setDraft((prev) =>
      prev.activeSavedId === id ? { ...prev, activeSavedId: null } : prev,
    )
  }, [])

  const clearHistory = useCallback(() => {
    setHistory([])
    setDraft((prev) => ({ ...prev, activeSavedId: null }))
  }, [])

  return {
    draft,
    history,
    branding,
    totals,
    updateDetails,
    addTeamMember,
    updateTeamMember,
    removeTeamMember,
    updateBranding,
    setTargetTotal,
    setScoreStep,
    addCriterion,
    updateCriterion,
    deleteCriterion,
    moveCriterion,
    resetScores,
    resetTemplate,
    saveEvaluation,
    loadEvaluation,
    deleteEvaluation,
    clearHistory,
  }
}
