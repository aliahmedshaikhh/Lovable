import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import InsuranceLayout from '@/components/insurance/InsuranceLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import {
  ClipboardList,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  TrendingUp,
  Users,
  FileSearch,
  Send,
  ChevronRight,
} from 'lucide-react';
import DesktopOnlyGuard from '@/components/DesktopOnlyGuard';

interface DashboardStats {
  totalClaims: number;
  pendingReview: number;
  approved: number;
  rejected: number;
  pendingConsent: number;
  avgProcessingDays: number;
}

interface RecentClaim {
  id: string;
  patient_user_id: string;
  policy_id: string | null;
  status: string;
  submitted_at: string;
  claim_amount: number | null;
}

export default function InsuranceDashboard() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState<DashboardStats>({
    totalClaims: 0,
    pendingReview: 0,
    approved: 0,
    rejected: 0,
    pendingConsent: 0,
    avgProcessingDays: 0,
  });
  const [recentClaims, setRecentClaims] = useState<RecentClaim[]>([]);
  const [orgName, setOrgName] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/insurance/auth');
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (user) {
      fetchDashboardData();
    }
  }, [user]);

  const fetchDashboardData = async () => {
    try {
      // Get user's organization
      const { data: insuranceUser } = await supabase
        .from('insurance_users')
        .select('organization_id, insurance_organizations(organization_name)')
        .eq('user_id', user!.id)
        .maybeSingle();

      if (!insuranceUser) {
        navigate('/insurance/auth');
        return;
      }

      const org = insuranceUser.insurance_organizations as { organization_name: string } | null;
      setOrgName(org?.organization_name || 'Organization');

      const orgId = insuranceUser.organization_id;

      // Fetch claims stats
      const { data: claims } = await supabase
        .from('insurance_claims')
        .select('id, status, submitted_at, reviewed_at')
        .eq('organization_id', orgId);

      const claimsData = claims || [];
      const pendingReview = claimsData.filter(c => c.status === 'pending' || c.status === 'in_review').length;
      const approved = claimsData.filter(c => c.status === 'approved').length;
      const rejected = claimsData.filter(c => c.status === 'rejected').length;

      // Calculate average processing time
      const processedClaims = claimsData.filter(c => c.reviewed_at && c.submitted_at);
      let avgDays = 0;
      if (processedClaims.length > 0) {
        const totalDays = processedClaims.reduce((sum, c) => {
          const submitted = new Date(c.submitted_at);
          const reviewed = new Date(c.reviewed_at!);
          return sum + Math.ceil((reviewed.getTime() - submitted.getTime()) / (1000 * 60 * 60 * 24));
        }, 0);
        avgDays = Math.round(totalDays / processedClaims.length);
      }

      // Fetch pending consent requests
      const { count: pendingConsent } = await supabase
        .from('insurance_data_requests')
        .select('*', { count: 'exact', head: true })
        .eq('organization_id', orgId)
        .eq('status', 'pending');

      // Fetch recent claims
      const { data: recentClaimsData } = await supabase
        .from('insurance_claims')
        .select('id, patient_user_id, policy_id, status, submitted_at, claim_amount')
        .eq('organization_id', orgId)
        .order('submitted_at', { ascending: false })
        .limit(5);

      setStats({
        totalClaims: claimsData.length,
        pendingReview,
        approved,
        rejected,
        pendingConsent: pendingConsent || 0,
        avgProcessingDays: avgDays,
      });

      setRecentClaims((recentClaimsData as RecentClaim[]) || []);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'approved':
        return <Badge className="bg-success/10 text-success border-success/20">Approved</Badge>;
      case 'rejected':
        return <Badge className="bg-destructive/10 text-destructive border-destructive/20">Rejected</Badge>;
      case 'in_review':
        return <Badge className="bg-warning/10 text-warning border-warning/20">Under Review</Badge>;
      default:
        return <Badge className="bg-muted text-muted-foreground">Pending</Badge>;
    }
  };

  const maskPatientId = (id: string) => {
    return `PAT-${id.slice(0, 4)}...${id.slice(-4)}`;
  };

  if (authLoading) {
    return (
      <DesktopOnlyGuard>
        <InsuranceLayout>
          <div className="space-y-6">
            <Skeleton className="h-10 w-64" />
            <div className="grid gap-4 md:grid-cols-4">
              {[1, 2, 3, 4].map((i) => (
                <Skeleton key={i} className="h-32" />
              ))}
            </div>
          </div>
        </InsuranceLayout>
      </DesktopOnlyGuard>
    );
  }

  return (
    <DesktopOnlyGuard>
      <InsuranceLayout>
        <div className="space-y-6 animate-fade-in">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-display font-bold text-foreground">
                Dashboard
              </h1>
              <p className="text-muted-foreground mt-1">
                {orgName} • Claims Overview
              </p>
            </div>
            <Button onClick={() => navigate('/insurance/requests')} className="hospi-gradient">
              <Send className="w-4 h-4 mr-2" />
              New Data Request
            </Button>
          </div>

          {/* Stats Grid */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card className="hospi-card">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Total Claims
                </CardTitle>
                <ClipboardList className="w-5 h-5 text-primary" />
              </CardHeader>
              <CardContent>
                {loading ? (
                  <Skeleton className="h-8 w-16" />
                ) : (
                  <div className="text-3xl font-bold font-display">{stats.totalClaims}</div>
                )}
                <p className="text-xs text-muted-foreground mt-1">All time</p>
              </CardContent>
            </Card>

            <Card className="hospi-card">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Pending Review
                </CardTitle>
                <Clock className="w-5 h-5 text-warning" />
              </CardHeader>
              <CardContent>
                {loading ? (
                  <Skeleton className="h-8 w-16" />
                ) : (
                  <div className="text-3xl font-bold font-display">{stats.pendingReview}</div>
                )}
                <p className="text-xs text-muted-foreground mt-1">Requires action</p>
              </CardContent>
            </Card>

            <Card className="hospi-card">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Approval Rate
                </CardTitle>
                <TrendingUp className="w-5 h-5 text-success" />
              </CardHeader>
              <CardContent>
                {loading ? (
                  <Skeleton className="h-8 w-16" />
                ) : (
                  <div className="text-3xl font-bold font-display">
                    {stats.totalClaims > 0
                      ? Math.round((stats.approved / stats.totalClaims) * 100)
                      : 0}%
                  </div>
                )}
                <p className="text-xs text-muted-foreground mt-1">
                  {stats.approved} approved / {stats.rejected} rejected
                </p>
              </CardContent>
            </Card>

            <Card className="hospi-card">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Avg Processing
                </CardTitle>
                <AlertCircle className="w-5 h-5 text-secondary" />
              </CardHeader>
              <CardContent>
                {loading ? (
                  <Skeleton className="h-8 w-16" />
                ) : (
                  <div className="text-3xl font-bold font-display">{stats.avgProcessingDays}</div>
                )}
                <p className="text-xs text-muted-foreground mt-1">Days average</p>
              </CardContent>
            </Card>
          </div>

          {/* Secondary Stats */}
          <div className="grid gap-4 md:grid-cols-2">
            <Card className="hospi-card">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <div className="flex items-center gap-2">
                  <Users className="w-5 h-5 text-primary" />
                  <CardTitle className="text-base font-display">Consent Requests</CardTitle>
                </div>
                <Button variant="ghost" size="sm" onClick={() => navigate('/insurance/requests')}>
                  View All
                  <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between p-4 rounded-lg bg-muted/30">
                  <div>
                    <p className="text-2xl font-bold font-display">{stats.pendingConsent}</p>
                    <p className="text-sm text-muted-foreground">Awaiting patient approval</p>
                  </div>
                  <Button onClick={() => navigate('/insurance/requests')}>
                    <Send className="w-4 h-4 mr-2" />
                    Send Request
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card className="hospi-card">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <div className="flex items-center gap-2">
                  <FileSearch className="w-5 h-5 text-primary" />
                  <CardTitle className="text-base font-display">Quick Actions</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-3">
                  <Button variant="outline" className="h-auto py-3" onClick={() => navigate('/insurance/claims')}>
                    <div className="text-left">
                      <ClipboardList className="w-5 h-5 mb-1" />
                      <p className="font-medium">View Claims</p>
                    </div>
                  </Button>
                  <Button variant="outline" className="h-auto py-3" onClick={() => navigate('/insurance/audit-logs')}>
                    <div className="text-left">
                      <FileSearch className="w-5 h-5 mb-1" />
                      <p className="font-medium">Audit Logs</p>
                    </div>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Recent Claims */}
          <Card className="hospi-card">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="font-display">Recent Claims</CardTitle>
                <CardDescription>Latest claims submitted to your organization</CardDescription>
              </div>
              <Button variant="ghost" onClick={() => navigate('/insurance/claims')}>
                View All
                <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-16" />
                  ))}
                </div>
              ) : recentClaims.length === 0 ? (
                <div className="text-center py-8">
                  <ClipboardList className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="font-semibold text-lg mb-2">No claims yet</h3>
                  <p className="text-muted-foreground">
                    Claims will appear here once submitted
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {recentClaims.map((claim) => (
                    <div
                      key={claim.id}
                      className="flex items-center gap-4 p-4 rounded-lg border bg-muted/30 hover:bg-muted/50 transition-colors cursor-pointer"
                      onClick={() => navigate(`/insurance/claims/${claim.id}`)}
                    >
                      <div className="p-2 rounded-lg bg-primary/10">
                        <ClipboardList className="w-5 h-5 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium">
                          {claim.policy_id ? `Policy #${claim.policy_id}` : `Claim #${claim.id.slice(0, 8)}`}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {maskPatientId(claim.patient_user_id || claim.id)}
                        </p>
                      </div>
                      <div className="text-right">
                        {claim.claim_amount && (
                          <p className="font-semibold">${claim.claim_amount.toLocaleString()}</p>
                        )}
                        <p className="text-xs text-muted-foreground">
                          {new Date(claim.submitted_at).toLocaleDateString()}
                        </p>
                      </div>
                      {getStatusBadge(claim.status)}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </InsuranceLayout>
    </DesktopOnlyGuard>
  );
}