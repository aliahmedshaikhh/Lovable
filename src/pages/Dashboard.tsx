import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import PatientNotifications from '@/components/patient/PatientNotifications';
import InsuranceConsentRequests from '@/components/patient/InsuranceConsentRequests';
import StatsCards from '@/components/dashboard/StatsCards';
import HealthScoreCard from '@/components/dashboard/HealthScoreCard';
import RecentRecordsCard from '@/components/dashboard/RecentRecordsCard';
import AlertsCard from '@/components/dashboard/AlertsCard';
import InsuranceClaimsCard from '@/components/dashboard/InsuranceClaimsCard';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { Shield, Plus } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

interface DashboardStats {
  totalRecords: number;
  sharedWithDoctors: number;
  hospitalRequests: number;
  insuranceClaims: number;
}

interface MedicalRecord {
  id: string;
  title: string;
  record_type: string;
  created_at: string;
  ai_summary: string | null;
  metadata?: {
    status?: string;
    value?: string;
  };
}

export default function Dashboard() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState<DashboardStats>({
    totalRecords: 0,
    sharedWithDoctors: 0,
    hospitalRequests: 0,
    insuranceClaims: 0,
  });
  const [recentRecords, setRecentRecords] = useState<MedicalRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth');
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (user) {
      fetchDashboardData();
    }
  }, [user]);

  const fetchDashboardData = async () => {
    try {
      // Fetch total records count
      const { count: totalRecords } = await supabase
        .from('medical_records')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user!.id);

      // Fetch unique physicians shared with (active shares)
      const { data: physicianShares } = await supabase
        .from('patient_physician_shares')
        .select('physician_user_id')
        .eq('patient_user_id', user!.id)
        .eq('status', 'active');

      const uniqueDoctors = new Set(physicianShares?.map((s) => s.physician_user_id) || []);

      // Fetch pending hospital requests
      const { count: hospitalRequests } = await supabase
        .from('data_requests')
        .select('*', { count: 'exact', head: true })
        .eq('patient_user_id', user!.id)
        .eq('status', 'pending');

      // Fetch insurance claims in review
      const { count: insuranceClaims } = await supabase
        .from('insurance_claims')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user!.id)
        .in('status', ['pending', 'in_review']);

      // Fetch recent records
      const { data: records } = await supabase
        .from('medical_records')
        .select('id, title, record_type, created_at, ai_summary, metadata')
        .eq('user_id', user!.id)
        .order('created_at', { ascending: false })
        .limit(5);

      setStats({
        totalRecords: totalRecords || 0,
        sharedWithDoctors: uniqueDoctors.size,
        hospitalRequests: hospitalRequests || 0,
        insuranceClaims: insuranceClaims || 0,
      });
      setRecentRecords((records as MedicalRecord[]) || []);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (authLoading) {
    return (
      <DashboardLayout>
        <div className="space-y-6">
          <Skeleton className="h-10 w-64" />
          <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-32" />
            ))}
          </div>
        </div>
      </DashboardLayout>
    );
  }

  const firstName = user?.user_metadata?.full_name?.split(' ')[0] || 'there';

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-fade-in">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-display font-bold text-foreground">
              Hello, {firstName}!
            </h1>
            <p className="text-muted-foreground mt-1">
              Here's your health information at a glance.
            </p>
          </div>
          <Button onClick={() => navigate('/dashboard/records')} className="hospi-gradient">
            <Plus className="w-4 h-4 mr-2" />
            Upload Record
          </Button>
        </div>

        {/* Pending Requests Notifications */}
        <PatientNotifications />
        
        {/* Insurance Data Requests */}
        <InsuranceConsentRequests />

        {/* Stats Cards Row */}
        <StatsCards
          totalRecords={stats.totalRecords}
          sharedWithDoctors={stats.sharedWithDoctors}
          hospitalRequests={stats.hospitalRequests}
          insuranceClaims={stats.insuranceClaims}
          loading={loading}
        />

        {/* Health Score and Recent Records Row */}
        <div className="grid gap-6 lg:grid-cols-2">
          <HealthScoreCard />
          <RecentRecordsCard records={recentRecords} loading={loading} />
        </div>

        {/* Alerts Section */}
        <AlertsCard />

        {/* Insurance Claims Section */}
        <InsuranceClaimsCard />

        {/* Security banner */}
        <Card className="hospi-gradient text-white">
          <CardContent className="flex items-center gap-4 py-6">
            <div className="p-3 rounded-full bg-white/20">
              <Shield className="w-8 h-8" />
            </div>
            <div>
              <h3 className="font-display font-semibold text-lg">Your data is secure</h3>
              <p className="text-white/80 text-sm">
                All records are encrypted and stored with blockchain-verified access logs
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}