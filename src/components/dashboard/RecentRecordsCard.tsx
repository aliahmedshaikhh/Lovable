import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  FileText,
  Upload,
  FlaskConical,
  Image,
  Pill,
  StickyNote,
  ChevronRight,
} from 'lucide-react';

interface MedicalRecord {
  id: string;
  title: string;
  record_type: string;
  created_at: string;
  ai_summary: string | null;
  metadata?: {
    status?: string;
    value?: string;
  };
}

interface RecentRecordsCardProps {
  records: MedicalRecord[];
  loading: boolean;
}

export default function RecentRecordsCard({ records, loading }: RecentRecordsCardProps) {
  const navigate = useNavigate();

  const getRecordIcon = (type: string) => {
    switch (type) {
      case 'lab': return FlaskConical;
      case 'imaging': return Image;
      case 'prescription': return Pill;
      case 'notes': return StickyNote;
      default: return FileText;
    }
  };

  const getRecordIconColor = (type: string) => {
    switch (type) {
      case 'lab': return 'text-primary bg-primary/10';
      case 'imaging': return 'text-secondary bg-secondary/10';
      case 'prescription': return 'text-success bg-success/10';
      case 'notes': return 'text-warning bg-warning/10';
      default: return 'text-muted-foreground bg-muted';
    }
  };

  const getStatusBadge = (record: MedicalRecord) => {
    const metadata = record.metadata as { status?: string; value?: string } | null;
    if (!metadata?.status) return null;

    const statusColors: Record<string, string> = {
      normal: 'bg-success/10 text-success border-success/20',
      high: 'bg-destructive/10 text-destructive border-destructive/20',
      low: 'bg-warning/10 text-warning border-warning/20',
    };

    return (
      <Badge variant="outline" className={statusColors[metadata.status] || 'bg-muted'}>
        {metadata.status.charAt(0).toUpperCase() + metadata.status.slice(1)}
      </Badge>
    );
  };

  return (
    <Card className="hospi-card">
      <CardHeader className="flex flex-row items-center justify-between pb-3">
        <CardTitle className="font-display">Recent Records</CardTitle>
        <Button variant="ghost" size="sm" onClick={() => navigate('/dashboard/records')}>
          View All
          <ChevronRight className="w-4 h-4 ml-1" />
        </Button>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-16" />
            ))}
          </div>
        ) : records.length === 0 ? (
          <div className="text-center py-8">
            <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="font-semibold text-lg mb-2">No records yet</h3>
            <p className="text-muted-foreground mb-4">
              Upload your first medical record to get started
            </p>
            <Button onClick={() => navigate('/dashboard/records')} className="hospi-gradient">
              <Upload className="w-4 h-4 mr-2" />
              Upload Record
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            {records.map((record) => {
              const Icon = getRecordIcon(record.record_type);
              const iconClasses = getRecordIconColor(record.record_type);

              return (
                <div
                  key={record.id}
                  className="flex items-center gap-4 p-3 rounded-lg hover:bg-muted/50 transition-colors cursor-pointer"
                  onClick={() => navigate(`/dashboard/records/${record.id}`)}
                >
                  <div className={`p-2 rounded-lg ${iconClasses}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm truncate">{record.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {record.ai_summary?.slice(0, 50) || 'No summary available'}
                      {record.ai_summary && record.ai_summary.length > 50 ? '...' : ''}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-xs text-muted-foreground mb-1">
                      {new Date(record.created_at).toLocaleDateString()}
                    </p>
                    {getStatusBadge(record)}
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