import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { CheckCircle2, XCircle, AlertTriangle, Clock } from 'lucide-react';
import { format } from 'date-fns';

interface AuditLogEntry {
  date: string;
  user: string;
  action: string;
  details: string;
  type?: 'success' | 'warning' | 'error';
}

interface AuditLogWidgetProps {
  logs: AuditLogEntry[];
}

export default function AuditLogWidget({ logs }: AuditLogWidgetProps) {
  const getStatusIcon = (type?: string) => {
    switch (type) {
      case 'success':
        return <CheckCircle2 className="w-4 h-4 text-success shrink-0" />;
      case 'error':
        return <XCircle className="w-4 h-4 text-destructive shrink-0" />;
      case 'warning':
        return <AlertTriangle className="w-4 h-4 text-warning shrink-0" />;
      default:
        return <Clock className="w-4 h-4 text-muted-foreground shrink-0" />;
    }
  };

  const getStatusBadge = (type?: string) => {
    switch (type) {
      case 'success':
        return (
          <Badge variant="outline" className="bg-success/10 text-success border-success/20 text-[10px] sm:text-xs">
            Success
          </Badge>
        );
      case 'error':
        return (
          <Badge variant="outline" className="bg-destructive/10 text-destructive border-destructive/20 text-[10px] sm:text-xs">
            Denied
          </Badge>
        );
      case 'warning':
        return (
          <Badge variant="outline" className="bg-warning/10 text-warning border-warning/20 text-[10px] sm:text-xs">
            Alert
          </Badge>
        );
      default:
        return (
          <Badge variant="outline" className="text-[10px] sm:text-xs">
            Info
          </Badge>
        );
    }
  };

  return (
    <Card className="hospi-card">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base sm:text-lg font-display">Audit Log</CardTitle>
          <Badge variant="secondary" className="text-[10px] sm:text-xs">
            {logs.length} entries
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[280px] sm:h-[320px]">
          {logs.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
              <Clock className="w-8 h-8 mb-2 opacity-50" />
              <p className="text-sm">No audit logs available</p>
            </div>
          ) : (
            <div className="space-y-3">
              {logs.map((log, idx) => (
                <div
                  key={idx}
                  className="bg-muted/30 rounded-lg p-3 sm:p-4 space-y-2 hover:bg-muted/50 transition-colors"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      {getStatusIcon(log.type)}
                      <span className="font-medium text-sm truncate">{log.user}</span>
                    </div>
                    {getStatusBadge(log.type)}
                  </div>
                  
                  <div className="pl-6">
                    <p className="text-sm font-medium text-foreground">{log.action}</p>
                    <p className="text-xs sm:text-sm text-muted-foreground mt-0.5 break-words">
                      {log.details}
                    </p>
                  </div>
                  
                  <div className="pl-6">
                    <span className="text-[10px] sm:text-xs text-muted-foreground">
                      {format(new Date(log.date), 'MMM dd, yyyy')}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
