import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import InsuranceLayout from '@/components/insurance/InsuranceLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { supabase } from '@/integrations/supabase/client';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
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
  DollarSign,
  Users,
  FileCheck,
  Clock,
  Calendar,
  Download,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react';
import DesktopOnlyGuard from '@/components/DesktopOnlyGuard';

// Sample data for charts
const claimsTrendData = [
  { month: 'Jan', submitted: 120, approved: 95, rejected: 15, pending: 10 },
  { month: 'Feb', submitted: 145, approved: 110, rejected: 20, pending: 15 },
  { month: 'Mar', submitted: 160, approved: 130, rejected: 18, pending: 12 },
  { month: 'Apr', submitted: 175, approved: 145, rejected: 22, pending: 8 },
  { month: 'May', submitted: 190, approved: 160, rejected: 20, pending: 10 },
  { month: 'Jun', submitted: 210, approved: 175, rejected: 25, pending: 10 },
];

const claimAmountData = [
  { month: 'Jan', amount: 125000 },
  { month: 'Feb', amount: 148000 },
  { month: 'Mar', amount: 165000 },
  { month: 'Apr', amount: 182000 },
  { month: 'May', amount: 195000 },
  { month: 'Jun', amount: 215000 },
];

const claimCategoryData = [
  { name: 'Hospitalization', value: 35, color: 'hsl(217, 91%, 60%)' },
  { name: 'Lab Tests', value: 25, color: 'hsl(142, 71%, 45%)' },
  { name: 'Prescriptions', value: 20, color: 'hsl(45, 93%, 47%)' },
  { name: 'Specialist Visits', value: 12, color: 'hsl(262, 83%, 58%)' },
  { name: 'Emergency', value: 8, color: 'hsl(0, 84%, 60%)' },
];

const processingTimeData = [
  { day: 'Mon', avgTime: 2.5 },
  { day: 'Tue', avgTime: 3.2 },
  { day: 'Wed', avgTime: 2.8 },
  { day: 'Thu', avgTime: 3.5 },
  { day: 'Fri', avgTime: 4.1 },
  { day: 'Sat', avgTime: 1.5 },
  { day: 'Sun', avgTime: 1.2 },
];

const ageDistributionData = [
  { age: '18-25', claims: 450 },
  { age: '26-35', claims: 820 },
  { age: '36-45', claims: 1250 },
  { age: '46-55', claims: 1580 },
  { age: '56-65', claims: 1920 },
  { age: '65+', claims: 2150 },
];

const regionData = [
  { region: 'North', claims: 3200, amount: 450000 },
  { region: 'South', claims: 2800, amount: 380000 },
  { region: 'East', claims: 2500, amount: 320000 },
  { region: 'West', claims: 3100, amount: 420000 },
  { region: 'Central', claims: 2200, amount: 290000 },
];

const consentMetricsData = [
  { month: 'Jan', requested: 80, approved: 65, declined: 15 },
  { month: 'Feb', requested: 95, approved: 78, declined: 17 },
  { month: 'Mar', requested: 110, approved: 92, declined: 18 },
  { month: 'Apr', requested: 125, approved: 105, declined: 20 },
  { month: 'May', requested: 140, approved: 120, declined: 20 },
  { month: 'Jun', requested: 155, approved: 135, declined: 20 },
];

