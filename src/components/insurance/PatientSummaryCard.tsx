import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Download } from 'lucide-react';

interface PatientSummaryData {
  name: string;
  patientId: string;
  age: number;
  condition: string;
  medications: string[];
  recentLabs: { name: string; value: string }[];
  aiInsights: string;
}

interface PatientSummaryCardProps {
  patient: PatientSummaryData | null;
  onDownloadReport?: () => void;
}

export default function PatientSummaryCard({ patient, onDownloadReport }: PatientSummaryCardProps) {
  if (!patient) {
    return (
      <Card className="hospi-card">
        <CardContent className="py-8 text-center text-muted-foreground">
          Select a patient from the table above to view their summary
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="hospi-card">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg font-display">
          Patient Summary: {patient.name} - <span className="text-muted-foreground text-base">PID:{patient.patientId}</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="grid gap-2">
          <div className="flex items-start gap-2">
            <span className="w-2 h-2 rounded-sm bg-warning mt-1.5 shrink-0" />
            <span className="text-sm"><strong>Age:</strong> {patient.age}</span>
          </div>
          
          <div className="flex items-start gap-2">
            <span className="w-2 h-2 rounded-sm bg-destructive mt-1.5 shrink-0" />
            <span className="text-sm"><strong>Condition:</strong> {patient.condition}</span>
          </div>
          
          <div className="flex items-start gap-2">
            <span className="w-2 h-2 rounded-sm bg-destructive mt-1.5 shrink-0" />
            <span className="text-sm"><strong>Medications:</strong> {patient.medications.join(', ')}</span>
          </div>
          
          <div className="flex items-start gap-2">
            <span className="w-2 h-2 rounded-sm bg-success mt-1.5 shrink-0" />
            <span className="text-sm">
              <strong>Recent Labs:</strong> {patient.recentLabs.map(l => `${l.name}: ${l.value}`).join(', ')}
            </span>
          </div>
          
          <div className="flex items-start gap-2">
            <span className="w-2 h-2 rounded-sm bg-primary mt-1.5 shrink-0" />
            <span className="text-sm"><strong>AI Insights:</strong> <em>{patient.aiInsights}</em></span>
          </div>
        </div>

        <Button 
          onClick={onDownloadReport} 
          className="mt-4 hospi-gradient"
        >
          <Download className="w-4 h-4 mr-2" />
          Download Report
        </Button>
      </CardContent>
    </Card>
  );
}
