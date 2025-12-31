import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import PhysicianLayout from '@/components/physician/PhysicianLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Users, FileText, MessageSquare, Clock, Eye, CheckCircle, AlertCircle } from 'lucide-react';
import { format, formatDistanceToNow } from 'date-fns';

interface PatientShare {
  patient_user_id: string;
  patientInitials: string;
  recordCount: number;
  lastActivity: string;
  status: 'new' | 'reviewed' | 'commented';
}

interface Stats {
  totalPatients: number;
  totalRecords: number;
  totalComments: number;
  pendingReviews: number;
}

export default function PhysicianDashboard() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [patients, setPatients] = useState<PatientShare[]>([]);
  const [stats, setStats] = useState<Stats>({ totalPatients: 0, totalRecords: 0, totalComments: 0, pendingReviews: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/physician/auth');
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (user) {
      fetchDashboardData();
    }
  }, [user]);

  const fetchDashboardData = async () => {
    try {
      // Fetch shares for this physician
      const { data: shares, error: sharesError } = await supabase
        .from('patient_physician_shares')
        .select('patient_user_id, record_id, shared_at')
        .eq('physician_user_id', user!.id)
        .eq('status', 'active');

      if (sharesError) throw sharesError;

      // Fetch physician's comments count
      const { count: commentsCount } = await supabase
        .from('physician_comments')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user!.id)
        .eq('is_professional_comment', true);

      // Group by patient
      const patientMap = new Map<string, { recordIds: Set<string>; lastActivity: string }>();
      
      shares?.forEach((share) => {
        const existing = patientMap.get(share.patient_user_id);
        if (existing) {
          if (share.record_id) existing.recordIds.add(share.record_id);
          if (new Date(share.shared_at) > new Date(existing.lastActivity)) {
            existing.lastActivity = share.shared_at;
          }
        } else {
          patientMap.set(share.patient_user_id, {
            recordIds: share.record_id ? new Set([share.record_id]) : new Set(),
            lastActivity: share.shared_at,
          });
        }
      });

      // Convert to array with initials
      const patientsArray: PatientShare[] = Array.from(patientMap.entries()).map(([patientId, data]) => ({
        patient_user_id: patientId,
        patientInitials: patientId.substring(0, 2).toUpperCase(),
        recordCount: data.recordIds.size,
        lastActivity: data.lastActivity,
        status: 'new' as const, // Simplified - would need more logic for real status
      }));

      // Sort by last activity
      patientsArray.sort((a, b) => new Date(b.lastActivity).getTime() - new Date(a.lastActivity).getTime());

      setPatients(patientsArray);
      setStats({
        totalPatients: patientMap.size,
        totalRecords: shares?.filter(s => s.record_id).length || 0,
        totalComments: commentsCount || 0,
        pendingReviews: patientsArray.filter(p => p.status === 'new').length,
      });
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'new':
        return <Badge className="bg-blue-500 text-white">New</Badge>;
      case 'reviewed':
        return <Badge variant="secondary">Reviewed</Badge>;
      case 'commented':
        return <Badge className="bg-emerald-600 text-white">Commented</Badge>;
      default:
        return null;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'new':
        return <AlertCircle className="w-4 h-4 text-blue-500" />;
      case 'reviewed':
        return <Eye className="w-4 h-4 text-muted-foreground" />;
      case 'commented':
        return <CheckCircle className="w-4 h-4 text-emerald-600" />;
      default:
        return null;
    }
  };

  if (authLoading) {
    return (
      <PhysicianLayout>
        <div className="space-y-6">
          <Skeleton className="h-10 w-64" />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-24" />
            ))}
          </div>
          <Skeleton className="h-96" />
        </div>
      </PhysicianLayout>
    );
  }

  return (
    <PhysicianLayout>
      <div className="space-y-6 animate-fade-in">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">
            Physician Dashboard
          </h1>
          <p className="text-muted-foreground">
            View patient-shared records and leave professional comments
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="hospi-card">
            <CardContent className="pt-4 pb-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-emerald-100 dark:bg-emerald-900/30">
                  <Users className="w-5 h-5 text-emerald-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats.totalPatients}</p>
                  <p className="text-xs text-muted-foreground">Patients</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="hospi-card">
            <CardContent className="pt-4 pb-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-900/30">
                  <FileText className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats.totalRecords}</p>
                  <p className="text-xs text-muted-foreground">Records</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="hospi-card">
            <CardContent className="pt-4 pb-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-purple-100 dark:bg-purple-900/30">
                  <MessageSquare className="w-5 h-5 text-purple-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats.totalComments}</p>
                  <p className="text-xs text-muted-foreground">Comments</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="hospi-card">
            <CardContent className="pt-4 pb-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-amber-100 dark:bg-amber-900/30">
                  <Clock className="w-5 h-5 text-amber-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats.pendingReviews}</p>
                  <p className="text-xs text-muted-foreground">Pending</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Patients List */}
        <Card className="hospi-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="w-5 h-5" />
              Patients with Shared Records
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-20" />
                ))}
              </div>
            ) : patients.length === 0 ? (
              <div className="text-center py-12">
                <Users className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="font-semibold text-lg mb-2">No shared records yet</h3>
                <p className="text-muted-foreground">
                  Patients who share their records with you will appear here.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {patients.map((patient) => (
                  <div
                    key={patient.patient_user_id}
                    onClick={() => navigate(`/physician/patient/${patient.patient_user_id}`)}
                    className="flex items-center gap-4 p-4 rounded-lg border bg-card hover:bg-muted/50 cursor-pointer transition-colors"
                  >
                    <div className="w-12 h-12 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
                      <span className="text-lg font-semibold text-emerald-700 dark:text-emerald-400">
                        {patient.patientInitials}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="font-medium">Patient {patient.patientInitials}</p>
                        {getStatusBadge(patient.status)}
                      </div>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <FileText className="w-3 h-3" />
                          {patient.recordCount} record{patient.recordCount !== 1 ? 's' : ''}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {formatDistanceToNow(new Date(patient.lastActivity), { addSuffix: true })}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {getStatusIcon(patient.status)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </PhysicianLayout>
  );
}
