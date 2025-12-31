import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import InsuranceLayout from '@/components/insurance/InsuranceLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import {
  ClipboardList,
  Search,
  Filter,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  Loader2,
  Eye,
  DollarSign,
} from 'lucide-react';
import DesktopOnlyGuard from '@/components/DesktopOnlyGuard';

interface InsuranceClaim {
  id: string;
  patient_user_id: string | null;
  policy_id: string | null;
  status: string;
  submitted_at: string;
  reviewed_at: string | null;
  claim_amount: number | null;
  description: string | null;
  decision_reason: string | null;
}

export default function InsuranceClaimsManagement() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [claims, setClaims] = useState<InsuranceClaim[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedClaim, setSelectedClaim] = useState<InsuranceClaim | null>(null);
  const [isDecisionDialogOpen, setIsDecisionDialogOpen] = useState(false);
  const [decisionType, setDecisionType] = useState<'approve' | 'reject'>('approve');
  const [decisionReason, setDecisionReason] = useState('');
  const [processing, setProcessing] = useState(false);
  const [orgId, setOrgId] = useState<string | null>(null);

  // Dummy data for patient access requests
  const dummyClaims: InsuranceClaim[] = [
    { id: 'CLM-2024-001', patient_user_id: 'PAT-2024-001', policy_id: 'HLT-78901-A', status: 'pending', submitted_at: '2025-04-10T10:30:00Z', reviewed_at: null, claim_amount: 2500, description: 'Full Medical History access request for annual review', decision_reason: null },
    { id: 'CLM-2024-002', patient_user_id: 'PAT-2024-002', policy_id: 'HLT-45612-B', status: 'approved', submitted_at: '2025-04-08T14:15:00Z', reviewed_at: '2025-04-09T09:00:00Z', claim_amount: 1200, description: 'Lab Results access for claim verification', decision_reason: 'Approved - all documentation verified' },
    { id: 'CLM-2024-003', patient_user_id: 'PAT-2024-003', policy_id: 'HLT-30567-C', status: 'rejected', submitted_at: '2025-04-07T11:45:00Z', reviewed_at: '2025-04-08T16:30:00Z', claim_amount: 3800, description: 'Prescription Records request', decision_reason: 'Patient consent not obtained' },
    { id: 'CLM-2024-004', patient_user_id: 'PAT-2024-004', policy_id: 'HLT-92341-D', status: 'approved', submitted_at: '2025-04-06T09:20:00Z', reviewed_at: '2025-04-07T10:15:00Z', claim_amount: 950, description: 'AI Health Summary for risk assessment', decision_reason: 'Approved for underwriting purposes' },
    { id: 'CLM-2024-005', patient_user_id: 'PAT-2024-005', policy_id: 'HLT-11234-E', status: 'pending', submitted_at: '2025-04-11T08:00:00Z', reviewed_at: null, claim_amount: 4200, description: 'Imaging Reports for surgery pre-authorization', decision_reason: null },
    { id: 'CLM-2024-006', patient_user_id: 'PAT-2024-006', policy_id: 'HLT-55678-F', status: 'in_review', submitted_at: '2025-04-09T15:30:00Z', reviewed_at: null, claim_amount: 1800, description: 'Specialist Notes for second opinion coverage', decision_reason: null },
    { id: 'CLM-2024-007', patient_user_id: 'PAT-2024-007', policy_id: 'HLT-87432-G', status: 'pending', submitted_at: '2025-04-10T13:45:00Z', reviewed_at: null, claim_amount: 5600, description: 'Complete Medical History for policy renewal', decision_reason: null },
    { id: 'CLM-2024-008', patient_user_id: 'PAT-2024-008', policy_id: 'HLT-22109-H', status: 'rejected', submitted_at: '2025-04-05T10:00:00Z', reviewed_at: '2025-04-06T14:20:00Z', claim_amount: 2100, description: 'Lab Results for routine check', decision_reason: 'Duplicate request - already processed' },
    { id: 'CLM-2024-009', patient_user_id: 'PAT-2024-009', policy_id: 'HLT-33456-I', status: 'approved', submitted_at: '2025-04-04T11:30:00Z', reviewed_at: '2025-04-05T09:45:00Z', claim_amount: 7800, description: 'Emergency Room records access', decision_reason: 'Urgent case - expedited approval' },
    { id: 'CLM-2024-010', patient_user_id: 'PAT-2024-010', policy_id: 'HLT-44789-J', status: 'pending', submitted_at: '2025-04-11T16:00:00Z', reviewed_at: null, claim_amount: 3200, description: 'Chronic Care Summary for ongoing treatment', decision_reason: null },
    { id: 'CLM-2024-011', patient_user_id: 'PAT-2024-011', policy_id: 'HLT-55123-K', status: 'approved', submitted_at: '2025-04-03T14:00:00Z', reviewed_at: '2025-04-04T11:30:00Z', claim_amount: 4500, description: 'Full Medical History for new policy', decision_reason: 'Complete records verified' },
    { id: 'CLM-2024-012', patient_user_id: 'PAT-2024-012', policy_id: 'HLT-66890-L', status: 'in_review', submitted_at: '2025-04-10T09:15:00Z', reviewed_at: null, claim_amount: 1500, description: 'Mental Health Records access request', decision_reason: null },
    { id: 'CLM-2024-013', patient_user_id: 'PAT-2024-013', policy_id: 'HLT-77234-M', status: 'pending', submitted_at: '2025-04-12T08:30:00Z', reviewed_at: null, claim_amount: 2800, description: 'Dental Records for coverage review', decision_reason: null },
    { id: 'CLM-2024-014', patient_user_id: 'PAT-2024-014', policy_id: 'HLT-88567-N', status: 'approved', submitted_at: '2025-04-02T12:00:00Z', reviewed_at: '2025-04-03T10:00:00Z', claim_amount: 6200, description: 'Surgery records for reimbursement', decision_reason: 'All criteria met' },
    { id: 'CLM-2024-015', patient_user_id: 'PAT-2024-015', policy_id: 'HLT-99890-O', status: 'rejected', submitted_at: '2025-04-01T15:45:00Z', reviewed_at: '2025-04-02T09:30:00Z', claim_amount: 890, description: 'Vaccination Records request', decision_reason: 'Out of coverage period' },
  ];

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/insurance/auth');
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (user) {
      fetchClaims();
    }
  }, [user]);

  const fetchClaims = async () => {
    try {
      // Get user's organization
      const { data: insuranceUser } = await supabase
        .from('insurance_users')
        .select('organization_id')
        .eq('user_id', user!.id)
        .maybeSingle();

      if (!insuranceUser) {
        navigate('/insurance/auth');
        return;
      }

      setOrgId(insuranceUser.organization_id);

      const { data, error } = await supabase
        .from('insurance_claims')
        .select('*')
        .eq('organization_id', insuranceUser.organization_id)
        .order('submitted_at', { ascending: false });

      if (error) throw error;
      
      // Combine real data with dummy data if no real data exists
      const realClaims = (data as InsuranceClaim[]) || [];
      setClaims(realClaims.length > 0 ? realClaims : dummyClaims);
    } catch (error) {
      console.error('Error fetching claims:', error);
      // Fall back to dummy data on error
      setClaims(dummyClaims);
    } finally {
      setLoading(false);
    }
  };

  const handleDecision = async () => {
    if (!selectedClaim || !user || !orgId) return;

    setProcessing(true);
    try {
      const newStatus = decisionType === 'approve' ? 'approved' : 'rejected';

      const { error: updateError } = await supabase
        .from('insurance_claims')
        .update({
          status: newStatus,
          reviewed_by: user.id,
          reviewed_at: new Date().toISOString(),
          decision_reason: decisionReason || null,
        })
        .eq('id', selectedClaim.id);

      if (updateError) throw updateError;

      // Log the action
      await supabase.from('insurance_audit_logs').insert({
        organization_id: orgId,
        user_id: user.id,
        action: decisionType === 'approve' ? 'approve_claim' : 'reject_claim',
        target_type: 'claim',
        target_id: selectedClaim.id,
        patient_user_id: selectedClaim.patient_user_id,
        details: { reason: decisionReason },
      });

      toast.success(`Claim ${decisionType === 'approve' ? 'approved' : 'rejected'} successfully`);
      setIsDecisionDialogOpen(false);
      setSelectedClaim(null);
      setDecisionReason('');
      fetchClaims();
    } catch (error: any) {
      console.error('Error processing decision:', error);
      toast.error(error.message || 'Failed to process decision');
    } finally {
      setProcessing(false);
    }
  };

  const openDecisionDialog = (claim: InsuranceClaim, type: 'approve' | 'reject') => {
    setSelectedClaim(claim);
    setDecisionType(type);
    setDecisionReason('');
    setIsDecisionDialogOpen(true);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'approved':
        return (
          <Badge className="bg-success/10 text-success border-success/20">
            <CheckCircle className="w-3 h-3 mr-1" />
            Approved
          </Badge>
        );
      case 'rejected':
        return (
          <Badge className="bg-destructive/10 text-destructive border-destructive/20">
            <XCircle className="w-3 h-3 mr-1" />
            Rejected
          </Badge>
        );
      case 'in_review':
        return (
          <Badge className="bg-warning/10 text-warning border-warning/20">
            <AlertCircle className="w-3 h-3 mr-1" />
            Under Review
          </Badge>
        );
      default:
        return (
          <Badge className="bg-muted text-muted-foreground">
            <Clock className="w-3 h-3 mr-1" />
            Pending
          </Badge>
        );
    }
  };

  const maskPatientId = (id: string | null) => {
    if (!id) return 'Unknown';
    return `PAT-${id.slice(0, 4)}...${id.slice(-4)}`;
  };

  const filteredClaims = claims.filter((claim) => {
    const matchesSearch =
      claim.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      claim.policy_id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      claim.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || claim.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  if (authLoading) {
    return (
      <DesktopOnlyGuard>
        <InsuranceLayout>
          <div className="space-y-6">
            <Skeleton className="h-10 w-64" />
            <Skeleton className="h-96" />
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
          <div>
            <h1 className="text-3xl font-display font-bold text-foreground">
              Claims Management
            </h1>
            <p className="text-muted-foreground mt-1">
              Review and process insurance claims
            </p>
          </div>

          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search by claim ID, policy, or description..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[180px]">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="in_review">Under Review</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Claims List */}
          <Card className="hospi-card">
            <CardHeader>
              <CardTitle className="font-display">Claims ({filteredClaims.length})</CardTitle>
              <CardDescription>
                Click on a claim to view details or take action
              </CardDescription>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="space-y-4">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Skeleton key={i} className="h-20" />
                  ))}
                </div>
              ) : filteredClaims.length === 0 ? (
                <div className="text-center py-12">
                  <ClipboardList className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="font-semibold text-lg mb-2">No claims found</h3>
                  <p className="text-muted-foreground">
                    {searchTerm || statusFilter !== 'all'
                      ? 'Try adjusting your filters'
                      : 'Claims will appear here once submitted'}
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredClaims.map((claim) => (
                    <div
                      key={claim.id}
                      className="flex items-center gap-4 p-4 rounded-lg border bg-muted/30 hover:bg-muted/50 transition-colors"
                    >
                      <div className="p-2 rounded-lg bg-primary/10">
                        <ClipboardList className="w-5 h-5 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <p className="font-medium">
                            {claim.policy_id ? `Policy #${claim.policy_id}` : `Claim #${claim.id.slice(0, 8)}`}
                          </p>
                          {getStatusBadge(claim.status)}
                        </div>
                        <p className="text-sm text-muted-foreground">
                          Patient: {maskPatientId(claim.patient_user_id)}
                          {claim.description && ` • ${claim.description.slice(0, 50)}...`}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        {claim.claim_amount && (
                          <div className="flex items-center gap-1 text-lg font-semibold mb-1">
                            <DollarSign className="w-4 h-4" />
                            {claim.claim_amount.toLocaleString()}
                          </div>
                        )}
                        <p className="text-xs text-muted-foreground">
                          {new Date(claim.submitted_at).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => navigate(`/insurance/claims/${claim.id}`)}
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                        {(claim.status === 'pending' || claim.status === 'in_review') && (
                          <>
                            <Button
                              size="sm"
                              variant="outline"
                              className="text-destructive hover:text-destructive"
                              onClick={() => openDecisionDialog(claim, 'reject')}
                            >
                              <XCircle className="w-4 h-4" />
                            </Button>
                            <Button
                              size="sm"
                              className="bg-success hover:bg-success/90"
                              onClick={() => openDecisionDialog(claim, 'approve')}
                            >
                              <CheckCircle className="w-4 h-4" />
                            </Button>
                          </>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Decision Dialog */}
        <Dialog open={isDecisionDialogOpen} onOpenChange={setIsDecisionDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {decisionType === 'approve' ? 'Approve Claim' : 'Reject Claim'}
              </DialogTitle>
              <DialogDescription>
                {decisionType === 'approve'
                  ? 'Confirm approval of this insurance claim'
                  : 'Provide a reason for rejecting this claim'}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              {selectedClaim && (
                <div className="p-4 rounded-lg bg-muted/50">
                  <p className="font-medium">
                    {selectedClaim.policy_id
                      ? `Policy #${selectedClaim.policy_id}`
                      : `Claim #${selectedClaim.id.slice(0, 8)}`}
                  </p>
                  {selectedClaim.claim_amount && (
                    <p className="text-lg font-bold mt-1">
                      ${selectedClaim.claim_amount.toLocaleString()}
                    </p>
                  )}
                </div>
              )}
              <div className="space-y-2">
                <Label>
                  {decisionType === 'approve' ? 'Notes (optional)' : 'Rejection Reason *'}
                </Label>
                <Textarea
                  placeholder={
                    decisionType === 'approve'
                      ? 'Add any notes...'
                      : 'Explain why this claim is being rejected...'
                  }
                  value={decisionReason}
                  onChange={(e) => setDecisionReason(e.target.value)}
                  rows={4}
                />
              </div>
              <div className="flex gap-3">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => setIsDecisionDialogOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  className={`flex-1 ${
                    decisionType === 'approve'
                      ? 'bg-success hover:bg-success/90'
                      : 'bg-destructive hover:bg-destructive/90'
                  }`}
                  disabled={processing || (decisionType === 'reject' && !decisionReason)}
                  onClick={handleDecision}
                >
                  {processing ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Processing...
                    </>
                  ) : decisionType === 'approve' ? (
                    <>
                      <CheckCircle className="w-4 h-4 mr-2" />
                      Approve
                    </>
                  ) : (
                    <>
                      <XCircle className="w-4 h-4 mr-2" />
                      Reject
                    </>
                  )}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </InsuranceLayout>
    </DesktopOnlyGuard>
  );
}