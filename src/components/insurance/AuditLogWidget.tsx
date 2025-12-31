import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { ChevronDown, Play } from 'lucide-react';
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
  const getActionColor = (action: string) => {
    if (action.toLowerCase().includes('approved') || action.toLowerCase().includes('viewed')) {
      return 'text-success';
    }
    if (action.toLowerCase().includes('denied') || action.toLowerCase().includes('rejected')) {
      return 'text-destructive';
    }
    return 'text-foreground';
  };

  const getDetailColor = (type?: string) => {
    if (type === 'success') return 'text-success';
    if (type === 'error') return 'text-destructive';
    return 'text-warning';
  };

  return (
    <Card className="hospi-card">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg font-display">Audit Log</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="border rounded-lg overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50">
                <TableHead className="font-semibold">
                  <div className="flex items-center gap-1">
                    Date
                    <ChevronDown className="w-3 h-3" />
                  </div>
                </TableHead>
                <TableHead className="font-semibold">User</TableHead>
                <TableHead className="font-semibold">Action</TableHead>
                <TableHead className="font-semibold">Details</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {logs.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-6 text-muted-foreground">
                    No audit logs available
                  </TableCell>
                </TableRow>
              ) : (
                logs.map((log, idx) => (
                  <TableRow key={idx} className="hover:bg-muted/30">
                    <TableCell className="text-sm">
                      {format(new Date(log.date), 'MM/dd/yyyy')}
                    </TableCell>
                    <TableCell className="text-sm font-medium">{log.user}</TableCell>
                    <TableCell className={`text-sm ${getActionColor(log.action)}`}>
                      {log.action}
                    </TableCell>
                    <TableCell className="text-sm">
                      <div className="flex items-center gap-1">
                        <Play className={`w-3 h-3 ${getDetailColor(log.type)} fill-current`} />
                        <span className={getDetailColor(log.type)}>{log.details}</span>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
