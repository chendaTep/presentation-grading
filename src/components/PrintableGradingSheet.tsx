import { formatCompactNumber, formatScore, parseFormalDate } from '@/lib/utils'
import type {
  Criterion,
  PresentationDetails,
  SchoolBranding,
} from '@/types/grading'

interface PrintableGradingSheetProps {
  branding: SchoolBranding
  details: PresentationDetails
  criteria: Criterion[]
  earned: number
  maxTotal: number
  percentage: number
}

export function PrintableGradingSheet({
  branding,
  details,
  criteria,
  earned,
  maxTotal,
  percentage,
}: PrintableGradingSheetProps) {
  const isTeam = details.gradingMode === 'team'
  const formalDate = parseFormalDate(details.date)

  return (
    <div
      className="hidden print:block text-black bg-white"
      data-testid="printable-grading-sheet"
    >
      {/* Formal Letterhead with School Logo */}
      <div className="flex items-center justify-between gap-4 border-b-2 border-slate-900 pb-3.5">
        <div className="flex items-center gap-3.5 min-w-0">
          {branding.logoDataUrl && (
            <img
              src={branding.logoDataUrl}
              alt="School logo"
              className="max-h-16 max-w-[140px] shrink-0 object-contain"
            />
          )}
          <div className="min-w-0">
            {branding.schoolName ? (
              <div className="text-base font-bold uppercase tracking-wide text-slate-900">
                {branding.schoolName}
              </div>
            ) : (
              <div className="text-base font-bold uppercase tracking-wide text-slate-900">
                Presentation Evaluation Sheet
              </div>
            )}
            {branding.subtitle && (
              <div className="text-xs text-slate-600 mt-0.5">{branding.subtitle}</div>
            )}
          </div>
        </div>

        <div className="text-right shrink-0">
          <div className="text-sm font-bold uppercase tracking-wider text-slate-900">
            {branding.schoolName ? 'Presentation Grading Sheet' : 'Rubric Evaluation'}
          </div>
          <div className="mt-1 inline-block rounded border border-slate-400 px-2 py-0.5 text-[11px] font-medium text-slate-700">
            {isTeam ? 'Team Scoring' : 'Individual Scoring'}
          </div>
        </div>
      </div>

      {/* Presentation Details Block */}
      <div className="mt-4 rounded-md border border-slate-300 p-3.5 text-xs print-avoid-break">
        <div className="grid grid-cols-12 gap-x-4 gap-y-2.5">
          <div className="col-span-9">
            <span className="font-semibold uppercase tracking-wide text-[10px] text-slate-500 block">
              Presentation Topic / Title
            </span>
            <span className="text-sm font-semibold text-slate-900">
              {details.title || '________________________________________'}
            </span>
          </div>

          <div className="col-span-3">
            <span className="font-semibold uppercase tracking-wide text-[10px] text-slate-500 block">
              Level
            </span>
            <span className="text-xs font-semibold uppercase text-slate-900">
              {details.level ? details.level.toUpperCase() : '________________'}
            </span>
          </div>

          <div className={!isTeam && details.studentId ? 'col-span-4' : 'col-span-5'}>
            <span className="font-semibold uppercase tracking-wide text-[10px] text-slate-500 block">
              {isTeam ? 'Team / Group Name' : 'Student Name'}
            </span>
            <span className="text-xs font-medium text-slate-900">
              {details.presenterName || '____________________________'}
            </span>
          </div>

          {!isTeam && details.studentId && (
            <div className="col-span-3">
              <span className="font-semibold uppercase tracking-wide text-[10px] text-slate-500 block">
                Student ID
              </span>
              <span className="text-xs font-medium text-slate-900">
                {details.studentId}
              </span>
            </div>
          )}

          <div className={!isTeam && details.studentId ? 'col-span-3' : 'col-span-4'}>
            <span className="font-semibold uppercase tracking-wide text-[10px] text-slate-500 block">
              Evaluator
            </span>
            <span className="text-xs font-medium text-slate-900">
              {details.evaluatorName || '______________________'}
            </span>
          </div>

          <div className={!isTeam && details.studentId ? 'col-span-2' : 'col-span-3'}>
            <span className="font-semibold uppercase tracking-wide text-[10px] text-slate-500 block">
              Date
            </span>
            <span className="text-xs font-medium tabular-nums text-slate-900">
              {details.date || '____-__-__'}
            </span>
          </div>

          {isTeam && (
            <div className="col-span-12 border-t border-slate-200 pt-2 mt-0.5">
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-semibold uppercase tracking-wide text-[10px] text-slate-500">
                  Team Members
                </span>
                <span className="text-[10px] italic text-slate-500">
                  All listed members receive the team score below
                </span>
              </div>
              {details.teamMembers.length > 0 ? (
                <div className="mt-1.5 grid grid-cols-2 gap-x-4 gap-y-1">
                  {details.teamMembers.map((member, idx) => (
                    <div key={member.id} className="text-xs text-slate-900">
                      <span className="text-slate-500 mr-1">{idx + 1}.</span>
                      <span className="font-medium">{member.name}</span>
                      {member.studentId && (
                        <span className="text-slate-600 ml-1.5">
                          ({member.studentId})
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-1 text-xs text-slate-400">
                  No team members listed
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Rubric Table */}
      <div className="mt-5">
        <table className="w-full border-collapse border border-slate-300 text-xs">
          <thead>
            <tr className="bg-slate-100 text-slate-900">
              <th className="w-8 border border-slate-300 px-2 py-2 text-center font-semibold">
                #
              </th>
              <th className="border border-slate-300 px-3 py-2 text-left font-semibold">
                Criteria
              </th>
              <th className="w-20 border border-slate-300 px-2.5 py-2 text-right font-semibold">
                Max Score
              </th>
              <th className="w-24 border border-slate-300 px-2.5 py-2 text-right font-semibold">
                Given Score
              </th>
              <th className="w-48 border border-slate-300 px-3 py-2 text-left font-semibold">
                Notes
              </th>
            </tr>
          </thead>
          <tbody>
            {criteria.map((criterion, index) => (
              <tr key={criterion.id} className="print-avoid-break align-top">
                <td className="border border-slate-300 px-2 py-2.5 text-center tabular-nums text-slate-600">
                  {index + 1}
                </td>
                <td className="border border-slate-300 px-3 py-2.5">
                  <div className="font-semibold text-slate-900">
                    {criterion.name || 'Untitled Criterion'}
                  </div>
                  {criterion.description && (
                    <div className="mt-0.5 text-[11px] leading-snug text-slate-600">
                      {criterion.description}
                    </div>
                  )}
                </td>
                <td className="border border-slate-300 px-2.5 py-2.5 text-right tabular-nums text-slate-700">
                  {formatCompactNumber(criterion.maxPoints)}
                </td>
                <td className="border border-slate-300 px-2.5 py-2.5 text-right font-semibold tabular-nums text-slate-900">
                  {criterion.score !== null ? formatScore(criterion.score) : '—'}
                </td>
                <td className="border border-slate-300 px-3 py-2.5 text-[11px] leading-snug text-slate-700 whitespace-pre-wrap">
                  {criterion.note || '—'}
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="bg-slate-100 font-bold text-slate-900 print-avoid-break">
              <td
                colSpan={2}
                className="border border-slate-300 px-3 py-2.5 text-right uppercase tracking-wide text-xs"
              >
                {isTeam ? 'Final Team Score' : 'Final Score'}
              </td>
              <td className="border border-slate-300 px-2.5 py-2.5 text-right tabular-nums">
                {formatScore(maxTotal)}
              </td>
              <td className="border border-slate-300 px-2.5 py-2.5 text-right text-sm tabular-nums">
                {formatScore(earned)}
              </td>
              <td className="border border-slate-300 px-3 py-2.5 text-left text-xs font-semibold tabular-nums">
                {formatScore(earned)} / {formatScore(maxTotal)} ({percentage.toFixed(0)}%)
              </td>
            </tr>
          </tfoot>
        </table>
      </div>

      {/* Overall Feedback */}
      <div className="mt-5 print-avoid-break">
        <div className="text-xs font-semibold uppercase tracking-wide text-slate-700 mb-1.5">
          Overall Feedback &amp; Remarks
        </div>
        <div className="min-h-[72px] rounded-md border border-slate-300 p-3 text-xs leading-relaxed text-slate-800 whitespace-pre-wrap">
          {details.overallNotes || ''}
        </div>
      </div>

      {/* Formal Centered Signature Block (Real Paper Style) */}
      <div className="mt-8 flex justify-center pt-2 print-avoid-break">
        <div className="inline-flex min-w-[240px] flex-col items-center text-black">
          {/* Date & Location line */}
          <div className="text-center text-xs leading-snug">
            {details.signatureLocation ? `${details.signatureLocation}, ` : ''}
            {formalDate ? (
              <>
                {formalDate.month} {formalDate.day}
                <sup className="text-[9px]">{formalDate.suffix}</sup>, {formalDate.year}
              </>
            ) : (
              details.date || '________________________'
            )}
          </div>

          {/* Role / Title */}
          <div className="mt-0.5 text-center text-xs font-bold">
            {details.evaluatorTitle || 'Classroom Teacher'}
          </div>

          {/* Centered Signature Area */}
          <div className="my-2 flex h-16 w-48 items-center justify-center">
            {details.evaluatorSignature && (
              <img
                src={details.evaluatorSignature}
                alt="Evaluator signature"
                className="max-h-16 max-w-full object-contain"
              />
            )}
          </div>

          {/* Teacher Name aligned 1/3 across the signature */}
          <div className="w-48 pl-[33.333%] text-left">
            <span className="whitespace-nowrap text-xs font-bold uppercase tracking-wide text-black">
              {details.evaluatorName || ''}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
