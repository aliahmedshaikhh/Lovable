import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Building2, Clock, LogOut, CheckCircle } from 'lucide-react';
import DesktopOnlyGuard from '@/components/DesktopOnlyGuard';

export default function InsurancePending() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [status, setStatus] = useState<string>('pending');
  const [orgName, setOrgName] = useState<string>('');

  useEffect(() => {
    if (user) {
      checkStatus();
    }
  }, [user]);

  const checkStatus = async () => {
    if (!user) return;

    const { data } = await supabase
      .from('insurance_users')
      .select('verification_status, insurance_organizations(organization_name, compliance_status)')
      .eq('user_id', user.id)
      .maybeSingle();

    if (data) {
      setStatus(data.verification_status);
      const org = data.insurance_organizations as { organization_name: string; compliance_status: string } | null;
      setOrgName(org?.organization_name || '');

      if (data.verification_status === 'verified' && org?.compliance_status === 'verified') {
        navigate('/insurance/dashboard');
      }
    }
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/insurance/auth');
  };

  return (
    <DesktopOnlyGuard>
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-6">
        <Card className="max-w-lg w-full">
          <CardHeader className="text-center">
            <div className="flex items-center justify-center gap-2 mb-4">
              <Building2 className="w-8 h-8 text-primary" />
              <span className="font-display font-bold text-xl">Insurance Portal</span>
            </div>
            <div className="w-16 h-16 rounded-full bg-warning/10 flex items-center justify-center mx-auto mb-4">
              {status === 'verified' ? (
                <CheckCircle className="w-8 h-8 text-success" />
              ) : (
                <Clock className="w-8 h-8 text-warning" />
              )}
            </div>
            <CardTitle className="text-2xl font-display">
              {status === 'verified' ? 'Almost Ready!' : 'Verification Pending'}
            </CardTitle>
            <CardDescription className="text-base">
              {status === 'verified'
                ? 'Your account is verified. Waiting for organization compliance verification.'
                : 'Your organization registration is under review.'}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {orgName && (
              <div className="p-4 rounded-lg bg-muted/50 text-center">
                <p className="text-sm text-muted-foreground">Organization</p>
                <p className="font-semibold text-lg">{orgName}</p>
              </div>
            )}

            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-success flex items-center justify-center shrink-0 mt-0.5">
                  <CheckCircle className="w-4 h-4 text-white" />
                </div>
                <div>
                  <p className="font-medium">Account Created</p>
                  <p className="text-sm text-muted-foreground">Your account has been registered</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className={`w-6 h-6 rounded-full ${status === 'verified' ? 'bg-success' : 'bg-warning'} flex items-center justify-center shrink-0 mt-0.5`}>
                  {status === 'verified' ? (
                    <CheckCircle className="w-4 h-4 text-white" />
                  ) : (
                    <Clock className="w-4 h-4 text-white" />
                  )}
                </div>
                <div>
                  <p className="font-medium">User Verification</p>
                  <p className="text-sm text-muted-foreground">
                    {status === 'verified' ? 'Your identity has been verified' : 'Awaiting admin approval'}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-muted flex items-center justify-center shrink-0 mt-0.5">
                  <Clock className="w-4 h-4 text-muted-foreground" />
                </div>
                <div>
                  <p className="font-medium">Organization Compliance</p>
                  <p className="text-sm text-muted-foreground">Regulatory compliance check pending</p>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-lg bg-primary/5 border border-primary/20">
              <p className="text-sm text-center">
                Our compliance team will review your organization's documentation within 1-3 business days.
                You'll receive an email once approved.
              </p>
            </div>

            <div className="flex gap-3">
              <Button variant="outline" className="flex-1" onClick={checkStatus}>
                Check Status
              </Button>
              <Button variant="ghost" className="flex-1" onClick={handleSignOut}>
                <LogOut className="w-4 h-4 mr-2" />
                Sign Out
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </DesktopOnlyGuard>
  );
}