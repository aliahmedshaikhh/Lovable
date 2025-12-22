import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import HospitalLayout from '@/components/hospital/HospitalLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import {
  Search,
  FileText,
  Clock,
  CheckCircle,
  XCircle,
  Activity,
} from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

interface DashboardStats {
  totalRequests: number;
  pendingRequests: number;
  approvedRequests: number;
  rejectedRequests: number;
}

interface RecentRequest {
  id: string;
  patient_email: string;
  status: string;
  created_at: string;
  reason: string;
}

export default function HospitalDashboard() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState<DashboardStats>({
    totalRequests: 0,
    pendingRequests: 0,
    approvedRequests: 0,
    rejectedRequests: 0,
  });
  const [recentRequests, setRecentRequests] = useState<RecentRequest[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchDashboardData();
    }
  }, [user]);

  const fetchDashboardData = async () => {
    try {
      // Fetch request counts
      const { count: total } = await supabase
        .from('data_requests')
        .select('*', { count: 'exact', head: true })
        .eq('hospital_user_id', user!.id);

      const { count: pending } = await supabase
        .from('data_requests')
        .select('*', { count: 'exact', head: true })
        .eq('hospital_user_id', user!.id)
        .eq('status', 'pending');

      const { count: approved } = await supabase
        .from('data_requests')
        .select('*', { count: 'exact', head: true })
        .eq('hospital_user_id', user!.id)
        .eq('status', 'approved');

      const { count: rejected } = await supabase
        .from('data_requests')
        .select('*', { count: 'exact', head: true })
        .eq('hospital_user_id', user!.id)
        .eq('status', 'rejected');

      // Fetch recent requests with patient info
      const { data: requests } = await supabase
        .from('data_requests')
        .select('id, status, created_at, reason, patient_user_id')
        .eq('hospital_user_id', user!.id)
        .order('created_at', { ascending: false })
        .limit(5);

      // Get patient emails
      const recentWithEmails: RecentRequest[] = [];
      if (requests) {
        for (const req of requests) {
          const { data: profile } = await supabase
            .from('profiles')
            .select('full_name')
            .eq('user_id', req.patient_user_id)
            .maybeSingle();

          recentWithEmails.push({
            id: req.id,
            patient_email: profile?.full_name || 'Unknown Patient',
            status: req.status,
            created_at: req.created_at,
            reason: req.reason,
          });
        }
      }

      setStats({
        totalRequests: total || 0,
        pendingRequests: pending || 0,
        approvedRequests: approved || 0,
        rejectedRequests: rejected || 0,
      });
      setRecentRequests(recentWithEmails);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <Clock className="w-4 h-4 text-warning" />;
      case 'approved':
        return <CheckCircle className="w-4 h-4 text-success" />;
      case 'rejected':
        return <XCircle className="w-4 h-4 text-destructive" />;
      default:
        return <Activity className="w-4 h-4 text-muted-foreground" />;
    }
  };

  return (
    <HospitalLayout>
      <div className="space-y-8 animate-fade-in">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-display font-bold text-foreground">
              Hospital Dashboard
            </h1>
            <p className="text-muted-foreground mt-1">
              Manage patient data requests and access
            </p>
          </div>
          <Button onClick={() => navigate('/hospital/patients')} className="hospi-gradient">
            <Search className="w-4 h-4 mr-2" />
            Find Patients
          </Button>
        </div>

        {/* Stats cards */}
        <div className="grid gap-4 md:grid-cols-4">
          <Card className="hospi-card">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Total Requests
              </CardTitle>
              <FileText className="w-5 h-5 text-primary" />
            </CardHeader>
            <CardContent>
              {loading ? (
                <Skeleton className="h-8 w-16" />
              ) : (
                <div className="text-3xl font-bold font-display">{stats.totalRequests}</div>
              )}
            </CardContent>
          </Card>

          <Card className="hospi-card">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Pending
              </CardTitle>
              <Clock className="w-5 h-5 text-warning" />
            </CardHeader>
            <CardContent>
              {loading ? (
                <Skeleton className="h-8 w-16" />
              ) : (
                <div className="text-3xl font-bold font-display">{stats.pendingRequests}</div>
              )}
            </CardContent>
          </Card>

          <Card className="hospi-card">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Approved
              </CardTitle>
              <CheckCircle className="w-5 h-5 text-success" />
            </CardHeader>
            <CardContent>
              {loading ? (
                <Skeleton className="h-8 w-16" />
              ) : (
                <div className="text-3xl font-bold font-display">{stats.approvedRequests}</div>
              )}
            </CardContent>
          </Card>

          <Card className="hospi-card">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Rejected
              </CardTitle>
              <XCircle className="w-5 h-5 text-destructive" />
            </CardHeader>
            <CardContent>
              {loading ? (
                <Skeleton className="h-8 w-16" />
              ) : (
                <div className="text-3xl font-bold font-display">{stats.rejectedRequests}</div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Recent requests */}
        <Card className="hospi-card">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="font-display">Recent Requests</CardTitle>
            <Button variant="ghost" size="sm" onClick={() => navigate('/hospital/requests')}>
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
            ) : recentRequests.length === 0 ? (
              <div className="text-center py-12">
                <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="font-semibold text-lg mb-2">No requests yet</h3>
                <p className="text-muted-foreground mb-4">
                  Start by searching for patients to request their medical data
                </p>
                <Button onClick={() => navigate('/hospital/patients')} className="hospi-gradient">
                  <Search className="w-4 h-4 mr-2" />
                  Find Patients
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                {recentRequests.map((request) => (
                  <div
                    key={request.id}
                    className="flex items-center gap-4 p-4 rounded-lg bg-muted/50 hover:bg-muted transition-colors"
                  >
                    <div className="p-2 rounded-lg bg-primary/10">
                      {getStatusIcon(request.status)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{request.patient_email}</p>
                      <p className="text-sm text-muted-foreground truncate">
                        {request.reason}
                      </p>
                    </div>
                    <div className="text-right">
                      <span
                        className={`text-xs font-medium px-2 py-1 rounded-full capitalize ${
                          request.status === 'approved'
                            ? 'bg-success/10 text-success'
                            : request.status === 'rejected'
                            ? 'bg-destructive/10 text-destructive'
                            : 'bg-warning/10 text-warning'
                        }`}
                      >
                        {request.status}
                      </span>
                      <p className="text-xs text-muted-foreground mt-1">
                        {new Date(request.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </HospitalLayout>
  );
}