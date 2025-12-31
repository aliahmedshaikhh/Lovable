import InsuranceLayout from '@/components/insurance/InsuranceLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Settings } from 'lucide-react';
import DesktopOnlyGuard from '@/components/DesktopOnlyGuard';

export default function InsuranceSettings() {
  return (
    <DesktopOnlyGuard>
      <InsuranceLayout>
        <div className="space-y-6">
          <h1 className="text-3xl font-display font-bold">Settings</h1>
          <Card className="hospi-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="w-5 h-5" />
                Account Settings
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">Organization and user settings coming soon.</p>
            </CardContent>
          </Card>
        </div>
      </InsuranceLayout>
    </DesktopOnlyGuard>
  );
}