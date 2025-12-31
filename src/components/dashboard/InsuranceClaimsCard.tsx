import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import {
  FileText,
  ExternalLink,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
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

export default function InsuranceClaimsCard() {
  const { user } = useAuth();
  const [claims, setClaims] = useState<InsuranceClaim[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchClaims();
    }
  }, [user]);

  const fetchClaims = async () => {
    try {
      const { data, error } = await supabase
        .from('insurance_claims')
        .select('*')
        .eq('user_id', user!.id)
        .order('submitted_at', { ascending: false })
        .limit(5);

      if (error) throw error;
      setClaims(data || []);
    } catch (error) {
      console.error('Error fetching claims:', error);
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
          className: 'bg-success/10 text-success border-success/20',
        };
      case 'rejected':
        return {
          icon: XCircle,
          label: 'Rejected',
          className: 'bg-destructive/10 text-destructive border-destructive/20',
        };
      case 'in_review':
        return {
          icon: AlertCircle,
          label: 'In Review',
          className: 'bg-warning/10 text-warning border-warning/20',
        };
      default:
        return {
          icon: Clock,
          label: 'Pending',
          className: 'bg-muted text-muted-foreground',
        };
    }
  };

  const totalClaims = claims.length;
  const inReviewCount = claims.filter((c) => c.status === 'in_review' || c.status === 'pending').length;

  if (loading) {
    return (
      <Card className="hospi-card">
        <CardHeader>
          <Skeleton className="h-6 w-40" />
        </CardHeader>
        <CardContent>
          <Skeleton className="h-24" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="hospi-card">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <FileText className="w-5 h-5 text-primary" />
          <CardTitle className="font-display">Insurance Claims</CardTitle>
        </div>
      </CardHeader>
      <CardContent>
        {claims.length === 0 ? (
          <div className="text-center py-6 text-muted-foreground">
            <FileText className="w-10 h-10 mx-auto mb-3 opacity-50" />
            <p>No insurance claims</p>
            <p className="text-sm">Submit a claim to track it here</p>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Summary */}
            <div className="p-4 rounded-lg bg-muted/30">
              <div className="flex items-center justify-between mb-2">
                <p className="font-medium">{claims[0]?.provider_name}</p>
                <Badge variant="outline" className="bg-warning/10 text-warning border-warning/20">
                  {inReviewCount > 0 ? `${inReviewCount} In Review` : 'All Processed'}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground">
                Policy #{claims[0]?.policy_number}
              </p>
              <div className="flex items-center justify-between mt-3">
                <div className="flex items-center gap-1 text-sm text-muted-foreground">
                  <Clock className="w-3 h-3" />
                  <span>{totalClaims} Claim{totalClaims !== 1 ? 's' : ''}</span>
                </div>
                <Button variant="default" size="sm" className="hospi-gradient">
                  <ExternalLink className="w-3 h-3 mr-1" />
                  View Details
                </Button>
              </div>
            </div>

            {/* Recent claims list */}
            <div className="space-y-2">
              {claims.slice(0, 3).map((claim) => {
                const statusInfo = getStatusInfo(claim.status);
                const StatusIcon = statusInfo.icon;

                return (
                  <div
                    key={claim.id}
                    className="flex items-center justify-between p-3 rounded-lg bg-muted/20 hover:bg-muted/30 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <StatusIcon className={`w-4 h-4 ${statusInfo.className.split(' ')[1]}`} />
                      <div>
                        <p className="text-sm font-medium">
                          {claim.description || `Claim #${claim.id.slice(0, 8)}`}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(claim.submitted_at).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <Badge variant="outline" className={statusInfo.className}>
                      {statusInfo.label}
                    </Badge>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}