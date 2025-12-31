import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import InsuranceLayout from '@/components/insurance/InsuranceLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Send, Search, Clock, CheckCircle, XCircle, AlertCircle, Plus, Calendar, FileText, Activity, Pill, TestTube, User } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { format, addDays } from 'date-fns';
import DesktopOnlyGuard from '@/components/DesktopOnlyGuard';

const DATA_SCOPE_OPTIONS = [
  { id: 'lab_results', label: 'Lab Results', icon: TestTube },
  { id: 'prescriptions', label: 'Prescriptions', icon: Pill },
  { id: 'imaging', label: 'Imaging Records', icon: FileText },
  { id: 'vitals', label: 'Vital Signs', icon: Activity },
  { id: 'notes', label: 'Clinical Notes', icon: FileText },
  { id: 'all_records', label: 'All Medical Records', icon: FileText },
];

const STATUS_CONFIG = {
  pending: { label: 'Pending', color: 'bg-yellow-500/10 text-yellow-600 border-yellow-500/20', icon: Clock },
  approved: { label: 'Approved', color: 'bg-green-500/10 text-green-600 border-green-500/20', icon: CheckCircle },
  rejected: { label: 'Declined', color: 'bg-red-500/10 text-red-600 border-red-500/20', icon: XCircle },
  expired: { label: 'Expired', color: 'bg-muted text-muted-foreground border-border', icon: AlertCircle },
};

