import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { format } from 'date-fns';
import {
  Plus,
  FileText,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  Loader2,
  DollarSign,
  Building,
  Shield,
  Eye,
  ArrowRight,
  Send,
  Calendar,
  TrendingUp,
} from 'lucide-react';

interface InsuranceClaim {
  id: string;
  policy_number: string;
  provider_name: string;
  claim_amount: number | null;
  status: string;
  description: string | null;
  submitted_at: string;
  resolved_at: string | null;
  decision_reason: string | null;
  organization_id: string | null;
}

interface DataRequest {
  id: string;
  organization_id: string;
  organization_name: string;
  purpose: string;
  status: string;
  created_at: string;
  expires_at: string;
}

interface ActiveConsent {
  id: string;
  organization_id: string;
  organization_name: string;
  data_scope: string[];
  expires_at: string;
  status: string;
}

export default function Claims() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [claims, setClaims] = useState<InsuranceClaim[]>([]);
  const [dataRequests, setDataRequests] = useState<DataRequest[]>([]);
  const [activeConsents, setActiveConsents] = useState<ActiveConsent[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState('claims');
  const [formData, setFormData] = useState({
    policy_number: '',
    provider_name: '',
    claim_amount: '',
    description: '',
  });

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth');
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (user) {
      fetchAllData();
    }
  }, [user]);

  const fetchAllData = async () => {
    try {
      // Fetch claims
      const { data: claimsData, error: claimsError } = await supabase
        .from('insurance_claims')
        .select('*')
        .eq('user_id', user!.id)
        .order('submitted_at', { ascending: false });

      if (claimsError) throw claimsError;
      setClaims(claimsData || []);

      // Fetch pending data requests
      const { data: requestsData, error: requestsError } = await supabase
        .from('insurance_data_requests')
        .select('*')
        .eq('patient_user_id', user!.id)
        .eq('status', 'pending')
        .order('created_at', { ascending: false });

      if (requestsError) throw requestsError;

      // Fetch active consents
      const { data: consentsData, error: consentsError } = await supabase
        .from('patient_insurance_consents')
        .select('*')
        .eq('patient_user_id', user!.id)
        .in('status', ['approved', 'active'])
        .is('revoked_at', null)
        .order('created_at', { ascending: false });

      if (consentsError) throw consentsError;

      // Get organization names for requests and consents
      const allOrgIds = [
        ...new Set([
          ...(requestsData?.map(r => r.organization_id) || []),
          ...(consentsData?.map(c => c.organization_id) || []),
        ]),
      ];

      let orgMap: Record<string, string> = {};
      if (allOrgIds.length > 0) {
        const { data: orgs } = await supabase
          .from('insurance_organizations')
          .select('id, organization_name')
          .in('id', allOrgIds);
        orgMap = Object.fromEntries((orgs || []).map(o => [o.id, o.organization_name]));
      }

      setDataRequests(
        (requestsData || []).map(r => ({
          ...r,
          organization_name: orgMap[r.organization_id] || 'Unknown Insurer',
        }))
      );

      setActiveConsents(
        (consentsData || []).map(c => ({
          ...c,
          organization_name: orgMap[c.organization_id] || 'Unknown Insurer',
        }))
      );
    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('Failed to load insurance data');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setSubmitting(true);
    try {
      const { error } = await supabase.from('insurance_claims').insert({
        user_id: user.id,
        policy_number: formData.policy_number,
        provider_name: formData.provider_name,
        claim_amount: formData.claim_amount ? parseFloat(formData.claim_amount) : null,
        description: formData.description || null,
        status: 'pending',
      });

      if (error) throw error;

      toast.success('Claim submitted successfully');
      setIsDialogOpen(false);
      setFormData({
        policy_number: '',
        provider_name: '',
        claim_amount: '',
        description: '',
      });
      fetchAllData();
    } catch (error: any) {
      console.error('Error submitting claim:', error);
      toast.error(error.message || 'Failed to submit claim');
    } finally {
      setSubmitting(false);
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

  const stats = {
    totalClaims: claims.length,
    pendingClaims: claims.filter(c => c.status === 'pending' || c.status === 'in_review').length,
    approvedClaims: claims.filter(c => c.status === 'approved').length,
    totalAmount: claims.reduce((sum, c) => sum + (c.claim_amount || 0), 0),
    pendingRequests: dataRequests.length,
    activeConsents: activeConsents.length,
  };

  if (authLoading) {
    return (
      <DashboardLayout>
        <div className="space-y-6">
          <Skeleton className="h-10 w-64" />
          <Skeleton className="h-96" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-fade-in">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-display font-bold text-foreground">
              Insurance & Claims
            </h1>
            <p className="text-muted-foreground mt-1">
              Manage claims, data requests, and consent permissions
            </p>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="hospi-gradient">
                <Plus className="w-4 h-4 mr-2" />
                New Claim
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Submit Insurance Claim</DialogTitle>
                <DialogDescription>
                  Fill in the details to submit a new insurance claim
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="provider_name">Insurance Provider *</Label>
                  <Input
                    id="provider_name"
                    placeholder="e.g., SafeGuard Insurance"
                    value={formData.provider_name}
                    onChange={(e) =>
                      setFormData({ ...formData, provider_name: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="policy_number">Policy Number *</Label>
                  <Input
                    id="policy_number"
                    placeholder="e.g., SG123456"
                    value={formData.policy_number}
                    onChange={(e) =>
                      setFormData({ ...formData, policy_number: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="claim_amount">Claim Amount ($)</Label>
                  <Input
                    id="claim_amount"
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    value={formData.claim_amount}
                    onChange={(e) =>
                      setFormData({ ...formData, claim_amount: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    placeholder="Describe the claim..."
                    value={formData.description}
                    onChange={(e) =>
                      setFormData({ ...formData, description: e.target.value })
                    }
                    rows={3}
                  />
                </div>
                <div className="flex justify-end gap-3 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setIsDialogOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" className="hospi-gradient" disabled={submitting}>
                    {submitting ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Submitting...
                      </>
                    ) : (
                      <>
                        <FileText className="w-4 h-4 mr-2" />
                        Submit Claim
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="hospi-card">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-primary/10">
                  <FileText className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats.totalClaims}</p>
                  <p className="text-xs text-muted-foreground">Total Claims</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="hospi-card">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-yellow-500/10">
                  <Clock className="w-5 h-5 text-yellow-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats.pendingClaims}</p>
                  <p className="text-xs text-muted-foreground">Pending</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="hospi-card">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-green-500/10">
                  <DollarSign className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">${stats.totalAmount.toLocaleString()}</p>
                  <p className="text-xs text-muted-foreground">Total Amount</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="hospi-card">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-blue-500/10">
                  <Shield className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats.activeConsents}</p>
                  <p className="text-xs text-muted-foreground">Active Consents</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Pending Data Requests Alert */}
        {dataRequests.length > 0 && (
          <Card className="border-primary/30 bg-primary/5">
            <CardContent className="py-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-lg bg-primary/10">
                    <Send className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <p className="font-semibold">
                      {dataRequests.length} Pending Data Request{dataRequests.length > 1 ? 's' : ''}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Insurance companies are requesting access to your health data
                    </p>
                  </div>
                </div>
                <Button onClick={() => navigate('/dashboard')} className="gap-2">
                  Review Requests
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Main Content Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList>
            <TabsTrigger value="claims" className="gap-2">
              <FileText className="w-4 h-4" />
              My Claims ({stats.totalClaims})
            </TabsTrigger>
            <TabsTrigger value="consents" className="gap-2">
              <Shield className="w-4 h-4" />
              Active Consents ({stats.activeConsents})
            </TabsTrigger>
          </TabsList>

          {/* Claims Tab */}
          <TabsContent value="claims" className="mt-6">
            <Card className="hospi-card">
              <CardHeader>
                <CardTitle className="font-display">Your Claims</CardTitle>
                <CardDescription>
                  Track the status of all your insurance claims
                </CardDescription>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="space-y-4">
                    {[1, 2, 3].map((i) => (
                      <Skeleton key={i} className="h-24" />
                    ))}
                  </div>
                ) : claims.length === 0 ? (
                  <div className="text-center py-12">
                    <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="font-semibold text-lg mb-2">No claims yet</h3>
                    <p className="text-muted-foreground mb-4">
                      Submit your first insurance claim to track it here
                    </p>
                    <Button onClick={() => setIsDialogOpen(true)} className="hospi-gradient">
                      <Plus className="w-4 h-4 mr-2" />
                      Submit Claim
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {claims.map((claim) => {
                      const statusInfo = getStatusInfo(claim.status);
                      const StatusIcon = statusInfo.icon;

                      return (
                        <div
                          key={claim.id}
                          className="flex items-center gap-4 p-4 rounded-lg border bg-muted/30 hover:bg-muted/50 transition-colors"
                        >
                          <div className="p-3 rounded-lg bg-primary/10">
                            <Building className="w-5 h-5 text-primary" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <p className="font-medium">{claim.provider_name}</p>
                              <Badge variant="outline" className={statusInfo.className}>
                                <StatusIcon className="w-3 h-3 mr-1" />
                                {statusInfo.label}
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground">
                              Policy #{claim.policy_number}
                            </p>
                            {claim.description && (
                              <p className="text-sm text-muted-foreground mt-1 line-clamp-1">
                                {claim.description}
                              </p>
                            )}
                            {claim.decision_reason && (
                              <p className="text-sm mt-2 p-2 rounded bg-muted">
                                <span className="font-medium">Decision: </span>
                                {claim.decision_reason}
                              </p>
                            )}
                          </div>
                          <div className="text-right shrink-0">
                            {claim.claim_amount && (
                              <div className="flex items-center gap-1 text-lg font-semibold">
                                <DollarSign className="w-4 h-4" />
                                {claim.claim_amount.toLocaleString()}
                              </div>
                            )}
                            <p className="text-xs text-muted-foreground">
                              {format(new Date(claim.submitted_at), 'MMM d, yyyy')}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Consents Tab */}
          <TabsContent value="consents" className="mt-6">
            <Card className="hospi-card">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="font-display">Active Consents</CardTitle>
                    <CardDescription>
                      Insurance companies with access to your health data
                    </CardDescription>
                  </div>
                  <Button variant="outline" onClick={() => navigate('/dashboard/consents')}>
                    Manage All
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="space-y-4">
                    {[1, 2].map((i) => (
                      <Skeleton key={i} className="h-20" />
                    ))}
                  </div>
                ) : activeConsents.length === 0 ? (
                  <div className="text-center py-12">
                    <Shield className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="font-semibold text-lg mb-2">No active consents</h3>
                    <p className="text-muted-foreground">
                      When you approve data requests, they'll appear here
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {activeConsents.map((consent) => (
                      <div
                        key={consent.id}
                        className="flex items-center gap-4 p-4 rounded-lg border hover:border-primary/30 transition-colors"
                      >
                        <div className="p-2 rounded-lg bg-blue-500/10">
                          <Building className="w-5 h-5 text-blue-600" />
                        </div>
                        <div className="flex-1">
                          <p className="font-medium">{consent.organization_name}</p>
                          <div className="flex items-center gap-2 mt-1">
                            <Badge variant="outline" className="text-xs">
                              {consent.data_scope.length} data types
                            </Badge>
                            <span className="text-xs text-muted-foreground">•</span>
                            <span className="text-xs text-muted-foreground flex items-center gap-1">
                              <Calendar className="w-3 h-3" />
                              Expires {format(new Date(consent.expires_at), 'MMM d, yyyy')}
                            </span>
                          </div>
                        </div>
                        <Badge className="bg-green-500/10 text-green-600 border-green-500/20">
                          <CheckCircle className="w-3 h-3 mr-1" />
                          Active
                        </Badge>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Info Card */}
        <Card className="border-muted">
          <CardContent className="py-4">
            <div className="flex items-start gap-4">
              <div className="p-2 rounded-lg bg-muted">
                <AlertCircle className="w-5 h-5 text-muted-foreground" />
              </div>
              <div className="text-sm text-muted-foreground">
                <p className="font-medium text-foreground mb-1">About Insurance Data Sharing</p>
                <p>
                  When you submit a claim, your insurance company may request access to your medical records. 
                  You have full control over what data is shared and can revoke access at any time from the{' '}
                  <Button variant="link" className="h-auto p-0 text-primary" onClick={() => navigate('/dashboard/consents')}>
                    Consents page
                  </Button>.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
