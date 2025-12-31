import { useEffect, useState, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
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
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import {
  ArrowLeft,
  FileText,
  Download,
  Trash2,
  Loader2,
  Pill,
  Stethoscope,
  HeartPulse,
  FlaskConical,
  Brain,
  Calendar,
  User,
  ExternalLink,
  MessageSquare,
  Plus,
  Clock,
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
  const [isAddCommentOpen, setIsAddCommentOpen] = useState(false);
  const [addingComment, setAddingComment] = useState(false);
  const [newComment, setNewComment] = useState({
    doctor_name: '',
    comment: '',
    status: 'pending',
  });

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
    }
  }, [record, fetchComments]);

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !id) return;

    setAddingComment(true);
    try {
      const { error } = await supabase.from('physician_comments').insert({
        record_id: id,
        user_id: user.id,
        doctor_name: newComment.doctor_name,
        comment: newComment.comment,
        status: newComment.status,
      });

      if (error) throw error;

      toast.success('Comment added successfully');
      setIsAddCommentOpen(false);
      setNewComment({ doctor_name: '', comment: '', status: 'pending' });
      fetchComments();
    } catch (error: any) {
      toast.error(error.message || 'Failed to add comment');
    } finally {
      setAddingComment(false);
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    if (!confirm('Are you sure you want to delete this comment?')) return;

    try {
      const { error } = await supabase
        .from('physician_comments')
        .delete()
        .eq('id', commentId);

      if (error) throw error;
      toast.success('Comment deleted');
      fetchComments();
    } catch (error: any) {
      toast.error(error.message || 'Failed to delete comment');
    }
  };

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
                    <Stethoscope className="h-5 w-5 text-purple-500" />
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
                            <td className="py-3 px-3 font-medium">{lab.test}</td>
                            <td className="py-3 px-3">
                              {lab.value}
                              {lab.unit && <span className="text-muted-foreground ml-1">{lab.unit}</span>}
                            </td>
                            <td className="py-3 px-3 text-muted-foreground">{lab.normalRange || '—'}</td>
                            <td className="py-3 px-3">
                              {lab.status && (
                                <Badge variant="outline" className={getStatusColor(lab.status)}>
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
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5 text-primary" />
                Physician Comments
              </CardTitle>
              <Dialog open={isAddCommentOpen} onOpenChange={setIsAddCommentOpen}>
                <DialogTrigger asChild>
                  <Button size="sm">
                    <Plus className="mr-2 h-4 w-4" />
                    Add Comment
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Add Physician Comment</DialogTitle>
                    <DialogDescription>
                      Add a comment or note from a physician regarding this record.
                    </DialogDescription>
                  </DialogHeader>
                  <form onSubmit={handleAddComment} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="doctor_name">Doctor's Name *</Label>
                      <Input
                        id="doctor_name"
                        placeholder="e.g., Dr. John Smith"
                        value={newComment.doctor_name}
                        onChange={(e) =>
                          setNewComment({ ...newComment, doctor_name: e.target.value })
                        }
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="comment">Comment *</Label>
                      <Textarea
                        id="comment"
                        placeholder="Enter the physician's comment or notes..."
                        value={newComment.comment}
                        onChange={(e) =>
                          setNewComment({ ...newComment, comment: e.target.value })
                        }
                        rows={4}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="status">Status</Label>
                      <Select
                        value={newComment.status}
                        onValueChange={(value) =>
                          setNewComment({ ...newComment, status: value })
                        }
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {Object.entries(commentStatusLabels).map(([value, label]) => (
                            <SelectItem key={value} value={value}>
                              {label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="flex justify-end gap-3 pt-4">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setIsAddCommentOpen(false)}
                      >
                        Cancel
                      </Button>
                      <Button type="submit" disabled={addingComment}>
                        {addingComment ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Adding...
                          </>
                        ) : (
                          'Add Comment'
                        )}
                      </Button>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>
            </div>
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
                <p className="text-sm">Add comments to track physician feedback on this record.</p>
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
                      <div className="flex items-center gap-2">
                        <Badge
                          variant="outline"
                          className={commentStatusColors[comment.status] || 'bg-muted text-muted-foreground'}
                        >
                          {commentStatusLabels[comment.status] || comment.status}
                        </Badge>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-destructive hover:text-destructive h-8 w-8 p-0"
                          onClick={() => handleDeleteComment(comment.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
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
