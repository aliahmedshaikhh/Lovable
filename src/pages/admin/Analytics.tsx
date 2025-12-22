import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import AdminLayout from '@/components/admin/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from 'recharts';
import { format, subDays, startOfDay } from 'date-fns';

interface AnalyticsData {
  recordsByType: { name: string; count: number }[];
  requestsByStatus: { name: string; count: number }[];
  hospitalsByStatus: { name: string; count: number }[];
  dailyActivity: { date: string; records: number; requests: number }[];
}

const COLORS = ['hsl(201, 96%, 32%)', 'hsl(168, 76%, 36%)', 'hsl(38, 92%, 50%)', 'hsl(0, 84%, 60%)', 'hsl(142, 76%, 36%)'];

export default function Analytics() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      // Fetch all data in parallel
      const [
        { data: records },
        { data: requests },
        { data: hospitals },
      ] = await Promise.all([
        supabase.from('medical_records').select('record_type, created_at'),
        supabase.from('data_requests').select('status, created_at'),
        supabase.from('hospital_profiles').select('approval_status'),
      ]);

      // Records by type
      const recordTypeCounts: Record<string, number> = {};
      records?.forEach((r) => {
        recordTypeCounts[r.record_type] = (recordTypeCounts[r.record_type] || 0) + 1;
      });
      const recordsByType = Object.entries(recordTypeCounts).map(([name, count]) => ({
        name: name.charAt(0).toUpperCase() + name.slice(1),
        count,
      }));

      // Requests by status
      const requestStatusCounts: Record<string, number> = {};
      requests?.forEach((r) => {
        requestStatusCounts[r.status] = (requestStatusCounts[r.status] || 0) + 1;
      });
      const requestsByStatus = Object.entries(requestStatusCounts).map(([name, count]) => ({
        name: name.charAt(0).toUpperCase() + name.slice(1),
        count,
      }));

      // Hospitals by approval status
      const hospitalStatusCounts: Record<string, number> = {};
      hospitals?.forEach((h) => {
        hospitalStatusCounts[h.approval_status] = (hospitalStatusCounts[h.approval_status] || 0) + 1;
      });
      const hospitalsByStatus = Object.entries(hospitalStatusCounts).map(([name, count]) => ({
        name: name.charAt(0).toUpperCase() + name.slice(1),
        count,
      }));

      // Daily activity for the last 7 days
      const last7Days = Array.from({ length: 7 }, (_, i) => {
        const date = startOfDay(subDays(new Date(), 6 - i));
        return {
          date: format(date, 'MMM d'),
          records: 0,
          requests: 0,
        };
      });

      records?.forEach((r) => {
        const recordDate = format(new Date(r.created_at), 'MMM d');
        const dayData = last7Days.find((d) => d.date === recordDate);
        if (dayData) dayData.records++;
      });

      requests?.forEach((r) => {
        const requestDate = format(new Date(r.created_at), 'MMM d');
        const dayData = last7Days.find((d) => d.date === requestDate);
        if (dayData) dayData.requests++;
      });

      setData({
        recordsByType,
        requestsByStatus,
        hospitalsByStatus,
        dailyActivity: last7Days,
      });
    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-display font-bold">System Analytics</h1>
          <p className="text-muted-foreground">Platform usage and statistics</p>
        </div>

        {loading ? (
          <div className="grid gap-6 md:grid-cols-2">
            {[...Array(4)].map((_, i) => (
              <Skeleton key={i} className="h-80" />
            ))}
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {/* Daily Activity */}
            <Card className="hospi-card md:col-span-2">
              <CardHeader>
                <CardTitle>Daily Activity (Last 7 Days)</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={data?.dailyActivity}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                      <XAxis dataKey="date" className="text-xs" />
                      <YAxis className="text-xs" />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'hsl(var(--card))',
                          borderColor: 'hsl(var(--border))',
                          borderRadius: '8px',
                        }}
                      />
                      <Line
                        type="monotone"
                        dataKey="records"
                        name="Records"
                        stroke="hsl(201, 96%, 32%)"
                        strokeWidth={2}
                        dot={{ fill: 'hsl(201, 96%, 32%)' }}
                      />
                      <Line
                        type="monotone"
                        dataKey="requests"
                        name="Requests"
                        stroke="hsl(168, 76%, 36%)"
                        strokeWidth={2}
                        dot={{ fill: 'hsl(168, 76%, 36%)' }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Records by Type */}
            <Card className="hospi-card">
              <CardHeader>
                <CardTitle>Records by Type</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data?.recordsByType}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                      <XAxis dataKey="name" className="text-xs" />
                      <YAxis className="text-xs" />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'hsl(var(--card))',
                          borderColor: 'hsl(var(--border))',
                          borderRadius: '8px',
                        }}
                      />
                      <Bar dataKey="count" fill="hsl(201, 96%, 32%)" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Data Requests by Status */}
            <Card className="hospi-card">
              <CardHeader>
                <CardTitle>Data Requests by Status</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={data?.requestsByStatus}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="count"
                      >
                        {data?.requestsByStatus.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'hsl(var(--card))',
                          borderColor: 'hsl(var(--border))',
                          borderRadius: '8px',
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Hospitals by Status */}
            <Card className="hospi-card">
              <CardHeader>
                <CardTitle>Hospital Registrations by Status</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={data?.hospitalsByStatus}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="count"
                      >
                        {data?.hospitalsByStatus.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'hsl(var(--card))',
                          borderColor: 'hsl(var(--border))',
                          borderRadius: '8px',
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
