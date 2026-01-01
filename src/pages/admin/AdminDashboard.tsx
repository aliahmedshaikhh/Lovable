import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import AdminLayout from '@/components/admin/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Progress } from '@/components/ui/progress';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/sheet';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Users,
  Building2,
  FileText,
  Activity,
  Clock,
  CheckCircle,
  XCircle,
  Search,
  Bell,
  TrendingUp,
  ChevronRight,
  Shield,
  AlertTriangle,
  Stethoscope,
  UserCheck,
  History,
  Eye,
  Settings,
  BarChart3,
  RefreshCw,
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from 'recharts';

interface Stats {
  totalUsers: number;
  totalHospitals: number;
  pendingHospitals: number;
  approvedHospitals: number;
  rejectedHospitals: number;
  totalRecords: number;
  totalRequests: number;
  pendingRequests: number;
  totalPhysicians: number;
  pendingPhysicians: number;
}

// Dummy data for system activity
const systemActivityData = [
  { day: 'Mon', users: 45, records: 120, requests: 28 },
  { day: 'Tue', users: 52, records: 145, requests: 35 },
  { day: 'Wed', users: 48, records: 132, requests: 42 },
  { day: 'Thu', users: 70, records: 180, requests: 38 },
  { day: 'Fri', users: 65, records: 165, requests: 55 },
  { day: 'Sat', users: 30, records: 80, requests: 15 },
  { day: 'Sun', users: 25, records: 65, requests: 12 },
];

const userGrowthData = [
  { month: 'Jan', patients: 120, hospitals: 8, physicians: 25 },
  { month: 'Feb', patients: 145, hospitals: 12, physicians: 32 },
  { month: 'Mar', patients: 180, hospitals: 15, physicians: 45 },
  { month: 'Apr', patients: 220, hospitals: 18, physicians: 58 },
  { month: 'May', patients: 285, hospitals: 22, physicians: 72 },
  { month: 'Jun', patients: 350, hospitals: 28, physicians: 88 },
];

const recentNotifications = [
  { id: 1, type: 'hospital', message: 'Apollo Hospital submitted registration', time: '10 mins ago', read: false },
  { id: 2, type: 'physician', message: 'Dr. Smith awaiting verification', time: '1 hour ago', read: false },
  { id: 3, type: 'system', message: 'Database backup completed', time: '3 hours ago', read: true },
  { id: 4, type: 'security', message: 'Unusual login pattern detected', time: '5 hours ago', read: true },
  { id: 5, type: 'hospital', message: 'City General updated their profile', time: '1 day ago', read: true },
];

const pendingApprovals = [
  { id: 1, type: 'hospital', name: 'Apollo Multispeciality Hospital', city: 'Mumbai', submitted: '2024-01-28', documents: 5 },
  { id: 2, type: 'hospital', name: 'Sunrise Medical Center', city: 'Delhi', submitted: '2024-01-27', documents: 4 },
  { id: 3, type: 'physician', name: 'Dr. Priya Sharma', specialty: 'Cardiologist', submitted: '2024-01-26', license: 'MCI-12345' },
  { id: 4, type: 'physician', name: 'Dr. Rahul Mehta', specialty: 'Neurologist', submitted: '2024-01-25', license: 'MCI-67890' },
];

const recentAuditLogs = [
  { id: 1, action: 'Hospital Approved', target: 'City General Hospital', admin: 'Admin User', time: '2 hours ago' },
  { id: 2, action: 'User Role Changed', target: 'user@example.com', admin: 'Super Admin', time: '5 hours ago' },
  { id: 3, action: 'Physician Rejected', target: 'Dr. John Doe', admin: 'Admin User', time: '1 day ago' },
  { id: 4, action: 'System Settings Updated', target: 'Email Configuration', admin: 'Super Admin', time: '2 days ago' },
];

