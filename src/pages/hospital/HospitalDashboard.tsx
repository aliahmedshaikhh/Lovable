import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import HospitalLayout from '@/components/hospital/HospitalLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/sheet';
import { Progress } from '@/components/ui/progress';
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
import { supabase } from '@/integrations/supabase/client';
import {
  Search,
  FileText,
  Clock,
  CheckCircle,
  XCircle,
  Activity,
  Users,
  Bell,
  Brain,
  Upload,
  ChevronRight,
  AlertTriangle,
  Heart,
  Droplets,
  Building2,
  Calendar,
  Download,
  Eye,
  Pill,
  TestTube,
  Image as ImageIcon,
  TrendingUp,
} from 'lucide-react';
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

// Dummy patient data
const dummyPatients = [
  { id: 'P67890', name: 'John D.', lastVisit: 'Jan 26, 2022', overview: 'Type 2 Diabetes', status: 'granted', avatar: 'JD' },
  { id: 'P235541', name: 'Mary S.', lastVisit: 'Feb 4, 2019', overview: 'Hypertension', status: 'granted', avatar: 'MS' },
  { id: 'P13452', name: 'James T.', lastVisit: 'Jan 18, 2021', overview: 'COPD', status: 'pending', avatar: 'JT' },
  { id: 'P90876', name: 'Linda R.', lastVisit: 'Jan 27, 2029', overview: 'Osteoarthritis', status: 'granted', avatar: 'LR' },
  { id: 'P56123', name: 'Robert W.', lastVisit: 'Feb 08, 2020', overview: 'Cancer Treatment', status: 'revoked', avatar: 'RW' },
  { id: 'P78234', name: 'Sarah K.', lastVisit: 'Mar 15, 2023', overview: 'Cardiac Arrhythmia', status: 'granted', avatar: 'SK' },
  { id: 'P45678', name: 'Michael B.', lastVisit: 'Dec 10, 2022', overview: 'Asthma', status: 'pending', avatar: 'MB' },
  { id: 'P89012', name: 'Emily C.', lastVisit: 'Nov 22, 2023', overview: 'Thyroid Disorder', status: 'granted', avatar: 'EC' },
];

const dummyNotifications = [
  { id: 1, source: 'Dr. Thompson Clinic', patient: 'John D.', records: '3 Records', date: '04/15/2025', type: 'request' },
  { id: 2, source: 'Pacific Life Insurance', patient: 'James T.', records: '3 Records', date: '04/14/2025', type: 'insurance' },
  { id: 3, source: 'GeneralMed Hospital', patient: 'Mary S.', records: '5 Records', date: '04/13/2025', type: 'hospital' },
  { id: 4, source: 'City Health Center', patient: 'Linda R.', records: '2 Records', date: '04/12/2025', type: 'clinic' },
];

const dummyAccessRequests = [
  { id: 1, source: 'Dr. Thompson Clinic', patient: "John D.'s Records", status: 'pending' },
  { id: 2, source: 'Pacific Life Insurance', patient: "James T.'s Records", status: 'pending' },
  { id: 3, source: 'GeneralMed Hospital', patient: "Mary S.'s Records", status: 'pending' },
];

const dummyRecentUploads = [
  { id: 1, date: '04/15/2025', patient: 'Mary S.', type: 'Lab Results' },
  { id: 2, date: '04/14/2025', patient: 'James T.', type: 'Discharge Summary' },
  { id: 3, date: '04/13/2025', patient: 'John D.', type: 'Imaging Report' },
  { id: 4, date: '04/12/2025', patient: 'Linda R.', type: 'Prescription' },
];

