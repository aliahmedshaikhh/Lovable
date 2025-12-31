import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import {
  FileText,
  Users,
  Building2,
  FileCheck,
  Heart,
} from 'lucide-react';

interface StatsCardsProps {
  totalRecords: number;
  sharedWithDoctors: number;
  hospitalRequests: number;
  insuranceClaims: number;
  loading: boolean;
}

export default function StatsCards({
  totalRecords,
  sharedWithDoctors,
  hospitalRequests,
  insuranceClaims,
  loading,
}: StatsCardsProps) {
  const stats = [
    {
      icon: FileText,
      iconBg: 'bg-primary/10',
      iconColor: 'text-primary',
      label: 'My Records',
      value: totalRecords,
      suffix: 'Files',
      favorite: true,
    },
    {
      icon: Users,
      iconBg: 'bg-secondary/10',
      iconColor: 'text-secondary',
      label: 'Shared with Doctors',
      value: sharedWithDoctors,
      suffix: 'Doctors',
    },
    {
      icon: Building2,
      iconBg: 'bg-warning/10',
      iconColor: 'text-warning',
      label: 'Hospital Requests',
      value: hospitalRequests,
      suffix: 'Pending',
    },
    {
      icon: FileCheck,
      iconBg: 'bg-success/10',
      iconColor: 'text-success',
      label: 'Insurance Claims',
      value: insuranceClaims,
      suffix: 'In Review',
    },
  ];

  return (
    <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
      {stats.map((stat, index) => (
        <Card key={index} className="hospi-card hover:shadow-md transition-shadow">
          <CardContent className="p-4">
            <div className="flex items-start justify-between">
              <div className={`p-3 rounded-lg ${stat.iconBg}`}>
                <stat.icon className={`w-5 h-5 ${stat.iconColor}`} />
              </div>
              {stat.favorite && (
                <Heart className="w-4 h-4 text-muted-foreground hover:text-primary cursor-pointer transition-colors" />
              )}
            </div>
            <div className="mt-4">
              <p className="text-sm text-muted-foreground">{stat.label}</p>
              {loading ? (
                <Skeleton className="h-8 w-20 mt-1" />
              ) : (
                <div className="flex items-baseline gap-2 mt-1">
                  <span className="text-2xl font-bold font-display">{stat.value}</span>
                  <span className="text-sm text-muted-foreground">{stat.suffix}</span>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}