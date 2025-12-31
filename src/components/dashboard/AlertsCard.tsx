import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';
import {
  AlertTriangle,
  AlertCircle,
  Info,
  Search,
  Check,
  ChevronRight,
  Stethoscope,
} from 'lucide-react';

interface HealthAlert {
  id: string;
  title: string;
  description: string;
  alert_type: string;
  status: string;
  metric_name: string | null;
  metric_value: string | null;
  detected_at: string;
  record_id: string | null;
}

interface PhysicianComment {
  doctor_name: string;
  record_id: string;
}

export default function AlertsCard() {
  const { user } = useAuth();
  const [alerts, setAlerts] = useState<HealthAlert[]>([]);
  const [physicianComments, setPhysicianComments] = useState<Record<string, PhysicianComment>>({});
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    if (user) {
      fetchAlerts();
    }
  }, [user]);

  const fetchAlerts = async () => {
    try {
      const { data: alertsData, error: alertsError } = await supabase
        .from('health_alerts')
        .select('*')
        .eq('user_id', user!.id)
        .order('detected_at', { ascending: false })
        .limit(10);

      if (alertsError) throw alertsError;

      setAlerts(alertsData || []);

      // Fetch physician comments for alerts with record_id
      const recordIds = (alertsData || [])
        .filter((a: HealthAlert) => a.record_id)
        .map((a: HealthAlert) => a.record_id);

      if (recordIds.length > 0) {
        const { data: comments } = await supabase
          .from('physician_comments')
          .select('doctor_name, record_id')
          .in('record_id', recordIds)
          .eq('status', 'approved');

        if (comments) {
          const commentMap: Record<string, PhysicianComment> = {};
          comments.forEach((c: PhysicianComment) => {
            commentMap[c.record_id] = c;
          });
          setPhysicianComments(commentMap);
        }
      }
    } catch (error) {
      console.error('Error fetching alerts:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleResolve = async (alertId: string) => {
    try {
      const { error } = await supabase
        .from('health_alerts')
        .update({ status: 'resolved', resolved_at: new Date().toISOString() })
        .eq('id', alertId);

      if (error) throw error;

      toast.success('Alert marked as resolved');
      fetchAlerts();
    } catch (error) {
      console.error('Error resolving alert:', error);
      toast.error('Failed to resolve alert');
    }
  };

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'critical': return AlertTriangle;
      case 'warning': return AlertCircle;
      default: return Info;
    }
  };

  const getAlertColor = (type: string) => {
    switch (type) {
      case 'critical': return 'text-destructive bg-destructive/10';
      case 'warning': return 'text-warning bg-warning/10';
      default: return 'text-primary bg-primary/10';
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'resolved':
        return (
          <Badge variant="outline" className="bg-success/10 text-success border-success/20">
            <Check className="w-3 h-3 mr-1" />
            Resolved
          </Badge>
        );
      case 'dismissed':
        return (
          <Badge variant="outline" className="bg-muted text-muted-foreground">
            Dismissed
          </Badge>
        );
      default:
        return (
          <Badge variant="outline" className="bg-warning/10 text-warning border-warning/20">
            Unresolved
          </Badge>
        );
    }
  };

  const filteredAlerts = alerts.filter(
    (alert) =>
      alert.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      alert.description?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <Card className="hospi-card">
        <CardHeader>
          <Skeleton className="h-6 w-24" />
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-20" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="hospi-card">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-warning" />
            <CardTitle className="font-display">Alerts</CardTitle>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm">
              View All
            </Button>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 w-40 h-8"
              />
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {filteredAlerts.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <AlertCircle className="w-10 h-10 mx-auto mb-3 opacity-50" />
            <p>No health alerts</p>
            <p className="text-sm">Your health metrics are looking good!</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredAlerts.map((alert) => {
              const Icon = getAlertIcon(alert.alert_type);
              const iconColor = getAlertColor(alert.alert_type);
              const comment = alert.record_id ? physicianComments[alert.record_id] : null;

              return (
                <div
                  key={alert.id}
                  className="flex items-start gap-4 p-4 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors"
                >
                  <div className={`p-2 rounded-lg ${iconColor}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-medium text-sm flex items-center gap-2">
                          {alert.title}
                          {alert.alert_type === 'critical' && (
                            <Info className="w-3 h-3 text-muted-foreground" />
                          )}
                        </p>
                        <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                          {alert.description}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-xs text-muted-foreground">
                          {new Date(alert.detected_at).toLocaleDateString()}
                        </p>
                        {alert.alert_type === 'critical' && (
                          <p className="text-xs font-medium text-destructive">High</p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center justify-between mt-3">
                      {getStatusBadge(alert.status)}
                      {comment ? (
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <Stethoscope className="w-3 h-3" />
                          <span>Dr. {comment.doctor_name}</span>
                          <ChevronRight className="w-3 h-3" />
                        </div>
                      ) : alert.status === 'unresolved' ? (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-6 text-xs"
                          onClick={() => handleResolve(alert.id)}
                        >
                          Mark Resolved
                        </Button>
                      ) : null}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}