const dummyAlerts = [
  {
    id: 1,
    title: 'Elevated HbA1c for John D.',
    patientId: 'P67890',
    level: 'Moderate',
    description: 'Latest lab result shows HbA1c at 8.5%, up from 7.2%.',
    recommendation: 'Recommend review for medication adjustment or lifestyle changes.',
    time: '1 hour ago',
  },
  {
    id: 2,
    title: 'Dehydration Alert for Linda R.',
    patientId: 'P90876',
    level: 'Moderate',
    description: 'Recent blood tests indicate low sodium and elevated BUN levels, suggesting potential dehydration requiring follow-up.',
    recommendation: '',
    time: '2 days ago',
  },
  {
    id: 3,
    title: 'Missed Medication for James T.',
    patientId: 'P13452',
    level: 'Low',
    description: 'Patient reported missing 3 doses of prescribed medication this week.',
    recommendation: 'Schedule follow-up call to discuss adherence.',
    time: '3 days ago',
  },
];

const dummyPatientRecords = [
  { date: '04/15/2025', recordId: 'DR:P60887', type: 'Lab Results', uploadedBy: 'D: Emily Lucas' },
  { date: '04/13/2025', recordId: 'DR:P60970', type: 'Discharge Summary', uploadedBy: 'Dr. Robert Ren' },
  { date: '04/10/2025', recordId: 'DR:P60654', type: 'Imaging', uploadedBy: 'D: Sarah Kim' },
  { date: '04/08/2025', recordId: 'DR:P60432', type: 'Prescription', uploadedBy: 'Dr. Michael Chen' },
];

const uploadTrends = [
  { month: 'Jul', records: 85 },
  { month: 'Aug', records: 92 },
  { month: 'Sep', records: 110 },
  { month: 'Oct', records: 125 },
  { month: 'Nov', records: 138 },
  { month: 'Dec', records: 142 },
];

