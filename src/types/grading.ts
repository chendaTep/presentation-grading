export type GradingMode = 'team' | 'individual'

export type ScoreStep = 0.25 | 0.5

export interface TeamMember {
  id: string
  name: string
  studentId: string
}

export interface SchoolBranding {
  schoolName: string
  subtitle: string
  logoDataUrl: string | null
}

export interface PresentationDetails {
  gradingMode: GradingMode
  title: string
  level: string
  presenterName: string
  studentId: string
  teamMembers: TeamMember[]
  evaluatorName: string
  evaluatorTitle: string
  signatureLocation: string
  evaluatorSignature: string | null
  date: string
  overallNotes: string
}

export interface Criterion {
  id: string
  name: string
  description: string
  maxPoints: number
  score: number | null
  note: string
}

export interface GradingDraft {
  activeSavedId: string | null
  targetTotal: number
  scoreStep: ScoreStep
  details: PresentationDetails
  criteria: Criterion[]
}

export interface SavedEvaluation {
  id: string
  savedAt: string
  targetTotal: number
  totalScore: number
  maxScore: number
  details: PresentationDetails
  criteria: Criterion[]
}
