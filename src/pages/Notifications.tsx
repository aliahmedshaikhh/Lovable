import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import {
  Bell,
  CheckCircle,
  XCircle,
  Clock,
  Building2,
  FileText,
  Filter,
} from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { format } from 'date-fns';
import { Database } from '@/integrations/supabase/types';

type RequestStatus = Database['public']['Enums']['request_status'];
type PermissionType = Database['public']['Enums']['permission_type'];

interface DataRequest {
  id: string;
  hospital_user_id: string;
  reason: string;
  permission: PermissionType;
  status: RequestStatus;
  created_at: string;
  responded_at: string | null;
  expires_at: string | null;
  hospital_profiles?: {
    hospital_name: string;
    city: string | null;
  } | null;
  medical_records?: {
    title: string;
  } | null;
}

export default function Notifications() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [requests, setRequests] = useState<DataRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>('all');

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth');
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (user) {
      fetchRequests();
    }
  }, [user]);

  const fetchRequests = async () => {
    try {
      // Fetch requests
      const { data: requestsData, error: requestsError } = await supabase
        .from('data_requests')
        .select('*, medical_records(title)')
        .eq('patient_user_id', user!.id)
        .order('created_at', { ascending: false });

      if (requestsError) throw requestsError;

      // Fetch hospital profiles separately
      const hospitalUserIds = [...new Set(requestsData?.map(r => r.hospital_user_id) || [])];
      
      let hospitalMap: Record<string, { hospital_name: string; city: string | null }> = {};
      
      if (hospitalUserIds.length > 0) {
        const { data: hospitals } = await supabase
          .from('hospital_profiles')
          .select('user_id, hospital_name, city')
          .in('user_id', hospitalUserIds);
        
        hospitals?.forEach(h => {
          hospitalMap[h.user_id] = { hospital_name: h.hospital_name, city: h.city };
        });
      }

      // Combine data
      const combinedData = requestsData?.map(req => ({
        ...req,
        hospital_profiles: hospitalMap[req.hospital_user_id] || null,
      })) || [];

      setRequests(combinedData);
    } catch (error) {
      console.error('Error fetching requests:', error);
      toast.error('Failed to load notification history');
    } finally {
      setLoading(false);
    }
  };

  const filteredRequests = requests.filter((req) => {
    if (statusFilter === 'all') return true;
    return req.status === statusFilter;
  });

  const getStatusBadge = (status: RequestStatus) => {
    switch (status) {
      case 'approved':
        return (
          <Badge className="bg-success text-success-foreground">
            <CheckCircle className="w-3 h-3 mr-1" />
            Approved
          </Badge>
        );
      case 'rejected':
        return (
          <Badge variant="destructive">
            <XCircle className="w-3 h-3 mr-1" />
            Rejected
          </Badge>
        );
      case 'expired':
        return (
          <Badge variant="secondary">
            <Clock className="w-3 h-3 mr-1" />
            Expired
          </Badge>
        );
      default:
        return (
          <Badge variant="outline" className="border-warning text-warning">
            <Clock className="w-3 h-3 mr-1" />
            Pending
          </Badge>
        );
    }
  };

  const getPermissionLabel = (permission: PermissionType) => {
    switch (permission) {
      case 'view':
        return 'View Only';
      case 'download':
        return 'View & Download';
      case 'edit':
        return 'Full Access';
      default:
        return permission;
    }
  };

  const pendingCount = requests.filter((r) => r.status === 'pending').length;
  const approvedCount = requests.filter((r) => r.status === 'approved').length;
  const rejectedCount = requests.filter((r) => r.status === 'rejected').length;

  if (authLoading) {
    return (
      <DashboardLayout>
        <div className="space-y-6">
          <Skeleton className="h-10 w-64" />
          <Skeleton className="h-96" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-fade-in">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">
            Notification History
          </h1>
          <p className="text-muted-foreground mt-1">
            View all data access requests from healthcare providers
          </p>
        </div>

        {/* Stats */}
        <div className="grid gap-4 md:grid-cols-3">
          <Card className="hospi-card border-l-4 border-l-warning">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Pending</p>
                  <p className="text-2xl font-bold">{pendingCount}</p>
                </div>
                <Clock className="w-8 h-8 text-warning" />
              </div>
            </CardContent>
          </Card>

          <Card className="hospi-card border-l-4 border-l-success">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Approved</p>
                  <p className="text-2xl font-bold">{approvedCount}</p>
                </div>
                <CheckCircle className="w-8 h-8 text-success" />
              </div>
            </CardContent>
          </Card>

          <Card className="hospi-card border-l-4 border-l-destructive">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Rejected</p>
                  <p className="text-2xl font-bold">{rejectedCount}</p>
                </div>
                <XCircle className="w-8 h-8 text-destructive" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filter */}
        <div className="flex items-center gap-4">
          <Filter className="w-4 h-4 text-muted-foreground" />
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Requests</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="approved">Approved</SelectItem>
              <SelectItem value="rejected">Rejected</SelectItem>
              <SelectItem value="expired">Expired</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Requests List */}
        <Card className="hospi-card">
          <CardHeader>
            <CardTitle>All Requests</CardTitle>
            <CardDescription>
              Complete history of data access requests
            </CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-4">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Skeleton key={i} className="h-24" />
                ))}
              </div>
            ) : filteredRequests.length === 0 ? (
              <div className="text-center py-12">
                <Bell className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="font-semibold text-lg mb-2">No requests found</h3>
                <p className="text-muted-foreground">
                  {statusFilter === 'all'
                    ? "You haven't received any data access requests yet"
                    : `No ${statusFilter} requests found`}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredRequests.map((request) => (
                  <div
                    key={request.id}
                    className="flex flex-col sm:flex-row sm:items-center gap-4 p-4 rounded-lg border bg-card"
                  >
                    <div className="p-3 rounded-lg bg-primary/10 self-start">
                      <Building2 className="w-6 h-6 text-primary" />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <h4 className="font-semibold">
                          {request.hospital_profiles?.hospital_name || 'Unknown Hospital'}
                        </h4>
                        {getStatusBadge(request.status)}
                      </div>

                      <p className="text-sm text-muted-foreground mb-2 line-clamp-2">
                        {request.reason}
                      </p>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <FileText className="w-3 h-3" />
                          {request.medical_records?.title || 'All Records'}
                        </span>
                        <span>•</span>
                        <span>{getPermissionLabel(request.permission)}</span>
                        <span>•</span>
                        <span>
                          Requested {format(new Date(request.created_at), 'MMM d, yyyy')}
                        </span>
                        {request.responded_at && (
                          <>
                            <span>•</span>
                            <span>
                              Responded {format(new Date(request.responded_at), 'MMM d, yyyy')}
                            </span>
                          </>
                        )}
                      </div>
                    </div>

                    {request.status === 'pending' && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => navigate('/dashboard')}
                      >
                        Review
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