export default function InsuranceRequests() {
  const queryClient = useQueryClient();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  
  // Form state
  const [patientEmail, setPatientEmail] = useState('');
  const [selectedScopes, setSelectedScopes] = useState<string[]>([]);
  const [purpose, setPurpose] = useState('');
  const [claimId, setClaimId] = useState('');
  const [expiryDays, setExpiryDays] = useState('30');
  const [timeRangeStart, setTimeRangeStart] = useState('');
  const [timeRangeEnd, setTimeRangeEnd] = useState('');

  // Fetch current user's organization
  const { data: insuranceUser } = useQuery({
    queryKey: ['insurance-user'],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');
      
      const { data, error } = await supabase
        .from('insurance_users')
        .select('*, insurance_organizations(*)')
        .eq('user_id', user.id)
        .single();
      
      if (error) throw error;
      return data;
    },
  });

  // Fetch data requests
  const { data: requests, isLoading } = useQuery({
    queryKey: ['insurance-data-requests', statusFilter],
    queryFn: async () => {
      let query = supabase
        .from('insurance_data_requests')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (statusFilter !== 'all') {
        query = query.eq('status', statusFilter);
      }
      
      const { data, error } = await query;
      if (error) throw error;
      return data;
    },
    enabled: !!insuranceUser,
  });

  // Fetch claims for linking
  const { data: claims } = useQuery({
    queryKey: ['insurance-claims-for-requests'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('insurance_claims')
        .select('id, policy_number, description, status')
        .order('created_at', { ascending: false })
        .limit(50);
      
      if (error) throw error;
      return data;
    },
    enabled: !!insuranceUser,
  });

  // Create data request mutation
  const createRequestMutation = useMutation({
    mutationFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user || !insuranceUser) throw new Error('Not authenticated');

      // Look up patient by email
      const { data: patientProfile, error: profileError } = await supabase
        .from('profiles')
        .select('user_id')
        .eq('user_id', patientEmail) // This would need to be a proper lookup
        .single();

      // For demo, we'll use the email as a placeholder patient_user_id
      // In production, you'd have a proper patient lookup
      const patientUserId = patientProfile?.user_id || patientEmail;

      const expiresAt = addDays(new Date(), parseInt(expiryDays));

      const { error } = await supabase
        .from('insurance_data_requests')
        .insert({
          organization_id: insuranceUser.organization_id,
          requester_user_id: user.id,
          patient_user_id: patientUserId,
          requested_data_scope: selectedScopes,
          purpose,
          claim_id: claimId || null,
          expires_at: expiresAt.toISOString(),
          time_range_start: timeRangeStart || null,
          time_range_end: timeRangeEnd || null,
        });

      if (error) throw error;

      // Log the action
      await supabase.from('insurance_audit_logs').insert({
        organization_id: insuranceUser.organization_id,
        user_id: user.id,
        action: 'data_request_sent',
        target_type: 'data_request',
        patient_user_id: patientUserId,
        details: { purpose, data_scope: selectedScopes },
      });
    },
    onSuccess: () => {
      toast.success('Data request sent successfully');
      queryClient.invalidateQueries({ queryKey: ['insurance-data-requests'] });
      resetForm();
      setIsDialogOpen(false);
    },
    onError: (error) => {
      toast.error('Failed to send request: ' + error.message);
    },
  });

  const resetForm = () => {
    setPatientEmail('');
    setSelectedScopes([]);
    setPurpose('');
    setClaimId('');
    setExpiryDays('30');
    setTimeRangeStart('');
    setTimeRangeEnd('');
  };

  const toggleScope = (scopeId: string) => {
    setSelectedScopes(prev => 
      prev.includes(scopeId) 
        ? prev.filter(s => s !== scopeId)
        : [...prev, scopeId]
    );
  };

  const filteredRequests = requests?.filter(req => {
    if (!searchQuery) return true;
    return req.purpose.toLowerCase().includes(searchQuery.toLowerCase()) ||
           req.patient_user_id.toLowerCase().includes(searchQuery.toLowerCase());
  });

  const requestCounts = {
    all: requests?.length || 0,
    pending: requests?.filter(r => r.status === 'pending').length || 0,
    approved: requests?.filter(r => r.status === 'approved').length || 0,
    rejected: requests?.filter(r => r.status === 'rejected').length || 0,
    expired: requests?.filter(r => r.status === 'expired').length || 0,
  };

  return (
    <DesktopOnlyGuard>
      <InsuranceLayout>
        <div className="space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-display font-bold">Data Requests</h1>
              <p className="text-muted-foreground mt-1">
                Send and manage patient data access requests
              </p>
            </div>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button className="gap-2">
                  <Plus className="w-4 h-4" />
                  New Request
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Send Data Request</DialogTitle>
                  <DialogDescription>
                    Request access to patient medical records. The patient will receive a notification to approve or decline.
                  </DialogDescription>
                </DialogHeader>
                
                <div className="space-y-6 py-4">
                  {/* Patient Identifier */}
                  <div className="space-y-2">
                    <Label htmlFor="patient-email">Patient Email or ID</Label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        id="patient-email"
                        placeholder="Enter patient email or user ID"
                        value={patientEmail}
                        onChange={(e) => setPatientEmail(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                  </div>

                  {/* Link to Claim (Optional) */}
                  <div className="space-y-2">
                    <Label>Link to Claim (Optional)</Label>
                    <Select value={claimId} onValueChange={setClaimId}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a claim to link" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="">No claim linked</SelectItem>
                        {claims?.map(claim => (
                          <SelectItem key={claim.id} value={claim.id}>
                            {claim.policy_number} - {claim.description?.slice(0, 30)}...
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Data Scope */}
                  <div className="space-y-3">
                    <Label>Requested Data Scope</Label>
                    <div className="grid grid-cols-2 gap-3">
                      {DATA_SCOPE_OPTIONS.map(scope => {
                        const Icon = scope.icon;
                        const isSelected = selectedScopes.includes(scope.id);
                        return (
                          <div
                            key={scope.id}
                            onClick={() => toggleScope(scope.id)}
                            className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                              isSelected 
                                ? 'border-primary bg-primary/5' 
                                : 'border-border hover:border-primary/50'
                            }`}
                          >
                            <Checkbox checked={isSelected} />
                            <Icon className="w-4 h-4 text-muted-foreground" />
                            <span className="text-sm font-medium">{scope.label}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Time Range */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="time-start">Records From</Label>
                      <Input
                        id="time-start"
                        type="date"
                        value={timeRangeStart}
                        onChange={(e) => setTimeRangeStart(e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="time-end">Records Until</Label>
                      <Input
                        id="time-end"
                        type="date"
                        value={timeRangeEnd}
                        onChange={(e) => setTimeRangeEnd(e.target.value)}
                      />
                    </div>
                  </div>

                  {/* Purpose */}
                  <div className="space-y-2">
                    <Label htmlFor="purpose">Purpose of Request</Label>
                    <Textarea
                      id="purpose"
                      placeholder="Explain why you need access to this patient's data..."
                      value={purpose}
                      onChange={(e) => setPurpose(e.target.value)}
                      rows={3}
                    />
                  </div>

                  {/* Expiry */}
                  <div className="space-y-2">
                    <Label>Request Expires In</Label>
                    <Select value={expiryDays} onValueChange={setExpiryDays}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="7">7 days</SelectItem>
                        <SelectItem value="14">14 days</SelectItem>
                        <SelectItem value="30">30 days</SelectItem>
                        <SelectItem value="60">60 days</SelectItem>
                        <SelectItem value="90">90 days</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button 
                    onClick={() => createRequestMutation.mutate()}
                    disabled={!patientEmail || selectedScopes.length === 0 || !purpose || createRequestMutation.isPending}
                    className="gap-2"
                  >
                    <Send className="w-4 h-4" />
                    {createRequestMutation.isPending ? 'Sending...' : 'Send Request'}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {[
              { label: 'Total Requests', value: requestCounts.all, icon: Send, color: 'text-primary' },
              { label: 'Pending', value: requestCounts.pending, icon: Clock, color: 'text-yellow-600' },
              { label: 'Approved', value: requestCounts.approved, icon: CheckCircle, color: 'text-green-600' },
              { label: 'Declined', value: requestCounts.rejected, icon: XCircle, color: 'text-red-600' },
              { label: 'Expired', value: requestCounts.expired, icon: AlertCircle, color: 'text-muted-foreground' },
            ].map(stat => {
              const Icon = stat.icon;
              return (
                <Card key={stat.label} className="hospi-card">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg bg-muted ${stat.color}`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-2xl font-bold">{stat.value}</p>
                        <p className="text-xs text-muted-foreground">{stat.label}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Requests Table */}
          <Card className="hospi-card">
            <CardHeader>
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <CardTitle className="flex items-center gap-2">
                  <FileText className="w-5 h-5" />
                  All Data Requests
                </CardTitle>
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      placeholder="Search requests..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10 w-64"
                    />
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Tabs value={statusFilter} onValueChange={setStatusFilter}>
                <TabsList className="mb-4">
                  <TabsTrigger value="all">All ({requestCounts.all})</TabsTrigger>
                  <TabsTrigger value="pending">Pending ({requestCounts.pending})</TabsTrigger>
                  <TabsTrigger value="approved">Approved ({requestCounts.approved})</TabsTrigger>
                  <TabsTrigger value="rejected">Declined ({requestCounts.rejected})</TabsTrigger>
                  <TabsTrigger value="expired">Expired ({requestCounts.expired})</TabsTrigger>
                </TabsList>

                <TabsContent value={statusFilter} className="mt-0">
                  {isLoading ? (
                    <div className="text-center py-8 text-muted-foreground">Loading requests...</div>
                  ) : filteredRequests?.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      <Send className="w-12 h-12 mx-auto mb-3 opacity-50" />
                      <p>No data requests found</p>
                      <p className="text-sm mt-1">Send your first request to get started</p>
                    </div>
                  ) : (
                    <div className="rounded-lg border overflow-hidden">
                      <Table>
                        <TableHeader>
                          <TableRow className="bg-muted/50">
                            <TableHead>Patient ID</TableHead>
                            <TableHead>Purpose</TableHead>
                            <TableHead>Data Scope</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Sent</TableHead>
                            <TableHead>Expires</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {filteredRequests?.map(request => {
                            const statusConfig = STATUS_CONFIG[request.status as keyof typeof STATUS_CONFIG] || STATUS_CONFIG.pending;
                            const StatusIcon = statusConfig.icon;
                            return (
                              <TableRow key={request.id}>
                                <TableCell className="font-mono text-sm">
                                  {request.patient_user_id.slice(0, 8)}...
                                </TableCell>
                                <TableCell className="max-w-xs truncate">
                                  {request.purpose}
                                </TableCell>
                                <TableCell>
                                  <div className="flex flex-wrap gap-1">
                                    {request.requested_data_scope.slice(0, 2).map((scope: string) => (
                                      <Badge key={scope} variant="outline" className="text-xs">
                                        {scope.replace('_', ' ')}
                                      </Badge>
                                    ))}
                                    {request.requested_data_scope.length > 2 && (
                                      <Badge variant="outline" className="text-xs">
                                        +{request.requested_data_scope.length - 2}
                                      </Badge>
                                    )}
                                  </div>
                                </TableCell>
                                <TableCell>
                                  <Badge className={`gap-1 ${statusConfig.color}`}>
                                    <StatusIcon className="w-3 h-3" />
                                    {statusConfig.label}
                                  </Badge>
                                </TableCell>
                                <TableCell className="text-muted-foreground text-sm">
                                  {format(new Date(request.created_at), 'MMM d, yyyy')}
                                </TableCell>
                                <TableCell className="text-muted-foreground text-sm">
                                  {format(new Date(request.expires_at), 'MMM d, yyyy')}
                                </TableCell>
                              </TableRow>
                            );
                          })}
                        </TableBody>
                      </Table>
                    </div>
                  )}
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>
      </InsuranceLayout>
    </DesktopOnlyGuard>
  );
}
