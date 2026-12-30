import { useState } from 'react'
import { BrandingDialog } from '@/components/BrandingDialog'
import { EvaluatorSignatureCard } from '@/components/EvaluatorSignatureCard'
import { HeaderBar } from '@/components/HeaderBar'
import { HistoryDialog } from '@/components/HistoryDialog'
import { OverallFeedbackCard } from '@/components/OverallFeedbackCard'
import { PresentationDetailsCard } from '@/components/PresentationDetailsCard'
import { PrintableGradingSheet } from '@/components/PrintableGradingSheet'
import { RubricEditor } from '@/components/RubricEditor'
import { ScoreSummaryBar } from '@/components/ScoreSummaryBar'
import { useGradingState } from '@/hooks/useGradingState'

export function App() {
  const {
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
  } = useGradingState()

  const [historyOpen, setHistoryOpen] = useState(false)
  const [brandingOpen, setBrandingOpen] = useState(false)

  const handlePrint = () => {
    window.print()
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Interactive Screen Workspace (hidden when printing) */}
      <div className="print:hidden">
        <HeaderBar
          branding={branding}
          historyCount={history.length}
          isEditingSaved={draft.activeSavedId !== null}
          onSaveNew={() => saveEvaluation('new')}
          onUpdateSaved={() => saveEvaluation('update')}
          onOpenHistory={() => setHistoryOpen(true)}
          onOpenBranding={() => setBrandingOpen(true)}
          onPrint={handlePrint}
        />

        <ScoreSummaryBar
          earned={totals.earned}
          maxTotal={totals.maxTotal}
          targetTotal={draft.targetTotal}
          gradedCount={totals.gradedCount}
          totalCriteria={totals.totalCriteria}
          isBalanced={totals.isBalanced}
          percentage={totals.percentage}
          onChangeTargetTotal={setTargetTotal}
          onResetScores={resetScores}
          onResetTemplate={resetTemplate}
        />

        <main className="mx-auto max-w-5xl space-y-6 px-4 py-6 pb-16 sm:px-6">
          <PresentationDetailsCard
            details={draft.details}
            branding={branding}
            onUpdateDetails={updateDetails}
            onAddTeamMember={addTeamMember}
            onUpdateTeamMember={updateTeamMember}
            onRemoveTeamMember={removeTeamMember}
            onOpenBranding={() => setBrandingOpen(true)}
          />

          <RubricEditor
            criteria={draft.criteria}
            scoreStep={draft.scoreStep}
            onChangeScoreStep={setScoreStep}
            onAddCriterion={addCriterion}
            onUpdateCriterion={updateCriterion}
            onDeleteCriterion={deleteCriterion}
            onMoveCriterion={moveCriterion}
          />

          <OverallFeedbackCard
            value={draft.details.overallNotes}
            onChange={(value) => updateDetails('overallNotes', value)}
          />

          <EvaluatorSignatureCard
            signatureDataUrl={draft.details.evaluatorSignature}
            evaluatorName={draft.details.evaluatorName}
            evaluatorTitle={draft.details.evaluatorTitle}
            signatureLocation={draft.details.signatureLocation}
            onChange={(value) => updateDetails('evaluatorSignature', value)}
            onChangeTitle={(value) => updateDetails('evaluatorTitle', value)}
            onChangeLocation={(value) => updateDetails('signatureLocation', value)}
          />

          <footer className="pt-2 text-center text-xs text-muted-foreground">
            All changes are auto-saved locally in your browser. Zero backend, zero accounts.
          </footer>
        </main>

        <HistoryDialog
          open={historyOpen}
          onOpenChange={setHistoryOpen}
          history={history}
          activeSavedId={draft.activeSavedId}
          onLoad={loadEvaluation}
          onDelete={deleteEvaluation}
          onClearAll={clearHistory}
        />

        <BrandingDialog
          open={brandingOpen}
          onOpenChange={setBrandingOpen}
          branding={branding}
          onUpdateBranding={updateBranding}
        />
      </div>

      {/* Formal Print / Save as PDF Sheet */}
      <PrintableGradingSheet
        branding={branding}
        details={draft.details}
        criteria={draft.criteria}
        earned={totals.earned}
        maxTotal={totals.maxTotal}
        percentage={totals.percentage}
      />
    </div>
  )
}

export default App
