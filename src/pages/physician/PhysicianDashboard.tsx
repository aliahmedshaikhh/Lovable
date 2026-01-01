import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import PhysicianLayout from '@/components/physician/PhysicianLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { Progress } from '@/components/ui/progress';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/sheet';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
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
  FileText,
  MessageSquare,
  Clock,
  Eye,
  CheckCircle,
  AlertCircle,
  Search,
  Bell,
  Brain,
  TrendingUp,
  Calendar,
  Heart,
  Activity,
  ChevronRight,
  Pill,
  Droplets,
  Filter,
  Stethoscope,
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';

// Dummy data for patients
const dummyPatients = [
  { 
    id: 'P67890', 
    name: 'John D.', 
    initials: 'JD',
    age: 52,
    condition: 'Type 2 Diabetes',
    lastVisit: 'Jan 26, 2024', 
    recordCount: 8,
    status: 'new',
    healthScore: 72,
    bloodType: 'O+',
    allergies: ['Penicillin'],
    medications: ['Metformin', 'Lisinopril'],
    sharedAt: '2024-01-26T10:30:00Z',
  },
  { 
    id: 'P235541', 
    name: 'Mary S.', 
    initials: 'MS',
    age: 45,
    condition: 'Hypertension',
    lastVisit: 'Feb 4, 2024', 
    recordCount: 5,
    status: 'reviewed',
    healthScore: 68,
    bloodType: 'A-',
    allergies: [],
    medications: ['Amlodipine', 'Aspirin'],
    sharedAt: '2024-02-04T14:20:00Z',
  },
  { 
    id: 'P13452', 
    name: 'James T.', 
    initials: 'JT',
    age: 67,
    condition: 'COPD',
    lastVisit: 'Jan 18, 2024', 
    recordCount: 12,
    status: 'commented',
    healthScore: 55,
    bloodType: 'B+',
    allergies: ['Sulfa drugs', 'Latex'],
    medications: ['Albuterol', 'Prednisone', 'Symbicort'],
    sharedAt: '2024-01-18T09:15:00Z',
  },
  { 
    id: 'P90876', 
    name: 'Linda R.', 
    initials: 'LR',
    age: 58,
    condition: 'Osteoarthritis',
    lastVisit: 'Jan 27, 2024', 
    recordCount: 6,
    status: 'new',
    healthScore: 78,
    bloodType: 'AB+',
    allergies: ['Ibuprofen'],
    medications: ['Acetaminophen', 'Glucosamine'],
    sharedAt: '2024-01-27T16:45:00Z',
  },
  { 
    id: 'P56123', 
    name: 'Robert W.', 
    initials: 'RW',
    age: 61,
    condition: 'Cardiac Arrhythmia',
    lastVisit: 'Feb 08, 2024', 
    recordCount: 15,
    status: 'reviewed',
    healthScore: 62,
    bloodType: 'O-',
    allergies: ['Aspirin'],
    medications: ['Metoprolol', 'Warfarin', 'Digoxin'],
    sharedAt: '2024-02-08T11:00:00Z',
  },
];

const dummyNotifications = [
  { id: 1, type: 'record', patient: 'John D.', message: 'New lab results shared', time: '2 hours ago', read: false },
  { id: 2, type: 'record', patient: 'Mary S.', message: 'Imaging report available', time: '5 hours ago', read: false },
  { id: 3, type: 'comment', patient: 'James T.', message: 'Patient responded to your comment', time: '1 day ago', read: true },
  { id: 4, type: 'record', patient: 'Linda R.', message: 'New prescription added', time: '2 days ago', read: true },
];

const dummyRecentRecords = [
  { id: 1, patient: 'John D.', type: 'Lab Results', title: 'HbA1c Test', date: '2024-01-26', status: 'new' },
  { id: 2, patient: 'Mary S.', type: 'Imaging', title: 'Chest X-Ray', date: '2024-02-04', status: 'reviewed' },
  { id: 3, patient: 'James T.', type: 'Notes', title: 'Pulmonary Function Test', date: '2024-01-18', status: 'commented' },
  { id: 4, patient: 'Linda R.', type: 'Prescription', title: 'Pain Management Plan', date: '2024-01-27', status: 'new' },
];

