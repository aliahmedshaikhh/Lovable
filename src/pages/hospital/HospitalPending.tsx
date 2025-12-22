import { Link } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Clock, Building2, ArrowLeft } from 'lucide-react';

export default function HospitalPending() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        <div className="flex items-center justify-center gap-2 mb-8">
          <Building2 className="w-10 h-10 text-primary" />
          <span className="font-display font-bold text-2xl hospi-gradient-text">Hospi</span>
        </div>

        <Card className="hospi-card text-center">
          <CardContent className="pt-8 pb-8">
            <div className="w-20 h-20 rounded-full bg-warning/10 flex items-center justify-center mx-auto mb-6">
              <Clock className="w-10 h-10 text-warning" />
            </div>
            <h1 className="text-2xl font-display font-bold mb-4">
              Registration Pending
            </h1>
            <p className="text-muted-foreground mb-6">
              Your hospital registration is currently under review. Our admin team will
              verify your credentials and approve your account within 24-48 hours.
            </p>
            <p className="text-sm text-muted-foreground mb-8">
              You will receive an email notification once your account has been approved.
            </p>
            <Link to="/">
              <Button variant="outline" className="gap-2">
                <ArrowLeft className="w-4 h-4" />
                Back to Home
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}