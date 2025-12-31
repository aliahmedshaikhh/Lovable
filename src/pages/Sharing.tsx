import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import {
  Share2,
  Plus,
  UserPlus,
  Clock,
  Shield,
  XCircle,
  Check,
  Loader2,
  Eye,
  Download,
  Edit3,
  Stethoscope,
  Search,
  Users,
  Filter,
} from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';

type PermissionType = 'view' | 'download' | 'edit';

interface AccessLog {
  id: string;
  record_id: string | null;
  accessor_email: string | null;
  permission: PermissionType | null;
  expires_at: string | null;
  revoked: boolean;
  created_at: string;
  medical_records?: {
    title: string;
  } | null;
}

interface MedicalRecord {
  id: string;
  title: string;
  family_member_id: string | null;
}

interface FamilyMember {
  id: string;
  full_name: string;
  relationship: string;
}

interface PhysicianProfile {
  id: string;
  user_id: string;
  full_name: string;
  email: string;
  designation: string;
  verification_status: string;
}

interface PhysicianShare {
  id: string;
  physician_user_id: string;
  record_id: string | null;
  shared_at: string;
  status: string;
  physician_profiles?: PhysicianProfile;
  medical_records?: { title: string } | null;
}

const permissionIcons = {
  view: Eye,
  download: Download,
  edit: Edit3,
};

const permissionLabels = {
  view: 'View Only',
  download: 'View & Download',
  edit: 'Full Access',
};

