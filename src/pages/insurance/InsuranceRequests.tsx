import InsuranceLayout from '@/components/insurance/InsuranceLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Send } from 'lucide-react';
import DesktopOnlyGuard from '@/components/DesktopOnlyGuard';

export default function InsuranceRequests() {
  return (
    <DesktopOnlyGuard>
      <InsuranceLayout>
        <div className="space-y-6">
          <h1 className="text-3xl font-display font-bold">Data Requests</h1>
          <Card className="hospi-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Send className="w-5 h-5" />
                Patient Data Requests
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">Send consent requests to patients for accessing their medical data. Feature coming soon.</p>
            </CardContent>
          </Card>
        </div>
      </InsuranceLayout>
    </DesktopOnlyGuard>
  );
}