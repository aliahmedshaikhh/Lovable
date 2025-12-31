import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import PhysicianLayout from '@/components/physician/PhysicianLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { ArrowLeft, FileText, Calendar, Sparkles, MessageSquare, Eye } from 'lucide-react';
import { format } from 'date-fns';

interface SharedRecord {
  id: string;
  title: string;
  record_type: string;
  file_name: string | null;
  file_url: string | null;
  ai_summary: string | null;
  created_at: string;
  commentsCount: number;
}

const recordTypeLabels: Record<string, string> = {
  lab_result: 'Lab Result',
  prescription: 'Prescription',
  imaging: 'Imaging',
  clinical_note: 'Clinical Note',
  vaccination: 'Vaccination',
  discharge_summary: 'Discharge Summary',
  other: 'Other',
};

const recordTypeColors: Record<string, string> = {
  lab_result: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  prescription: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
  imaging: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
  clinical_note: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  vaccination: 'bg-pink-100 text-pink-700 dark:bg-pink-900/30 dark:text-pink-400',
  discharge_summary: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
  other: 'bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-400',
};

export default function PhysicianPatientDetail() {
  const { patientId } = useParams<{ patientId: string }>();
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [records, setRecords] = useState<SharedRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [patientInitials, setPatientInitials] = useState('');

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/physician/auth');
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (user && patientId) {
      setPatientInitials(patientId.substring(0, 2).toUpperCase());
      fetchSharedRecords();
    }
  }, [user, patientId]);

  const fetchSharedRecords = async () => {
    try {
      // Get shared record IDs
      const { data: shares, error: sharesError } = await supabase
        .from('patient_physician_shares')
        .select('record_id')
        .eq('physician_user_id', user!.id)
        .eq('patient_user_id', patientId)
        .eq('status', 'active')
        .not('record_id', 'is', null);

      if (sharesError) throw sharesError;

      const recordIds = shares?.map(s => s.record_id).filter(Boolean) as string[];

      if (recordIds.length === 0) {
        setRecords([]);
        setLoading(false);
        return;
      }

      // Fetch record details
      const { data: recordsData, error: recordsError } = await supabase
        .from('medical_records')
        .select('id, title, record_type, file_name, file_url, ai_summary, created_at')
        .in('id', recordIds)
        .order('created_at', { ascending: false });

      if (recordsError) throw recordsError;

      // Fetch comment counts
      const { data: comments } = await supabase
        .from('physician_comments')
        .select('record_id')
        .in('record_id', recordIds);

      const commentCounts = new Map<string, number>();
      comments?.forEach(c => {
        commentCounts.set(c.record_id, (commentCounts.get(c.record_id) || 0) + 1);
      });

      const recordsWithCounts = recordsData?.map(r => ({
        ...r,
        commentsCount: commentCounts.get(r.id) || 0,
      })) || [];

      setRecords(recordsWithCounts);
    } catch (error) {
      console.error('Error fetching shared records:', error);
    } finally {
      setLoading(false);
    }
  };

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
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
              <span className="text-lg font-semibold text-emerald-700 dark:text-emerald-400">
                {patientInitials}
              </span>
            </div>
            <div>
              <h1 className="text-2xl font-display font-bold">
                Patient {patientInitials}
              </h1>
              <p className="text-muted-foreground">
                {records.length} shared record{records.length !== 1 ? 's' : ''}
              </p>
            </div>
          </div>
        </div>

        {/* Records List */}
        <Card className="hospi-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5" />
              Shared Medical Records
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-24" />
                ))}
              </div>
            ) : records.length === 0 ? (
              <div className="text-center py-12">
                <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="font-semibold text-lg mb-2">No records shared</h3>
                <p className="text-muted-foreground">
                  This patient hasn't shared any records with you yet.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {records.map((record) => (
                  <div
                    key={record.id}
                    onClick={() => navigate(`/physician/record/${record.id}`)}
                    className="p-4 rounded-lg border bg-card hover:bg-muted/50 cursor-pointer transition-colors"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-2">
                          <Badge className={recordTypeColors[record.record_type] || recordTypeColors.other}>
                            {recordTypeLabels[record.record_type] || record.record_type}
                          </Badge>
                        </div>
                        <h3 className="font-medium mb-1 truncate">{record.title}</h3>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {format(new Date(record.created_at), 'MMM d, yyyy')}
                          </span>
                          {record.ai_summary && (
                            <span className="flex items-center gap-1">
                              <Sparkles className="w-3 h-3 text-purple-500" />
                              AI Summary
                            </span>
                          )}
                          <span className="flex items-center gap-1">
                            <MessageSquare className="w-3 h-3" />
                            {record.commentsCount} comment{record.commentsCount !== 1 ? 's' : ''}
                          </span>
                        </div>
                      </div>
                      <Button variant="ghost" size="sm">
                        <Eye className="w-4 h-4 mr-1" />
                        View
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Consent Notice */}
        <div className="p-4 bg-muted/50 rounded-lg text-sm text-muted-foreground">
          <p>
            <strong>Consent Notice:</strong> You are viewing medical records that have been explicitly shared with you by this patient. 
            All access is logged for compliance and audit purposes.
          </p>
        </div>
      </div>
    </PhysicianLayout>
  );
}