const COLORS = ['#10b981', '#f59e0b', '#ef4444'];

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedApproval, setSelectedApproval] = useState<typeof pendingApprovals[0] | null>(null);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const [
        { count: totalUsers },
        { data: hospitalData },
        { count: totalRecords },
        { data: requestData },
        { data: physicianData },
      ] = await Promise.all([
        supabase.from('profiles').select('*', { count: 'exact', head: true }),
        supabase.from('hospital_profiles').select('approval_status'),
        supabase.from('medical_records').select('*', { count: 'exact', head: true }),
        supabase.from('data_requests').select('status'),
        supabase.from('physician_profiles').select('verification_status'),
      ]);

      const pendingHospitals = hospitalData?.filter(h => h.approval_status === 'pending').length || 0;
      const approvedHospitals = hospitalData?.filter(h => h.approval_status === 'approved').length || 0;
      const rejectedHospitals = hospitalData?.filter(h => h.approval_status === 'rejected').length || 0;
      const pendingRequests = requestData?.filter(r => r.status === 'pending').length || 0;
      const pendingPhysicians = physicianData?.filter(p => p.verification_status === 'pending').length || 0;

      setStats({
        totalUsers: totalUsers || 0,
        totalHospitals: hospitalData?.length || 0,
        pendingHospitals,
        approvedHospitals,
        rejectedHospitals,
        totalRecords: totalRecords || 0,
        totalRequests: requestData?.length || 0,
        pendingRequests,
        totalPhysicians: physicianData?.length || 0,
        pendingPhysicians,
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const getApprovalBadge = (type: string) => {
    switch (type) {
      case 'hospital':
        return <Badge className="bg-blue-500/10 text-blue-600 border-blue-500/20">Hospital</Badge>;
      case 'physician':
        return <Badge className="bg-emerald-500/10 text-emerald-600 border-emerald-500/20">Physician</Badge>;
      default:
        return <Badge variant="outline">{type}</Badge>;
    }
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'hospital':
        return <Building2 className="w-4 h-4 text-blue-600" />;
      case 'physician':
        return <Stethoscope className="w-4 h-4 text-emerald-600" />;
      case 'system':
        return <Settings className="w-4 h-4 text-muted-foreground" />;
      case 'security':
        return <AlertTriangle className="w-4 h-4 text-amber-600" />;
      default:
        return <Bell className="w-4 h-4" />;
    }
  };

  const pieData = stats ? [
    { name: 'Approved', value: stats.approvedHospitals },
    { name: 'Pending', value: stats.pendingHospitals },
    { name: 'Rejected', value: stats.rejectedHospitals },
  ] : [];

  if (loading) {
    return (
      <AdminLayout>
        <div className="space-y-6">
          <Skeleton className="h-10 w-64" />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Skeleton key={i} className="h-24" />
            ))}
          </div>
          <div className="grid lg:grid-cols-3 gap-6">
            <Skeleton className="lg:col-span-2 h-80" />
            <Skeleton className="h-80" />
          </div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6 animate-fade-in">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h1 className="text-xl sm:text-2xl md:text-3xl font-display font-bold text-foreground">
              Admin Dashboard
            </h1>
            <p className="text-muted-foreground text-sm">
              System overview and management controls
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={fetchStats} className="gap-1">
              <RefreshCw className="w-4 h-4" />
              <span className="hidden sm:inline">Refresh</span>
            </Button>
            <Button size="sm" className="gap-1" onClick={() => navigate('/admin/hospitals')}>
              <Clock className="w-4 h-4" />
              <span className="hidden sm:inline">Pending</span>
              {stats && (stats.pendingHospitals + stats.pendingPhysicians) > 0 && (
                <Badge className="ml-1 bg-destructive text-destructive-foreground h-5 px-1.5 text-xs">
                  {stats.pendingHospitals + stats.pendingPhysicians}
                </Badge>
              )}
            </Button>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-6 gap-3 md:gap-4">
          <Card className="hospi-card">
            <CardContent className="p-3 md:p-4">
              <div className="flex items-center gap-2 mb-2">
                <Users className="w-4 h-4 md:w-5 md:h-5 text-emerald-600 flex-shrink-0" />
                <span className="text-xs md:text-sm text-muted-foreground truncate">Patients</span>
              </div>
              <p className="text-xl md:text-3xl font-bold">{stats?.totalUsers}</p>
            </CardContent>
          </Card>

          <Card className="hospi-card">
            <CardContent className="p-3 md:p-4">
              <div className="flex items-center gap-2 mb-2">
                <Building2 className="w-4 h-4 md:w-5 md:h-5 text-blue-600 flex-shrink-0" />
                <span className="text-xs md:text-sm text-muted-foreground truncate">Hospitals</span>
              </div>
              <p className="text-xl md:text-3xl font-bold">{stats?.totalHospitals}</p>
            </CardContent>
          </Card>

          <Card className="hospi-card">
            <CardContent className="p-3 md:p-4">
              <div className="flex items-center gap-2 mb-2">
                <Stethoscope className="w-4 h-4 md:w-5 md:h-5 text-purple-600 flex-shrink-0" />
                <span className="text-xs md:text-sm text-muted-foreground truncate">Physicians</span>
              </div>
              <p className="text-xl md:text-3xl font-bold">{stats?.totalPhysicians}</p>
            </CardContent>
          </Card>

          <Card className="hospi-card">
            <CardContent className="p-3 md:p-4">
              <div className="flex items-center gap-2 mb-2">
                <FileText className="w-4 h-4 md:w-5 md:h-5 text-cyan-600 flex-shrink-0" />
                <span className="text-xs md:text-sm text-muted-foreground truncate">Records</span>
              </div>
              <p className="text-xl md:text-3xl font-bold">{stats?.totalRecords}</p>
            </CardContent>
          </Card>

          <Card className="hospi-card">
            <CardContent className="p-3 md:p-4">
              <div className="flex items-center gap-2 mb-2">
                <Activity className="w-4 h-4 md:w-5 md:h-5 text-pink-600 flex-shrink-0" />
                <span className="text-xs md:text-sm text-muted-foreground truncate">Requests</span>
              </div>
              <p className="text-xl md:text-3xl font-bold">{stats?.totalRequests}</p>
            </CardContent>
          </Card>

          <Card className="hospi-card">
            <CardContent className="p-3 md:p-4">
              <div className="flex items-center gap-2 mb-2">
                <Clock className="w-4 h-4 md:w-5 md:h-5 text-amber-600 flex-shrink-0" />
                <span className="text-xs md:text-sm text-muted-foreground truncate">Pending</span>
              </div>
              <p className="text-xl md:text-3xl font-bold">{(stats?.pendingHospitals || 0) + (stats?.pendingPhysicians || 0)}</p>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Grid */}
        <div className="grid lg:grid-cols-3 gap-4 md:gap-6">
          {/* Left Column */}
          <div className="lg:col-span-2 space-y-4">
            {/* System Activity Chart */}
            <Card className="hospi-card">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg flex items-center gap-2">
                  <TrendingUp className="w-5 h-5" />
                  System Activity (Last 7 Days)
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[250px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={systemActivityData}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                      <XAxis dataKey="day" className="text-xs" />
                      <YAxis className="text-xs" />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: 'hsl(var(--card))', 
                          border: '1px solid hsl(var(--border))',
                          borderRadius: '8px'
                        }} 
                      />
                      <Area type="monotone" dataKey="records" stackId="1" stroke="#10b981" fill="#10b981" fillOpacity={0.6} name="Records" />
                      <Area type="monotone" dataKey="users" stackId="2" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.6} name="Users" />
                      <Area type="monotone" dataKey="requests" stackId="3" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.6} name="Requests" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Pending Approvals Table */}
            <Card className="hospi-card">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg flex items-center gap-2">
                  <UserCheck className="w-5 h-5" />
                  Pending Approvals
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                {/* Mobile: Card View */}
                <div className="block md:hidden divide-y">
                  {pendingApprovals.map((item) => (
                    <div
                      key={item.id}
                      className="p-3 cursor-pointer hover:bg-muted/50"
                      onClick={() => setSelectedApproval(item)}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <Avatar className="h-8 w-8">
                            <AvatarFallback className="bg-primary/10 text-primary text-xs">
                              {item.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-medium text-sm">{item.name}</p>
                            <p className="text-xs text-muted-foreground">
                              {item.type === 'hospital' ? item.city : item.specialty}
                            </p>
                          </div>
                        </div>
                        {getApprovalBadge(item.type)}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        Submitted {formatDistanceToNow(new Date(item.submitted), { addSuffix: true })}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Desktop: Table View */}
                <div className="hidden md:block overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-muted/30">
                        <TableHead className="font-semibold">Name</TableHead>
                        <TableHead className="font-semibold">Type</TableHead>
                        <TableHead className="font-semibold">Details</TableHead>
                        <TableHead className="font-semibold">Submitted</TableHead>
                        <TableHead className="font-semibold">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {pendingApprovals.map((item) => (
                        <TableRow
                          key={item.id}
                          className="cursor-pointer hover:bg-muted/50"
                          onClick={() => setSelectedApproval(item)}
                        >
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <Avatar className="h-8 w-8">
                                <AvatarFallback className="bg-primary/10 text-primary text-xs">
                                  {item.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                                </AvatarFallback>
                              </Avatar>
                              <p className="font-medium text-sm">{item.name}</p>
                            </div>
                          </TableCell>
                          <TableCell>{getApprovalBadge(item.type)}</TableCell>
                          <TableCell className="text-sm text-muted-foreground">
                            {item.type === 'hospital' ? item.city : item.specialty}
                          </TableCell>
                          <TableCell className="text-sm text-muted-foreground">
                            {formatDistanceToNow(new Date(item.submitted), { addSuffix: true })}
                          </TableCell>
                          <TableCell>
                            <Button size="sm" className="gap-1 h-7 text-xs">
                              Review <ChevronRight className="w-3 h-3" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
                <div className="p-3 border-t flex justify-center">
                  <Button variant="outline" size="sm" onClick={() => navigate('/admin/hospitals')}>
                    View All Pending <ChevronRight className="w-4 h-4 ml-1" />
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Recent Audit Logs */}
            <Card className="hospi-card">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg flex items-center gap-2">
                  <History className="w-5 h-5" />
                  Recent Audit Logs
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {recentAuditLogs.map((log) => (
                    <div
                      key={log.id}
                      className="flex items-center justify-between p-3 rounded-lg border hover:bg-muted/50 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center">
                          <Shield className="w-4 h-4 text-muted-foreground" />
                        </div>
                        <div>
                          <p className="font-medium text-sm">{log.action}</p>
                          <p className="text-xs text-muted-foreground">
                            {log.target} • by {log.admin}
                          </p>
                        </div>
                      </div>
                      <span className="text-xs text-muted-foreground">{log.time}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-3 flex justify-center">
                  <Button variant="outline" size="sm" onClick={() => navigate('/admin/logs')}>
                    View All Logs <ChevronRight className="w-4 h-4 ml-1" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Column */}
          <div className="space-y-4">
            {/* Hospital Status Distribution */}
            <Card className="hospi-card">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Building2 className="w-5 h-5" />
                  Hospital Status
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[180px] flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={pieData}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={70}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {pieData.map((_, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="space-y-2 mt-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full bg-emerald-500" />
                      <span className="text-sm">Approved</span>
                    </div>
                    <span className="font-semibold">{stats?.approvedHospitals}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full bg-amber-500" />
                      <span className="text-sm">Pending</span>
                    </div>
                    <span className="font-semibold">{stats?.pendingHospitals}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full bg-red-500" />
                      <span className="text-sm">Rejected</span>
                    </div>
                    <span className="font-semibold">{stats?.rejectedHospitals}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Notifications */}
            <Card className="hospi-card">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Bell className="w-5 h-5" />
                  Notifications
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Tabs defaultValue="unread">
                  <TabsList className="grid w-full grid-cols-2 h-8">
                    <TabsTrigger value="unread" className="text-xs">
                      Unread ({recentNotifications.filter(n => !n.read).length})
                    </TabsTrigger>
                    <TabsTrigger value="all" className="text-xs">All</TabsTrigger>
                  </TabsList>
                  <TabsContent value="unread" className="mt-3 space-y-2">
                    {recentNotifications.filter(n => !n.read).map((notification) => (
                      <div
                        key={notification.id}
                        className="flex items-start gap-3 p-2 rounded-lg border bg-primary/5 hover:bg-muted/50 transition-colors cursor-pointer"
                      >
                        <div className="mt-0.5">{getNotificationIcon(notification.type)}</div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm">{notification.message}</p>
                          <p className="text-xs text-muted-foreground">{notification.time}</p>
                        </div>
                      </div>
                    ))}
                  </TabsContent>
                  <TabsContent value="all" className="mt-3 space-y-2">
                    {recentNotifications.map((notification) => (
                      <div
                        key={notification.id}
                        className={`flex items-start gap-3 p-2 rounded-lg border hover:bg-muted/50 transition-colors cursor-pointer ${
                          !notification.read ? 'bg-primary/5' : ''
                        }`}
                      >
                        <div className="mt-0.5">{getNotificationIcon(notification.type)}</div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm">{notification.message}</p>
                          <p className="text-xs text-muted-foreground">{notification.time}</p>
                        </div>
                      </div>
                    ))}
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card className="hospi-card">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button
                  variant="outline"
                  className="w-full justify-start gap-2"
                  onClick={() => navigate('/admin/hospitals')}
                >
                  <Building2 className="w-4 h-4" />
                  Review Hospital Approvals
                </Button>
                <Button
                  variant="outline"
                  className="w-full justify-start gap-2"
                  onClick={() => navigate('/admin/physicians')}
                >
                  <Stethoscope className="w-4 h-4" />
                  Review Physician Approvals
                </Button>
                <Button
                  variant="outline"
                  className="w-full justify-start gap-2"
                  onClick={() => navigate('/admin/users')}
                >
                  <Users className="w-4 h-4" />
                  Manage Users
                </Button>
                <Button
                  variant="outline"
                  className="w-full justify-start gap-2"
                  onClick={() => navigate('/admin/analytics')}
                >
                  <BarChart3 className="w-4 h-4" />
                  View Analytics
                </Button>
                <Button
                  variant="outline"
                  className="w-full justify-start gap-2"
                  onClick={() => navigate('/admin/logs')}
                >
                  <History className="w-4 h-4" />
                  View Audit Logs
                </Button>
              </CardContent>
            </Card>

            {/* User Growth Chart */}
            <Card className="hospi-card">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg flex items-center gap-2">
                  <TrendingUp className="w-5 h-5" />
                  User Growth
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[200px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={userGrowthData}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                      <XAxis dataKey="month" className="text-xs" />
                      <YAxis className="text-xs" />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: 'hsl(var(--card))', 
                          border: '1px solid hsl(var(--border))',
                          borderRadius: '8px'
                        }} 
                      />
                      <Bar dataKey="patients" fill="#10b981" name="Patients" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="physicians" fill="#8b5cf6" name="Physicians" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Approval Detail Sheet */}
      <Sheet open={!!selectedApproval} onOpenChange={() => setSelectedApproval(null)}>
        <SheetContent className="w-full sm:max-w-md overflow-y-auto">
          {selectedApproval && (
            <>
              <SheetHeader>
                <SheetTitle className="flex items-center gap-2">
                  {selectedApproval.type === 'hospital' ? (
                    <Building2 className="w-5 h-5 text-blue-600" />
                  ) : (
                    <Stethoscope className="w-5 h-5 text-emerald-600" />
                  )}
                  {selectedApproval.name}
                </SheetTitle>
                <SheetDescription>
                  {selectedApproval.type === 'hospital' ? 'Hospital Registration' : 'Physician Verification'}
                </SheetDescription>
              </SheetHeader>

              <div className="mt-6 space-y-6">
                <div className="flex items-center gap-4">
                  <Avatar className="h-16 w-16">
                    <AvatarFallback className="bg-primary/10 text-primary text-lg">
                      {selectedApproval.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-semibold text-lg">{selectedApproval.name}</p>
                    {getApprovalBadge(selectedApproval.type)}
                  </div>
                </div>

                <Tabs defaultValue="details">
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="details">Details</TabsTrigger>
                    <TabsTrigger value="documents">Documents</TabsTrigger>
                  </TabsList>
                  <TabsContent value="details" className="mt-4 space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      {selectedApproval.type === 'hospital' ? (
                        <>
                          <div className="space-y-1">
                            <p className="text-xs text-muted-foreground">City</p>
                            <p className="font-medium">{selectedApproval.city}</p>
                          </div>
                          <div className="space-y-1">
                            <p className="text-xs text-muted-foreground">Documents</p>
                            <p className="font-medium">{selectedApproval.documents} files</p>
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="space-y-1">
                            <p className="text-xs text-muted-foreground">Specialty</p>
                            <p className="font-medium">{selectedApproval.specialty}</p>
                          </div>
                          <div className="space-y-1">
                            <p className="text-xs text-muted-foreground">License</p>
                            <p className="font-medium">{selectedApproval.license}</p>
                          </div>
                        </>
                      )}
                      <div className="space-y-1">
                        <p className="text-xs text-muted-foreground">Submitted</p>
                        <p className="font-medium">
                          {formatDistanceToNow(new Date(selectedApproval.submitted), { addSuffix: true })}
                        </p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-xs text-muted-foreground">Status</p>
                        <Badge className="bg-amber-500/10 text-amber-600 border-amber-500/20">
                          Pending Review
                        </Badge>
                      </div>
                    </div>
                  </TabsContent>
                  <TabsContent value="documents" className="mt-4">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between p-3 rounded-lg border">
                        <div className="flex items-center gap-2">
                          <FileText className="w-4 h-4 text-muted-foreground" />
                          <span className="text-sm">Registration Certificate</span>
                        </div>
                        <Button variant="ghost" size="sm">
                          <Eye className="w-4 h-4" />
                        </Button>
                      </div>
                      <div className="flex items-center justify-between p-3 rounded-lg border">
                        <div className="flex items-center gap-2">
                          <FileText className="w-4 h-4 text-muted-foreground" />
                          <span className="text-sm">License Document</span>
                        </div>
                        <Button variant="ghost" size="sm">
                          <Eye className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </TabsContent>
                </Tabs>

                <div className="flex gap-2 pt-4">
                  <Button className="flex-1 gap-2" variant="default">
                    <CheckCircle className="w-4 h-4" />
                    Approve
                  </Button>
                  <Button className="flex-1 gap-2" variant="destructive">
                    <XCircle className="w-4 h-4" />
                    Reject
                  </Button>
                </div>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </AdminLayout>
  );
}
