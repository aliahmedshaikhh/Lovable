import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import InsuranceLayout from '@/components/insurance/InsuranceLayout';
import PatientAccessTable from '@/components/insurance/PatientAccessTable';
import PatientSummaryCard from '@/components/insurance/PatientSummaryCard';
import HealthInsightsCard from '@/components/insurance/HealthInsightsCard';
import AuditLogWidget from '@/components/insurance/AuditLogWidget';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { supabase } from '@/integrations/supabase/client';
import {
  Users,
  Clock,
  Database,
  CheckSquare,
  Bell,
  ChevronRight,
} from 'lucide-react';
import DesktopOnlyGuard from '@/components/DesktopOnlyGuard';

interface DashboardStats {
  policyholders: number;
  pendingRequests: number;
  anonymizedDatasets: number;
  claimsProcessed: number;
}

interface PatientSummaryData {
  name: string;
  patientId: string;
  age: number;
  condition: string;
  medications: string[];
  recentLabs: { name: string; value: string }[];
  aiInsights: string;
}

export default function InsuranceDashboard() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState<DashboardStats>({
    policyholders: 12450,
    pendingRequests: 15,
    anonymizedDatasets: 28,
    claimsProcessed: 1200000,
  });
  const [orgName, setOrgName] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedPatient, setSelectedPatient] = useState<PatientSummaryData | null>(null);

  // Sample data for demo - realistic patient access requests
  const accessRequests = [
    { patientId: 'PAT-2024-001', policyNumber: 'HLT-78901-A', requestType: 'Full Medical History', status: 'pending' as const, onView: () => handleViewPatient('PAT-2024-001') },
    { patientId: 'PAT-2024-002', policyNumber: 'HLT-45612-B', requestType: 'Lab Results Only', status: 'approved' as const, onView: () => handleViewPatient('PAT-2024-002') },
    { patientId: 'PAT-2024-003', policyNumber: 'HLT-30567-C', requestType: 'Prescription Records', status: 'rejected' as const, onView: () => {}, onRetry: () => {} },
    { patientId: 'PAT-2024-004', policyNumber: 'HLT-92341-D', requestType: 'AI Health Summary', status: 'approved' as const, onView: () => handleViewPatient('PAT-2024-004') },
    { patientId: 'PAT-2024-005', policyNumber: 'HLT-11234-E', requestType: 'Imaging Reports', status: 'pending' as const, onView: () => handleViewPatient('PAT-2024-005') },
    { patientId: 'PAT-2024-006', policyNumber: 'HLT-55678-F', requestType: 'Specialist Notes', status: 'approved' as const, onView: () => handleViewPatient('PAT-2024-006') },
    { patientId: 'PAT-2024-007', policyNumber: 'HLT-87432-G', requestType: 'Full Medical History', status: 'pending' as const, onView: () => handleViewPatient('PAT-2024-007') },
    { patientId: 'PAT-2024-008', policyNumber: 'HLT-22109-H', requestType: 'Lab Results Only', status: 'rejected' as const, onView: () => {}, onRetry: () => {} },
    { patientId: 'PAT-2024-009', policyNumber: 'HLT-33456-I', requestType: 'Emergency Records', status: 'approved' as const, onView: () => handleViewPatient('PAT-2024-009') },
    { patientId: 'PAT-2024-010', policyNumber: 'HLT-44789-J', requestType: 'Chronic Care Summary', status: 'pending' as const, onView: () => handleViewPatient('PAT-2024-010') },
    { patientId: 'PAT-2024-011', policyNumber: 'HLT-55123-K', requestType: 'Full Medical History', status: 'approved' as const, onView: () => handleViewPatient('PAT-2024-011') },
    { patientId: 'PAT-2024-012', policyNumber: 'HLT-66890-L', requestType: 'Mental Health Records', status: 'pending' as const, onView: () => handleViewPatient('PAT-2024-012') },
  ];

  const chronicConditionsData = [
    { month: 'Jan', diabetes: 12, hypertension: 18, copd: 8 },
    { month: 'Feb', diabetes: 15, hypertension: 20, copd: 10 },
    { month: 'Mar', diabetes: 18, hypertension: 22, copd: 12 },
    { month: 'Apr', diabetes: 22, hypertension: 25, copd: 15 },
    { month: 'May', diabetes: 20, hypertension: 28, copd: 14 },
  ];

  const riskDistributionData = [
    { ageGroup: '<30', low: 25, moderate: 10, high: 5 },
    { ageGroup: '30-45', low: 20, moderate: 15, high: 10 },
    { ageGroup: '46-60', low: 15, moderate: 20, high: 20 },
    { ageGroup: '>60', low: 10, moderate: 25, high: 30 },
  ];

  const auditLogs = [
    { date: '2025-04-12', user: 'AgentSmith', action: 'Access Approved', details: "John D's Records Viewed", type: 'success' as const },
    { date: '2025-04-11', user: 'API_Client_XYZ', action: 'Dataset Download', details: 'Chronic Conditions Dataset', type: 'warning' as const },
    { date: '2025-04-10', user: 'Admin', action: 'Access Denied', details: 'Patient ID P11223 Request rejected', type: 'error' as const },
  ];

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

      // Fetch actual stats
      const [claimsResult, requestsResult] = await Promise.all([
        supabase
          .from('insurance_claims')
          .select('claim_amount, status')
          .eq('organization_id', orgId),
        supabase
          .from('insurance_data_requests')
          .select('status')
          .eq('organization_id', orgId)
          .eq('status', 'pending'),
      ]);

      const totalClaimsAmount = claimsResult.data?.reduce((sum, c) => sum + (c.claim_amount || 0), 0) || 0;
      const pendingRequests = requestsResult.data?.length || 0;

      setStats({
        policyholders: 12450, // Would come from actual patient count
        pendingRequests,
        anonymizedDatasets: 28,
        claimsProcessed: totalClaimsAmount || 1200000,
      });
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleViewPatient = (patientId: string) => {
    // Mock patient data
    setSelectedPatient({
      name: 'John D.',
      patientId: patientId,
      age: 58,
      condition: 'Type 2 Diabetes',
      medications: ['Metformin', 'Lisinopril'],
      recentLabs: [
        { name: 'HbA1c', value: '8.5%' },
        { name: 'Cholesterol', value: '210 mg/dL' },
      ],
      aiInsights: 'High risk of complications. Recommend lifestyle changes.',
    });
  };

  const formatCurrency = (amount: number) => {
    if (amount >= 1000000) {
      return `$${(amount / 1000000).toFixed(1)}M`;
    }
    if (amount >= 1000) {
      return `$${(amount / 1000).toFixed(0)}K`;
    }
    return `$${amount}`;
  };

  if (authLoading) {
    return (
      <DesktopOnlyGuard>
        <InsuranceLayout>
          <div className="space-y-6">
            <Skeleton className="h-10 w-64" />
            <div className="grid gap-4 md:grid-cols-4">
              {[1, 2, 3, 4].map((i) => (
                <Skeleton key={i} className="h-28" />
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
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-display font-bold text-foreground">
              Insurance Company Dashboard
            </h1>
            <div className="flex items-center gap-4 text-sm">
              <span className="text-muted-foreground hover:text-foreground cursor-pointer">API Usage</span>
              <span className="text-muted-foreground hover:text-foreground cursor-pointer">Admin</span>
              <span className="text-muted-foreground hover:text-foreground cursor-pointer">Log Out</span>
              <Button variant="ghost" size="icon" className="relative">
                <Bell className="w-5 h-5" />
                {stats.pendingRequests > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-destructive text-destructive-foreground text-[10px] rounded-full flex items-center justify-center">
                    {stats.pendingRequests}
                  </span>
                )}
              </Button>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card className="hospi-card">
              <CardContent className="pt-5 pb-4">
                <div className="flex items-center gap-4">
                  <div className="p-2.5 rounded-lg bg-muted">
                    <Users className="w-5 h-5 text-muted-foreground" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-muted-foreground">Policyholders in Hospi</p>
                    <div className="flex items-center justify-between">
                      <p className="text-3xl font-bold font-display">{stats.policyholders.toLocaleString()}</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="hospi-card">
              <CardContent className="pt-5 pb-4">
                <div className="flex items-center gap-4">
                  <div className="p-2.5 rounded-lg bg-muted">
                    <Clock className="w-5 h-5 text-muted-foreground" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-muted-foreground">Pending Data Requests</p>
                    <div className="flex items-center justify-between">
                      <p className="text-3xl font-bold font-display">{stats.pendingRequests}</p>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <ChevronRight className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="hospi-card">
              <CardContent className="pt-5 pb-4">
                <div className="flex items-center gap-4">
                  <div className="p-2.5 rounded-lg bg-muted">
                    <Database className="w-5 h-5 text-muted-foreground" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-muted-foreground">Anonymized Datasets</p>
                    <div className="flex items-center justify-between">
                      <p className="text-3xl font-bold font-display">{stats.anonymizedDatasets}</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="hospi-card">
              <CardContent className="pt-5 pb-4">
                <div className="flex items-center gap-4">
                  <div className="p-2.5 rounded-lg bg-muted">
                    <CheckSquare className="w-5 h-5 text-success" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-muted-foreground">Claims Processed</p>
                    <div className="flex items-center justify-between">
                      <p className="text-3xl font-bold font-display">{formatCurrency(stats.claimsProcessed)}</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Main Content Grid */}
          <div className="grid gap-6 lg:grid-cols-5">
            {/* Left Column - Access Requests & Patient Summary */}
            <div className="lg:col-span-3 space-y-6">
              <PatientAccessTable
                requests={accessRequests}
                onRequestDataAccess={() => navigate('/insurance/requests')}
                onViewPatient={handleViewPatient}
              />
              
              <PatientSummaryCard
                patient={selectedPatient}
                onDownloadReport={() => console.log('Download report')}
              />
            </div>

            {/* Right Column - Health Insights & Audit Log */}
            <div className="lg:col-span-2 space-y-6">
              <HealthInsightsCard
                riskScore={78}
                chronicConditionsData={chronicConditionsData}
                riskDistributionData={riskDistributionData}
              />
              
              <AuditLogWidget logs={auditLogs} />
            </div>
          </div>
        </div>
      </InsuranceLayout>
    </DesktopOnlyGuard>
  );
}
