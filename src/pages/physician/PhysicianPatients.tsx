import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import PhysicianLayout from '@/components/physician/PhysicianLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Users, Search, FileText, Clock, ChevronRight } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface PatientShare {
  patient_user_id: string;
  patientInitials: string;
  recordCount: number;
  lastActivity: string;
}

export default function PhysicianPatients() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [patients, setPatients] = useState<PatientShare[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/physician/auth');
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (user) {
      fetchPatients();
    }
  }, [user]);

  const fetchPatients = async () => {
    try {
      const { data: shares, error } = await supabase
        .from('patient_physician_shares')
        .select('patient_user_id, record_id, shared_at')
        .eq('physician_user_id', user!.id)
        .eq('status', 'active');

      if (error) throw error;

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

      // Convert to array
      const patientsArray: PatientShare[] = Array.from(patientMap.entries()).map(([patientId, data]) => ({
        patient_user_id: patientId,
        patientInitials: patientId.substring(0, 2).toUpperCase(),
        recordCount: data.recordIds.size,
        lastActivity: data.lastActivity,
      }));

      // Sort by last activity
      patientsArray.sort((a, b) => new Date(b.lastActivity).getTime() - new Date(a.lastActivity).getTime());

      setPatients(patientsArray);
    } catch (error) {
      console.error('Error fetching patients:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredPatients = patients.filter(p =>
    p.patientInitials.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (authLoading) {
    return (
      <PhysicianLayout>
        <div className="space-y-6">
          <Skeleton className="h-10 w-64" />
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
            My Patients
          </h1>
          <p className="text-muted-foreground">
            Patients who have shared medical records with you
          </p>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search patients..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Patients List */}
        <Card className="hospi-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="w-5 h-5" />
              Patients with Active Consent
              <Badge variant="secondary" className="ml-2">
                {patients.length}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-4">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Skeleton key={i} className="h-20" />
                ))}
              </div>
            ) : filteredPatients.length === 0 ? (
              <div className="text-center py-12">
                <Users className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="font-semibold text-lg mb-2">
                  {searchTerm ? 'No patients found' : 'No patients yet'}
                </h3>
                <p className="text-muted-foreground">
                  {searchTerm
                    ? 'Try a different search term'
                    : 'Patients who share their records with you will appear here.'}
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredPatients.map((patient) => (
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
                      <p className="font-medium mb-1">Patient {patient.patientInitials}</p>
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
                    <ChevronRight className="w-5 h-5 text-muted-foreground" />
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
