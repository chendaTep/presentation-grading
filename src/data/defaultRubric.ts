import { generateId, getTodayDateString } from '@/lib/utils'
import type { Criterion, GradingDraft, SchoolBranding } from '@/types/grading'

export const DEFAULT_TARGET_TOTAL = 10
export const DEFAULT_SCHOOL_LOGO = './school-logo.jpg'

export const DEFAULT_BRANDING: SchoolBranding = {
  schoolName: 'ASEAN School of Cambodia',
  subtitle: '',
  logoDataUrl: DEFAULT_SCHOOL_LOGO,
}

export function createDefaultCriteria(): Criterion[] {
  return [
    {
      id: generateId(),
      name: 'Content & Accuracy',
      description: 'Depth of knowledge, factual accuracy, and relevance to the topic.',
      maxPoints: 3,
      score: null,
      note: '',
    },
    {
      id: generateId(),
      name: 'Delivery & Confidence',
      description: 'Clarity of speech, pacing, voice projection, eye contact, and stage presence.',
      maxPoints: 2,
      score: null,
      note: '',
    },
    {
      id: generateId(),
      name: 'Visuals / Slides',
      description: 'Slide clarity, visual hierarchy, readability, and effective supporting media.',
      maxPoints: 2,
      score: null,
      note: '',
    },
    {
      id: generateId(),
      name: 'Structure & Time Management',
      description: 'Logical flow, clear introduction and conclusion, and adherence to time limits.',
      maxPoints: 1.5,
      score: null,
      note: '',
    },
    {
      id: generateId(),
      name: 'Q&A Handling',
      description: 'Understanding audience questions and delivering composed, accurate responses.',
      maxPoints: 1.5,
      score: null,
      note: '',
    },
  ]
}

export function createInitialDraft(): GradingDraft {
  return {
    activeSavedId: null,
    targetTotal: DEFAULT_TARGET_TOTAL,
    scoreStep: 0.25,
    details: {
      gradingMode: 'team',
      title: '',
      level: '',
      presenterName: '',
      studentId: '',
      teamMembers: [],
      evaluatorName: '',
      evaluatorTitle: 'Classroom Teacher',
      signatureLocation: 'Phnom Penh',
      evaluatorSignature: null,
      date: getTodayDateString(),
      overallNotes: '',
    },
    criteria: createDefaultCriteria(),
  }
}
