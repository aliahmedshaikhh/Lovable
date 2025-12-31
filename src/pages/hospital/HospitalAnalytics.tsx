import { useState } from 'react';
import HospitalLayout from '@/components/hospital/HospitalLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import {
  TrendingUp,
  TrendingDown,
  Users,
  FileText,
  Shield,
  Activity,
  Calendar,
  Download,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react';
import { cn } from '@/lib/utils';

// Mock data for charts
const patientTrendsData = [
  { month: 'Jan', newPatients: 45, activePatients: 320, consultations: 156 },
  { month: 'Feb', newPatients: 52, activePatients: 345, consultations: 178 },
  { month: 'Mar', newPatients: 48, activePatients: 368, consultations: 165 },
  { month: 'Apr', newPatients: 61, activePatients: 402, consultations: 198 },
  { month: 'May', newPatients: 55, activePatients: 425, consultations: 187 },
  { month: 'Jun', newPatients: 67, activePatients: 458, consultations: 212 },
];

const recordUploadsData = [
  { month: 'Jan', lab: 120, imaging: 45, prescription: 89, notes: 234 },
  { month: 'Feb', lab: 135, imaging: 52, prescription: 95, notes: 256 },
  { month: 'Mar', lab: 142, imaging: 48, prescription: 102, notes: 278 },
  { month: 'Apr', lab: 158, imaging: 61, prescription: 118, notes: 312 },
  { month: 'May', lab: 165, imaging: 55, prescription: 125, notes: 298 },
  { month: 'Jun', lab: 178, imaging: 67, prescription: 132, notes: 345 },
];

const consentStatusData = [
  { name: 'Full Access', value: 245, color: 'hsl(var(--chart-1))' },
  { name: 'Limited Access', value: 156, color: 'hsl(var(--chart-2))' },
  { name: 'View Only', value: 89, color: 'hsl(var(--chart-3))' },
  { name: 'Pending', value: 34, color: 'hsl(var(--chart-4))' },
  { name: 'Revoked', value: 12, color: 'hsl(var(--chart-5))' },
];

const departmentActivityData = [
  { department: 'Cardiology', patients: 89, records: 234, avgTime: 12 },
  { department: 'Neurology', patients: 67, records: 178, avgTime: 15 },
  { department: 'Orthopedics', patients: 78, records: 198, avgTime: 10 },
  { department: 'General', patients: 145, records: 389, avgTime: 8 },
  { department: 'Pediatrics', patients: 56, records: 145, avgTime: 9 },
  { department: 'Oncology', patients: 34, records: 123, avgTime: 18 },
];

const weeklyActivityData = [
  { day: 'Mon', uploads: 45, requests: 23, approvals: 18 },
  { day: 'Tue', uploads: 52, requests: 28, approvals: 22 },
  { day: 'Wed', uploads: 48, requests: 31, approvals: 25 },
  { day: 'Thu', uploads: 61, requests: 27, approvals: 21 },
  { day: 'Fri', uploads: 55, requests: 35, approvals: 28 },
  { day: 'Sat', uploads: 23, requests: 12, approvals: 9 },
  { day: 'Sun', uploads: 15, requests: 8, approvals: 6 },
];

const aiInsightsData = [
  { month: 'Jan', generated: 89, accuracy: 94 },
  { month: 'Feb', generated: 102, accuracy: 95 },
  { month: 'Mar', generated: 115, accuracy: 93 },
  { month: 'Apr', generated: 134, accuracy: 96 },
  { month: 'May', generated: 148, accuracy: 95 },
  { month: 'Jun', generated: 167, accuracy: 97 },
];

interface StatCardProps {
  title: string;
  value: string;
  change: number;
  icon: React.ElementType;
  trend: 'up' | 'down';
}