const activityTrends = [
  { day: 'Mon', records: 12, comments: 5 },
  { day: 'Tue', records: 18, comments: 8 },
  { day: 'Wed', records: 15, comments: 6 },
  { day: 'Thu', records: 22, comments: 10 },
  { day: 'Fri', records: 28, comments: 12 },
  { day: 'Sat', records: 8, comments: 3 },
  { day: 'Sun', records: 5, comments: 2 },
];

export default function PhysicianDashboard() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedPatient, setSelectedPatient] = useState<typeof dummyPatients[0] | null>(null);

  const stats = {
    totalPatients: 24,
    totalRecords: 142,
    totalComments: 38,
    pendingReviews: 8,
    aiInsights: 12,
  };

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/physician/auth');
    }
  }, [user, authLoading, navigate]);

  const filteredPatients = dummyPatients.filter(patient => {
    const matchesSearch = patient.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      patient.id.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || patient.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'new':
        return <Badge className="bg-blue-500/10 text-blue-600 border-blue-500/20">New</Badge>;
      case 'reviewed':
        return <Badge className="bg-muted text-muted-foreground border-border">Reviewed</Badge>;
      case 'commented':
        return <Badge className="bg-emerald-500/10 text-emerald-600 border-emerald-500/20">Commented</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getRecordTypeBadge = (type: string) => {
    switch (type) {
      case 'Lab Results':
        return <Badge className="bg-blue-500/10 text-blue-600">Lab</Badge>;
      case 'Imaging':
        return <Badge className="bg-purple-500/10 text-purple-600">Imaging</Badge>;
      case 'Notes':
        return <Badge className="bg-green-500/10 text-green-600">Notes</Badge>;
      case 'Prescription':
        return <Badge className="bg-orange-500/10 text-orange-600">Rx</Badge>;
      default:
        return <Badge variant="outline">{type}</Badge>;
    }
  };

  if (authLoading) {
    return (
      <PhysicianLayout>
        <div className="space-y-6">
          <Skeleton className="h-10 w-64" />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-24" />
            ))}
          </div>
          <Skeleton className="h-96" />
        </div>
      </PhysicianLayout>
    );
  }

  return (
    <PhysicianLayout>
      <div className="space-y-6 animate-fade-in">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h1 className="text-xl sm:text-2xl md:text-3xl font-display font-bold text-foreground">
              Physician Dashboard
            </h1>
            <p className="text-muted-foreground text-sm">
              View patient-shared records and provide professional insights
            </p>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 md:gap-4">
          <Card className="hospi-card">
            <CardContent className="p-3 md:p-4">
              <div className="flex items-center gap-2 mb-2">
                <Users className="w-4 h-4 md:w-5 md:h-5 text-emerald-600 flex-shrink-0" />
                <span className="text-xs md:text-sm text-muted-foreground truncate">Patients</span>
              </div>
              <p className="text-xl md:text-3xl font-bold">{stats.totalPatients}</p>
            </CardContent>
          </Card>

          <Card className="hospi-card">
            <CardContent className="p-3 md:p-4">
              <div className="flex items-center gap-2 mb-2">
                <FileText className="w-4 h-4 md:w-5 md:h-5 text-blue-600 flex-shrink-0" />
                <span className="text-xs md:text-sm text-muted-foreground truncate">Records</span>
              </div>
              <p className="text-xl md:text-3xl font-bold">{stats.totalRecords}</p>
            </CardContent>
          </Card>

          <Card className="hospi-card">
            <CardContent className="p-3 md:p-4">
              <div className="flex items-center gap-2 mb-2">
                <MessageSquare className="w-4 h-4 md:w-5 md:h-5 text-purple-600 flex-shrink-0" />
                <span className="text-xs md:text-sm text-muted-foreground truncate">Comments</span>
              </div>
              <p className="text-xl md:text-3xl font-bold">{stats.totalComments}</p>
            </CardContent>
          </Card>

          <Card className="hospi-card">
            <CardContent className="p-3 md:p-4">
              <div className="flex items-center gap-2 mb-2">
                <Clock className="w-4 h-4 md:w-5 md:h-5 text-amber-600 flex-shrink-0" />
                <span className="text-xs md:text-sm text-muted-foreground truncate">Pending</span>
              </div>
              <p className="text-xl md:text-3xl font-bold">{stats.pendingReviews}</p>
            </CardContent>
          </Card>

          <Card className="hospi-card col-span-2 lg:col-span-1">
            <CardContent className="p-3 md:p-4">
              <div className="flex items-center gap-2 mb-2">
                <Brain className="w-4 h-4 md:w-5 md:h-5 text-pink-600 flex-shrink-0" />
                <span className="text-xs md:text-sm text-muted-foreground truncate">AI Insights</span>
              </div>
              <p className="text-xl md:text-3xl font-bold">{stats.aiInsights}</p>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Grid */}
        <div className="grid lg:grid-cols-3 gap-4 md:gap-6">
          {/* Left Column - Patient List */}
          <div className="lg:col-span-2 space-y-4">
            {/* Search & Filter */}
            <Card className="hospi-card">
              <CardContent className="p-3 md:p-4">
                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      placeholder="Search patients..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-full sm:w-[140px]">
                      <Filter className="w-4 h-4 mr-2" />
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="new">New</SelectItem>
                      <SelectItem value="reviewed">Reviewed</SelectItem>
                      <SelectItem value="commented">Commented</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            {/* Patient Table */}
            <Card className="hospi-card">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Users className="w-5 h-5" />
                  Patients with Shared Records
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                {/* Mobile: Card View */}
                <div className="block md:hidden divide-y">
                  {filteredPatients.map((patient) => (
                    <div
                      key={patient.id}
                      className="p-3 cursor-pointer hover:bg-muted/50"
                      onClick={() => setSelectedPatient(patient)}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <Avatar className="h-8 w-8">
                            <AvatarFallback className="bg-emerald-100 text-emerald-700 text-xs">
                              {patient.initials}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-medium text-sm">{patient.name}</p>
                            <p className="text-xs text-muted-foreground">{patient.id}</p>
                          </div>
                        </div>
                        {getStatusBadge(patient.status)}
                      </div>
                      <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <span>{patient.condition}</span>
                        <span>{patient.recordCount} records</span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Desktop: Table View */}
                <div className="hidden md:block overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-muted/30">
                        <TableHead className="font-semibold">Patient</TableHead>
                        <TableHead className="font-semibold">Condition</TableHead>
                        <TableHead className="font-semibold">Records</TableHead>
                        <TableHead className="font-semibold">Status</TableHead>
                        <TableHead className="font-semibold">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredPatients.map((patient) => (
                        <TableRow
                          key={patient.id}
                          className="cursor-pointer hover:bg-muted/50"
                          onClick={() => setSelectedPatient(patient)}
                        >
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <Avatar className="h-8 w-8">
                                <AvatarFallback className="bg-emerald-100 text-emerald-700 text-xs">
                                  {patient.initials}
                                </AvatarFallback>
                              </Avatar>
                              <div>
                                <p className="font-medium text-sm">{patient.name}</p>
                                <p className="text-xs text-muted-foreground">{patient.id}</p>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell className="text-sm">{patient.condition}</TableCell>
                          <TableCell className="text-sm">{patient.recordCount}</TableCell>
                          <TableCell>{getStatusBadge(patient.status)}</TableCell>
                          <TableCell>
                            <Button size="sm" className="gap-1 h-7 text-xs">
                              View <ChevronRight className="w-3 h-3" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
                <div className="p-3 border-t flex justify-center">
                  <Button variant="outline" size="sm" onClick={() => navigate('/physician/patients')}>
                    View All Patients <ChevronRight className="w-4 h-4 ml-1" />
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Recent Records */}
            <Card className="hospi-card">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg flex items-center gap-2">
                  <FileText className="w-5 h-5" />
                  Recent Shared Records
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {dummyRecentRecords.map((record) => (
                    <div
                      key={record.id}
                      className="flex items-center justify-between p-3 rounded-lg border hover:bg-muted/50 transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        {getRecordTypeBadge(record.type)}
                        <div>
                          <p className="font-medium text-sm">{record.title}</p>
                          <p className="text-xs text-muted-foreground">
                            {record.patient} • {new Date(record.date).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {getStatusBadge(record.status)}
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <Eye className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Activity & Notifications */}
          <div className="space-y-4">
            {/* Activity Chart */}
            <Card className="hospi-card">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg flex items-center gap-2">
                  <TrendingUp className="w-5 h-5" />
                  Weekly Activity
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-48">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={activityTrends}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                      <XAxis dataKey="day" className="text-xs" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                      <YAxis className="text-xs" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: 'hsl(var(--background))', 
                          border: '1px solid hsl(var(--border))',
                          borderRadius: '8px'
                        }} 
                      />
                      <Area type="monotone" dataKey="records" stackId="1" stroke="hsl(var(--primary))" fill="hsl(var(--primary)/0.2)" />
                      <Area type="monotone" dataKey="comments" stackId="2" stroke="#10b981" fill="rgba(16, 185, 129, 0.2)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex justify-center gap-6 mt-4 text-xs">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-primary" />
                    <span className="text-muted-foreground">Records</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-emerald-500" />
                    <span className="text-muted-foreground">Comments</span>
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
                  <Badge variant="secondary" className="ml-auto">{dummyNotifications.filter(n => !n.read).length}</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {dummyNotifications.map((notification) => (
                    <div
                      key={notification.id}
                      className={`flex items-start gap-3 p-3 rounded-lg border transition-colors cursor-pointer ${
                        !notification.read ? 'bg-primary/5 border-primary/20' : 'hover:bg-muted/50'
                      }`}
                    >
                      <div className={`p-1.5 rounded-full ${
                        notification.type === 'record' ? 'bg-blue-100 text-blue-600' : 'bg-emerald-100 text-emerald-600'
                      }`}>
                        {notification.type === 'record' ? <FileText className="w-3 h-3" /> : <MessageSquare className="w-3 h-3" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium">{notification.patient}</p>
                        <p className="text-xs text-muted-foreground truncate">{notification.message}</p>
                        <p className="text-xs text-muted-foreground mt-1">{notification.time}</p>
                      </div>
                      {!notification.read && (
                        <div className="w-2 h-2 rounded-full bg-primary shrink-0 mt-1.5" />
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card className="hospi-card">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button variant="outline" className="w-full justify-start gap-2" onClick={() => navigate('/physician/patients')}>
                  <Users className="w-4 h-4" />
                  View All Patients
                </Button>
                <Button variant="outline" className="w-full justify-start gap-2" onClick={() => navigate('/physician/comments')}>
                  <MessageSquare className="w-4 h-4" />
                  My Comments
                </Button>
                <Button variant="outline" className="w-full justify-start gap-2" onClick={() => navigate('/physician/settings')}>
                  <Stethoscope className="w-4 h-4" />
                  Profile Settings
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Patient Detail Sheet */}
        <Sheet open={!!selectedPatient} onOpenChange={() => setSelectedPatient(null)}>
          <SheetContent className="w-full sm:max-w-lg overflow-y-auto">
            {selectedPatient && (
              <>
                <SheetHeader className="pb-4">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-12 w-12">
                      <AvatarFallback className="bg-emerald-100 text-emerald-700 font-bold">
                        {selectedPatient.initials}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <SheetTitle>{selectedPatient.name}</SheetTitle>
                      <SheetDescription>PID: {selectedPatient.id}</SheetDescription>
                    </div>
                  </div>
                </SheetHeader>

                <div className="space-y-6">
                  {/* Status */}
                  <div className="flex items-center justify-between p-4 rounded-lg bg-muted/50">
                    <span className="text-sm font-medium">Review Status</span>
                    {getStatusBadge(selectedPatient.status)}
                  </div>

                  {/* Health Score & Blood Type */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-4 rounded-lg border bg-gradient-to-br from-emerald-500/5 to-emerald-500/10">
                      <div className="flex items-center gap-2 mb-2">
                        <Heart className="w-4 h-4 text-emerald-600" />
                        <span className="text-xs text-muted-foreground">Health Score</span>
                      </div>
                      <p className="text-2xl font-bold text-emerald-600">{selectedPatient.healthScore}</p>
                      <Progress value={selectedPatient.healthScore} className="mt-2 h-1.5" />
                    </div>
                    <div className="p-4 rounded-lg border">
                      <div className="flex items-center gap-2 mb-2">
                        <Droplets className="w-4 h-4 text-red-500" />
                        <span className="text-xs text-muted-foreground">Blood Type</span>
                      </div>
                      <p className="text-2xl font-bold">{selectedPatient.bloodType}</p>
                    </div>
                  </div>

                  <Separator />

                  {/* Patient Details */}
                  <div className="space-y-3">
                    <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Patient Details</h4>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="p-3 rounded-lg border">
                        <p className="text-xs text-muted-foreground">Age</p>
                        <p className="font-medium">{selectedPatient.age} years</p>
                      </div>
                      <div className="p-3 rounded-lg border">
                        <p className="text-xs text-muted-foreground">Last Visit</p>
                        <p className="font-medium">{selectedPatient.lastVisit}</p>
                      </div>
                      <div className="p-3 rounded-lg border col-span-2">
                        <p className="text-xs text-muted-foreground">Primary Condition</p>
                        <p className="font-medium">{selectedPatient.condition}</p>
                      </div>
                    </div>
                  </div>

                  {/* Allergies */}
                  <div className="space-y-2">
                    <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 text-destructive" />
                      Allergies
                    </h4>
                    {selectedPatient.allergies.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {selectedPatient.allergies.map((allergy, idx) => (
                          <Badge key={idx} variant="destructive" className="bg-destructive/10 text-destructive">
                            {allergy}
                          </Badge>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground">No known allergies</p>
                    )}
                  </div>

                  {/* Medications */}
                  <div className="space-y-2">
                    <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Current Medications</h4>
                    <div className="flex flex-wrap gap-2">
                      {selectedPatient.medications.map((med, idx) => (
                        <Badge key={idx} variant="outline" className="gap-1">
                          <Pill className="w-3 h-3" />
                          {med}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  {/* Shared Records Summary */}
                  <div className="space-y-2">
                    <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Shared Records</h4>
                    <div className="p-3 rounded-lg border">
                      <div className="flex items-center justify-between">
                        <span className="text-sm">{selectedPatient.recordCount} records shared</span>
                        <span className="text-xs text-muted-foreground">
                          Since {formatDistanceToNow(new Date(selectedPatient.sharedAt), { addSuffix: true })}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 flex gap-3">
                    <Button className="flex-1 gap-2" onClick={() => navigate(`/physician/patient/${selectedPatient.id}`)}>
                      <Eye className="w-4 h-4" />
                      View Records
                    </Button>
                    <Button variant="outline" onClick={() => setSelectedPatient(null)}>
                      Close
                    </Button>
                  </div>
                </div>
              </>
            )}
          </SheetContent>
        </Sheet>
      </div>
    </PhysicianLayout>
  );
}
