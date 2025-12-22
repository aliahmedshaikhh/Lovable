import { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import HospitalLayout from '@/components/hospital/HospitalLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
  FileText,
  Clock,
  CheckCircle,
  XCircle,
  Filter,
  Eye,
  Download,
  Edit3,
} from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

interface DataRequest {
  id: string;
  patient_user_id: string;
  patient_name: string;
  permission: string;
  reason: string;
  status: string;
  created_at: string;
  expires_at: string | null;
}

const permissionIcons = {
  view: Eye,
  download: Download,
  edit: Edit3,
};

const permissionLabels = {
  view: 'View Only',
  download: 'View & Download',
  edit: 'Full Access',
};

export default function HospitalRequests() {
  const { user } = useAuth();
  const [requests, setRequests] = useState<DataRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('all');

  useEffect(() => {
    if (user) {
      fetchRequests();
    }
  }, [user, filterStatus]);

  const fetchRequests = async () => {
    try {
      let query = supabase
        .from('data_requests')
        .select('*')
        .eq('hospital_user_id', user!.id)
        .order('created_at', { ascending: false });

      if (filterStatus !== 'all') {
        query = query.eq('status', filterStatus as 'pending' | 'approved' | 'rejected' | 'expired');
      }

      const { data, error } = await query;

      if (error) throw error;

      // Fetch patient names
      const requestsWithNames: DataRequest[] = [];
      if (data) {
        for (const req of data) {
          const { data: profile } = await supabase
            .from('profiles')
            .select('full_name')
            .eq('user_id', req.patient_user_id)
            .maybeSingle();

          requestsWithNames.push({
            id: req.id,
            patient_user_id: req.patient_user_id,
            patient_name: profile?.full_name || 'Unknown Patient',
            permission: req.permission,
            reason: req.reason,
            status: req.status,
            created_at: req.created_at,
            expires_at: req.expires_at,
          });
        }
      }

      setRequests(requestsWithNames);
    } catch (error) {
      console.error('Error fetching requests:', error);
      toast.error('Failed to load requests');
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
        return <Clock className="w-4 h-4 text-muted-foreground" />;
    }
  };

  return (
    <HospitalLayout>
      <div className="space-y-6 animate-fade-in">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-display font-bold text-foreground">
              Data Requests
            </h1>
            <p className="text-muted-foreground mt-1">
              Track and manage your patient data access requests
            </p>
          </div>
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="w-full sm:w-48">
              <Filter className="w-4 h-4 mr-2" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Requests</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="approved">Approved</SelectItem>
              <SelectItem value="rejected">Rejected</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Requests list */}
        <Card className="hospi-card">
          <CardHeader>
            <CardTitle className="font-display">
              {filterStatus === 'all' ? 'All Requests' : `${filterStatus.charAt(0).toUpperCase() + filterStatus.slice(1)} Requests`}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-4">
                {[1, 2, 3, 4].map((i) => (
                  <Skeleton key={i} className="h-24" />
                ))}
              </div>
            ) : requests.length === 0 ? (
              <div className="text-center py-12">
                <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="font-semibold text-lg mb-2">No requests found</h3>
                <p className="text-muted-foreground">
                  {filterStatus === 'all'
                    ? "You haven't made any data requests yet"
                    : `No ${filterStatus} requests found`}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {requests.map((request) => {
                  const PermIcon = permissionIcons[request.permission as keyof typeof permissionIcons] || Eye;
                  const isExpired =
                    request.expires_at && new Date(request.expires_at) < new Date();

                  return (
                    <div
                      key={request.id}
                      className={`p-4 rounded-lg border ${
                        request.status === 'approved' && !isExpired
                          ? 'bg-success/5 border-success/20'
                          : request.status === 'rejected'
                          ? 'bg-destructive/5 border-destructive/20'
                          : 'bg-muted/50 border-border'
                      }`}
                    >
                      <div className="flex items-start gap-4">
                        <div className="p-2 rounded-lg bg-background">
                          {getStatusIcon(request.status)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <p className="font-medium">{request.patient_name}</p>
                            <span
                              className={`text-xs font-medium px-2 py-0.5 rounded-full capitalize ${
                                request.status === 'approved'
                                  ? 'bg-success/10 text-success'
                                  : request.status === 'rejected'
                                  ? 'bg-destructive/10 text-destructive'
                                  : 'bg-warning/10 text-warning'
                              }`}
                            >
                              {request.status}
                            </span>
                          </div>
                          <p className="text-sm text-muted-foreground mb-2">
                            {request.reason}
                          </p>
                          <div className="flex items-center gap-4 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <PermIcon className="w-3 h-3" />
                              {permissionLabels[request.permission as keyof typeof permissionLabels]}
                            </span>
                            <span>
                              Requested: {new Date(request.created_at).toLocaleDateString()}
                            </span>
                            {request.status === 'approved' && request.expires_at && (
                              <span className={isExpired ? 'text-destructive' : ''}>
                                {isExpired ? 'Expired' : `Expires: ${new Date(request.expires_at).toLocaleDateString()}`}
                              </span>
                            )}
                          </div>
                        </div>
                        {request.status === 'approved' && !isExpired && (
                          <Button variant="outline" size="sm">
                            <Eye className="w-4 h-4 mr-1" />
                            View Records
                          </Button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </HospitalLayout>
  );
}