export default function Sharing() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [accessLogs, setAccessLogs] = useState<AccessLog[]>([]);
  const [records, setRecords] = useState<MedicalRecord[]>([]);
  const [familyMembers, setFamilyMembers] = useState<FamilyMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [sharing, setSharing] = useState(false);

  // Physician sharing state
  const [physicians, setPhysicians] = useState<PhysicianProfile[]>([]);
  const [physicianShares, setPhysicianShares] = useState<PhysicianShare[]>([]);
  const [isPhysicianShareOpen, setIsPhysicianShareOpen] = useState(false);
  const [physicianSearchTerm, setPhysicianSearchTerm] = useState('');
  const [selectedPhysician, setSelectedPhysician] = useState<PhysicianProfile | null>(null);
  const [selectedRecordForPhysician, setSelectedRecordForPhysician] = useState<string>('');

  // Family member filter
  const [familyMemberFilter, setFamilyMemberFilter] = useState<string>('all');

  const [shareForm, setShareForm] = useState({
    email: '',
    record_id: '',
    permission: 'view' as PermissionType,
    expires_in_days: '30',
  });

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth');
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user]);

  const fetchData = async () => {
    try {
      // Fetch access logs
      const { data: logs, error: logsError } = await supabase
        .from('access_logs')
        .select('*, medical_records(title)')
        .eq('user_id', user!.id)
        .order('created_at', { ascending: false });

      if (logsError) throw logsError;

      // Fetch records for sharing dialog (including family member records)
      const { data: recordsData, error: recordsError } = await supabase
        .from('medical_records')
        .select('id, title, family_member_id')
        .eq('user_id', user!.id);

      if (recordsError) throw recordsError;

      // Fetch family members
      const { data: familyData, error: familyError } = await supabase
        .from('family_members')
        .select('id, full_name, relationship')
        .eq('user_id', user!.id);

      if (familyError) throw familyError;

      // Fetch approved physicians
      const { data: physiciansData, error: physiciansError } = await supabase
        .from('physician_profiles')
        .select('id, user_id, full_name, email, designation, verification_status')
        .eq('verification_status', 'approved');

      if (physiciansError) throw physiciansError;

      // Fetch physician shares for this patient
      const { data: sharesData, error: sharesError } = await supabase
        .from('patient_physician_shares')
        .select('*, medical_records(title)')
        .eq('patient_user_id', user!.id)
        .order('shared_at', { ascending: false });

      if (sharesError) throw sharesError;

      setAccessLogs(logs || []);
      setRecords((recordsData || []) as MedicalRecord[]);
      setFamilyMembers(familyData || []);
      setPhysicians(physiciansData || []);
      setPhysicianShares(sharesData || []);
    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('Failed to load sharing data');
    } finally {
      setLoading(false);
    }
  };

  const handleShare = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setSharing(true);

    try {
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + parseInt(shareForm.expires_in_days));

      const { error } = await supabase.from('access_logs').insert({
        user_id: user.id,
        record_id: shareForm.record_id === 'all' ? null : shareForm.record_id || null,
        accessor_email: shareForm.email,
        action: 'share_granted',
        permission: shareForm.permission,
        expires_at: expiresAt.toISOString(),
      });

      if (error) throw error;

      toast.success(`Access shared with ${shareForm.email}`);
      setIsShareOpen(false);
      setShareForm({
        email: '',
        record_id: '',
        permission: 'view',
        expires_in_days: '30',
      });
      fetchData();
    } catch (error: any) {
      console.error('Share error:', error);
      toast.error(error.message || 'Failed to share access');
    } finally {
      setSharing(false);
    }
  };

  const handleRevoke = async (logId: string) => {
    if (!confirm('Are you sure you want to revoke this access?')) return;

    try {
      const { error } = await supabase
        .from('access_logs')
        .update({ revoked: true })
        .eq('id', logId);

      if (error) throw error;

      toast.success('Access revoked');
      fetchData();
    } catch (error: any) {
      toast.error(error.message || 'Failed to revoke access');
    }
  };

  const handleShareWithPhysician = async () => {
    if (!user || !selectedPhysician) return;

    setSharing(true);
    try {
      const { error } = await supabase.from('patient_physician_shares').insert({
        patient_user_id: user.id,
        physician_user_id: selectedPhysician.user_id,
        record_id: selectedRecordForPhysician === 'all' ? null : selectedRecordForPhysician || null,
        status: 'active',
      });

      if (error) throw error;

      toast.success(`Records shared with Dr. ${selectedPhysician.full_name}`);
      setIsPhysicianShareOpen(false);
      setSelectedPhysician(null);
      setSelectedRecordForPhysician('');
      setPhysicianSearchTerm('');
      fetchData();
    } catch (error: any) {
      console.error('Physician share error:', error);
      toast.error(error.message || 'Failed to share with physician');
    } finally {
      setSharing(false);
    }
  };

  const handleRevokePhysicianAccess = async (shareId: string) => {
    if (!confirm('Are you sure you want to revoke this physician\'s access?')) return;

    try {
      const { error } = await supabase
        .from('patient_physician_shares')
        .update({ status: 'revoked', revoked_at: new Date().toISOString() })
        .eq('id', shareId);

      if (error) throw error;

      toast.success('Physician access revoked');
      fetchData();
    } catch (error: any) {
      toast.error(error.message || 'Failed to revoke access');
    }
  };

  const filteredPhysicians = physicians.filter((p) =>
    p.full_name.toLowerCase().includes(physicianSearchTerm.toLowerCase()) ||
    p.designation.toLowerCase().includes(physicianSearchTerm.toLowerCase()) ||
    p.email.toLowerCase().includes(physicianSearchTerm.toLowerCase())
  );

  const activeShares = accessLogs.filter((log) => !log.revoked);
  const revokedShares = accessLogs.filter((log) => log.revoked);
  const activePhysicianShares = physicianShares.filter((s) => s.status === 'active');
  const revokedPhysicianShares = physicianShares.filter((s) => s.status === 'revoked');

  // Filter physician shares by family member
  const getRecordFamilyMemberId = (recordId: string | null): string | null => {
    if (!recordId) return null;
    const record = records.find(r => r.id === recordId);
    return record?.family_member_id || null;
  };

  const filteredActivePhysicianShares = activePhysicianShares.filter((share) => {
    if (familyMemberFilter === 'all') return true;
    if (familyMemberFilter === 'personal') {
      // Show shares for personal records (no family_member_id) or all records (null record_id)
      return !share.record_id || !getRecordFamilyMemberId(share.record_id);
    }
    // Show shares for specific family member
    return getRecordFamilyMemberId(share.record_id) === familyMemberFilter || !share.record_id;
  });

  const filteredRevokedPhysicianShares = revokedPhysicianShares.filter((share) => {
    if (familyMemberFilter === 'all') return true;
    if (familyMemberFilter === 'personal') {
      return !share.record_id || !getRecordFamilyMemberId(share.record_id);
    }
    return getRecordFamilyMemberId(share.record_id) === familyMemberFilter || !share.record_id;
  });

  if (authLoading) {
    return (
      <DashboardLayout>
        <div className="space-y-6">
          <Skeleton className="h-10 w-64" />
          <Skeleton className="h-96" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-fade-in">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-display font-bold text-foreground">
              Sharing & Access
            </h1>
            <p className="text-muted-foreground mt-1">
              Control who can access your medical records
            </p>
          </div>
        </div>

        <Tabs defaultValue="general" className="space-y-6">
          <TabsList>
            <TabsTrigger value="general">General Sharing</TabsTrigger>
            <TabsTrigger value="physicians">Physician Access</TabsTrigger>
          </TabsList>

          {/* General Sharing Tab */}
          <TabsContent value="general" className="space-y-6">
            <div className="flex justify-end">
              <Dialog open={isShareOpen} onOpenChange={setIsShareOpen}>
                <DialogTrigger asChild>
                  <Button className="hospi-gradient" disabled={records.length === 0}>
                    <Plus className="w-4 h-4 mr-2" />
                    Share Access
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-md">
                  <DialogHeader>
                    <DialogTitle>Share Medical Records</DialogTitle>
                    <DialogDescription>
                      Grant access to a healthcare provider or individual
                    </DialogDescription>
                  </DialogHeader>
                  <form onSubmit={handleShare} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="email">Recipient Email *</Label>
                      <Input
                        id="email"
                        type="email"
                        placeholder="doctor@hospital.com"
                        value={shareForm.email}
                        onChange={(e) =>
                          setShareForm({ ...shareForm, email: e.target.value })
                        }
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="record">Record (Optional)</Label>
                      <Select
                        value={shareForm.record_id}
                        onValueChange={(value) =>
                          setShareForm({ ...shareForm, record_id: value })
                        }
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="All records" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Records</SelectItem>
                          {records.filter(r => !r.family_member_id).length > 0 && (
                            <SelectGroup>
                              <SelectLabel>Personal Records</SelectLabel>
                              {records.filter(r => !r.family_member_id).map((record) => (
                                <SelectItem key={record.id} value={record.id}>
                                  {record.title}
                                </SelectItem>
                              ))}
                            </SelectGroup>
                          )}
                          {familyMembers.map((member) => {
                            const memberRecords = records.filter(r => r.family_member_id === member.id);
                            if (memberRecords.length === 0) return null;
                            return (
                              <SelectGroup key={member.id}>
                                <SelectLabel>{member.full_name} ({member.relationship})</SelectLabel>
                                {memberRecords.map((record) => (
                                  <SelectItem key={record.id} value={record.id}>
                                    {record.title}
                                  </SelectItem>
                                ))}
                              </SelectGroup>
                            );
                          })}
                        </SelectContent>
                      </Select>
                      <p className="text-xs text-muted-foreground">
                        Leave empty to share all records
                      </p>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="permission">Permission Level</Label>
                      <Select
                        value={shareForm.permission}
                        onValueChange={(value: PermissionType) =>
                          setShareForm({ ...shareForm, permission: value })
                        }
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="view">View Only</SelectItem>
                          <SelectItem value="download">View & Download</SelectItem>
                          <SelectItem value="edit">Full Access</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="expires">Access Duration</Label>
                      <Select
                        value={shareForm.expires_in_days}
                        onValueChange={(value) =>
                          setShareForm({ ...shareForm, expires_in_days: value })
                        }
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="7">7 days</SelectItem>
                          <SelectItem value="30">30 days</SelectItem>
                          <SelectItem value="90">90 days</SelectItem>
                          <SelectItem value="365">1 year</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="flex justify-end gap-3 pt-4">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setIsShareOpen(false)}
                      >
                        Cancel
                      </Button>
                      <Button type="submit" className="hospi-gradient" disabled={sharing}>
                        {sharing ? (
                          <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            Sharing...
                          </>
                        ) : (
                          <>
                            <UserPlus className="w-4 h-4 mr-2" />
                            Share Access
                          </>
                        )}
                      </Button>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>
            </div>

            {/* Active Shares */}
            <Card className="hospi-card">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-success/10">
                    <Check className="w-5 h-5 text-success" />
                  </div>
                  <div>
                    <CardTitle>Active Access</CardTitle>
                    <CardDescription>
                      People who currently have access to your records
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="space-y-4">
                    {[1, 2, 3].map((i) => (
                      <Skeleton key={i} className="h-20" />
                    ))}
                  </div>
                ) : activeShares.length === 0 ? (
                  <div className="text-center py-12">
                    <Share2 className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="font-semibold text-lg mb-2">No active shares</h3>
                    <p className="text-muted-foreground mb-4">
                      You haven't shared access with anyone yet
                    </p>
                    {records.length > 0 && (
                      <Button onClick={() => setIsShareOpen(true)} className="hospi-gradient">
                        <UserPlus className="w-4 h-4 mr-2" />
                        Share Access
                      </Button>
                    )}
                  </div>
                ) : (
                  <div className="space-y-4">
                    {activeShares.map((log) => {
                      const PermIcon = permissionIcons[log.permission || 'view'];
                      const isExpired =
                        log.expires_at && new Date(log.expires_at) < new Date();

                      return (
                        <div
                          key={log.id}
                          className={`flex items-center gap-4 p-4 rounded-lg border ${
                            isExpired ? 'bg-muted/50' : 'bg-muted/30'
                          }`}
                        >
                          <div className="p-2 rounded-lg bg-primary/10">
                            <PermIcon className="w-5 h-5 text-primary" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium truncate">{log.accessor_email}</p>
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                              <span>
                                {log.medical_records?.title || 'All Records'}
                              </span>
                              <span>•</span>
                              <span>{permissionLabels[log.permission || 'view']}</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            {log.expires_at && (
                              <div
                                className={`flex items-center gap-1 text-xs ${
                                  isExpired ? 'text-destructive' : 'text-muted-foreground'
                                }`}
                              >
                                <Clock className="w-3 h-3" />
                                {isExpired
                                  ? 'Expired'
                                  : `Expires ${new Date(log.expires_at).toLocaleDateString()}`}
                              </div>
                            )}
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleRevoke(log.id)}
                              className="text-destructive hover:text-destructive"
                            >
                              <XCircle className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Revoked Shares */}
            {revokedShares.length > 0 && (
              <Card className="hospi-card">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-muted">
                      <XCircle className="w-5 h-5 text-muted-foreground" />
                    </div>
                    <div>
                      <CardTitle>Revoked Access</CardTitle>
                      <CardDescription>Previously shared access that has been revoked</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {revokedShares.slice(0, 5).map((log) => (
                      <div
                        key={log.id}
                        className="flex items-center gap-4 p-4 rounded-lg bg-muted/30 opacity-60"
                      >
                        <div className="p-2 rounded-lg bg-muted">
                          <Shield className="w-5 h-5 text-muted-foreground" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium truncate">{log.accessor_email}</p>
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <span>{log.medical_records?.title || 'All Records'}</span>
                            <span>•</span>
                            <span>Revoked</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Physician Access Tab */}
          <TabsContent value="physicians" className="space-y-6">
            {/* Filter and Share Button Row */}
            <div className="flex flex-col sm:flex-row gap-4 sm:items-center sm:justify-between">
              {/* Family Member Filter */}
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Filter className="w-4 h-4" />
                  <span>Filter by:</span>
                </div>
                <Select value={familyMemberFilter} onValueChange={setFamilyMemberFilter}>
                  <SelectTrigger className="w-[200px]">
                    <SelectValue placeholder="All members" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Members</SelectItem>
                    <SelectItem value="personal">Personal Records</SelectItem>
                    {familyMembers.map((member) => (
                      <SelectItem key={member.id} value={member.id}>
                        <div className="flex items-center gap-2">
                          <Users className="w-3 h-3" />
                          {member.full_name} ({member.relationship})
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <Dialog open={isPhysicianShareOpen} onOpenChange={setIsPhysicianShareOpen}>
                <DialogTrigger asChild>
                  <Button className="hospi-gradient" disabled={records.length === 0}>
                    <Stethoscope className="w-4 h-4 mr-2" />
                    Share with Physician
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-lg">
                  <DialogHeader>
                    <DialogTitle>Share with Physician</DialogTitle>
                    <DialogDescription>
                      Grant a verified physician access to your medical records
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    {/* Search physicians */}
                    <div className="space-y-2">
                      <Label>Search Physician</Label>
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input
                          placeholder="Search by name, designation, or email..."
                          value={physicianSearchTerm}
                          onChange={(e) => setPhysicianSearchTerm(e.target.value)}
                          className="pl-10"
                        />
                      </div>
                    </div>

                    {/* Physician list */}
                    <div className="max-h-48 overflow-y-auto space-y-2 border rounded-lg p-2">
                      {filteredPhysicians.length === 0 ? (
                        <p className="text-center text-muted-foreground py-4 text-sm">
                          No physicians found
                        </p>
                      ) : (
                        filteredPhysicians.map((physician) => (
                          <div
                            key={physician.id}
                            className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-colors ${
                              selectedPhysician?.id === physician.id
                                ? 'bg-primary/10 border border-primary'
                                : 'hover:bg-muted'
                            }`}
                            onClick={() => setSelectedPhysician(physician)}
                          >
                            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                              <Stethoscope className="w-5 h-5 text-primary" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="font-medium truncate">Dr. {physician.full_name}</p>
                              <p className="text-xs text-muted-foreground truncate">
                                {physician.designation} • {physician.email}
                              </p>
                            </div>
                            {selectedPhysician?.id === physician.id && (
                              <Check className="w-5 h-5 text-primary" />
                            )}
                          </div>
                        ))
                      )}
                    </div>

                    {/* Record selection */}
                    <div className="space-y-2">
                      <Label>Select Record</Label>
                      <Select
                        value={selectedRecordForPhysician}
                        onValueChange={setSelectedRecordForPhysician}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="All records" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Records</SelectItem>
                          {records.filter(r => !r.family_member_id).length > 0 && (
                            <SelectGroup>
                              <SelectLabel>Personal Records</SelectLabel>
                              {records.filter(r => !r.family_member_id).map((record) => (
                                <SelectItem key={record.id} value={record.id}>
                                  {record.title}
                                </SelectItem>
                              ))}
                            </SelectGroup>
                          )}
                          {familyMembers.map((member) => {
                            const memberRecords = records.filter(r => r.family_member_id === member.id);
                            if (memberRecords.length === 0) return null;
                            return (
                              <SelectGroup key={member.id}>
                                <SelectLabel>{member.full_name} ({member.relationship})</SelectLabel>
                                {memberRecords.map((record) => (
                                  <SelectItem key={record.id} value={record.id}>
                                    {record.title}
                                  </SelectItem>
                                ))}
                              </SelectGroup>
                            );
                          })}
                        </SelectContent>
                      </Select>
                      <p className="text-xs text-muted-foreground">
                        Choose specific record or share all
                      </p>
                    </div>

                    <div className="flex justify-end gap-3 pt-4">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => {
                          setIsPhysicianShareOpen(false);
                          setSelectedPhysician(null);
                          setPhysicianSearchTerm('');
                        }}
                      >
                        Cancel
                      </Button>
                      <Button
                        className="hospi-gradient"
                        disabled={!selectedPhysician || sharing}
                        onClick={handleShareWithPhysician}
                      >
                        {sharing ? (
                          <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            Sharing...
                          </>
                        ) : (
                          <>
                            <Stethoscope className="w-4 h-4 mr-2" />
                            Share Access
                          </>
                        )}
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            {/* Active Physician Shares */}
            <Card className="hospi-card">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-primary/10">
                    <Stethoscope className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <CardTitle>
                      Physicians with Access
                      {familyMemberFilter !== 'all' && (
                        <Badge variant="secondary" className="ml-2 text-xs font-normal">
                          {familyMemberFilter === 'personal' 
                            ? 'Personal Records' 
                            : familyMembers.find(m => m.id === familyMemberFilter)?.full_name}
                        </Badge>
                      )}
                    </CardTitle>
                    <CardDescription>
                      Verified physicians who can view your records and leave comments
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="space-y-4">
                    {[1, 2].map((i) => (
                      <Skeleton key={i} className="h-20" />
                    ))}
                  </div>
                ) : filteredActivePhysicianShares.length === 0 ? (
                  <div className="text-center py-12">
                    <Stethoscope className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="font-semibold text-lg mb-2">
                      {familyMemberFilter !== 'all' ? 'No physician access for this filter' : 'No physician access'}
                    </h3>
                    <p className="text-muted-foreground mb-4">
                      {familyMemberFilter !== 'all' 
                        ? 'No physicians have access to these records'
                        : 'Share your records with verified physicians for professional review'}
                    </p>
                    {records.length > 0 && (
                      <Button onClick={() => setIsPhysicianShareOpen(true)} className="hospi-gradient">
                        <Stethoscope className="w-4 h-4 mr-2" />
                        Share with Physician
                      </Button>
                    )}
                  </div>
                ) : (
                  <div className="space-y-4">
                    {filteredActivePhysicianShares.map((share) => {
                      const physician = physicians.find(p => p.user_id === share.physician_user_id);
                      const familyMemberId = getRecordFamilyMemberId(share.record_id);
                      const familyMember = familyMemberId ? familyMembers.find(m => m.id === familyMemberId) : null;
                      return (
                        <div
                          key={share.id}
                          className="flex items-center gap-4 p-4 rounded-lg border bg-muted/30"
                        >
                          <div className="p-2 rounded-lg bg-primary/10">
                            <Stethoscope className="w-5 h-5 text-primary" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium truncate">
                              Dr. {physician?.full_name || 'Unknown Physician'}
                            </p>
                            <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                              <span>{physician?.designation}</span>
                              <span>•</span>
                              <span>{share.medical_records?.title || 'All Records'}</span>
                              {familyMember && (
                                <>
                                  <span>•</span>
                                  <span className="flex items-center gap-1">
                                    <Users className="w-3 h-3" />
                                    {familyMember.full_name}
                                  </span>
                                </>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <Badge variant="outline" className="bg-success/10 text-success border-success/20">
                              Active
                            </Badge>
                            <div className="flex items-center gap-1 text-xs text-muted-foreground">
                              <Clock className="w-3 h-3" />
                              {new Date(share.shared_at).toLocaleDateString()}
                            </div>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleRevokePhysicianAccess(share.id)}
                              className="text-destructive hover:text-destructive"
                            >
                              <XCircle className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Revoked Physician Access */}
            {filteredRevokedPhysicianShares.length > 0 && (
              <Card className="hospi-card">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-muted">
                      <XCircle className="w-5 h-5 text-muted-foreground" />
                    </div>
                    <div>
                      <CardTitle>Revoked Physician Access</CardTitle>
                      <CardDescription>Previously granted physician access</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {filteredRevokedPhysicianShares.slice(0, 5).map((share) => {
                      const physician = physicians.find(p => p.user_id === share.physician_user_id);
                      const familyMemberId = getRecordFamilyMemberId(share.record_id);
                      const familyMember = familyMemberId ? familyMembers.find(m => m.id === familyMemberId) : null;
                      return (
                        <div
                          key={share.id}
                          className="flex items-center gap-4 p-4 rounded-lg bg-muted/30 opacity-60"
                        >
                          <div className="p-2 rounded-lg bg-muted">
                            <Stethoscope className="w-5 h-5 text-muted-foreground" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium truncate">
                              Dr. {physician?.full_name || 'Unknown Physician'}
                            </p>
                            <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                              <span>{share.medical_records?.title || 'All Records'}</span>
                              {familyMember && (
                                <>
                                  <span>•</span>
                                  <span className="flex items-center gap-1">
                                    <Users className="w-3 h-3" />
                                    {familyMember.full_name}
                                  </span>
                                </>
                              )}
                              <span>•</span>
                              <span>Revoked</span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>

        {/* Security notice */}
        <Card className="hospi-gradient text-white">
          <CardContent className="flex items-center gap-4 py-6">
            <div className="p-3 rounded-full bg-white/20">
              <Shield className="w-8 h-8" />
            </div>
            <div>
              <h3 className="font-display font-semibold text-lg">
                All access is logged
              </h3>
              <p className="text-white/80 text-sm">
                Every access to your records is recorded on the blockchain for
                complete transparency
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
