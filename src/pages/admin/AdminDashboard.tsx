import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import AdminLayout from '@/components/admin/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, Building2, FileText, Activity, Clock, CheckCircle, XCircle } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

interface Stats {
  totalUsers: number;
  totalHospitals: number;
  pendingHospitals: number;
  approvedHospitals: number;
  rejectedHospitals: number;
  totalRecords: number;
  totalRequests: number;
  pendingRequests: number;
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      // Fetch all stats in parallel
      const [
        { count: totalUsers },
        { data: hospitalData },
        { count: totalRecords },
        { data: requestData },
      ] = await Promise.all([
        supabase.from('profiles').select('*', { count: 'exact', head: true }),
        supabase.from('hospital_profiles').select('approval_status'),
        supabase.from('medical_records').select('*', { count: 'exact', head: true }),
        supabase.from('data_requests').select('status'),
      ]);

      const pendingHospitals = hospitalData?.filter(h => h.approval_status === 'pending').length || 0;
      const approvedHospitals = hospitalData?.filter(h => h.approval_status === 'approved').length || 0;
      const rejectedHospitals = hospitalData?.filter(h => h.approval_status === 'rejected').length || 0;

      const pendingRequests = requestData?.filter(r => r.status === 'pending').length || 0;

      setStats({
        totalUsers: totalUsers || 0,
        totalHospitals: hospitalData?.length || 0,
        pendingHospitals,
        approvedHospitals,
        rejectedHospitals,
        totalRecords: totalRecords || 0,
        totalRequests: requestData?.length || 0,
        pendingRequests,
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-display font-bold">Admin Dashboard</h1>
          <p className="text-muted-foreground">System overview and statistics</p>
        </div>

        {loading ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {[...Array(8)].map((_, i) => (
              <Skeleton key={i} className="h-32" />
            ))}
          </div>
        ) : (
          <>
            {/* User Stats */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <Card className="hospi-card">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Patients</CardTitle>
                  <Users className="h-4 w-4 text-primary" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats?.totalUsers}</div>
                  <p className="text-xs text-muted-foreground">Registered users</p>
                </CardContent>
              </Card>

              <Card className="hospi-card">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Medical Records</CardTitle>
                  <FileText className="h-4 w-4 text-secondary" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats?.totalRecords}</div>
                  <p className="text-xs text-muted-foreground">Stored records</p>
                </CardContent>
              </Card>

              <Card className="hospi-card">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Data Requests</CardTitle>
                  <Activity className="h-4 w-4 text-primary" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats?.totalRequests}</div>
                  <p className="text-xs text-muted-foreground">{stats?.pendingRequests} pending</p>
                </CardContent>
              </Card>

              <Card className="hospi-card">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Hospitals</CardTitle>
                  <Building2 className="h-4 w-4 text-secondary" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats?.totalHospitals}</div>
                  <p className="text-xs text-muted-foreground">Registered hospitals</p>
                </CardContent>
              </Card>
            </div>

            {/* Hospital Approval Stats */}
            <h2 className="text-lg font-display font-semibold mt-8">Hospital Registrations</h2>
            <div className="grid gap-4 md:grid-cols-3">
              <Card className="hospi-card border-l-4 border-l-warning">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Pending Approval</CardTitle>
                  <Clock className="h-4 w-4 text-warning" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats?.pendingHospitals}</div>
                  <p className="text-xs text-muted-foreground">Awaiting review</p>
                </CardContent>
              </Card>

              <Card className="hospi-card border-l-4 border-l-success">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Approved</CardTitle>
                  <CheckCircle className="h-4 w-4 text-success" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats?.approvedHospitals}</div>
                  <p className="text-xs text-muted-foreground">Active hospitals</p>
                </CardContent>
              </Card>

              <Card className="hospi-card border-l-4 border-l-destructive">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Rejected</CardTitle>
                  <XCircle className="h-4 w-4 text-destructive" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats?.rejectedHospitals}</div>
                  <p className="text-xs text-muted-foreground">Denied applications</p>
                </CardContent>
              </Card>
            </div>
          </>
        )}
      </div>
    </AdminLayout>
  );
}
