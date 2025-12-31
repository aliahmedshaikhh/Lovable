import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { format } from 'date-fns';
import {
  FileText,
  ArrowRight,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  Building,
  Shield,
  DollarSign,
} from 'lucide-react';

interface InsuranceClaim {
  id: string;
  policy_number: string;
  provider_name: string;
  claim_amount: number | null;
  status: string;
  description: string | null;
  submitted_at: string;
}

interface ActiveConsent {
  id: string;
  organization_name: string;
  expires_at: string;
}

export default function InsuranceClaimsCard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [claims, setClaims] = useState<InsuranceClaim[]>([]);
  const [consents, setConsents] = useState<ActiveConsent[]>([]);
  const [pendingRequests, setPendingRequests] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user]);

  const fetchData = async () => {
    try {
      // Fetch claims
      const { data: claimsData, error: claimsError } = await supabase
        .from('insurance_claims')
        .select('*')
        .eq('user_id', user!.id)
        .order('submitted_at', { ascending: false })
        .limit(3);

      if (claimsError) throw claimsError;
      setClaims(claimsData || []);

      // Fetch pending data requests count
      const { count: requestsCount } = await supabase
        .from('insurance_data_requests')
        .select('*', { count: 'exact', head: true })
        .eq('patient_user_id', user!.id)
        .eq('status', 'pending');

      setPendingRequests(requestsCount || 0);

      // Fetch active consents
      const { data: consentsData, error: consentsError } = await supabase
        .from('patient_insurance_consents')
        .select('id, organization_id, expires_at')
        .eq('patient_user_id', user!.id)
        .in('status', ['approved', 'active'])
        .is('revoked_at', null)
        .limit(3);

      if (consentsError) throw consentsError;

      // Get organization names
      if (consentsData && consentsData.length > 0) {
        const orgIds = [...new Set(consentsData.map(c => c.organization_id))];
        const { data: orgs } = await supabase
          .from('insurance_organizations')
          .select('id, organization_name')
          .in('id', orgIds);

        const orgMap = Object.fromEntries((orgs || []).map(o => [o.id, o.organization_name]));
        setConsents(
          consentsData.map(c => ({
            id: c.id,
            organization_name: orgMap[c.organization_id] || 'Unknown Insurer',
            expires_at: c.expires_at,
          }))
        );
      }
    } catch (error) {
      console.error('Error fetching insurance data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusInfo = (status: string) => {
    switch (status) {
      case 'approved':
        return {
          icon: CheckCircle,
          label: 'Approved',
          className: 'bg-green-500/10 text-green-600 border-green-500/20',
        };
      case 'rejected':
        return {
          icon: XCircle,
          label: 'Rejected',
          className: 'bg-red-500/10 text-red-600 border-red-500/20',
        };
      case 'in_review':
        return {
          icon: AlertCircle,
          label: 'In Review',
          className: 'bg-yellow-500/10 text-yellow-600 border-yellow-500/20',
        };
      default:
        return {
          icon: Clock,
          label: 'Pending',
          className: 'bg-muted text-muted-foreground',
        };
    }
  };

  const inReviewCount = claims.filter((c) => c.status === 'in_review' || c.status === 'pending').length;
  const totalAmount = claims.reduce((sum, c) => sum + (c.claim_amount || 0), 0);

  if (loading) {
    return (
      <Card className="hospi-card">
        <CardHeader>
          <Skeleton className="h-6 w-40" />
        </CardHeader>
        <CardContent>
          <Skeleton className="h-32" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="hospi-card">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-primary" />
            <CardTitle className="font-display">Insurance & Claims</CardTitle>
          </div>
          {pendingRequests > 0 && (
            <Badge className="bg-primary/10 text-primary border-primary/20">
              {pendingRequests} pending request{pendingRequests > 1 ? 's' : ''}
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Summary Stats */}
        <div className="grid grid-cols-3 gap-3">
          <div className="p-3 rounded-lg bg-muted/50 text-center">
            <p className="text-xl font-bold">{claims.length}</p>
            <p className="text-xs text-muted-foreground">Claims</p>
          </div>
          <div className="p-3 rounded-lg bg-muted/50 text-center">
            <p className="text-xl font-bold">{consents.length}</p>
            <p className="text-xs text-muted-foreground">Consents</p>
          </div>
          <div className="p-3 rounded-lg bg-muted/50 text-center">
            <p className="text-xl font-bold">{inReviewCount}</p>
            <p className="text-xs text-muted-foreground">Pending</p>
          </div>
        </div>

        {claims.length === 0 && consents.length === 0 ? (
          <div className="text-center py-4 text-muted-foreground">
            <FileText className="w-10 h-10 mx-auto mb-2 opacity-50" />
            <p className="text-sm">No claims or consents yet</p>
          </div>
        ) : (
          <div className="space-y-3">
            {/* Recent Claims */}
            {claims.slice(0, 2).map((claim) => {
              const statusInfo = getStatusInfo(claim.status);
              const StatusIcon = statusInfo.icon;

              return (
                <div
                  key={claim.id}
                  className="flex items-center gap-3 p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors"
                >
                  <div className="p-2 rounded-lg bg-primary/10">
                    <Building className="w-4 h-4 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-medium truncate">{claim.provider_name}</p>
                      <Badge variant="outline" className={`text-xs ${statusInfo.className}`}>
                        <StatusIcon className="w-3 h-3 mr-1" />
                        {statusInfo.label}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {claim.claim_amount ? `$${claim.claim_amount.toLocaleString()}` : 'No amount'} • {format(new Date(claim.submitted_at), 'MMM d')}
                    </p>
                  </div>
                </div>
              );
            })}

            {/* Active Consents Summary */}
            {consents.length > 0 && (
              <div className="flex items-center gap-3 p-3 rounded-lg bg-blue-500/5 border border-blue-500/20">
                <div className="p-2 rounded-lg bg-blue-500/10">
                  <Shield className="w-4 h-4 text-blue-600" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium">
                    {consents.length} Active Consent{consents.length > 1 ? 's' : ''}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {consents.map(c => c.organization_name).slice(0, 2).join(', ')}
                    {consents.length > 2 && ` +${consents.length - 2} more`}
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-2 pt-2">
          <Button 
            variant="outline" 
            size="sm" 
            className="flex-1"
            onClick={() => navigate('/dashboard/claims')}
          >
            View Claims
            <ArrowRight className="w-3 h-3 ml-1" />
          </Button>
          <Button 
            variant="outline" 
            size="sm" 
            className="flex-1"
            onClick={() => navigate('/dashboard/consents')}
          >
            Manage Consents
            <ArrowRight className="w-3 h-3 ml-1" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
