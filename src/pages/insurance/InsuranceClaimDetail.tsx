import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import InsuranceLayout from '@/components/insurance/InsuranceLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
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
  ArrowLeft,
  ClipboardList,
  User,
  FileText,
  Activity,
  Shield,
  Calendar,
  DollarSign,
  CheckCircle,
  XCircle,
  Clock,
  AlertCircle,
  Loader2,
  Heart,
  Pill,
  TestTube,
  Brain,
  Lock,
  Unlock,
  Download,
  Eye,
  TrendingUp,
  TrendingDown,
} from 'lucide-react';
import DesktopOnlyGuard from '@/components/DesktopOnlyGuard';
import RiskScoreGauge from '@/components/insurance/RiskScoreGauge';
import { format } from 'date-fns';

interface ClaimDetails {
  id: string;
  patient_user_id: string | null;
  policy_id: string | null;
  policy_number: string;
  provider_name: string;
  status: string;
  submitted_at: string;
  reviewed_at: string | null;
  claim_amount: number | null;
  description: string | null;
  decision_reason: string | null;
  related_record_ids: string[] | null;
}

interface ConsentData {
  id: string;
  data_scope: string[];
  allow_file_access: boolean;
  expires_at: string;
  status: string;
}

interface PatientHealthData {
  profile: {
    full_name: string;
    age: number | null;
    gender: string | null;
    blood_type: string | null;
    allergies: string[] | null;
  } | null;
  healthScore: number;
  metrics: {
    name: string;
    value: number;
    unit: string;
    status: string;
    recorded_at: string;
  }[];
  records: {
    id: string;
    title: string;
    record_type: string;
    ai_summary: string | null;
    created_at: string;
  }[];
  alerts: {
    id: string;
    title: string;
    alert_type: string;
    status: string;
    detected_at: string;
  }[];
}

