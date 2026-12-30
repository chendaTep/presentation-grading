import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'

interface OverallFeedbackCardProps {
  value: string
  onChange: (value: string) => void
}

export function OverallFeedbackCard({ value, onChange }: OverallFeedbackCardProps) {
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle>Overall Notes &amp; Feedback</CardTitle>
        <p className="text-xs text-muted-foreground">
          Optional summary remarks, key strengths, and recommendations for improvement.
        </p>
      </CardHeader>
      <CardContent>
        <Textarea
          rows={4}
          placeholder="Write overall presentation feedback here..."
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      </CardContent>
    </Card>
  )
}