export default function InsuranceAnalytics() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('6m');

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/insurance/auth');
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (user) {
      // Simulate loading
      setTimeout(() => setLoading(false), 500);
    }
  }, [user]);

  if (authLoading || loading) {
    return (
      <DesktopOnlyGuard>
        <InsuranceLayout>
          <div className="space-y-6">
            <Skeleton className="h-10 w-64" />
            <div className="grid gap-4 md:grid-cols-4">
              {[1, 2, 3, 4].map((i) => (
                <Skeleton key={i} className="h-28" />
              ))}
            </div>
            <Skeleton className="h-96" />
          </div>
        </InsuranceLayout>
      </DesktopOnlyGuard>
    );
  }

  return (
    <DesktopOnlyGuard>
      <InsuranceLayout>
        <div className="space-y-6 animate-fade-in">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-display font-bold text-foreground">
                Analytics & Reports
              </h1>
              <p className="text-muted-foreground text-sm mt-1">
                Comprehensive insights into claims, consent, and performance metrics
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Select value={timeRange} onValueChange={setTimeRange}>
                <SelectTrigger className="w-32">
                  <Calendar className="w-4 h-4 mr-2" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="7d">Last 7 days</SelectItem>
                  <SelectItem value="1m">Last month</SelectItem>
                  <SelectItem value="3m">Last 3 months</SelectItem>
                  <SelectItem value="6m">Last 6 months</SelectItem>
                  <SelectItem value="1y">Last year</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="outline">
                <Download className="w-4 h-4 mr-2" />
                Export
              </Button>
            </div>
          </div>

          {/* KPI Cards */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card className="hospi-card">
              <CardContent className="pt-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Total Claims Value</p>
                    <p className="text-2xl font-bold font-display mt-1">$1.03M</p>
                    <div className="flex items-center gap-1 mt-1 text-success text-sm">
                      <ArrowUpRight className="w-4 h-4" />
                      <span>12.5% vs last period</span>
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-success/10">
                    <DollarSign className="w-6 h-6 text-success" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="hospi-card">
              <CardContent className="pt-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Approval Rate</p>
                    <p className="text-2xl font-bold font-display mt-1">84.2%</p>
                    <div className="flex items-center gap-1 mt-1 text-success text-sm">
                      <ArrowUpRight className="w-4 h-4" />
                      <span>3.1% improvement</span>
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-primary/10">
                    <FileCheck className="w-6 h-6 text-primary" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="hospi-card">
              <CardContent className="pt-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Avg Processing Time</p>
                    <p className="text-2xl font-bold font-display mt-1">2.8 days</p>
                    <div className="flex items-center gap-1 mt-1 text-success text-sm">
                      <ArrowDownRight className="w-4 h-4" />
                      <span>0.5 days faster</span>
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-warning/10">
                    <Clock className="w-6 h-6 text-warning" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="hospi-card">
              <CardContent className="pt-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Active Policyholders</p>
                    <p className="text-2xl font-bold font-display mt-1">12,450</p>
                    <div className="flex items-center gap-1 mt-1 text-success text-sm">
                      <ArrowUpRight className="w-4 h-4" />
                      <span>+245 this month</span>
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-secondary/10">
                    <Users className="w-6 h-6 text-secondary" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Tabs for different analytics views */}
          <Tabs defaultValue="claims" className="space-y-6">
            <TabsList className="bg-muted/50">
              <TabsTrigger value="claims">Claims Analytics</TabsTrigger>
              <TabsTrigger value="consent">Consent Metrics</TabsTrigger>
              <TabsTrigger value="demographics">Demographics</TabsTrigger>
              <TabsTrigger value="performance">Performance</TabsTrigger>
            </TabsList>

            {/* Claims Analytics Tab */}
            <TabsContent value="claims" className="space-y-6">
              <div className="grid gap-6 lg:grid-cols-2">
                {/* Claims Trend */}
                <Card className="hospi-card">
                  <CardHeader>
                    <CardTitle className="text-lg font-display">Claims Trend</CardTitle>
                    <CardDescription>Monthly claims by status</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="h-72">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={claimsTrendData}>
                          <defs>
                            <linearGradient id="colorApproved" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="hsl(142, 71%, 45%)" stopOpacity={0.3}/>
                              <stop offset="95%" stopColor="hsl(142, 71%, 45%)" stopOpacity={0}/>
                            </linearGradient>
                            <linearGradient id="colorRejected" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="hsl(0, 84%, 60%)" stopOpacity={0.3}/>
                              <stop offset="95%" stopColor="hsl(0, 84%, 60%)" stopOpacity={0}/>
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--muted))" />
                          <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                          <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                          <Tooltip
                            contentStyle={{
                              backgroundColor: 'hsl(var(--card))',
                              border: '1px solid hsl(var(--border))',
                              borderRadius: '8px',
                            }}
                          />
                          <Legend />
                          <Area type="monotone" dataKey="approved" stroke="hsl(142, 71%, 45%)" fillOpacity={1} fill="url(#colorApproved)" />
                          <Area type="monotone" dataKey="rejected" stroke="hsl(0, 84%, 60%)" fillOpacity={1} fill="url(#colorRejected)" />
                          <Line type="monotone" dataKey="submitted" stroke="hsl(217, 91%, 60%)" strokeWidth={2} dot={{ r: 4 }} />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>

                {/* Claim Amount Trend */}
                <Card className="hospi-card">
                  <CardHeader>
                    <CardTitle className="text-lg font-display">Claims Value Over Time</CardTitle>
                    <CardDescription>Total claim amounts processed</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="h-72">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={claimAmountData}>
                          <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--muted))" />
                          <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                          <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickFormatter={(v) => `$${v/1000}k`} />
                          <Tooltip
                            contentStyle={{
                              backgroundColor: 'hsl(var(--card))',
                              border: '1px solid hsl(var(--border))',
                              borderRadius: '8px',
                            }}
                            formatter={(value: number) => [`$${value.toLocaleString()}`, 'Amount']}
                          />
                          <Bar dataKey="amount" fill="hsl(217, 91%, 60%)" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Claims by Category */}
              <div className="grid gap-6 md:grid-cols-1 lg:grid-cols-3">
                <Card className="hospi-card">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base sm:text-lg font-display">Claims by Category</CardTitle>
                    <CardDescription className="text-xs sm:text-sm">Distribution of claim types</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="h-48 sm:h-56">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={claimCategoryData}
                            cx="50%"
                            cy="50%"
                            innerRadius={45}
                            outerRadius={70}
                            paddingAngle={2}
                            dataKey="value"
                          >
                            {claimCategoryData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                          </Pie>
                          <Tooltip
                            contentStyle={{
                              backgroundColor: 'hsl(var(--card))',
                              border: '1px solid hsl(var(--border))',
                              borderRadius: '8px',
                              fontSize: '12px',
                            }}
                            formatter={(value: number) => [`${value}%`, 'Share']}
                          />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="space-y-2 mt-4">
                      {claimCategoryData.map((item) => (
                        <div key={item.name} className="flex items-center justify-between text-xs sm:text-sm">
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                            <span className="text-muted-foreground truncate">{item.name}</span>
                          </div>
                          <span className="font-medium ml-2">{item.value}%</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <Card className="hospi-card lg:col-span-2">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base sm:text-lg font-display">Regional Performance</CardTitle>
                    <CardDescription className="text-xs sm:text-sm">Claims and amounts by region</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="h-56 sm:h-72 -ml-2">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={regionData} layout="vertical" margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                          <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.5} />
                          <XAxis type="number" stroke="hsl(var(--muted-foreground))" fontSize={10} tickLine={false} />
                          <YAxis type="category" dataKey="region" stroke="hsl(var(--muted-foreground))" fontSize={10} width={50} tickLine={false} />
                          <Tooltip
                            contentStyle={{
                              backgroundColor: 'hsl(var(--card))',
                              border: '1px solid hsl(var(--border))',
                              borderRadius: '8px',
                              fontSize: '12px',
                            }}
                          />
                          <Legend wrapperStyle={{ fontSize: '12px' }} />
                          <Bar dataKey="claims" fill="hsl(217, 91%, 60%)" name="Claims" radius={[0, 4, 4, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* Consent Metrics Tab */}
            <TabsContent value="consent" className="space-y-6">
              <div className="grid gap-6 lg:grid-cols-2">
                <Card className="hospi-card">
                  <CardHeader>
                    <CardTitle className="text-lg font-display">Consent Request Trends</CardTitle>
                    <CardDescription>Data access requests and responses</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="h-72">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={consentMetricsData}>
                          <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--muted))" />
                          <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                          <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                          <Tooltip
                            contentStyle={{
                              backgroundColor: 'hsl(var(--card))',
                              border: '1px solid hsl(var(--border))',
                              borderRadius: '8px',
                            }}
                          />
                          <Legend />
                          <Line type="monotone" dataKey="requested" stroke="hsl(217, 91%, 60%)" strokeWidth={2} dot={{ r: 4 }} name="Requested" />
                          <Line type="monotone" dataKey="approved" stroke="hsl(142, 71%, 45%)" strokeWidth={2} dot={{ r: 4 }} name="Approved" />
                          <Line type="monotone" dataKey="declined" stroke="hsl(0, 84%, 60%)" strokeWidth={2} dot={{ r: 4 }} name="Declined" />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>

                <Card className="hospi-card">
                  <CardHeader>
                    <CardTitle className="text-lg font-display">Consent Approval Rate</CardTitle>
                    <CardDescription>Patient response statistics</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="text-center py-4">
                      <p className="text-5xl font-bold font-display text-primary">87%</p>
                      <p className="text-muted-foreground mt-2">Overall Approval Rate</p>
                    </div>
                    <div className="space-y-4">
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span>Approved</span>
                          <span className="font-medium">595 (87%)</span>
                        </div>
                        <div className="h-2 bg-muted rounded-full overflow-hidden">
                          <div className="h-full bg-success rounded-full" style={{ width: '87%' }} />
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span>Declined</span>
                          <span className="font-medium">90 (13%)</span>
                        </div>
                        <div className="h-2 bg-muted rounded-full overflow-hidden">
                          <div className="h-full bg-destructive rounded-full" style={{ width: '13%' }} />
                        </div>
                      </div>
                    </div>
                    <div className="pt-4 border-t">
                      <div className="grid grid-cols-2 gap-4 text-center">
                        <div>
                          <p className="text-2xl font-bold">2.3 hrs</p>
                          <p className="text-xs text-muted-foreground">Avg Response Time</p>
                        </div>
                        <div>
                          <p className="text-2xl font-bold">45 days</p>
                          <p className="text-xs text-muted-foreground">Avg Consent Duration</p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* Demographics Tab */}
            <TabsContent value="demographics" className="space-y-6">
              <div className="grid gap-6 lg:grid-cols-2">
                <Card className="hospi-card">
                  <CardHeader>
                    <CardTitle className="text-lg font-display">Claims by Age Group</CardTitle>
                    <CardDescription>Distribution across age demographics</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="h-72">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={ageDistributionData}>
                          <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--muted))" />
                          <XAxis dataKey="age" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                          <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                          <Tooltip
                            contentStyle={{
                              backgroundColor: 'hsl(var(--card))',
                              border: '1px solid hsl(var(--border))',
                              borderRadius: '8px',
                            }}
                          />
                          <Bar dataKey="claims" fill="hsl(262, 83%, 58%)" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>

                <Card className="hospi-card">
                  <CardHeader>
                    <CardTitle className="text-lg font-display">Key Demographics Insights</CardTitle>
                    <CardDescription>Summary statistics</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="p-4 rounded-lg bg-muted/50">
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-muted-foreground">Highest Claim Age Group</span>
                          <span className="font-bold">65+</span>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">2,150 claims (26.3% of total)</p>
                      </div>
                      <div className="p-4 rounded-lg bg-muted/50">
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-muted-foreground">Average Claimant Age</span>
                          <span className="font-bold">52 years</span>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">Up from 49 years last year</p>
                      </div>
                      <div className="p-4 rounded-lg bg-muted/50">
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-muted-foreground">Gender Distribution</span>
                          <span className="font-bold">52% F / 48% M</span>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">Slight female majority</p>
                      </div>
                      <div className="p-4 rounded-lg bg-muted/50">
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-muted-foreground">Chronic Condition Rate</span>
                          <span className="font-bold">34%</span>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">Have at least one chronic condition</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* Performance Tab */}
            <TabsContent value="performance" className="space-y-6">
              <div className="grid gap-6 lg:grid-cols-2">
                <Card className="hospi-card">
                  <CardHeader>
                    <CardTitle className="text-lg font-display">Processing Time by Day</CardTitle>
                    <CardDescription>Average claim processing time</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="h-72">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={processingTimeData}>
                          <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--muted))" />
                          <XAxis dataKey="day" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                          <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} unit=" days" />
                          <Tooltip
                            contentStyle={{
                              backgroundColor: 'hsl(var(--card))',
                              border: '1px solid hsl(var(--border))',
                              borderRadius: '8px',
                            }}
                            formatter={(value: number) => [`${value} days`, 'Avg Time']}
                          />
                          <Line type="monotone" dataKey="avgTime" stroke="hsl(45, 93%, 47%)" strokeWidth={3} dot={{ r: 5, fill: 'hsl(45, 93%, 47%)' }} />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>

                <Card className="hospi-card">
                  <CardHeader>
                    <CardTitle className="text-lg font-display">Team Performance</CardTitle>
                    <CardDescription>Claims processed by team members</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {[
                        { name: 'Agent Smith', claims: 156, rate: 92 },
                        { name: 'Sarah Johnson', claims: 142, rate: 88 },
                        { name: 'Mike Chen', claims: 138, rate: 91 },
                        { name: 'Emily Davis', claims: 125, rate: 85 },
                        { name: 'James Wilson', claims: 118, rate: 89 },
                      ].map((member, idx) => (
                        <div key={idx} className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-sm font-medium">
                            {member.name.split(' ').map(n => n[0]).join('')}
                          </div>
                          <div className="flex-1">
                            <div className="flex justify-between text-sm mb-1">
                              <span className="font-medium">{member.name}</span>
                              <span className="text-muted-foreground">{member.claims} claims</span>
                            </div>
                            <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                              <div 
                                className="h-full bg-primary rounded-full transition-all" 
                                style={{ width: `${member.rate}%` }} 
                              />
                            </div>
                          </div>
                          <span className="text-sm font-medium text-success">{member.rate}%</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </InsuranceLayout>
    </DesktopOnlyGuard>
  );
}