export default function HospitalDashboard() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('all');
  const [consentFilter, setConsentFilter] = useState('all');
  const [selectedPatient, setSelectedPatient] = useState<typeof dummyPatients[0] | null>(null);
  const [loading, setLoading] = useState(false);

  const stats = {
    patientsInNetwork: 6180,
    pendingRequests: 8,
    recordsUploaded: 142,
    aiInsights: 442,
  };

  const filteredPatients = dummyPatients.filter(patient => {
    const matchesSearch = patient.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      patient.id.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesConsent = consentFilter === 'all' || patient.status === consentFilter;
    return matchesSearch && matchesConsent;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'granted':
        return <Badge className="bg-green-500/10 text-green-600 border-green-500/20">Granted</Badge>;
      case 'pending':
        return <Badge className="bg-yellow-500/10 text-yellow-600 border-yellow-500/20">Pending</Badge>;
      case 'revoked':
        return <Badge className="bg-red-500/10 text-red-600 border-red-500/20">Revoked</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getAlertLevelBadge = (level: string) => {
    switch (level.toLowerCase()) {
      case 'high':
        return <Badge className="bg-red-500/10 text-red-600 border-red-500/20">High</Badge>;
      case 'moderate':
        return <Badge className="bg-yellow-500/10 text-yellow-600 border-yellow-500/20">Moderate</Badge>;
      case 'low':
        return <Badge className="bg-green-500/10 text-green-600 border-green-500/20">Low</Badge>;
      default:
        return <Badge variant="outline">{level}</Badge>;
    }
  };

  const getPatientHealthData = (patientId: string) => {
    const seed = patientId.length;
    return {
      age: 45 + (seed % 30),
      condition: ['Type 2 Diabetes', 'Hypertension', 'COPD', 'Osteoarthritis'][seed % 4],
      medications: ['Metformin, Lisinopril', 'Amlodipine, Aspirin', 'Albuterol, Prednisone'][seed % 3],
      recentLabs: 'HbA1c: 8.5%, Cholesterol',
      bloodPressure: `${130 + (seed % 20)}-${85 + (seed % 10)} mmHg`,
      healthScore: 65 + (seed % 25),
      riskLevel: seed % 3 === 0 ? 'low' : seed % 3 === 1 ? 'moderate' : 'high',
      aiInsight: 'Moderate risk of complications. Review for medication adjustment for elevated HbA1c.',
    };
  };

  return (
    <HospitalLayout>
      <div className="space-y-6 animate-fade-in">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl md:text-3xl font-display font-bold text-foreground">
              Hospital / Clinic Dashboard
            </h1>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="hospi-card">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Users className="w-5 h-5 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">Patients in Network</span>
                </div>
                <Button variant="ghost" size="icon" className="h-8 w-8">
                  <FileText className="w-4 h-4" />
                </Button>
              </div>
              <p className="text-3xl font-bold mt-2">{stats.patientsInNetwork.toLocaleString()}</p>
            </CardContent>
          </Card>

          <Card className="hospi-card">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Bell className="w-5 h-5 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">Pending Access Requests</span>
                </div>
                <Button variant="ghost" size="icon" className="h-8 w-8">
                  <Search className="w-4 h-4" />
                </Button>
              </div>
              <p className="text-3xl font-bold mt-2">{stats.pendingRequests}</p>
            </CardContent>
          </Card>

          <Card className="hospi-card">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Upload className="w-5 h-5 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">Records Uploaded This Month</span>
                </div>
                <Button variant="ghost" size="icon" className="h-8 w-8">
                  <FileText className="w-4 h-4" />
                </Button>
              </div>
              <p className="text-3xl font-bold mt-2">{stats.recordsUploaded}</p>
            </CardContent>
          </Card>

          <Card className="hospi-card">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Brain className="w-5 h-5 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">AI Insights Generated</span>
                </div>
                <Button variant="ghost" size="icon" className="h-8 w-8">
                  <Activity className="w-4 h-4" />
                </Button>
              </div>
              <p className="text-3xl font-bold mt-2">{stats.aiInsights}</p>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Grid */}
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Left Column - Patient Table & Notifications */}
          <div className="lg:col-span-2 space-y-6">
            {/* Search & Filters */}
            <Card className="hospi-card">
              <CardContent className="p-4">
                <div className="flex flex-col md:flex-row gap-4">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      placeholder="Search by ID, Name or Email"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                  <div className="flex gap-2">
                    <Select value={departmentFilter} onValueChange={setDepartmentFilter}>
                      <SelectTrigger className="w-[140px]">
                        <SelectValue placeholder="Department" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Departments</SelectItem>
                        <SelectItem value="cardiology">Cardiology</SelectItem>
                        <SelectItem value="neurology">Neurology</SelectItem>
                        <SelectItem value="oncology">Oncology</SelectItem>
                      </SelectContent>
                    </Select>
                    <Select value={consentFilter} onValueChange={setConsentFilter}>
                      <SelectTrigger className="w-[150px]">
                        <SelectValue placeholder="Consent Status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Status</SelectItem>
                        <SelectItem value="granted">Granted</SelectItem>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="revoked">Revoked</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Patient Table */}
            <Card className="hospi-card">
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-muted/30">
                        <TableHead className="font-semibold">Name</TableHead>
                        <TableHead className="font-semibold">Patient ID</TableHead>
                        <TableHead className="font-semibold">Last Visit</TableHead>
                        <TableHead className="font-semibold">Overview</TableHead>
                        <TableHead className="font-semibold">Status</TableHead>
                        <TableHead className="font-semibold">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredPatients.slice(0, 5).map((patient) => (
                        <TableRow 
                          key={patient.id}
                          className="cursor-pointer hover:bg-muted/50"
                          onClick={() => setSelectedPatient(patient)}
                        >
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <Avatar className="h-8 w-8">
                                <AvatarFallback className="bg-primary/10 text-primary text-xs">
                                  {patient.avatar}
                                </AvatarFallback>
                              </Avatar>
                              <span className="font-medium">{patient.name}</span>
                            </div>
                          </TableCell>
                          <TableCell className="text-muted-foreground">PID: {patient.id}</TableCell>
                          <TableCell className="text-muted-foreground">{patient.lastVisit}</TableCell>
                          <TableCell className="text-muted-foreground">{patient.overview}</TableCell>
                          <TableCell>{getStatusBadge(patient.status)}</TableCell>
                          <TableCell>
                            {patient.status === 'granted' ? (
                              <Button size="sm" className="gap-1">
                                View <ChevronRight className="w-3 h-3" />
                              </Button>
                            ) : patient.status === 'pending' ? (
                              <Button size="sm" variant="outline">
                                Request access
                              </Button>
                            ) : (
                              <Button size="sm" variant="outline" className="text-destructive">
                                View <XCircle className="w-3 h-3 ml-1" />
                              </Button>
                            )}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
                <div className="p-4 border-t flex justify-center">
                  <Button variant="outline" className="gap-2">
                    View All Patients <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Notifications Row */}
            <div className="grid md:grid-cols-2 gap-4">
              {/* Requests & Notifications */}
              <Card className="hospi-card">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base font-semibold">Requests & Notifications</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {dummyNotifications.slice(0, 3).map((notif) => (
                    <div key={notif.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/50">
                      <div className={`p-2 rounded-lg ${
                        notif.type === 'insurance' ? 'bg-blue-500/10' :
                        notif.type === 'hospital' ? 'bg-green-500/10' : 'bg-primary/10'
                      }`}>
                        {notif.type === 'insurance' ? (
                          <FileText className="w-4 h-4 text-blue-500" />
                        ) : notif.type === 'hospital' ? (
                          <Building2 className="w-4 h-4 text-green-500" />
                        ) : (
                          <Users className="w-4 h-4 text-primary" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{notif.source}</p>
                        <p className="text-xs text-muted-foreground">{notif.patient} • {notif.records}</p>
                      </div>
                      <span className="text-xs text-muted-foreground">{notif.date}</span>
                    </div>
                  ))}
                  <Button variant="ghost" className="w-full gap-2 text-sm">
                    View All Patients <ChevronRight className="w-4 h-4" />
                  </Button>
                </CardContent>
              </Card>

              {/* Access Requests */}
              <Card className="hospi-card">
                <CardHeader className="pb-3 flex flex-row items-center justify-between">
                  <CardTitle className="text-base font-semibold">Requests & Notifications</CardTitle>
                  <Button variant="link" size="sm" className="text-primary">View All Requests</Button>
                </CardHeader>
                <CardContent className="space-y-3">
                  {dummyAccessRequests.map((req) => (
                    <div key={req.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/50">
                      <div className="p-2 rounded-lg bg-green-500/10">
                        <CheckCircle className="w-4 h-4 text-green-500" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{req.source}</p>
                        <p className="text-xs text-muted-foreground">{req.patient}</p>
                      </div>
                      <Button size="sm" className="bg-green-600 hover:bg-green-700 gap-1">
                        Approve <CheckCircle className="w-3 h-3" />
                      </Button>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>

            {/* Recent Uploads */}
            <Card className="hospi-card">
              <CardHeader className="pb-3 flex flex-row items-center justify-between">
                <CardTitle className="text-base font-semibold">Recent Record Uploads</CardTitle>
                <Button variant="link" size="sm" className="text-primary">View All Uploads</Button>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {dummyRecentUploads.map((upload) => (
                    <div key={upload.id} className="flex items-center justify-between p-2 rounded-lg hover:bg-muted/50">
                      <div className="flex items-center gap-3">
                        <span className="text-xs text-muted-foreground w-20">{upload.date}</span>
                        <span className="text-sm font-medium">{upload.patient}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-muted-foreground">{upload.type}</span>
                        <ChevronRight className="w-4 h-4 text-muted-foreground" />
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Records & Alerts */}
          <div className="space-y-6">
            {/* Patient Records & History */}
            <Card className="hospi-card">
              <CardHeader className="pb-3 flex flex-row items-center justify-between">
                <CardTitle className="text-base font-semibold">Patient Records & History</CardTitle>
                <Button size="sm" className="gap-1">
                  <Upload className="w-4 h-4" />
                  Submit New Record
                </Button>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Alerts */}
                {dummyAlerts.slice(0, 2).map((alert) => (
                  <div key={alert.id} className="p-4 rounded-lg border bg-card">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div className="flex items-center gap-2">
                        <AlertTriangle className={`w-4 h-4 ${
                          alert.level === 'High' ? 'text-red-500' : 'text-yellow-500'
                        }`} />
                        <span className="text-sm font-medium">{alert.title}</span>
                      </div>
                      {getAlertLevelBadge(alert.level)}
                    </div>
                    <p className="text-xs text-muted-foreground mb-1">PID:{alert.patientId}</p>
                    <p className="text-xs text-muted-foreground mb-1">Alert Level: <strong>{alert.level}</strong></p>
                    <p className="text-sm text-muted-foreground mb-2">{alert.description}</p>
                    {alert.recommendation && (
                      <p className="text-sm text-muted-foreground italic">{alert.recommendation}</p>
                    )}
                    <p className="text-xs text-muted-foreground mt-2">{alert.time}</p>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Patient Summary */}
            <Card className="hospi-card">
              <CardHeader className="pb-3">
                <CardTitle className="text-base font-semibold">
                  Patient Summary: {selectedPatient?.name || 'John D.'} 
                  <span className="text-muted-foreground font-normal"> - PID:{selectedPatient?.id || 'P67890'}</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {(() => {
                  const healthData = getPatientHealthData(selectedPatient?.id || 'P67890');
                  return (
                    <>
                      <div className="space-y-2 text-sm">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full bg-blue-500" />
                          <span>Age: <strong>{healthData.age}</strong></span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full bg-yellow-500" />
                          <span>Condition: <strong>{healthData.condition}</strong></span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full bg-green-500" />
                          <span>Medications: <strong>{healthData.medications}</strong></span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full bg-purple-500" />
                          <span>Recent Labs: <strong>{healthData.recentLabs}</strong></span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full bg-red-500" />
                          <span>Blood Pressure: <strong>{healthData.bloodPressure}</strong></span>
                        </div>
                      </div>

                      <div className="p-3 rounded-lg bg-muted/50">
                        <p className="text-xs text-muted-foreground mb-1">AI Insights:</p>
                        <p className="text-sm">
                          <span className={`font-medium ${
                            healthData.riskLevel === 'low' ? 'text-green-600' :
                            healthData.riskLevel === 'moderate' ? 'text-yellow-600' :
                            'text-red-600'
                          }`}>{healthData.riskLevel.charAt(0).toUpperCase() + healthData.riskLevel.slice(1)}</span>
                          {' '}- {healthData.aiInsight}
                        </p>
                      </div>

                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" className="flex-1 gap-1">
                          <FileText className="w-4 h-4" />
                          All Record
                        </Button>
                        <Button variant="outline" size="sm" className="flex-1 gap-1">
                          <ImageIcon className="w-4 h-4" />
                          Imaging
                        </Button>
                      </div>

                      <Button className="w-full gap-2">
                        <Download className="w-4 h-4" />
                        Download Report
                      </Button>
                    </>
                  );
                })()}
              </CardContent>
            </Card>

            {/* Records Table */}
            <Card className="hospi-card">
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/30">
                      <TableHead className="text-xs">Date</TableHead>
                      <TableHead className="text-xs">ID</TableHead>
                      <TableHead className="text-xs">Type</TableHead>
                      <TableHead className="text-xs">Uploaded By</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {dummyPatientRecords.map((record, idx) => (
                      <TableRow key={idx} className="text-xs">
                        <TableCell>{record.date}</TableCell>
                        <TableCell className="text-muted-foreground">{record.recordId}</TableCell>
                        <TableCell>{record.type}</TableCell>
                        <TableCell className="text-muted-foreground truncate max-w-[100px]">{record.uploadedBy}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Patient Detail Sheet */}
        <Sheet open={!!selectedPatient} onOpenChange={(open) => !open && setSelectedPatient(null)}>
          <SheetContent className="w-full sm:max-w-lg overflow-y-auto">
            {selectedPatient && (() => {
              const healthData = getPatientHealthData(selectedPatient.id);
              return (
                <>
                  <SheetHeader className="pb-4">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-12 w-12">
                        <AvatarFallback className="bg-primary/10 text-primary">
                          {selectedPatient.avatar}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <SheetTitle>{selectedPatient.name}</SheetTitle>
                        <SheetDescription>PID: {selectedPatient.id}</SheetDescription>
                      </div>
                    </div>
                  </SheetHeader>

                  <div className="space-y-6">
                    <div className="flex items-center justify-between p-4 rounded-lg bg-muted/50">
                      <span className="text-sm font-medium">Consent Status</span>
                      {getStatusBadge(selectedPatient.status)}
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="p-4 rounded-lg border bg-gradient-to-br from-green-500/5 to-green-500/10">
                        <div className="flex items-center gap-2 mb-2">
                          <Heart className="w-4 h-4 text-green-600" />
                          <span className="text-xs text-muted-foreground">Health Score</span>
                        </div>
                        <p className="text-2xl font-bold text-green-600">{healthData.healthScore}</p>
                        <Progress value={healthData.healthScore} className="mt-2 h-1.5" />
                      </div>
                      <div className="p-4 rounded-lg border">
                        <div className="flex items-center gap-2 mb-2">
                          <Activity className="w-4 h-4 text-muted-foreground" />
                          <span className="text-xs text-muted-foreground">Risk Level</span>
                        </div>
                        <p className={`text-xl font-bold capitalize ${
                          healthData.riskLevel === 'low' ? 'text-green-600' :
                          healthData.riskLevel === 'moderate' ? 'text-yellow-600' :
                          'text-red-600'
                        }`}>{healthData.riskLevel}</p>
                      </div>
                    </div>

                    <Separator />

                    <div className="space-y-3">
                      <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Patient Details</h4>
                      <div className="grid grid-cols-2 gap-3">
                        <div className="p-3 rounded-lg border">
                          <p className="text-xs text-muted-foreground">Age</p>
                          <p className="font-medium">{healthData.age} years</p>
                        </div>
                        <div className="p-3 rounded-lg border">
                          <p className="text-xs text-muted-foreground">Last Visit</p>
                          <p className="font-medium">{selectedPatient.lastVisit}</p>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Condition</h4>
                      <Badge variant="secondary" className="text-sm py-1 px-3">
                        {selectedPatient.overview}
                      </Badge>
                    </div>

                    <div className="space-y-3">
                      <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Current Medications</h4>
                      <div className="flex flex-wrap gap-2">
                        {healthData.medications.split(', ').map((med, idx) => (
                          <Badge key={idx} variant="outline" className="gap-1">
                            <Pill className="w-3 h-3" />
                            {med}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-3">
                      <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Vitals</h4>
                      <div className="p-3 rounded-lg border">
                        <div className="flex items-center gap-2">
                          <Droplets className="w-4 h-4 text-red-500" />
                          <span className="text-sm">Blood Pressure: <strong>{healthData.bloodPressure}</strong></span>
                        </div>
                      </div>
                    </div>

                    <div className="pt-4 flex gap-3">
                      <Button className="flex-1 gap-2">
                        <Eye className="w-4 h-4" />
                        View Full Records
                      </Button>
                      <Button variant="outline" onClick={() => setSelectedPatient(null)}>
                        Close
                      </Button>
                    </div>
                  </div>
                </>
              );
            })()}
          </SheetContent>
        </Sheet>
      </div>
    </HospitalLayout>
  );
}
