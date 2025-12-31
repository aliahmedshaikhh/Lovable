import { useEffect, useState, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import {
  ArrowLeft,
  FileText,
  Download,
  Trash2,
  Loader2,
  Pill,
  Stethoscope as StethoscopeIcon,
  HeartPulse,
  FlaskConical,
  Brain,
  Calendar,
  User,
  ExternalLink,
  MessageSquare,
  Clock,
  Share2,
  Search,
  Check,
} from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

type RecordType = 'lab' | 'imaging' | 'prescription' | 'notes' | 'other';

interface ExtractedMedicalData {
  diagnoses?: string[];
  medications?: Array<{
    name: string;
    dosage?: string;
    frequency?: string;
  }>;
  vitals?: {
    bloodPressure?: string;
    heartRate?: string;
    temperature?: string;
    weight?: string;
    height?: string;
    oxygenSaturation?: string;
    respiratoryRate?: string;
  };
  labResults?: Array<{
    test: string;
    value: string;
    unit?: string;
    normalRange?: string;
    status?: 'normal' | 'high' | 'low' | 'abnormal';
  }>;
  doctorName?: string;
  patientName?: string;
  date?: string;
  summary?: string;
}

interface MedicalRecord {
  id: string;
  title: string;
  record_type: RecordType;
  description: string | null;
  file_url: string | null;
  file_name: string | null;
  ai_summary: string | null;
  tags: string[] | null;
  created_at: string;
  metadata: ExtractedMedicalData | null;
}

interface PhysicianComment {
  id: string;
  record_id: string;
  user_id: string;
  doctor_name: string;
  comment: string;
  status: string;
  created_at: string;
  updated_at: string;
}

const commentStatusLabels: Record<string, string> = {
  pending: 'Pending Review',
  reviewed: 'Reviewed',
  action_required: 'Action Required',
  resolved: 'Resolved',
};

const commentStatusColors: Record<string, string> = {
  pending: 'bg-yellow-500/10 text-yellow-600 border-yellow-500/20',
  reviewed: 'bg-blue-500/10 text-blue-600 border-blue-500/20',
  action_required: 'bg-red-500/10 text-red-600 border-red-500/20',
  resolved: 'bg-green-500/10 text-green-600 border-green-500/20',
};

const recordTypeLabels: Record<RecordType, string> = {
  lab: 'Lab Results',
  imaging: 'Imaging',
  prescription: 'Prescription',
  notes: 'Clinical Notes',
  other: 'Other',
};

const recordTypeColors: Record<RecordType, string> = {
  lab: 'bg-green-500/10 text-green-600 border-green-500/20',
  imaging: 'bg-blue-500/10 text-blue-600 border-blue-500/20',
  prescription: 'bg-purple-500/10 text-purple-600 border-purple-500/20',
  notes: 'bg-yellow-500/10 text-yellow-600 border-yellow-500/20',
  other: 'bg-muted text-muted-foreground',
};

export default function RecordDetail() {
  const { id } = useParams<{ id: string }>();
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [record, setRecord] = useState<MedicalRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  
  // Physician comments state
  const [comments, setComments] = useState<PhysicianComment[]>([]);
  const [commentsLoading, setCommentsLoading] = useState(true);
  
  // Physician sharing state
  const [physicians, setPhysicians] = useState<{ id: string; user_id: string; full_name: string; email: string; designation: string }[]>([]);
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [physicianSearchTerm, setPhysicianSearchTerm] = useState('');
  const [selectedPhysician, setSelectedPhysician] = useState<{ id: string; user_id: string; full_name: string; email: string; designation: string } | null>(null);
  const [sharing, setSharing] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth');
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    const fetchRecord = async () => {
      if (!user || !id) return;

      try {
        const { data, error } = await supabase
          .from('medical_records')
          .select('*')
          .eq('id', id)
          .eq('user_id', user.id)
          .maybeSingle();

        if (error) throw error;

        if (!data) {
          toast.error('Record not found');
          navigate('/dashboard/records');
          return;
        }

        setRecord(data as MedicalRecord);
      } catch (error) {
        console.error('Error fetching record:', error);
        toast.error('Failed to load record');
        navigate('/dashboard/records');
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchRecord();
    }
  }, [user, id, navigate]);

  // Fetch physician comments
  const fetchComments = useCallback(async () => {
    if (!id) return;
    
    try {
      const { data, error } = await supabase
        .from('physician_comments')
        .select('*')
        .eq('record_id', id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setComments(data || []);
    } catch (error) {
      console.error('Error fetching comments:', error);
    } finally {
      setCommentsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (record) {
      fetchComments();
      fetchPhysicians();
    }
  }, [record, fetchComments]);

  // Fetch approved physicians
  const fetchPhysicians = async () => {
    try {
      const { data, error } = await supabase
        .from('physician_profiles')
        .select('id, user_id, full_name, email, designation')
        .eq('verification_status', 'approved');

      if (error) throw error;
      setPhysicians(data || []);
    } catch (error) {
      console.error('Error fetching physicians:', error);
    }
  };

  const handleShareWithPhysician = async () => {
    if (!user || !selectedPhysician || !id) return;

    setSharing(true);
    try {
      const { error } = await supabase.from('patient_physician_shares').insert({
        patient_user_id: user.id,
        physician_user_id: selectedPhysician.user_id,
        record_id: id,
        status: 'active',
      });

      if (error) throw error;

      toast.success(`Record shared with Dr. ${selectedPhysician.full_name}`);
      setIsShareOpen(false);
      setSelectedPhysician(null);
      setPhysicianSearchTerm('');
    } catch (error: any) {
      console.error('Share error:', error);
      toast.error(error.message || 'Failed to share with physician');
    } finally {
      setSharing(false);
    }
  };

  const filteredPhysicians = physicians.filter((p) =>
    p.full_name.toLowerCase().includes(physicianSearchTerm.toLowerCase()) ||
    p.designation.toLowerCase().includes(physicianSearchTerm.toLowerCase()) ||
    p.email.toLowerCase().includes(physicianSearchTerm.toLowerCase())
  );

  const isImageFile = (fileName: string | null) => {
    if (!fileName) return false;
    const ext = fileName.toLowerCase().split('.').pop();
    return ['jpg', 'jpeg', 'png', 'webp', 'gif', 'bmp'].includes(ext || '');
  };

  const isPdfFile = (fileName: string | null) => {
    if (!fileName) return false;
    return fileName.toLowerCase().endsWith('.pdf');
  };

  const handleDelete = async () => {
    if (!record || !confirm('Are you sure you want to delete this record?')) return;

    setDeleting(true);
    try {
      const { error } = await supabase.from('medical_records').delete().eq('id', record.id);

      if (error) throw error;

      toast.success('Record deleted');
      navigate('/dashboard/records');
    } catch (error: any) {
      toast.error(error.message || 'Failed to delete record');
      setDeleting(false);
    }
  };

  const getStatusColor = (status?: string) => {
    switch (status) {
      case 'normal':
        return 'bg-green-500/10 text-green-600 border-green-500/20';
      case 'high':
        return 'bg-red-500/10 text-red-600 border-red-500/20';
      case 'low':
        return 'bg-yellow-500/10 text-yellow-600 border-yellow-500/20';
      case 'abnormal':
        return 'bg-orange-500/10 text-orange-600 border-orange-500/20';
      default:
        return 'bg-muted text-muted-foreground';
    }
  };

  if (authLoading || loading) {
    return (
      <DashboardLayout>
        <div className="space-y-6">
          <Skeleton className="h-10 w-32" />
          <Skeleton className="h-64 w-full" />
          <Skeleton className="h-48 w-full" />
        </div>
      </DashboardLayout>
    );
  }

  if (!record) {
    return null;
  }

  const metadata = record.metadata;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <Button variant="ghost" onClick={() => navigate('/dashboard/records')}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Records
          </Button>
          <div className="flex gap-2">
            <Dialog open={isShareOpen} onOpenChange={setIsShareOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" className="hospi-gradient text-white border-0">
                  <Share2 className="mr-2 h-4 w-4" />
                  Share with Physician
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-lg">
                <DialogHeader>
                  <DialogTitle>Share with Physician</DialogTitle>
                  <DialogDescription>
                    Grant a verified physician access to this record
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
                            <StethoscopeIcon className="w-5 h-5 text-primary" />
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

                  <div className="flex justify-end gap-3 pt-4">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        setIsShareOpen(false);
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
                          <StethoscopeIcon className="w-4 h-4 mr-2" />
                          Share Access
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
            {record.file_url && (
              <Button variant="outline" asChild>
                <a href={record.file_url} target="_blank" rel="noopener noreferrer">
                  <Download className="mr-2 h-4 w-4" />
                  Download
                </a>
              </Button>
            )}
            <Button variant="destructive" onClick={handleDelete} disabled={deleting}>
              {deleting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Trash2 className="mr-2 h-4 w-4" />}
              Delete
            </Button>
          </div>
        </div>

        {/* Main Info Card */}
        <Card>
          <CardHeader>
            <div className="flex items-start justify-between">
              <div className="space-y-2">
                <CardTitle className="text-2xl">{record.title}</CardTitle>
                <div className="flex items-center gap-3">
                  <Badge variant="outline" className={recordTypeColors[record.record_type]}>
                    {recordTypeLabels[record.record_type]}
                  </Badge>
                  <div className="flex items-center text-sm text-muted-foreground">
                    <Calendar className="mr-1.5 h-4 w-4" />
                    {new Date(record.created_at).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </div>
                </div>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {record.description && (
              <div>
                <h4 className="text-sm font-medium text-muted-foreground mb-1">Description</h4>
                <p className="text-foreground">{record.description}</p>
              </div>
            )}

            {record.tags && record.tags.length > 0 && (
              <div>
                <h4 className="text-sm font-medium text-muted-foreground mb-2">Tags</h4>
                <div className="flex flex-wrap gap-1.5">
                  {record.tags.map((tag, i) => (
                    <Badge key={i} variant="secondary">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* File Preview */}
        {record.file_url && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Attached File
              </CardTitle>
            </CardHeader>
            <CardContent>
              {isImageFile(record.file_name) ? (
                <div className="relative rounded-lg overflow-hidden border bg-muted">
                  <img
                    src={record.file_url}
                    alt={record.title}
                    className="w-full max-h-[600px] object-contain"
                  />
                </div>
              ) : isPdfFile(record.file_name) ? (
                <div className="rounded-lg overflow-hidden border">
                  <iframe
                    src={record.file_url}
                    className="w-full h-[600px]"
                    title={record.title}
                  />
                </div>
              ) : (
                <div className="flex items-center justify-between p-4 rounded-lg border bg-muted/50">
                  <div className="flex items-center gap-3">
                    <FileText className="h-8 w-8 text-muted-foreground" />
                    <div>
                      <p className="font-medium">{record.file_name}</p>
                      <p className="text-sm text-muted-foreground">Click to open file</p>
                    </div>
                  </div>
                  <Button variant="outline" asChild>
                    <a href={record.file_url} target="_blank" rel="noopener noreferrer">
                      <ExternalLink className="mr-2 h-4 w-4" />
                      Open
                    </a>
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* AI Summary */}
        {(record.ai_summary || metadata?.summary) && (
          <Card className="border-primary/20 bg-primary/5">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-primary">
                <Brain className="h-5 w-5" />
                AI Analysis Summary
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-foreground">{metadata?.summary || record.ai_summary}</p>
            </CardContent>
          </Card>
        )}

        {/* Extracted Medical Data */}
        {metadata && (
          <div className="grid gap-6 md:grid-cols-2">
            {/* Doctor & Patient Info */}
            {(metadata.doctorName || metadata.patientName || metadata.date) && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <User className="h-5 w-5" />
                    Record Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {metadata.doctorName && (
                    <div>
                      <span className="text-sm text-muted-foreground">Doctor:</span>
                      <p className="font-medium">{metadata.doctorName}</p>
                    </div>
                  )}
                  {metadata.patientName && (
                    <div>
                      <span className="text-sm text-muted-foreground">Patient:</span>
                      <p className="font-medium">{metadata.patientName}</p>
                    </div>
                  )}
                  {metadata.date && (
                    <div>
                      <span className="text-sm text-muted-foreground">Date:</span>
                      <p className="font-medium">{metadata.date}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Diagnoses */}
            {metadata.diagnoses && metadata.diagnoses.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <StethoscopeIcon className="h-5 w-5 text-purple-500" />
                    Diagnoses
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {metadata.diagnoses.map((diagnosis, i) => (
                      <Badge key={i} variant="outline" className="bg-purple-500/10 text-purple-600 border-purple-500/20">
                        {diagnosis}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Medications */}
            {metadata.medications && metadata.medications.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Pill className="h-5 w-5 text-blue-500" />
                    Medications
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {metadata.medications.map((med, i) => (
                      <div key={i} className="p-3 rounded-lg bg-muted/50">
                        <p className="font-medium">{med.name}</p>
                        <div className="flex gap-4 text-sm text-muted-foreground mt-1">
                          {med.dosage && <span>Dosage: {med.dosage}</span>}
                          {med.frequency && <span>Frequency: {med.frequency}</span>}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Vitals */}
            {metadata.vitals && Object.values(metadata.vitals).some((v) => v) && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <HeartPulse className="h-5 w-5 text-red-500" />
                    Vital Signs
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-4">
                    {metadata.vitals.bloodPressure && (
                      <div className="p-3 rounded-lg bg-muted/50">
                        <p className="text-sm text-muted-foreground">Blood Pressure</p>
                        <p className="font-medium text-lg">{metadata.vitals.bloodPressure}</p>
                      </div>
                    )}
                    {metadata.vitals.heartRate && (
                      <div className="p-3 rounded-lg bg-muted/50">
                        <p className="text-sm text-muted-foreground">Heart Rate</p>
                        <p className="font-medium text-lg">{metadata.vitals.heartRate}</p>
                      </div>
                    )}
                    {metadata.vitals.temperature && (
                      <div className="p-3 rounded-lg bg-muted/50">
                        <p className="text-sm text-muted-foreground">Temperature</p>
                        <p className="font-medium text-lg">{metadata.vitals.temperature}</p>
                      </div>
                    )}
                    {metadata.vitals.oxygenSaturation && (
                      <div className="p-3 rounded-lg bg-muted/50">
                        <p className="text-sm text-muted-foreground">Oxygen Saturation</p>
                        <p className="font-medium text-lg">{metadata.vitals.oxygenSaturation}</p>
                      </div>
                    )}
                    {metadata.vitals.weight && (
                      <div className="p-3 rounded-lg bg-muted/50">
                        <p className="text-sm text-muted-foreground">Weight</p>
                        <p className="font-medium text-lg">{metadata.vitals.weight}</p>
                      </div>
                    )}
                    {metadata.vitals.height && (
                      <div className="p-3 rounded-lg bg-muted/50">
                        <p className="text-sm text-muted-foreground">Height</p>
                        <p className="font-medium text-lg">{metadata.vitals.height}</p>
                      </div>
                    )}
                    {metadata.vitals.respiratoryRate && (
                      <div className="p-3 rounded-lg bg-muted/50">
                        <p className="text-sm text-muted-foreground">Respiratory Rate</p>
                        <p className="font-medium text-lg">{metadata.vitals.respiratoryRate}</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Lab Results */}
            {metadata.labResults && metadata.labResults.length > 0 && (
              <Card className="md:col-span-2">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FlaskConical className="h-5 w-5 text-green-500" />
                    Lab Results
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b">
                          <th className="text-left py-2 px-3 text-sm font-medium text-muted-foreground">Test</th>
                          <th className="text-left py-2 px-3 text-sm font-medium text-muted-foreground">Value</th>
                          <th className="text-left py-2 px-3 text-sm font-medium text-muted-foreground">Normal Range</th>
                          <th className="text-left py-2 px-3 text-sm font-medium text-muted-foreground">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {metadata.labResults.map((lab, i) => (
                          <tr key={i} className="border-b last:border-0">
                            <td className="py-2 px-3 text-sm font-medium">{lab.test}</td>
                            <td className="py-2 px-3 text-sm">
                              {lab.value}
                              {lab.unit && <span className="text-muted-foreground ml-1 text-xs">{lab.unit}</span>}
                            </td>
                            <td className="py-2 px-3 text-sm text-muted-foreground">{lab.normalRange || '—'}</td>
                            <td className="py-2 px-3">
                              {lab.status && (
                                <Badge variant="outline" className={`text-xs ${getStatusColor(lab.status)}`}>
                                  {lab.status.charAt(0).toUpperCase() + lab.status.slice(1)}
                                </Badge>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        )}

        {/* Physician Comments Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MessageSquare className="h-5 w-5 text-primary" />
              Physician Comments
            </CardTitle>
          </CardHeader>
          <CardContent>
            {commentsLoading ? (
              <div className="space-y-3">
                <Skeleton className="h-20 w-full" />
                <Skeleton className="h-20 w-full" />
              </div>
            ) : comments.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <MessageSquare className="h-10 w-10 mx-auto mb-3 opacity-50" />
                <p>No physician comments yet.</p>
                <p className="text-sm">Share this record with a physician to receive professional feedback.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {comments.map((comment) => (
                  <div
                    key={comment.id}
                    className="p-4 rounded-lg border bg-muted/30 space-y-3"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-full bg-primary/10">
                          <User className="h-4 w-4 text-primary" />
                        </div>
                        <div>
                          <p className="font-medium">{comment.doctor_name}</p>
                          <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            <Clock className="h-3 w-3" />
                            {new Date(comment.created_at).toLocaleDateString('en-US', {
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </div>
                        </div>
                      </div>
                      <Badge
                        variant="outline"
                        className={commentStatusColors[comment.status] || 'bg-muted text-muted-foreground'}
                      >
                        {commentStatusLabels[comment.status] || comment.status}
                      </Badge>
                    </div>
                    <p className="text-sm text-foreground pl-11">{comment.comment}</p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
