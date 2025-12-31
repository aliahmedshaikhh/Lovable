import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Stethoscope, Clock, ArrowLeft, LogOut, CheckCircle } from 'lucide-react';

export default function PhysicianPending() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [status, setStatus] = useState<string>('pending');

  useEffect(() => {
    if (!user) {
      navigate('/physician/auth');
      return;
    }

    const checkStatus = async () => {
      const { data } = await supabase
        .from('physician_profiles')
        .select('verification_status')
        .eq('user_id', user.id)
        .maybeSingle();

      if (data) {
        setStatus(data.verification_status);
        if (data.verification_status === 'approved') {
          navigate('/physician/dashboard');
        }
      }
    };

    checkStatus();

    // Poll for status changes
    const interval = setInterval(checkStatus, 10000);
    return () => clearInterval(interval);
  }, [user, navigate]);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-muted-foreground hover:text-emerald-600 mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to home
        </Link>

        <Card className="hospi-card">
          <CardContent className="pt-8 pb-8 text-center">
            <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
              {status === 'pending' ? (
                <Clock className="w-10 h-10 text-emerald-600" />
              ) : (
                <CheckCircle className="w-10 h-10 text-emerald-600" />
              )}
            </div>

            <div className="flex items-center justify-center gap-2 mb-4">
              <Stethoscope className="w-6 h-6 text-emerald-600" />
              <h1 className="text-2xl font-display font-bold">Hospi Physician</h1>
            </div>

            <h2 className="text-xl font-semibold mb-2">
              {status === 'pending' ? 'Registration Pending' : 'Account Suspended'}
            </h2>
            
            <p className="text-muted-foreground mb-6">
              {status === 'pending' 
                ? 'Your physician registration is being reviewed by our admin team. You will be notified once your account is approved.'
                : 'Your account has been suspended. Please contact support for more information.'}
            </p>

            <div className="p-4 bg-muted/50 rounded-lg mb-6">
              <p className="text-sm text-muted-foreground">
                <strong>What happens next?</strong>
                <br />
                Our team will verify your credentials and license information. This typically takes 1-2 business days.
              </p>
            </div>

            <Button
              variant="outline"
              onClick={handleSignOut}
              className="w-full"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Sign Out
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
