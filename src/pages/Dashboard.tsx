import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import PatientNotifications from '@/components/patient/PatientNotifications';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import {
  FileText,
  Upload,
  Share2,
  Activity,
  Plus,
  Clock,
  Shield,
} from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

interface DashboardStats {
  totalRecords: number;
  recentUploads: number;
  activeShares: number;
}

export default function Dashboard() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState<DashboardStats>({
    totalRecords: 0,
    recentUploads: 0,
    activeShares: 0,
  });
  const [recentRecords, setRecentRecords] = useState<any[]>([]);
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

      // Fetch recent uploads (last 7 days)
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
      
      const { count: recentUploads } = await supabase
        .from('medical_records')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user!.id)
        .gte('created_at', sevenDaysAgo.toISOString());

      // Fetch active shares
      const { count: activeShares } = await supabase
        .from('access_logs')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user!.id)
        .eq('revoked', false);

      // Fetch recent records
      const { data: records } = await supabase
        .from('medical_records')
        .select('*')
        .eq('user_id', user!.id)
        .order('created_at', { ascending: false })
        .limit(5);

      setStats({
        totalRecords: totalRecords || 0,
        recentUploads: recentUploads || 0,
        activeShares: activeShares || 0,
      });
      setRecentRecords(records || []);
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
          <div className="grid gap-4 md:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-32" />
            ))}
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-8 animate-fade-in">
        {/* Pending Requests Notifications */}
        <PatientNotifications />

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-display font-bold text-foreground">
              Welcome back, {user?.user_metadata?.full_name?.split(' ')[0] || 'there'}!
            </h1>
            <p className="text-muted-foreground mt-1">
              Here's an overview of your health records
            </p>
          </div>
          <Button
            onClick={() => navigate('/dashboard/records')}
            className="hospi-gradient"
          >
            <Plus className="w-4 h-4 mr-2" />
            Upload Record
          </Button>
        </div>

        {/* Stats cards */}
        <div className="grid gap-4 md:grid-cols-3">
          <Card className="hospi-card">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Total Records
              </CardTitle>
              <FileText className="w-5 h-5 text-primary" />
            </CardHeader>
            <CardContent>
              {loading ? (
                <Skeleton className="h-8 w-16" />
              ) : (
                <div className="text-3xl font-bold font-display">{stats.totalRecords}</div>
              )}
              <p className="text-xs text-muted-foreground mt-1">
                Medical documents stored
              </p>
            </CardContent>
          </Card>

          <Card className="hospi-card">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Recent Uploads
              </CardTitle>
              <Upload className="w-5 h-5 text-secondary" />
            </CardHeader>
            <CardContent>
              {loading ? (
                <Skeleton className="h-8 w-16" />
              ) : (
                <div className="text-3xl font-bold font-display">{stats.recentUploads}</div>
              )}
              <p className="text-xs text-muted-foreground mt-1">
                In the last 7 days
              </p>
            </CardContent>
          </Card>

          <Card className="hospi-card">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Active Shares
              </CardTitle>
              <Share2 className="w-5 h-5 text-warning" />
            </CardHeader>
            <CardContent>
              {loading ? (
                <Skeleton className="h-8 w-16" />
              ) : (
                <div className="text-3xl font-bold font-display">{stats.activeShares}</div>
              )}
              <p className="text-xs text-muted-foreground mt-1">
                Providers with access
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Recent records */}
        <Card className="hospi-card">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="font-display">Recent Records</CardTitle>
            <Button variant="ghost" size="sm" onClick={() => navigate('/dashboard/records')}>
              View all
            </Button>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-16" />
                ))}
              </div>
            ) : recentRecords.length === 0 ? (
              <div className="text-center py-12">
                <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="font-semibold text-lg mb-2">No records yet</h3>
                <p className="text-muted-foreground mb-4">
                  Upload your first medical record to get started
                </p>
                <Button onClick={() => navigate('/dashboard/records')} className="hospi-gradient">
                  <Upload className="w-4 h-4 mr-2" />
                  Upload Record
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                {recentRecords.map((record) => (
                  <div
                    key={record.id}
                    className="flex items-center gap-4 p-4 rounded-lg bg-muted/50 hover:bg-muted transition-colors cursor-pointer"
                    onClick={() => navigate(`/dashboard/records/${record.id}`)}
                  >
                    <div className="p-2 rounded-lg bg-primary/10">
                      <FileText className="w-5 h-5 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{record.title}</p>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <span className="capitalize">{record.record_type}</span>
                        <span>•</span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {new Date(record.created_at).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                    {record.ai_summary && (
                      <div className="flex items-center gap-1 text-xs text-secondary bg-secondary/10 px-2 py-1 rounded-full">
                        <Activity className="w-3 h-3" />
                        AI Summary
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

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