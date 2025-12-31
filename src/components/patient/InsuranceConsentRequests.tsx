import { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { toast } from 'sonner';
import {
  Shield,
  Building,
  Check,
  X,
  Clock,
  FileText,
  Calendar,
  Loader2,
  AlertTriangle,
  Eye,
  Download,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { format } from 'date-fns';

interface InsuranceRequest {
  id: string;
  organization_id: string;
  organization_name: string;
  requester_user_id: string;
  purpose: string;
  requested_data_scope: string[];
  time_range_start: string | null;
  time_range_end: string | null;
  status: string;
  created_at: string;
  expires_at: string;
  claim_id: string | null;
}

const scopeLabels: Record<string, { label: string; icon: typeof Eye; description: string }> = {
  health_score: { label: 'Health Score', icon: Eye, description: 'Your overall health score and trends' },
  ai_summaries: { label: 'AI Summaries', icon: FileText, description: 'AI-generated summaries of your records' },
  lab_results: { label: 'Lab Results', icon: FileText, description: 'Laboratory test results' },
  imaging: { label: 'Imaging Reports', icon: FileText, description: 'X-rays, MRI, CT scans' },
  prescriptions: { label: 'Prescriptions', icon: FileText, description: 'Medication history' },
  clinical_notes: { label: 'Clinical Notes', icon: FileText, description: 'Doctor visit notes' },
  file_access: { label: 'Original Files', icon: Download, description: 'Access to original document files' },
};

export default function InsuranceConsentRequests() {
  const { user } = useAuth();
  const [requests, setRequests] = useState<InsuranceRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRequest, setSelectedRequest] = useState<InsuranceRequest | null>(null);
  const [processing, setProcessing] = useState(false);
  const [approvedScopes, setApprovedScopes] = useState<string[]>([]);
  const [allowFileAccess, setAllowFileAccess] = useState(false);

  useEffect(() => {
    if (user) {
      fetchRequests();
      subscribeToRequests();
    }
  }, [user]);

  useEffect(() => {
    if (selectedRequest) {
      setApprovedScopes(selectedRequest.requested_data_scope);
      setAllowFileAccess(selectedRequest.requested_data_scope.includes('file_access'));
    }
  }, [selectedRequest]);

  const fetchRequests = async () => {
    try {
      const { data, error } = await supabase
        .from('insurance_data_requests')
        .select('*')
        .eq('patient_user_id', user!.id)
        .eq('status', 'pending')
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Fetch organization names
      const requestsWithNames: InsuranceRequest[] = [];
      if (data) {
        const orgIds = [...new Set(data.map(r => r.organization_id))];
        const { data: orgs } = await supabase
          .from('insurance_organizations')
          .select('id, organization_name')
          .in('id', orgIds);

        const orgMap = Object.fromEntries((orgs || []).map(o => [o.id, o.organization_name]));

        for (const req of data) {
          requestsWithNames.push({
            ...req,
            organization_name: orgMap[req.organization_id] || 'Unknown Insurer',
          });
        }
      }

      setRequests(requestsWithNames);
    } catch (error) {
      console.error('Error fetching insurance requests:', error);
    } finally {
      setLoading(false);
    }
  };

  const subscribeToRequests = () => {
    const channel = supabase
      .channel('patient-insurance-requests')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'insurance_data_requests',
          filter: `patient_user_id=eq.${user!.id}`,
        },
        () => {
          fetchRequests();
          toast.info('New insurance data request received');
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  };

  const handleResponse = async (approved: boolean) => {
    if (!selectedRequest) return;

    setProcessing(true);

    try {
      // Update the request status
      const { error: updateError } = await supabase
        .from('insurance_data_requests')
        .update({
          status: approved ? 'approved' : 'rejected',
          responded_at: new Date().toISOString(),
        })
        .eq('id', selectedRequest.id);

      if (updateError) throw updateError;

      // If approved, create a consent record
      if (approved) {
        const { error: consentError } = await supabase
          .from('patient_insurance_consents')
          .insert({
            patient_user_id: user!.id,
            organization_id: selectedRequest.organization_id,
            claim_id: selectedRequest.claim_id,
            data_scope: approvedScopes.filter(s => s !== 'file_access'),
            allow_file_access: allowFileAccess,
            purpose: selectedRequest.purpose,
            expires_at: selectedRequest.expires_at,
            status: 'active',
            responded_at: new Date().toISOString(),
          });

        if (consentError) throw consentError;

        // Log the access grant in insurance audit
        await supabase.from('insurance_audit_logs').insert({
          organization_id: selectedRequest.organization_id,
          user_id: selectedRequest.requester_user_id,
          patient_user_id: user!.id,
          action: 'consent_granted',
          target_type: 'insurance_data_request',
          target_id: selectedRequest.id,
          details: {
            approved_scopes: approvedScopes,
            allow_file_access: allowFileAccess,
            expires_at: selectedRequest.expires_at,
          },
        });
      }

      toast.success(
        approved
          ? 'Consent granted to insurance company'
          : 'Request declined'
      );

      setSelectedRequest(null);
      fetchRequests();
    } catch (error: any) {
      console.error('Error processing request:', error);
      toast.error(error.message || 'Failed to process request');
    } finally {
      setProcessing(false);
    }
  };

  const toggleScope = (scope: string) => {
    setApprovedScopes(prev =>
      prev.includes(scope)
        ? prev.filter(s => s !== scope)
        : [...prev, scope]
    );
  };

  if (loading) {
    return null;
  }

  if (requests.length === 0) {
    return null;
  }

  return (
    <>
      <Card className="hospi-card border-primary/30 bg-primary/5">
        <CardHeader className="pb-3">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary/10">
              <Shield className="w-5 h-5 text-primary" />
            </div>
            <div className="flex-1">
              <CardTitle className="text-base font-display">
                Insurance Data Requests
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                {requests.length} insurer{requests.length > 1 ? 's' : ''} requesting access to your data
              </p>
            </div>
            <Badge variant="secondary" className="bg-primary/10 text-primary">
              {requests.length} pending
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {requests.slice(0, 3).map((request) => (
              <div
                key={request.id}
                className="flex items-center gap-4 p-3 rounded-lg bg-background border cursor-pointer hover:border-primary/30 transition-colors"
                onClick={() => setSelectedRequest(request)}
              >
                <div className="p-2 rounded-lg bg-primary/10">
                  <Building className="w-4 h-4 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm">{request.organization_name}</p>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <FileText className="w-3 h-3" />
                    <span>{request.requested_data_scope.length} data types</span>
                    <span>•</span>
                    <Clock className="w-3 h-3" />
                    <span>{format(new Date(request.created_at), 'MMM d')}</span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedRequest(request);
                    }}
                  >
                    <X className="w-4 h-4" />
                  </Button>
                  <Button
                    size="sm"
                    className="h-8 w-8 p-0 bg-success hover:bg-success/90"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedRequest(request);
                    }}
                  >
                    <Check className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))}
            {requests.length > 3 && (
              <p className="text-sm text-center text-muted-foreground">
                +{requests.length - 3} more requests
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Request Details Dialog */}
      <Dialog open={!!selectedRequest} onOpenChange={() => setSelectedRequest(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Shield className="w-5 h-5 text-primary" />
              Insurance Data Request
            </DialogTitle>
            <DialogDescription>
              Review and control what data is shared with {selectedRequest?.organization_name}
            </DialogDescription>
          </DialogHeader>

          {selectedRequest && (
            <div className="space-y-4">
              {/* Organization Info */}
              <div className="p-4 rounded-lg bg-muted/50 space-y-3">
                <div className="flex items-center gap-3">
                  <Building className="w-5 h-5 text-primary" />
                  <div>
                    <p className="font-medium">{selectedRequest.organization_name}</p>
                    <p className="text-sm text-muted-foreground">Insurance Company</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-2 border-t">
                  <div>
                    <p className="text-xs text-muted-foreground">Purpose</p>
                    <p className="font-medium text-sm capitalize">{selectedRequest.purpose.replace('_', ' ')}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Expires</p>
                    <p className="font-medium text-sm">
                      {format(new Date(selectedRequest.expires_at), 'MMM d, yyyy')}
                    </p>
                  </div>
                </div>

                {selectedRequest.time_range_start && selectedRequest.time_range_end && (
                  <div className="pt-2 border-t">
                    <p className="text-xs text-muted-foreground mb-1">Time Range Requested</p>
                    <div className="flex items-center gap-2 text-sm">
                      <Calendar className="w-4 h-4 text-muted-foreground" />
                      <span>
                        {format(new Date(selectedRequest.time_range_start), 'MMM d, yyyy')} - {format(new Date(selectedRequest.time_range_end), 'MMM d, yyyy')}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Data Scope Selection */}
              <div>
                <p className="text-sm font-medium mb-3">Select data to share:</p>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {selectedRequest.requested_data_scope.filter(s => s !== 'file_access').map((scope) => {
                    const scopeInfo = scopeLabels[scope] || { label: scope, icon: FileText, description: '' };
                    const ScopeIcon = scopeInfo.icon;
                    
                    return (
                      <label
                        key={scope}
                        className="flex items-start gap-3 p-3 rounded-lg border cursor-pointer hover:bg-muted/50 transition-colors"
                      >
                        <Checkbox
                          checked={approvedScopes.includes(scope)}
                          onCheckedChange={() => toggleScope(scope)}
                        />
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <ScopeIcon className="w-4 h-4 text-muted-foreground" />
                            <span className="font-medium text-sm">{scopeInfo.label}</span>
                          </div>
                          {scopeInfo.description && (
                            <p className="text-xs text-muted-foreground mt-0.5">{scopeInfo.description}</p>
                          )}
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* File Access Toggle */}
              {selectedRequest.requested_data_scope.includes('file_access') && (
                <div className="p-3 rounded-lg border border-warning/30 bg-warning/5">
                  <label className="flex items-start gap-3 cursor-pointer">
                    <Checkbox
                      checked={allowFileAccess}
                      onCheckedChange={(checked) => setAllowFileAccess(checked as boolean)}
                    />
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <Download className="w-4 h-4 text-warning" />
                        <span className="font-medium text-sm">Allow Original File Access</span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        Permit viewing of original document files (not just summaries)
                      </p>
                    </div>
                  </label>
                </div>
              )}

              {/* Warning */}
              <div className="p-3 rounded-lg bg-muted/50 border flex items-start gap-3">
                <AlertTriangle className="w-4 h-4 text-muted-foreground mt-0.5" />
                <div className="text-xs text-muted-foreground">
                  <p><strong>Your consent is:</strong></p>
                  <ul className="list-disc list-inside mt-1 space-y-0.5">
                    <li>Time-bound until {format(new Date(selectedRequest.expires_at), 'MMMM d, yyyy')}</li>
                    <li>Revocable at any time from your Sharing settings</li>
                    <li>Logged for your records</li>
                  </ul>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-3 pt-2">
                <Button
                  variant="outline"
                  className="flex-1 text-destructive hover:text-destructive"
                  onClick={() => handleResponse(false)}
                  disabled={processing}
                >
                  {processing ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <X className="w-4 h-4 mr-2" />
                  )}
                  Decline
                </Button>
                <Button
                  className="flex-1 bg-success hover:bg-success/90"
                  onClick={() => handleResponse(true)}
                  disabled={processing || approvedScopes.length === 0}
                >
                  {processing ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <Check className="w-4 h-4 mr-2" />
                  )}
                  Grant Access
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
