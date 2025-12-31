import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Shield,
  Building,
  Search,
  XCircle,
  CheckCircle,
  Clock,
  Calendar,
  FileText,
  AlertTriangle,
  Loader2,
  Eye,
  Download,
  ArrowLeft,
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { format, isPast } from 'date-fns';

interface Consent {
  id: string;
  organization_id: string;
  organization_name: string;
  claim_id: string | null;
  data_scope: string[];
  allow_file_access: boolean;
  purpose: string;
  status: string;
  expires_at: string;
  created_at: string;
  responded_at: string | null;
  revoked_at: string | null;
}

const SCOPE_LABELS: Record<string, { label: string; icon: typeof Eye }> = {
  health_score: { label: 'Health Score', icon: Eye },
  ai_summaries: { label: 'AI Summaries', icon: FileText },
  lab_results: { label: 'Lab Results', icon: FileText },
  imaging: { label: 'Imaging Reports', icon: FileText },
  prescriptions: { label: 'Prescriptions', icon: FileText },
  clinical_notes: { label: 'Clinical Notes', icon: FileText },
  vitals: { label: 'Vital Signs', icon: Eye },
  all_records: { label: 'All Records', icon: FileText },
};

export default function InsuranceConsents() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('active');
  const [selectedConsent, setSelectedConsent] = useState<Consent | null>(null);
  const [revokeDialogOpen, setRevokeDialogOpen] = useState(false);

  // Fetch consents
  const { data: consents, isLoading } = useQuery({
    queryKey: ['patient-insurance-consents', statusFilter],
    queryFn: async () => {
      if (!user) return [];

      const { data, error } = await supabase
        .from('patient_insurance_consents')
        .select('*')
        .eq('patient_user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Fetch organization names
      const orgIds = [...new Set(data.map(c => c.organization_id))];
      const { data: orgs } = await supabase
        .from('insurance_organizations')
        .select('id, organization_name')
        .in('id', orgIds);

      const orgMap = Object.fromEntries((orgs || []).map(o => [o.id, o.organization_name]));

      return data.map(consent => ({
        ...consent,
        organization_name: orgMap[consent.organization_id] || 'Unknown Insurer',
      })) as Consent[];
    },
    enabled: !!user,
  });

  // Revoke consent mutation
  const revokeMutation = useMutation({
    mutationFn: async (consentId: string) => {
      const { error } = await supabase
        .from('patient_insurance_consents')
        .update({
          status: 'revoked',
          revoked_at: new Date().toISOString(),
        })
        .eq('id', consentId);

      if (error) throw error;
    },
    onSuccess: () => {
      toast.success('Consent revoked successfully');
      queryClient.invalidateQueries({ queryKey: ['patient-insurance-consents'] });
      setRevokeDialogOpen(false);
      setSelectedConsent(null);
    },
    onError: (error) => {
      toast.error('Failed to revoke consent: ' + error.message);
    },
  });

  // Filter consents
  const filteredConsents = consents?.filter(consent => {
    // Status filter
    if (statusFilter === 'active') {
      if (consent.status !== 'approved' && consent.status !== 'active') return false;
      if (consent.revoked_at) return false;
      if (isPast(new Date(consent.expires_at))) return false;
    } else if (statusFilter === 'revoked') {
      if (!consent.revoked_at) return false;
    } else if (statusFilter === 'expired') {
      if (consent.revoked_at) return false;
      if (!isPast(new Date(consent.expires_at))) return false;
    }

    // Search filter
    if (searchQuery) {
      return consent.organization_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
             consent.purpose.toLowerCase().includes(searchQuery.toLowerCase());
    }

    return true;
  });

  const consentCounts = {
    active: consents?.filter(c => 
      (c.status === 'approved' || c.status === 'active') && 
      !c.revoked_at && 
      !isPast(new Date(c.expires_at))
    ).length || 0,
    revoked: consents?.filter(c => c.revoked_at).length || 0,
    expired: consents?.filter(c => !c.revoked_at && isPast(new Date(c.expires_at))).length || 0,
  };

  const getStatusBadge = (consent: Consent) => {
    if (consent.revoked_at) {
      return <Badge variant="outline" className="bg-red-500/10 text-red-600 border-red-500/20">Revoked</Badge>;
    }
    if (isPast(new Date(consent.expires_at))) {
      return <Badge variant="outline" className="bg-muted text-muted-foreground">Expired</Badge>;
    }
    return <Badge variant="outline" className="bg-green-500/10 text-green-600 border-green-500/20">Active</Badge>;
  };

  if (authLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-fade-in">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate('/dashboard')}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-3xl font-display font-bold">Insurance Consents</h1>
            <p className="text-muted-foreground mt-1">
              Manage data access permissions granted to insurance companies
            </p>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-3 gap-4">
          <Card className="hospi-card">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-green-500/10">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{consentCounts.active}</p>
                  <p className="text-xs text-muted-foreground">Active Consents</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="hospi-card">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-red-500/10">
                  <XCircle className="w-5 h-5 text-red-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{consentCounts.revoked}</p>
                  <p className="text-xs text-muted-foreground">Revoked</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="hospi-card">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-muted">
                  <Clock className="w-5 h-5 text-muted-foreground" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{consentCounts.expired}</p>
                  <p className="text-xs text-muted-foreground">Expired</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Consents Table */}
        <Card className="hospi-card">
          <CardHeader>
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="w-5 h-5" />
                  Your Consents
                </CardTitle>
                <CardDescription>
                  View and manage all insurance data access permissions
                </CardDescription>
              </div>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search by insurer or purpose..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 w-64"
                />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Tabs value={statusFilter} onValueChange={setStatusFilter}>
              <TabsList className="mb-4">
                <TabsTrigger value="active">Active ({consentCounts.active})</TabsTrigger>
                <TabsTrigger value="revoked">Revoked ({consentCounts.revoked})</TabsTrigger>
                <TabsTrigger value="expired">Expired ({consentCounts.expired})</TabsTrigger>
              </TabsList>

              <TabsContent value={statusFilter} className="mt-0">
                {isLoading ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="w-6 h-6 animate-spin text-primary" />
                  </div>
                ) : filteredConsents?.length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground">
                    <Shield className="w-12 h-12 mx-auto mb-3 opacity-50" />
                    <p>No {statusFilter} consents found</p>
                    {statusFilter === 'active' && (
                      <p className="text-sm mt-1">
                        When you approve insurance data requests, they'll appear here
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="rounded-lg border overflow-hidden">
                    <Table>
                      <TableHeader>
                        <TableRow className="bg-muted/50">
                          <TableHead>Insurance Company</TableHead>
                          <TableHead>Purpose</TableHead>
                          <TableHead>Data Shared</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Expires</TableHead>
                          <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredConsents?.map((consent) => (
                          <TableRow key={consent.id}>
                            <TableCell>
                              <div className="flex items-center gap-3">
                                <div className="p-2 rounded-lg bg-primary/10">
                                  <Building className="w-4 h-4 text-primary" />
                                </div>
                                <span className="font-medium">{consent.organization_name}</span>
                              </div>
                            </TableCell>
                            <TableCell className="max-w-xs truncate text-muted-foreground">
                              {consent.purpose}
                            </TableCell>
                            <TableCell>
                              <div className="flex flex-wrap gap-1">
                                {consent.data_scope.slice(0, 2).map((scope) => (
                                  <Badge key={scope} variant="outline" className="text-xs">
                                    {SCOPE_LABELS[scope]?.label || scope}
                                  </Badge>
                                ))}
                                {consent.data_scope.length > 2 && (
                                  <Badge variant="outline" className="text-xs">
                                    +{consent.data_scope.length - 2}
                                  </Badge>
                                )}
                                {consent.allow_file_access && (
                                  <Badge variant="outline" className="text-xs bg-warning/10 text-warning border-warning/20">
                                    <Download className="w-3 h-3 mr-1" />
                                    Files
                                  </Badge>
                                )}
                              </div>
                            </TableCell>
                            <TableCell>{getStatusBadge(consent)}</TableCell>
                            <TableCell className="text-muted-foreground text-sm">
                              {format(new Date(consent.expires_at), 'MMM d, yyyy')}
                            </TableCell>
                            <TableCell className="text-right">
                              <div className="flex items-center justify-end gap-2">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => setSelectedConsent(consent)}
                                >
                                  <Eye className="w-4 h-4" />
                                </Button>
                                {!consent.revoked_at && !isPast(new Date(consent.expires_at)) && (
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    className="text-destructive hover:text-destructive"
                                    onClick={() => {
                                      setSelectedConsent(consent);
                                      setRevokeDialogOpen(true);
                                    }}
                                  >
                                    <XCircle className="w-4 h-4" />
                                  </Button>
                                )}
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        {/* Info Banner */}
        <Card className="border-primary/20 bg-primary/5">
          <CardContent className="flex items-start gap-4 py-4">
            <div className="p-2 rounded-lg bg-primary/10">
              <AlertTriangle className="w-5 h-5 text-primary" />
            </div>
            <div className="text-sm">
              <p className="font-medium text-foreground">About Insurance Data Consents</p>
              <ul className="mt-2 space-y-1 text-muted-foreground">
                <li>• Revoking a consent immediately stops the insurer's access to your data</li>
                <li>• Expired consents automatically stop data access</li>
                <li>• All consent changes are logged for your records</li>
                <li>• You can grant new consents when insurers request access</li>
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Consent Details Dialog */}
      <Dialog open={!!selectedConsent && !revokeDialogOpen} onOpenChange={() => setSelectedConsent(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Shield className="w-5 h-5 text-primary" />
              Consent Details
            </DialogTitle>
          </DialogHeader>

          {selectedConsent && (
            <div className="space-y-4">
              <div className="p-4 rounded-lg bg-muted/50 space-y-3">
                <div className="flex items-center gap-3">
                  <Building className="w-5 h-5 text-primary" />
                  <div>
                    <p className="font-medium">{selectedConsent.organization_name}</p>
                    <p className="text-sm text-muted-foreground">Insurance Company</p>
                  </div>
                  <div className="ml-auto">
                    {getStatusBadge(selectedConsent)}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-3 border-t">
                  <div>
                    <p className="text-xs text-muted-foreground">Purpose</p>
                    <p className="font-medium text-sm">{selectedConsent.purpose}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Granted On</p>
                    <p className="font-medium text-sm">
                      {selectedConsent.responded_at 
                        ? format(new Date(selectedConsent.responded_at), 'MMM d, yyyy')
                        : 'N/A'}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Expires</p>
                    <p className="font-medium text-sm">
                      {format(new Date(selectedConsent.expires_at), 'MMM d, yyyy')}
                    </p>
                  </div>
                  {selectedConsent.revoked_at && (
                    <div>
                      <p className="text-xs text-muted-foreground">Revoked On</p>
                      <p className="font-medium text-sm text-red-600">
                        {format(new Date(selectedConsent.revoked_at), 'MMM d, yyyy')}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              <div>
                <p className="text-sm font-medium mb-3">Data Shared:</p>
                <div className="space-y-2">
                  {selectedConsent.data_scope.map((scope) => {
                    const scopeInfo = SCOPE_LABELS[scope] || { label: scope, icon: FileText };
                    const ScopeIcon = scopeInfo.icon;
                    return (
                      <div key={scope} className="flex items-center gap-3 p-2 rounded-lg bg-muted/50">
                        <ScopeIcon className="w-4 h-4 text-muted-foreground" />
                        <span className="text-sm">{scopeInfo.label}</span>
                      </div>
                    );
                  })}
                  {selectedConsent.allow_file_access && (
                    <div className="flex items-center gap-3 p-2 rounded-lg bg-warning/10 border border-warning/20">
                      <Download className="w-4 h-4 text-warning" />
                      <span className="text-sm">Original File Access</span>
                    </div>
                  )}
                </div>
              </div>

              {!selectedConsent.revoked_at && !isPast(new Date(selectedConsent.expires_at)) && (
                <DialogFooter>
                  <Button
                    variant="outline"
                    className="text-destructive hover:text-destructive"
                    onClick={() => setRevokeDialogOpen(true)}
                  >
                    <XCircle className="w-4 h-4 mr-2" />
                    Revoke Consent
                  </Button>
                </DialogFooter>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Revoke Confirmation Dialog */}
      <Dialog open={revokeDialogOpen} onOpenChange={setRevokeDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-destructive">
              <AlertTriangle className="w-5 h-5" />
              Revoke Consent
            </DialogTitle>
            <DialogDescription>
              Are you sure you want to revoke {selectedConsent?.organization_name}'s access to your data?
            </DialogDescription>
          </DialogHeader>

          <div className="p-4 rounded-lg bg-destructive/10 border border-destructive/20">
            <p className="text-sm text-destructive">
              This action will immediately stop the insurance company from accessing your health data. 
              This cannot be undone - they will need to request access again.
            </p>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setRevokeDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => selectedConsent && revokeMutation.mutate(selectedConsent.id)}
              disabled={revokeMutation.isPending}
            >
              {revokeMutation.isPending ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <XCircle className="w-4 h-4 mr-2" />
              )}
              Revoke Access
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
