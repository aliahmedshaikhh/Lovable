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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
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
}

export default function Claims() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [claims, setClaims] = useState<InsuranceClaim[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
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
      fetchClaims();
    }
  }, [user]);

  const fetchClaims = async () => {
    try {
      const { data, error } = await supabase
        .from('insurance_claims')
        .select('*')
        .eq('user_id', user!.id)
        .order('submitted_at', { ascending: false });

      if (error) throw error;
      setClaims(data || []);
    } catch (error) {
      console.error('Error fetching claims:', error);
      toast.error('Failed to load claims');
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
      fetchClaims();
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
              Insurance Claims
            </h1>
            <p className="text-muted-foreground mt-1">
              Submit and track your insurance claims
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

        {/* Claims List */}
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
                      </div>
                      <div className="text-right shrink-0">
                        {claim.claim_amount && (
                          <div className="flex items-center gap-1 text-lg font-semibold">
                            <DollarSign className="w-4 h-4" />
                            {claim.claim_amount.toLocaleString()}
                          </div>
                        )}
                        <p className="text-xs text-muted-foreground">
                          {new Date(claim.submitted_at).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}