export default function InsuranceClaimDetail() {
  const { claimId } = useParams<{ claimId: string }>();
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  
  const [claim, setClaim] = useState<ClaimDetails | null>(null);
  const [consent, setConsent] = useState<ConsentData | null>(null);
  const [patientData, setPatientData] = useState<PatientHealthData | null>(null);
  const [loading, setLoading] = useState(true);
  const [orgId, setOrgId] = useState<string | null>(null);
  
  const [isDecisionDialogOpen, setIsDecisionDialogOpen] = useState(false);
  const [decisionType, setDecisionType] = useState<'approve' | 'reject'>('approve');
  const [decisionReason, setDecisionReason] = useState('');
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/insurance/auth');
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (user && claimId) {
      fetchClaimDetails();
    }
  }, [user, claimId]);

  const fetchClaimDetails = async () => {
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

      // Fetch claim details
      const { data: claimData, error: claimError } = await supabase
        .from('insurance_claims')
        .select('*')
        .eq('id', claimId)
        .eq('organization_id', insuranceUser.organization_id)
        .maybeSingle();

      if (claimError) throw claimError;
      if (!claimData) {
        toast.error('Claim not found');
        navigate('/insurance/claims');
        return;
      }

      setClaim(claimData as ClaimDetails);

      // Check for consent
      if (claimData.patient_user_id) {
        const { data: consentData } = await supabase
          .from('patient_insurance_consents')
          .select('*')
          .eq('organization_id', insuranceUser.organization_id)
          .eq('patient_user_id', claimData.patient_user_id)
          .eq('status', 'active')
          .gt('expires_at', new Date().toISOString())
          .maybeSingle();

        if (consentData) {
          setConsent(consentData as ConsentData);
          
          // Log the access
          await supabase.from('insurance_audit_logs').insert({
            organization_id: insuranceUser.organization_id,
            user_id: user!.id,
            action: 'view_patient_data',
            target_type: 'claim',
            target_id: claimId,
            patient_user_id: claimData.patient_user_id,
            details: { data_scope: consentData.data_scope },
          });

          // Fetch patient data based on consent scope
          await fetchPatientData(claimData.patient_user_id, consentData as ConsentData);
        }
      }
    } catch (error) {
      console.error('Error fetching claim:', error);
      toast.error('Failed to load claim details');
    } finally {
      setLoading(false);
    }
  };

  const fetchPatientData = async (patientUserId: string, consentData: ConsentData) => {
    const scope = consentData.data_scope;
    const healthData: PatientHealthData = {
      profile: null,
      healthScore: 78, // Mock score - would come from actual calculation
      metrics: [],
      records: [],
      alerts: [],
    };

    // Note: In production, these queries would need special RLS policies or service role access
    // For demo purposes, we'll use mock data that simulates what would be returned

    // Mock profile data (based on consent scope)
    if (scope.includes('health_score') || scope.includes('ai_summaries')) {
      healthData.profile = {
        full_name: 'John D.',
        age: 58,
        gender: 'Male',
        blood_type: 'O+',
        allergies: ['Penicillin', 'Peanuts'],
      };
    }

    // Mock health metrics
    if (scope.includes('lab_results')) {
      healthData.metrics = [
        { name: 'Blood Glucose', value: 126, unit: 'mg/dL', status: 'high', recorded_at: '2025-01-15' },
        { name: 'HbA1c', value: 8.5, unit: '%', status: 'high', recorded_at: '2025-01-10' },
        { name: 'Total Cholesterol', value: 210, unit: 'mg/dL', status: 'elevated', recorded_at: '2025-01-10' },
        { name: 'Blood Pressure', value: 138, unit: 'mmHg', status: 'elevated', recorded_at: '2025-01-18' },
        { name: 'Heart Rate', value: 72, unit: 'bpm', status: 'normal', recorded_at: '2025-01-18' },
      ];
    }

    // Mock medical records
    if (scope.includes('ai_summaries') || scope.includes('clinical_notes')) {
      healthData.records = [
        { id: '1', title: 'Annual Physical Exam', record_type: 'notes', ai_summary: 'Patient presents with well-controlled Type 2 Diabetes. BMI slightly elevated. Recommend continued medication and lifestyle modifications.', created_at: '2025-01-15' },
        { id: '2', title: 'Lab Results - Q1 2025', record_type: 'lab', ai_summary: 'HbA1c showing slight improvement from previous quarter. Cholesterol levels stable but elevated. Kidney function normal.', created_at: '2025-01-10' },
        { id: '3', title: 'Cardiology Consultation', record_type: 'notes', ai_summary: 'EKG normal. No signs of cardiac complications. Continue current blood pressure management.', created_at: '2024-12-20' },
      ];
    }

    // Mock health alerts
    healthData.alerts = [
      { id: '1', title: 'Elevated HbA1c', alert_type: 'warning', status: 'unresolved', detected_at: '2025-01-10' },
      { id: '2', title: 'High Cholesterol', alert_type: 'warning', status: 'unresolved', detected_at: '2025-01-10' },
    ];

    setPatientData(healthData);
  };

  const handleDecision = async () => {
    if (!claim || !user || !orgId) return;

    setProcessing(true);
    try {
      const newStatus = decisionType === 'approve' ? 'approved' : 'rejected';

      const { error: updateError } = await supabase
        .from('insurance_claims')
        .update({
          status: newStatus,
          reviewed_by: user.id,
          reviewed_at: new Date().toISOString(),
          resolved_at: new Date().toISOString(),
          decision_reason: decisionReason || null,
        })
        .eq('id', claim.id);

      if (updateError) throw updateError;

      // Log the action
      await supabase.from('insurance_audit_logs').insert({
        organization_id: orgId,
        user_id: user.id,
        action: decisionType === 'approve' ? 'approve_claim' : 'reject_claim',
        target_type: 'claim',
        target_id: claim.id,
        patient_user_id: claim.patient_user_id,
        details: { reason: decisionReason, amount: claim.claim_amount },
      });

      toast.success(`Claim ${decisionType === 'approve' ? 'approved' : 'rejected'} successfully`);
      setIsDecisionDialogOpen(false);
      fetchClaimDetails();
    } catch (error: any) {
      console.error('Error processing decision:', error);
      toast.error(error.message || 'Failed to process decision');
    } finally {
      setProcessing(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'approved':
        return <Badge className="bg-success/10 text-success border-success/20"><CheckCircle className="w-3 h-3 mr-1" />Approved</Badge>;
      case 'rejected':
        return <Badge className="bg-destructive/10 text-destructive border-destructive/20"><XCircle className="w-3 h-3 mr-1" />Rejected</Badge>;
      case 'in_review':
        return <Badge className="bg-warning/10 text-warning border-warning/20"><AlertCircle className="w-3 h-3 mr-1" />Under Review</Badge>;
      default:
        return <Badge className="bg-muted text-muted-foreground"><Clock className="w-3 h-3 mr-1" />Pending</Badge>;
    }
  };

  const getMetricStatusColor = (status: string) => {
    switch (status) {
      case 'high':
      case 'critical':
        return 'text-destructive';
      case 'elevated':
      case 'warning':
        return 'text-warning';
      case 'low':
        return 'text-primary';
      default:
        return 'text-success';
    }
  };

  const getRecordIcon = (type: string) => {
    switch (type) {
      case 'lab':
        return TestTube;
      case 'prescription':
        return Pill;
      case 'notes':
        return FileText;
      default:
        return FileText;
    }
  };

  if (authLoading || loading) {
    return (
      <DesktopOnlyGuard>
        <InsuranceLayout>
          <div className="space-y-6">
            <Skeleton className="h-10 w-64" />
            <div className="grid gap-6 lg:grid-cols-3">
              <Skeleton className="h-96 lg:col-span-2" />
              <Skeleton className="h-96" />
            </div>
          </div>
        </InsuranceLayout>
      </DesktopOnlyGuard>
    );
  }

  if (!claim) {
    return (
      <DesktopOnlyGuard>
        <InsuranceLayout>
          <div className="text-center py-12">
            <ClipboardList className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="font-semibold text-lg mb-2">Claim not found</h3>
            <Button onClick={() => navigate('/insurance/claims')}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Claims
            </Button>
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
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="icon" onClick={() => navigate('/insurance/claims')}>
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <div>
                <div className="flex items-center gap-3">
                  <h1 className="text-2xl font-display font-bold">
                    {claim.policy_id ? `Policy #${claim.policy_id}` : `Claim #${claim.id.slice(0, 8)}`}
                  </h1>
                  {getStatusBadge(claim.status)}
                </div>
                <p className="text-muted-foreground text-sm mt-1">
                  Submitted {format(new Date(claim.submitted_at), 'MMMM d, yyyy')} • {claim.provider_name}
                </p>
              </div>
            </div>
            
            {(claim.status === 'pending' || claim.status === 'in_review') && (
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  className="text-destructive hover:text-destructive"
                  onClick={() => {
                    setDecisionType('reject');
                    setDecisionReason('');
                    setIsDecisionDialogOpen(true);
                  }}
                >
                  <XCircle className="w-4 h-4 mr-2" />
                  Reject
                </Button>
                <Button
                  className="bg-success hover:bg-success/90"
                  onClick={() => {
                    setDecisionType('approve');
                    setDecisionReason('');
                    setIsDecisionDialogOpen(true);
                  }}
                >
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Approve
                </Button>
              </div>
            )}
          </div>

          {/* Main Content Grid */}
          <div className="grid gap-6 lg:grid-cols-3">
            {/* Left Column - Claim & Patient Data */}
            <div className="lg:col-span-2 space-y-6">
              {/* Claim Summary */}
              <Card className="hospi-card">
                <CardHeader>
                  <CardTitle className="text-lg font-display flex items-center gap-2">
                    <ClipboardList className="w-5 h-5 text-primary" />
                    Claim Details
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="p-3 rounded-lg bg-muted/50">
                      <p className="text-xs text-muted-foreground mb-1">Claim Amount</p>
                      <p className="text-xl font-bold font-display flex items-center gap-1">
                        <DollarSign className="w-4 h-4" />
                        {claim.claim_amount?.toLocaleString() || 'N/A'}
                      </p>
                    </div>
                    <div className="p-3 rounded-lg bg-muted/50">
                      <p className="text-xs text-muted-foreground mb-1">Policy Number</p>
                      <p className="font-medium">{claim.policy_number}</p>
                    </div>
                    <div className="p-3 rounded-lg bg-muted/50">
                      <p className="text-xs text-muted-foreground mb-1">Provider</p>
                      <p className="font-medium">{claim.provider_name}</p>
                    </div>
                    <div className="p-3 rounded-lg bg-muted/50">
                      <p className="text-xs text-muted-foreground mb-1">Status</p>
                      {getStatusBadge(claim.status)}
                    </div>
                  </div>
                  
                  {claim.description && (
                    <div className="mt-4 pt-4 border-t">
                      <p className="text-sm text-muted-foreground mb-2">Description</p>
                      <p className="text-sm">{claim.description}</p>
                    </div>
                  )}

                  {claim.decision_reason && (
                    <div className="mt-4 pt-4 border-t">
                      <p className="text-sm text-muted-foreground mb-2">Decision Notes</p>
                      <p className="text-sm bg-muted/50 p-3 rounded-lg">{claim.decision_reason}</p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Consent Status */}
              <Card className={`hospi-card ${consent ? 'border-success/30' : 'border-warning/30'}`}>
                <CardContent className="pt-6">
                  <div className="flex items-center gap-4">
                    <div className={`p-3 rounded-lg ${consent ? 'bg-success/10' : 'bg-warning/10'}`}>
                      {consent ? <Unlock className="w-6 h-6 text-success" /> : <Lock className="w-6 h-6 text-warning" />}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold">
                        {consent ? 'Patient Consent Granted' : 'Awaiting Patient Consent'}
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        {consent 
                          ? `Access granted until ${format(new Date(consent.expires_at), 'MMM d, yyyy')}` 
                          : 'Patient data is not accessible without consent'}
                      </p>
                    </div>
                    {consent && (
                      <div className="text-right">
                        <div className="flex flex-wrap gap-1 justify-end">
                          {consent.data_scope.slice(0, 3).map((scope) => (
                            <Badge key={scope} variant="secondary" className="text-xs">
                              {scope.replace('_', ' ')}
                            </Badge>
                          ))}
                          {consent.data_scope.length > 3 && (
                            <Badge variant="secondary" className="text-xs">
                              +{consent.data_scope.length - 3} more
                            </Badge>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Patient Data Tabs - Only show if consent granted */}
              {consent && patientData ? (
                <Card className="hospi-card">
                  <Tabs defaultValue="summary" className="w-full">
                    <CardHeader className="pb-0">
                      <TabsList className="w-full justify-start bg-muted/50">
                        <TabsTrigger value="summary">Summary</TabsTrigger>
                        <TabsTrigger value="metrics">Health Metrics</TabsTrigger>
                        <TabsTrigger value="records">Medical Records</TabsTrigger>
                        <TabsTrigger value="timeline">Timeline</TabsTrigger>
                      </TabsList>
                    </CardHeader>
                    <CardContent className="pt-6">
                      {/* Summary Tab */}
                      <TabsContent value="summary" className="mt-0 space-y-4">
                        {patientData.profile && (
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <div>
                              <p className="text-xs text-muted-foreground">Patient</p>
                              <p className="font-medium">{patientData.profile.full_name}</p>
                            </div>
                            <div>
                              <p className="text-xs text-muted-foreground">Age</p>
                              <p className="font-medium">{patientData.profile.age || 'N/A'} years</p>
                            </div>
                            <div>
                              <p className="text-xs text-muted-foreground">Gender</p>
                              <p className="font-medium">{patientData.profile.gender || 'N/A'}</p>
                            </div>
                            <div>
                              <p className="text-xs text-muted-foreground">Blood Type</p>
                              <p className="font-medium">{patientData.profile.blood_type || 'N/A'}</p>
                            </div>
                          </div>
                        )}

                        {patientData.profile?.allergies && patientData.profile.allergies.length > 0 && (
                          <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20">
                            <p className="text-xs text-destructive font-medium mb-1">⚠️ Known Allergies</p>
                            <p className="text-sm">{patientData.profile.allergies.join(', ')}</p>
                          </div>
                        )}

                        <Separator />

                        <div>
                          <h4 className="font-medium mb-3 flex items-center gap-2">
                            <Brain className="w-4 h-4 text-primary" />
                            AI Health Insights
                          </h4>
                          <div className="p-4 rounded-lg bg-muted/50">
                            <p className="text-sm italic text-muted-foreground">
                              "Patient presents with Type 2 Diabetes with elevated HbA1c levels (8.5%). 
                              Cholesterol levels are borderline high. Current medication regimen includes 
                              Metformin and Lisinopril. Recommend lifestyle modifications and potential 
                              medication adjustment. Risk of cardiovascular complications: Moderate to High."
                            </p>
                          </div>
                        </div>

                        {patientData.alerts.length > 0 && (
                          <>
                            <Separator />
                            <div>
                              <h4 className="font-medium mb-3 flex items-center gap-2">
                                <AlertCircle className="w-4 h-4 text-warning" />
                                Active Health Alerts
                              </h4>
                              <div className="space-y-2">
                                {patientData.alerts.map((alert) => (
                                  <div key={alert.id} className="flex items-center gap-3 p-3 rounded-lg bg-warning/10 border border-warning/20">
                                    <AlertCircle className="w-4 h-4 text-warning" />
                                    <div className="flex-1">
                                      <p className="font-medium text-sm">{alert.title}</p>
                                      <p className="text-xs text-muted-foreground">
                                        Detected {format(new Date(alert.detected_at), 'MMM d, yyyy')}
                                      </p>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </>
                        )}
                      </TabsContent>

                      {/* Metrics Tab */}
                      <TabsContent value="metrics" className="mt-0">
                        <div className="space-y-3">
                          {patientData.metrics.length === 0 ? (
                            <div className="text-center py-8 text-muted-foreground">
                              <Activity className="w-8 h-8 mx-auto mb-2 opacity-50" />
                              <p>No health metrics available in consent scope</p>
                            </div>
                          ) : (
                            patientData.metrics.map((metric, idx) => (
                              <div key={idx} className="flex items-center gap-4 p-4 rounded-lg border">
                                <div className="p-2 rounded-lg bg-muted">
                                  <Activity className="w-5 h-5 text-muted-foreground" />
                                </div>
                                <div className="flex-1">
                                  <p className="font-medium">{metric.name}</p>
                                  <p className="text-xs text-muted-foreground">
                                    Recorded {format(new Date(metric.recorded_at), 'MMM d, yyyy')}
                                  </p>
                                </div>
                                <div className="text-right">
                                  <p className={`text-lg font-bold ${getMetricStatusColor(metric.status)}`}>
                                    {metric.value} {metric.unit}
                                  </p>
                                  <Badge variant="outline" className={`text-xs ${getMetricStatusColor(metric.status)}`}>
                                    {metric.status}
                                  </Badge>
                                </div>
                              </div>
                            ))
                          )}
                        </div>
                      </TabsContent>

                      {/* Records Tab */}
                      <TabsContent value="records" className="mt-0">
                        <div className="space-y-3">
                          {patientData.records.length === 0 ? (
                            <div className="text-center py-8 text-muted-foreground">
                              <FileText className="w-8 h-8 mx-auto mb-2 opacity-50" />
                              <p>No medical records available in consent scope</p>
                            </div>
                          ) : (
                            patientData.records.map((record) => {
                              const RecordIcon = getRecordIcon(record.record_type);
                              return (
                                <div key={record.id} className="p-4 rounded-lg border">
                                  <div className="flex items-start gap-3">
                                    <div className="p-2 rounded-lg bg-primary/10">
                                      <RecordIcon className="w-5 h-5 text-primary" />
                                    </div>
                                    <div className="flex-1">
                                      <div className="flex items-center gap-2 mb-1">
                                        <p className="font-medium">{record.title}</p>
                                        <Badge variant="secondary" className="text-xs">
                                          {record.record_type}
                                        </Badge>
                                      </div>
                                      <p className="text-xs text-muted-foreground mb-2">
                                        {format(new Date(record.created_at), 'MMM d, yyyy')}
                                      </p>
                                      {record.ai_summary && (
                                        <p className="text-sm text-muted-foreground bg-muted/50 p-3 rounded-lg">
                                          <span className="font-medium text-foreground">AI Summary: </span>
                                          {record.ai_summary}
                                        </p>
                                      )}
                                    </div>
                                    {consent.allow_file_access && (
                                      <Button variant="outline" size="sm">
                                        <Eye className="w-4 h-4 mr-1" />
                                        View
                                      </Button>
                                    )}
                                  </div>
                                </div>
                              );
                            })
                          )}
                        </div>
                      </TabsContent>

                      {/* Timeline Tab */}
                      <TabsContent value="timeline" className="mt-0">
                        <div className="space-y-4">
                          {[
                            { date: '2025-01-15', event: 'Annual Physical Exam', type: 'visit' },
                            { date: '2025-01-10', event: 'Lab Results Recorded', type: 'lab' },
                            { date: '2024-12-20', event: 'Cardiology Consultation', type: 'visit' },
                            { date: '2024-11-15', event: 'Prescription Refill - Metformin', type: 'rx' },
                            { date: '2024-10-01', event: 'Quarterly Check-up', type: 'visit' },
                          ].map((item, idx) => (
                            <div key={idx} className="flex gap-4">
                              <div className="flex flex-col items-center">
                                <div className="w-3 h-3 rounded-full bg-primary" />
                                {idx < 4 && <div className="w-0.5 h-full bg-border mt-1" />}
                              </div>
                              <div className="pb-4">
                                <p className="text-xs text-muted-foreground">
                                  {format(new Date(item.date), 'MMM d, yyyy')}
                                </p>
                                <p className="font-medium">{item.event}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </TabsContent>
                    </CardContent>
                  </Tabs>
                </Card>
              ) : (
                <Card className="hospi-card">
                  <CardContent className="py-12 text-center">
                    <Lock className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="font-semibold text-lg mb-2">Patient Data Locked</h3>
                    <p className="text-muted-foreground max-w-md mx-auto">
                      Patient consent is required to view health data. Send a data request to the patient to gain access.
                    </p>
                    <Button className="mt-4" onClick={() => navigate('/insurance/requests')}>
                      <Shield className="w-4 h-4 mr-2" />
                      Request Data Access
                    </Button>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Right Column - Risk Analysis */}
            <div className="space-y-6">
              {/* Risk Score */}
              <Card className="hospi-card">
                <CardHeader>
                  <CardTitle className="text-lg font-display">Claims Risk Score</CardTitle>
                </CardHeader>
                <CardContent className="flex justify-center">
                  <RiskScoreGauge score={consent ? patientData?.healthScore || 65 : 50} />
                </CardContent>
              </Card>

              {/* Risk Factors */}
              {consent && patientData && (
                <Card className="hospi-card">
                  <CardHeader>
                    <CardTitle className="text-lg font-display">Risk Factors</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex items-center gap-3 p-3 rounded-lg bg-destructive/10">
                      <TrendingUp className="w-5 h-5 text-destructive" />
                      <div className="flex-1">
                        <p className="font-medium text-sm">High HbA1c</p>
                        <p className="text-xs text-muted-foreground">8.5% - Above target</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 p-3 rounded-lg bg-warning/10">
                      <TrendingUp className="w-5 h-5 text-warning" />
                      <div className="flex-1">
                        <p className="font-medium text-sm">Elevated Cholesterol</p>
                        <p className="text-xs text-muted-foreground">210 mg/dL</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 p-3 rounded-lg bg-success/10">
                      <TrendingDown className="w-5 h-5 text-success" />
                      <div className="flex-1">
                        <p className="font-medium text-sm">Normal Heart Rate</p>
                        <p className="text-xs text-muted-foreground">72 bpm</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Quick Actions */}
              <Card className="hospi-card">
                <CardHeader>
                  <CardTitle className="text-lg font-display">Quick Actions</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <Button variant="outline" className="w-full justify-start" onClick={() => navigate('/insurance/requests')}>
                    <Shield className="w-4 h-4 mr-2" />
                    Request Additional Data
                  </Button>
                  <Button variant="outline" className="w-full justify-start">
                    <Download className="w-4 h-4 mr-2" />
                    Download Report
                  </Button>
                  <Button variant="outline" className="w-full justify-start" onClick={() => navigate('/insurance/audit-logs')}>
                    <FileText className="w-4 h-4 mr-2" />
                    View Audit Log
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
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
              <div className="p-4 rounded-lg bg-muted/50">
                <p className="font-medium">
                  {claim.policy_id ? `Policy #${claim.policy_id}` : `Claim #${claim.id.slice(0, 8)}`}
                </p>
                {claim.claim_amount && (
                  <p className="text-lg font-bold mt-1">${claim.claim_amount.toLocaleString()}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label>{decisionType === 'approve' ? 'Notes (optional)' : 'Rejection Reason *'}</Label>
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
                <Button variant="outline" className="flex-1" onClick={() => setIsDecisionDialogOpen(false)}>
                  Cancel
                </Button>
                <Button
                  className={`flex-1 ${
                    decisionType === 'approve' ? 'bg-success hover:bg-success/90' : 'bg-destructive hover:bg-destructive/90'
                  }`}
                  disabled={processing || (decisionType === 'reject' && !decisionReason)}
                  onClick={handleDecision}
                >
                  {processing ? (
                    <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Processing...</>
                  ) : decisionType === 'approve' ? (
                    <><CheckCircle className="w-4 h-4 mr-2" />Approve</>
                  ) : (
                    <><XCircle className="w-4 h-4 mr-2" />Reject</>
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
