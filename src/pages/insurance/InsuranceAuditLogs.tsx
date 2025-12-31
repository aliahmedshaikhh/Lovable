import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import InsuranceLayout from '@/components/insurance/InsuranceLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { FileSearch, Eye, CheckCircle, XCircle, Send, ClipboardList } from 'lucide-react';
import DesktopOnlyGuard from '@/components/DesktopOnlyGuard';

interface AuditLog {
  id: string;
  action: string;
  target_type: string;
  target_id: string | null;
  details: Record<string, any>;
  created_at: string;
}

export default function InsuranceAuditLogs() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) navigate('/insurance/auth');
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (user) fetchLogs();
  }, [user]);

  const fetchLogs = async () => {
    try {
      const { data: insuranceUser } = await supabase
        .from('insurance_users')
        .select('organization_id')
        .eq('user_id', user!.id)
        .maybeSingle();

      if (!insuranceUser) return;

      const { data } = await supabase
        .from('insurance_audit_logs')
        .select('*')
        .eq('organization_id', insuranceUser.organization_id)
        .order('created_at', { ascending: false })
        .limit(100);

      setLogs((data as AuditLog[]) || []);
    } catch (error) {
      console.error('Error fetching logs:', error);
    } finally {
      setLoading(false);
    }
  };

  const getActionIcon = (action: string) => {
    switch (action) {
      case 'approve_claim': return CheckCircle;
      case 'reject_claim': return XCircle;
      case 'view_claim': return Eye;
      case 'request_data': return Send;
      default: return ClipboardList;
    }
  };

  const getActionColor = (action: string) => {
    if (action.includes('approve')) return 'text-success bg-success/10';
    if (action.includes('reject')) return 'text-destructive bg-destructive/10';
    return 'text-primary bg-primary/10';
  };

  return (
    <DesktopOnlyGuard>
      <InsuranceLayout>
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-display font-bold">Audit Logs</h1>
            <p className="text-muted-foreground mt-1">Immutable record of all actions</p>
          </div>
          <Card className="hospi-card">
            <CardHeader>
              <CardTitle className="font-display flex items-center gap-2">
                <FileSearch className="w-5 h-5" />
                Activity Log
              </CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="space-y-4">{[1,2,3,4,5].map(i => <Skeleton key={i} className="h-16" />)}</div>
              ) : logs.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <FileSearch className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No audit logs recorded yet</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {logs.map((log) => {
                    const Icon = getActionIcon(log.action);
                    const colorClass = getActionColor(log.action);
                    return (
                      <div key={log.id} className="flex items-center gap-4 p-4 rounded-lg border bg-muted/30">
                        <div className={`p-2 rounded-lg ${colorClass}`}>
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="flex-1">
                          <p className="font-medium capitalize">{log.action.replace(/_/g, ' ')}</p>
                          <p className="text-sm text-muted-foreground">
                            {log.target_type}: {log.target_id?.slice(0, 8)}...
                          </p>
                        </div>
                        <Badge variant="outline">{new Date(log.created_at).toLocaleString()}</Badge>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </InsuranceLayout>
    </DesktopOnlyGuard>
  );
}