function StatCard({ title, value, change, icon: Icon, trend }: StatCardProps) {
  return (
    <Card>
      <CardContent className="pt-6">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm text-muted-foreground">{title}</p>
            <p className="text-2xl font-bold mt-1">{value}</p>
            <div className={cn(
              'flex items-center gap-1 mt-2 text-sm',
              trend === 'up' ? 'text-emerald-500' : 'text-destructive'
            )}>
              {trend === 'up' ? (
                <ArrowUpRight className="w-4 h-4" />
              ) : (
                <ArrowDownRight className="w-4 h-4" />
              )}
              <span>{Math.abs(change)}% from last month</span>
            </div>
          </div>
          <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
            <Icon className="w-6 h-6 text-primary" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function HospitalAnalytics() {
  const [timeRange, setTimeRange] = useState('6months');

  return (
    <HospitalLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-display font-bold">Analytics</h1>
            <p className="text-muted-foreground mt-1">
              Track patient trends, record uploads, and consent statistics
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Select value={timeRange} onValueChange={setTimeRange}>
              <SelectTrigger className="w-40">
                <Calendar className="w-4 h-4 mr-2" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7days">Last 7 days</SelectItem>
                <SelectItem value="30days">Last 30 days</SelectItem>
                <SelectItem value="3months">Last 3 months</SelectItem>
                <SelectItem value="6months">Last 6 months</SelectItem>
                <SelectItem value="1year">Last year</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline">
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Total Patients"
            value="458"
            change={12.5}
            icon={Users}
            trend="up"
          />
          <StatCard
            title="Records Uploaded"
            value="722"
            change={8.3}
            icon={FileText}
            trend="up"
          />
          <StatCard
            title="Active Consents"
            value="401"
            change={5.2}
            icon={Shield}
            trend="up"
          />
          <StatCard
            title="AI Insights"
            value="167"
            change={12.8}
            icon={Activity}
            trend="up"
          />
        </div>

        {/* Charts Row 1 */}
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Patient Trends */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5" />
                Patient Trends
              </CardTitle>
              <CardDescription>
                New patients, active patients, and consultations over time
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={patientTrendsData}>
                    <defs>
                      <linearGradient id="colorNew" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--chart-1))" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="hsl(var(--chart-1))" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="colorActive" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--chart-2))" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="hsl(var(--chart-2))" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis dataKey="month" className="text-xs" />
                    <YAxis className="text-xs" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'hsl(var(--card))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px',
                      }}
                    />
                    <Legend />
                    <Area
                      type="monotone"
                      dataKey="activePatients"
                      name="Active Patients"
                      stroke="hsl(var(--chart-2))"
                      fill="url(#colorActive)"
                      strokeWidth={2}
                    />
                    <Area
                      type="monotone"
                      dataKey="newPatients"
                      name="New Patients"
                      stroke="hsl(var(--chart-1))"
                      fill="url(#colorNew)"
                      strokeWidth={2}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Consent Status Distribution */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="w-5 h-5" />
                Consent Distribution
              </CardTitle>
              <CardDescription>
                Patient consent status breakdown
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-80 flex items-center">
                <div className="w-1/2">
                  <ResponsiveContainer width="100%" height={250}>
                    <PieChart>
                      <Pie
                        data={consentStatusData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={90}
                        paddingAngle={2}
                        dataKey="value"
                      >
                        {consentStatusData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'hsl(var(--card))',
                          border: '1px solid hsl(var(--border))',
                          borderRadius: '8px',
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="w-1/2 space-y-3">
                  {consentStatusData.map((item, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: item.color }}
                        />
                        <span className="text-sm">{item.name}</span>
                      </div>
                      <span className="font-medium">{item.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Charts Row 2 */}
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Record Uploads by Type */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5" />
                Record Uploads by Type
              </CardTitle>
              <CardDescription>
                Monthly breakdown of uploaded record types
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={recordUploadsData}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis dataKey="month" className="text-xs" />
                    <YAxis className="text-xs" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'hsl(var(--card))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px',
                      }}
                    />
                    <Legend />
                    <Bar dataKey="lab" name="Lab Results" fill="hsl(var(--chart-1))" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="imaging" name="Imaging" fill="hsl(var(--chart-2))" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="prescription" name="Prescription" fill="hsl(var(--chart-3))" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="notes" name="Clinical Notes" fill="hsl(var(--chart-4))" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Weekly Activity */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="w-5 h-5" />
                Weekly Activity
              </CardTitle>
              <CardDescription>
                This week's activity breakdown
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={weeklyActivityData}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis dataKey="day" className="text-xs" />
                    <YAxis className="text-xs" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'hsl(var(--card))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px',
                      }}
                    />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="uploads"
                      name="Uploads"
                      stroke="hsl(var(--chart-1))"
                      strokeWidth={2}
                      dot={{ fill: 'hsl(var(--chart-1))' }}
                    />
                    <Line
                      type="monotone"
                      dataKey="requests"
                      name="Requests"
                      stroke="hsl(var(--chart-2))"
                      strokeWidth={2}
                      dot={{ fill: 'hsl(var(--chart-2))' }}
                    />
                    <Line
                      type="monotone"
                      dataKey="approvals"
                      name="Approvals"
                      stroke="hsl(var(--chart-3))"
                      strokeWidth={2}
                      dot={{ fill: 'hsl(var(--chart-3))' }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Charts Row 3 */}
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Department Activity */}
          <Card>
            <CardHeader>
              <CardTitle>Department Activity</CardTitle>
              <CardDescription>
                Patient and record activity by department
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {departmentActivityData.map((dept, index) => (
                  <div key={index} className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium">{dept.department}</span>
                      <div className="flex items-center gap-4 text-muted-foreground">
                        <span>{dept.patients} patients</span>
                        <span>{dept.records} records</span>
                      </div>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <div
                        className="h-full bg-primary rounded-full transition-all"
                        style={{ width: `${(dept.records / 400) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* AI Insights Performance */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5" />
                AI Insights Performance
              </CardTitle>
              <CardDescription>
                AI-generated insights and accuracy over time
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={aiInsightsData}>
                    <defs>
                      <linearGradient id="colorGenerated" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--chart-1))" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="hsl(var(--chart-1))" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis dataKey="month" className="text-xs" />
                    <YAxis yAxisId="left" className="text-xs" />
                    <YAxis yAxisId="right" orientation="right" domain={[90, 100]} className="text-xs" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'hsl(var(--card))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px',
                      }}
                    />
                    <Legend />
                    <Area
                      yAxisId="left"
                      type="monotone"
                      dataKey="generated"
                      name="Insights Generated"
                      stroke="hsl(var(--chart-1))"
                      fill="url(#colorGenerated)"
                      strokeWidth={2}
                    />
                    <Line
                      yAxisId="right"
                      type="monotone"
                      dataKey="accuracy"
                      name="Accuracy %"
                      stroke="hsl(var(--chart-3))"
                      strokeWidth={2}
                      dot={{ fill: 'hsl(var(--chart-3))' }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
              <div className="grid grid-cols-2 gap-4 mt-4 pt-4 border-t">
                <div className="text-center">
                  <p className="text-2xl font-bold">755</p>
                  <p className="text-sm text-muted-foreground">Total Insights Generated</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-emerald-500">95.3%</p>
                  <p className="text-sm text-muted-foreground">Average Accuracy</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </HospitalLayout>
  );
}
