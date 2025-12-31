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
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/sheet';
import { Separator } from '@/components/ui/separator';
import { Progress } from '@/components/ui/progress';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Send, Search, Clock, CheckCircle, XCircle, AlertCircle, Plus, Calendar, FileText, Activity, Pill, TestTube, User, Mail, Link2, ChevronRight, Heart, Droplets, Scale, TrendingUp, TrendingDown, Minus, Download, Eye } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { format, addDays } from 'date-fns';
import DesktopOnlyGuard from '@/components/DesktopOnlyGuard';
import { LineChart, Line, AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

// Dummy health data for approved requests
const getPatientHealthData = (patientEmail: string) => {
  // Generate consistent dummy data based on email
  const seed = patientEmail.length;
  return {
    healthScore: 72 + (seed % 20),
    riskLevel: seed % 3 === 0 ? 'low' : seed % 3 === 1 ? 'medium' : 'high',
    vitals: {
      bloodPressure: { systolic: 115 + (seed % 15), diastolic: 72 + (seed % 10), status: 'normal' },
      heartRate: { value: 68 + (seed % 12), status: 'normal' },
      bloodGlucose: { value: 95 + (seed % 20), status: seed % 4 === 0 ? 'elevated' : 'normal' },
      bmi: { value: 22.5 + (seed % 8) * 0.5, status: 'normal' },
    },
    labResults: [
      { name: 'Cholesterol', value: 180 + (seed % 40), unit: 'mg/dL', status: seed % 3 === 0 ? 'high' : 'normal', range: '< 200' },
      { name: 'HDL', value: 55 + (seed % 15), unit: 'mg/dL', status: 'normal', range: '> 40' },
      { name: 'LDL', value: 100 + (seed % 30), unit: 'mg/dL', status: seed % 4 === 0 ? 'borderline' : 'normal', range: '< 130' },
      { name: 'Triglycerides', value: 120 + (seed % 50), unit: 'mg/dL', status: 'normal', range: '< 150' },
      { name: 'HbA1c', value: (5.2 + (seed % 10) * 0.1).toFixed(1), unit: '%', status: 'normal', range: '< 5.7' },
      { name: 'Creatinine', value: (0.9 + (seed % 5) * 0.1).toFixed(1), unit: 'mg/dL', status: 'normal', range: '0.7-1.3' },
    ],
    vitalTrends: [
      { month: 'Jul', bp: 118, hr: 72, glucose: 98 },
      { month: 'Aug', bp: 120, hr: 70, glucose: 102 },
      { month: 'Sep', bp: 115, hr: 68, glucose: 95 },
      { month: 'Oct', bp: 122, hr: 74, glucose: 100 },
      { month: 'Nov', bp: 119, hr: 71, glucose: 97 },
      { month: 'Dec', bp: 116 + (seed % 10), hr: 69 + (seed % 5), glucose: 96 + (seed % 8) },
    ],
    conditions: [
      { name: 'Hypertension', status: seed % 3 === 0 ? 'Controlled' : 'Monitoring', severity: 'mild' },
      { name: 'Type 2 Diabetes', status: seed % 2 === 0 ? 'Pre-diabetic' : 'Controlled', severity: 'moderate' },
    ],
    medications: [
      { name: 'Lisinopril', dosage: '10mg', frequency: 'Once daily', refillDate: '2025-01-15' },
      { name: 'Metformin', dosage: '500mg', frequency: 'Twice daily', refillDate: '2025-01-20' },
      { name: 'Atorvastatin', dosage: '20mg', frequency: 'Once daily', refillDate: '2025-02-01' },
    ],
    files: [
      { name: 'Blood Panel Results - Dec 2024', type: 'lab_results', date: '2024-12-20', size: '245 KB' },
      { name: 'Chest X-Ray Report', type: 'imaging', date: '2024-12-15', size: '1.2 MB' },
      { name: 'Annual Physical Summary', type: 'notes', date: '2024-12-10', size: '156 KB' },
      { name: 'Cardiology Consultation', type: 'notes', date: '2024-11-28', size: '89 KB' },
      { name: 'Prescription History', type: 'prescriptions', date: '2024-12-22', size: '67 KB' },
    ],
    recordsByType: [
      { name: 'Lab Results', value: 12, color: '#3b82f6' },
      { name: 'Imaging', value: 5, color: '#8b5cf6' },
      { name: 'Clinical Notes', value: 18, color: '#10b981' },
      { name: 'Prescriptions', value: 8, color: '#f59e0b' },
    ],
  };
};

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
  const [selectedRequest, setSelectedRequest] = useState<any>(null);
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

  // Dummy data for data requests
  const dummyRequests = [
    { id: '1', patient_user_id: 'emily.johnson@email.com', purpose: 'Pre-authorization review for cardiac surgery procedure', requested_data_scope: ['lab_results', 'imaging', 'vitals'], status: 'pending', created_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), expires_at: new Date(Date.now() + 28 * 24 * 60 * 60 * 1000).toISOString(), claim_id: null },
    { id: '2', patient_user_id: 'michael.chen@email.com', purpose: 'Claims verification for emergency room visit on Dec 15', requested_data_scope: ['all_records'], status: 'approved', created_at: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(), expires_at: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString(), responded_at: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(), claim_id: 'CLM-2024-0892' },
    { id: '3', patient_user_id: 'sarah.williams@email.com', purpose: 'Annual wellness check coverage confirmation', requested_data_scope: ['vitals', 'notes'], status: 'pending', created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), expires_at: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(), claim_id: null },
    { id: '4', patient_user_id: 'james.rodriguez@email.com', purpose: 'Review of prescription history for chronic condition management', requested_data_scope: ['prescriptions', 'lab_results'], status: 'approved', created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(), expires_at: new Date(Date.now() + 25 * 24 * 60 * 60 * 1000).toISOString(), responded_at: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(), claim_id: 'CLM-2024-0756' },
    { id: '5', patient_user_id: 'lisa.anderson@email.com', purpose: 'Imaging records for orthopedic claim assessment', requested_data_scope: ['imaging'], status: 'rejected', created_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(), expires_at: new Date(Date.now() + 23 * 24 * 60 * 60 * 1000).toISOString(), responded_at: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(), claim_id: null },
    { id: '6', patient_user_id: 'david.thompson@email.com', purpose: 'Verification of lab results for underwriting purposes', requested_data_scope: ['lab_results'], status: 'pending', created_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(), expires_at: new Date(Date.now() + 29 * 24 * 60 * 60 * 1000).toISOString(), claim_id: null },
    { id: '7', patient_user_id: 'jennifer.martinez@email.com', purpose: 'Complete medical history for new policy application', requested_data_scope: ['all_records'], status: 'expired', created_at: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000).toISOString(), expires_at: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(), claim_id: null },
    { id: '8', patient_user_id: 'robert.brown@email.com', purpose: 'Dental procedure pre-authorization', requested_data_scope: ['imaging', 'notes'], status: 'approved', created_at: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(), expires_at: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000).toISOString(), responded_at: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString(), claim_id: 'CLM-2024-0634' },
    { id: '9', patient_user_id: 'amanda.garcia@email.com', purpose: 'Physical therapy coverage assessment', requested_data_scope: ['notes', 'imaging'], status: 'pending', created_at: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(), expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), claim_id: 'CLM-2024-0901' },
    { id: '10', patient_user_id: 'william.lee@email.com', purpose: 'Mental health treatment verification', requested_data_scope: ['notes', 'prescriptions'], status: 'rejected', created_at: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(), expires_at: new Date(Date.now() + 16 * 24 * 60 * 60 * 1000).toISOString(), responded_at: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000).toISOString(), claim_id: null },
    { id: '11', patient_user_id: 'elizabeth.davis@email.com', purpose: 'Maternity care records for claims processing', requested_data_scope: ['lab_results', 'imaging', 'vitals', 'notes'], status: 'approved', created_at: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString(), expires_at: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString(), responded_at: new Date(Date.now() - 18 * 24 * 60 * 60 * 1000).toISOString(), claim_id: 'CLM-2024-0512' },
    { id: '12', patient_user_id: 'christopher.wilson@email.com', purpose: 'Surgical procedure documentation request', requested_data_scope: ['all_records'], status: 'expired', created_at: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString(), expires_at: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(), claim_id: 'CLM-2024-0345' },
    { id: '13', patient_user_id: 'patricia.moore@email.com', purpose: 'Allergy testing results for specialist referral', requested_data_scope: ['lab_results'], status: 'pending', created_at: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(), expires_at: new Date(Date.now() + 24 * 24 * 60 * 60 * 1000).toISOString(), claim_id: null },
    { id: '14', patient_user_id: 'daniel.taylor@email.com', purpose: 'Chronic disease management program enrollment', requested_data_scope: ['prescriptions', 'lab_results', 'vitals'], status: 'approved', created_at: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString(), expires_at: new Date(Date.now() + 52 * 24 * 60 * 60 * 1000).toISOString(), responded_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(), claim_id: null },
    { id: '15', patient_user_id: 'nancy.jackson@email.com', purpose: 'Vision care claim verification', requested_data_scope: ['imaging', 'prescriptions'], status: 'pending', created_at: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(), expires_at: new Date(Date.now() + 18 * 24 * 60 * 60 * 1000).toISOString(), claim_id: 'CLM-2024-0923' },
  ];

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
      // Return dummy data if no real data exists
      if (!data || data.length === 0) {
        const filtered = statusFilter === 'all' 
          ? dummyRequests 
          : dummyRequests.filter(r => r.status === statusFilter);
        return filtered;
      }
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
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 md:gap-4">
            {[
              { label: 'Total', value: requestCounts.all, icon: Send, color: 'text-primary' },
              { label: 'Pending', value: requestCounts.pending, icon: Clock, color: 'text-yellow-600' },
              { label: 'Approved', value: requestCounts.approved, icon: CheckCircle, color: 'text-green-600' },
              { label: 'Declined', value: requestCounts.rejected, icon: XCircle, color: 'text-red-600' },
              { label: 'Expired', value: requestCounts.expired, icon: AlertCircle, color: 'text-muted-foreground' },
            ].map(stat => {
              const Icon = stat.icon;
              return (
                <Card key={stat.label} className="hospi-card">
                  <CardContent className="p-3 md:p-4">
                    <div className="flex items-center gap-2 md:gap-3">
                      <div className={`p-1.5 md:p-2 rounded-lg bg-muted ${stat.color}`}>
                        <Icon className="w-4 h-4 md:w-5 md:h-5" />
                      </div>
                      <div>
                        <p className="text-xl md:text-2xl font-bold">{stat.value}</p>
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
            <CardHeader className="pb-3">
              <div className="flex flex-col gap-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <CardTitle className="flex items-center gap-2 text-lg md:text-xl">
                    <FileText className="w-5 h-5" />
                    All Data Requests
                  </CardTitle>
                  <div className="relative w-full sm:w-auto">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      placeholder="Search requests..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10 w-full sm:w-64"
                    />
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Tabs value={statusFilter} onValueChange={setStatusFilter}>
                <div className="overflow-x-auto -mx-4 px-4 md:mx-0 md:px-0">
                  <TabsList className="mb-4 w-max md:w-auto">
                    <TabsTrigger value="all" className="text-xs md:text-sm">All ({requestCounts.all})</TabsTrigger>
                    <TabsTrigger value="pending" className="text-xs md:text-sm">Pending ({requestCounts.pending})</TabsTrigger>
                    <TabsTrigger value="approved" className="text-xs md:text-sm">Approved ({requestCounts.approved})</TabsTrigger>
                    <TabsTrigger value="rejected" className="text-xs md:text-sm">Declined ({requestCounts.rejected})</TabsTrigger>
                    <TabsTrigger value="expired" className="text-xs md:text-sm">Expired ({requestCounts.expired})</TabsTrigger>
                  </TabsList>
                </div>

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
                    <>
                      {/* Desktop Table View */}
                      <div className="hidden lg:block rounded-lg border overflow-hidden">
                        <Table>
                          <TableHeader>
                            <TableRow className="bg-muted/50">
                              <TableHead>Patient</TableHead>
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
                                <TableRow 
                                  key={request.id} 
                                  className="cursor-pointer hover:bg-muted/50 transition-colors"
                                  onClick={() => setSelectedRequest(request)}
                                >
                                  <TableCell className="font-medium text-sm">
                                    {request.patient_user_id.split('@')[0]}
                                  </TableCell>
                                  <TableCell className="max-w-xs">
                                    <p className="truncate text-sm">{request.purpose}</p>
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

                      {/* Mobile Card View */}
                      <div className="lg:hidden space-y-3">
                        {filteredRequests?.map(request => {
                          const statusConfig = STATUS_CONFIG[request.status as keyof typeof STATUS_CONFIG] || STATUS_CONFIG.pending;
                          const StatusIcon = statusConfig.icon;
                          return (
                            <div 
                              key={request.id} 
                              className="p-4 rounded-lg border bg-card cursor-pointer hover:border-primary/50 transition-colors active:bg-muted/50"
                              onClick={() => setSelectedRequest(request)}
                            >
                              <div className="flex items-start justify-between gap-3 mb-3">
                                <div className="flex-1 min-w-0">
                                  <p className="font-medium text-sm truncate">
                                    {request.patient_user_id.split('@')[0]}
                                  </p>
                                  <p className="text-xs text-muted-foreground">
                                    {request.patient_user_id}
                                  </p>
                                </div>
                                <div className="flex items-center gap-2">
                                  <Badge className={`gap-1 shrink-0 ${statusConfig.color}`}>
                                    <StatusIcon className="w-3 h-3" />
                                    {statusConfig.label}
                                  </Badge>
                                  <ChevronRight className="w-4 h-4 text-muted-foreground" />
                                </div>
                              </div>
                              
                              <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                                {request.purpose}
                              </p>
                              
                              <div className="flex flex-wrap gap-1 mb-3">
                                {request.requested_data_scope.slice(0, 3).map((scope: string) => (
                                  <Badge key={scope} variant="outline" className="text-xs">
                                    {scope.replace('_', ' ')}
                                  </Badge>
                                ))}
                                {request.requested_data_scope.length > 3 && (
                                  <Badge variant="outline" className="text-xs">
                                    +{request.requested_data_scope.length - 3}
                                  </Badge>
                                )}
                              </div>
                              
                              <div className="flex items-center justify-between text-xs text-muted-foreground pt-2 border-t">
                                <span className="flex items-center gap-1">
                                  <Calendar className="w-3 h-3" />
                                  Sent: {format(new Date(request.created_at), 'MMM d')}
                                </span>
                                <span>
                                  Expires: {format(new Date(request.expires_at), 'MMM d, yyyy')}
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </>
                  )}
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>

          {/* Request Detail Sheet */}
          <Sheet open={!!selectedRequest} onOpenChange={(open) => !open && setSelectedRequest(null)}>
            <SheetContent className="w-full sm:max-w-2xl p-0 overflow-hidden">
              <ScrollArea className="h-full">
                <div className="p-6">
                  {selectedRequest && (() => {
                    const statusConfig = STATUS_CONFIG[selectedRequest.status as keyof typeof STATUS_CONFIG] || STATUS_CONFIG.pending;
                    const StatusIcon = statusConfig.icon;
                    const healthData = selectedRequest.status === 'approved' ? getPatientHealthData(selectedRequest.patient_user_id) : null;
                    
                    return (
                      <>
                        <SheetHeader className="pb-4">
                          <div className="flex items-center gap-3">
                            <div className="p-2 rounded-lg bg-primary/10">
                              <FileText className="w-5 h-5 text-primary" />
                            </div>
                            <div className="flex-1">
                              <SheetTitle className="text-lg">Request Details</SheetTitle>
                              <SheetDescription>
                                ID: {selectedRequest.id.slice(0, 8)}...
                              </SheetDescription>
                            </div>
                          </div>
                        </SheetHeader>

                        <div className="space-y-6">
                          {/* Status */}
                          <div className="flex items-center justify-between p-4 rounded-lg bg-muted/50">
                            <span className="text-sm font-medium">Status</span>
                            <Badge className={`gap-1.5 ${statusConfig.color}`}>
                              <StatusIcon className="w-3.5 h-3.5" />
                              {statusConfig.label}
                            </Badge>
                          </div>

                          {/* Patient Info */}
                          <div className="space-y-3">
                            <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Patient Information</h4>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                              <div className="flex items-center gap-3 p-3 rounded-lg border">
                                <User className="w-4 h-4 text-muted-foreground" />
                                <div>
                                  <p className="text-sm font-medium">{selectedRequest.patient_user_id.split('@')[0]}</p>
                                  <p className="text-xs text-muted-foreground">Patient Name</p>
                                </div>
                              </div>
                              <div className="flex items-center gap-3 p-3 rounded-lg border">
                                <Mail className="w-4 h-4 text-muted-foreground" />
                                <div className="min-w-0">
                                  <p className="text-sm font-medium truncate">{selectedRequest.patient_user_id}</p>
                                  <p className="text-xs text-muted-foreground">Email Address</p>
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* APPROVED REQUEST - Health Summary */}
                          {selectedRequest.status === 'approved' && healthData && (
                            <>
                              <Separator />
                              
                              {/* Health Score & Risk */}
                              <div className="space-y-3">
                                <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Health Overview</h4>
                                <div className="grid grid-cols-2 gap-3">
                                  <div className="p-4 rounded-lg border bg-gradient-to-br from-green-500/5 to-green-500/10">
                                    <div className="flex items-center gap-2 mb-2">
                                      <Heart className="w-4 h-4 text-green-600" />
                                      <span className="text-xs text-muted-foreground">Health Score</span>
                                    </div>
                                    <p className="text-3xl font-bold text-green-600">{healthData.healthScore}</p>
                                    <Progress value={healthData.healthScore} className="mt-2 h-1.5" />
                                  </div>
                                  <div className={`p-4 rounded-lg border ${
                                    healthData.riskLevel === 'low' ? 'bg-gradient-to-br from-green-500/5 to-green-500/10' :
                                    healthData.riskLevel === 'medium' ? 'bg-gradient-to-br from-yellow-500/5 to-yellow-500/10' :
                                    'bg-gradient-to-br from-red-500/5 to-red-500/10'
                                  }`}>
                                    <div className="flex items-center gap-2 mb-2">
                                      <Activity className="w-4 h-4 text-muted-foreground" />
                                      <span className="text-xs text-muted-foreground">Risk Level</span>
                                    </div>
                                    <p className={`text-xl font-bold capitalize ${
                                      healthData.riskLevel === 'low' ? 'text-green-600' :
                                      healthData.riskLevel === 'medium' ? 'text-yellow-600' :
                                      'text-red-600'
                                    }`}>{healthData.riskLevel}</p>
                                    <p className="text-xs text-muted-foreground mt-1">Insurance Risk</p>
                                  </div>
                                </div>
                              </div>

                              {/* Vital Signs */}
                              <div className="space-y-3">
                                <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Current Vitals</h4>
                                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                                  <div className="p-3 rounded-lg border text-center">
                                    <Droplets className="w-4 h-4 mx-auto mb-1 text-red-500" />
                                    <p className="text-lg font-bold">{healthData.vitals.bloodPressure.systolic}/{healthData.vitals.bloodPressure.diastolic}</p>
                                    <p className="text-xs text-muted-foreground">Blood Pressure</p>
                                  </div>
                                  <div className="p-3 rounded-lg border text-center">
                                    <Heart className="w-4 h-4 mx-auto mb-1 text-pink-500" />
                                    <p className="text-lg font-bold">{healthData.vitals.heartRate.value}</p>
                                    <p className="text-xs text-muted-foreground">Heart Rate</p>
                                  </div>
                                  <div className="p-3 rounded-lg border text-center">
                                    <Activity className="w-4 h-4 mx-auto mb-1 text-blue-500" />
                                    <p className="text-lg font-bold">{healthData.vitals.bloodGlucose.value}</p>
                                    <p className="text-xs text-muted-foreground">Glucose mg/dL</p>
                                  </div>
                                  <div className="p-3 rounded-lg border text-center">
                                    <Scale className="w-4 h-4 mx-auto mb-1 text-purple-500" />
                                    <p className="text-lg font-bold">{healthData.vitals.bmi.value}</p>
                                    <p className="text-xs text-muted-foreground">BMI</p>
                                  </div>
                                </div>
                              </div>

                              {/* Vital Trends Chart */}
                              <div className="space-y-3">
                                <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">6-Month Trends</h4>
                                <div className="p-4 rounded-lg border bg-card">
                                  <ResponsiveContainer width="100%" height={180}>
                                    <AreaChart data={healthData.vitalTrends}>
                                      <defs>
                                        <linearGradient id="bpGradient" x1="0" y1="0" x2="0" y2="1">
                                          <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                                          <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                                        </linearGradient>
                                        <linearGradient id="hrGradient" x1="0" y1="0" x2="0" y2="1">
                                          <stop offset="5%" stopColor="#ec4899" stopOpacity={0.3}/>
                                          <stop offset="95%" stopColor="#ec4899" stopOpacity={0}/>
                                        </linearGradient>
                                      </defs>
                                      <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                                      <XAxis dataKey="month" tick={{ fontSize: 11 }} className="text-muted-foreground" />
                                      <YAxis tick={{ fontSize: 11 }} className="text-muted-foreground" />
                                      <Tooltip 
                                        contentStyle={{ 
                                          backgroundColor: 'hsl(var(--card))', 
                                          border: '1px solid hsl(var(--border))',
                                          borderRadius: '8px',
                                          fontSize: '12px'
                                        }} 
                                      />
                                      <Area type="monotone" dataKey="bp" stroke="#3b82f6" fill="url(#bpGradient)" name="BP Systolic" />
                                      <Area type="monotone" dataKey="hr" stroke="#ec4899" fill="url(#hrGradient)" name="Heart Rate" />
                                    </AreaChart>
                                  </ResponsiveContainer>
                                </div>
                              </div>

                              {/* Lab Results */}
                              <div className="space-y-3">
                                <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Lab Results Summary</h4>
                                <div className="space-y-2">
                                  {healthData.labResults.map((lab, idx) => (
                                    <div key={idx} className="flex items-center justify-between p-3 rounded-lg border">
                                      <div className="flex items-center gap-3">
                                        <TestTube className="w-4 h-4 text-muted-foreground" />
                                        <div>
                                          <p className="text-sm font-medium">{lab.name}</p>
                                          <p className="text-xs text-muted-foreground">Normal: {lab.range}</p>
                                        </div>
                                      </div>
                                      <div className="text-right">
                                        <p className={`text-sm font-bold ${
                                          lab.status === 'normal' ? 'text-green-600' :
                                          lab.status === 'borderline' ? 'text-yellow-600' :
                                          'text-red-600'
                                        }`}>
                                          {lab.value} {lab.unit}
                                        </p>
                                        <Badge variant="outline" className={`text-xs ${
                                          lab.status === 'normal' ? 'text-green-600 border-green-200' :
                                          lab.status === 'borderline' ? 'text-yellow-600 border-yellow-200' :
                                          'text-red-600 border-red-200'
                                        }`}>
                                          {lab.status}
                                        </Badge>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>

                              {/* Records by Type Chart */}
                              <div className="space-y-3">
                                <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Records by Category</h4>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                  <div className="p-4 rounded-lg border bg-card flex items-center justify-center">
                                    <ResponsiveContainer width="100%" height={150}>
                                      <PieChart>
                                        <Pie
                                          data={healthData.recordsByType}
                                          cx="50%"
                                          cy="50%"
                                          innerRadius={35}
                                          outerRadius={55}
                                          paddingAngle={4}
                                          dataKey="value"
                                        >
                                          {healthData.recordsByType.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.color} />
                                          ))}
                                        </Pie>
                                        <Tooltip 
                                          contentStyle={{ 
                                            backgroundColor: 'hsl(var(--card))', 
                                            border: '1px solid hsl(var(--border))',
                                            borderRadius: '8px',
                                            fontSize: '12px'
                                          }} 
                                        />
                                      </PieChart>
                                    </ResponsiveContainer>
                                  </div>
                                  <div className="space-y-2">
                                    {healthData.recordsByType.map((record, idx) => (
                                      <div key={idx} className="flex items-center justify-between p-2 rounded-lg border">
                                        <div className="flex items-center gap-2">
                                          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: record.color }} />
                                          <span className="text-sm">{record.name}</span>
                                        </div>
                                        <span className="text-sm font-bold">{record.value}</span>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              </div>

                              {/* Medications */}
                              <div className="space-y-3">
                                <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Current Medications</h4>
                                <div className="space-y-2">
                                  {healthData.medications.map((med, idx) => (
                                    <div key={idx} className="flex items-center justify-between p-3 rounded-lg border">
                                      <div className="flex items-center gap-3">
                                        <Pill className="w-4 h-4 text-orange-500" />
                                        <div>
                                          <p className="text-sm font-medium">{med.name}</p>
                                          <p className="text-xs text-muted-foreground">{med.dosage} • {med.frequency}</p>
                                        </div>
                                      </div>
                                      <p className="text-xs text-muted-foreground">Refill: {med.refillDate}</p>
                                    </div>
                                  ))}
                                </div>
                              </div>

                              {/* Files */}
                              <div className="space-y-3">
                                <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Available Files</h4>
                                <div className="space-y-2">
                                  {healthData.files.map((file, idx) => (
                                    <div key={idx} className="flex items-center justify-between p-3 rounded-lg border hover:bg-muted/50 transition-colors">
                                      <div className="flex items-center gap-3 min-w-0 flex-1">
                                        <FileText className="w-4 h-4 text-blue-500 shrink-0" />
                                        <div className="min-w-0">
                                          <p className="text-sm font-medium truncate">{file.name}</p>
                                          <p className="text-xs text-muted-foreground">{file.date} • {file.size}</p>
                                        </div>
                                      </div>
                                      <div className="flex items-center gap-1 shrink-0">
                                        <Button variant="ghost" size="icon" className="h-8 w-8">
                                          <Eye className="w-4 h-4" />
                                        </Button>
                                        <Button variant="ghost" size="icon" className="h-8 w-8">
                                          <Download className="w-4 h-4" />
                                        </Button>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            </>
                          )}

                          {/* Non-approved requests show basic info */}
                          {selectedRequest.status !== 'approved' && (
                            <>
                              <Separator />

                              {/* Purpose */}
                              <div className="space-y-3">
                                <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Purpose</h4>
                                <p className="text-sm leading-relaxed bg-muted/30 p-4 rounded-lg">
                                  {selectedRequest.purpose}
                                </p>
                              </div>

                              <Separator />

                              {/* Data Scope */}
                              <div className="space-y-3">
                                <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Requested Data</h4>
                                <div className="flex flex-wrap gap-2">
                                  {selectedRequest.requested_data_scope.map((scope: string) => {
                                    const scopeConfig = DATA_SCOPE_OPTIONS.find(s => s.id === scope);
                                    const Icon = scopeConfig?.icon || FileText;
                                    return (
                                      <Badge key={scope} variant="secondary" className="gap-1.5 py-1.5 px-3">
                                        <Icon className="w-3.5 h-3.5" />
                                        {scopeConfig?.label || scope.replace('_', ' ')}
                                      </Badge>
                                    );
                                  })}
                                </div>
                              </div>
                            </>
                          )}

                          <Separator />

                          {/* Linked Claim */}
                          {selectedRequest.claim_id && (
                            <>
                              <div className="space-y-3">
                                <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Linked Claim</h4>
                                <div className="flex items-center gap-3 p-3 rounded-lg border">
                                  <Link2 className="w-4 h-4 text-muted-foreground" />
                                  <div>
                                    <p className="text-sm font-medium">{selectedRequest.claim_id}</p>
                                    <p className="text-xs text-muted-foreground">Claim Reference</p>
                                  </div>
                                </div>
                              </div>
                              <Separator />
                            </>
                          )}

                          {/* Dates */}
                          <div className="space-y-3">
                            <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Timeline</h4>
                            <div className="grid grid-cols-2 gap-3">
                              <div className="p-3 rounded-lg border">
                                <p className="text-xs text-muted-foreground mb-1">Sent On</p>
                                <p className="text-sm font-medium">
                                  {format(new Date(selectedRequest.created_at), 'MMM d, yyyy')}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                  {format(new Date(selectedRequest.created_at), 'h:mm a')}
                                </p>
                              </div>
                              <div className="p-3 rounded-lg border">
                                <p className="text-xs text-muted-foreground mb-1">Expires On</p>
                                <p className="text-sm font-medium">
                                  {format(new Date(selectedRequest.expires_at), 'MMM d, yyyy')}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                  {Math.max(0, Math.ceil((new Date(selectedRequest.expires_at).getTime() - Date.now()) / (1000 * 60 * 60 * 24)))} days remaining
                                </p>
                              </div>
                            </div>
                            {selectedRequest.responded_at && (
                              <div className="p-3 rounded-lg border bg-muted/30">
                                <p className="text-xs text-muted-foreground mb-1">Response Received</p>
                                <p className="text-sm font-medium">
                                  {format(new Date(selectedRequest.responded_at), 'MMM d, yyyy \'at\' h:mm a')}
                                </p>
                              </div>
                            )}
                          </div>

                          {/* Actions */}
                          <div className="pt-4 flex gap-3">
                            {selectedRequest.status === 'pending' && (
                              <Button variant="outline" className="flex-1 gap-2">
                                <Send className="w-4 h-4" />
                                Resend Request
                              </Button>
                            )}
                            {selectedRequest.status === 'approved' && (
                              <Button className="flex-1 gap-2">
                                <Download className="w-4 h-4" />
                                Export Report
                              </Button>
                            )}
                            <Button 
                              variant="ghost" 
                              className="flex-1"
                              onClick={() => setSelectedRequest(null)}
                            >
                              Close
                            </Button>
                          </div>
                        </div>
                      </>
                    );
                  })()}
                </div>
              </ScrollArea>
            </SheetContent>
          </Sheet>
        </div>
      </InsuranceLayout>
    </DesktopOnlyGuard>
  );
}
