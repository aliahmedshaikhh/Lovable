import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import PhysicianLayout from '@/components/physician/PhysicianLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';
import {
  ArrowLeft,
  FileText,
  Calendar,
  Sparkles,
  MessageSquare,
  Send,
  Loader2,
  Stethoscope,
  Shield,
  Image as ImageIcon,
  FileIcon,
  Users,
  Heart,
  Droplets,
} from 'lucide-react';
import { format } from 'date-fns';

interface MedicalRecord {
  id: string;
  title: string;
  description: string | null;
  record_type: string;
  file_name: string | null;
  file_url: string | null;
  ai_summary: string | null;
  created_at: string;
  user_id: string;
  family_member_id: string | null;
}

interface FamilyMember {
  id: string;
  full_name: string;
  relationship: string;
  date_of_birth: string | null;
  gender: string | null;
  blood_type: string | null;
  allergies: string[] | null;
}

interface PhysicianComment {
  id: string;
  doctor_name: string;
  physician_designation: string | null;
  comment: string;
  created_at: string;
  is_professional_comment: boolean;
}

interface PhysicianProfile {
  full_name: string;
  designation: string;
}

const recordTypeLabels: Record<string, string> = {
  lab_result: 'Lab Result',
  prescription: 'Prescription',
  imaging: 'Imaging',
  clinical_note: 'Clinical Note',
  vaccination: 'Vaccination',
  discharge_summary: 'Discharge Summary',
  other: 'Other',
};

export default function PhysicianRecordView() {
  const { recordId } = useParams<{ recordId: string }>();
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [record, setRecord] = useState<MedicalRecord | null>(null);
  const [familyMember, setFamilyMember] = useState<FamilyMember | null>(null);
  const [comments, setComments] = useState<PhysicianComment[]>([]);
  const [profile, setProfile] = useState<PhysicianProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [newComment, setNewComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/physician/auth');
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (user && recordId) {
      fetchData();
    }
  }, [user, recordId]);

  const fetchData = async () => {
    try {
      // Verify access
      const { data: share } = await supabase
        .from('patient_physician_shares')
        .select('id')
        .eq('physician_user_id', user!.id)
        .eq('record_id', recordId)
        .eq('status', 'active')
        .maybeSingle();

      if (!share) {
        toast.error('Access denied to this record');
        navigate('/physician/dashboard');
        return;
      }

      // Fetch record
      const { data: recordData, error: recordError } = await supabase
        .from('medical_records')
        .select('*')
        .eq('id', recordId)
        .single();

      if (recordError) throw recordError;
      setRecord(recordData as MedicalRecord);

      // Fetch family member details if this is a family record
      if (recordData.family_member_id) {
        const { data: familyData } = await supabase
          .from('family_members')
          .select('id, full_name, relationship, date_of_birth, gender, blood_type, allergies')
          .eq('id', recordData.family_member_id)
          .single();

        setFamilyMember(familyData);
      }

      // Fetch comments
      const { data: commentsData } = await supabase
        .from('physician_comments')
        .select('*')
        .eq('record_id', recordId)
        .order('created_at', { ascending: true });

      setComments(commentsData || []);

      // Fetch physician profile
      const { data: profileData } = await supabase
        .from('physician_profiles')
        .select('full_name, designation')
        .eq('user_id', user!.id)
        .single();

      setProfile(profileData);

      // Log access
      await supabase.from('physician_audit_logs').insert({
        physician_user_id: user!.id,
        action: 'record_viewed',
        target_type: 'medical_record',
        target_id: recordId,
        details: { record_title: recordData.title },
      });
    } catch (error) {
      console.error('Error fetching record:', error);
      toast.error('Failed to load record');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitComment = async () => {
    if (!newComment.trim() || !profile || !record) return;

    setSubmitting(true);
    try {
      const { error } = await supabase.from('physician_comments').insert({
        record_id: record.id,
        user_id: user!.id,
        doctor_name: profile.full_name,
        physician_designation: profile.designation,
        comment: newComment.trim(),
        status: 'reviewed',
        is_professional_comment: true,
      });

      if (error) throw error;

      // Log comment creation
      await supabase.from('physician_audit_logs').insert({
        physician_user_id: user!.id,
        action: 'comment_added',
        target_type: 'medical_record',
        target_id: record.id,
        details: { comment_preview: newComment.substring(0, 100) },
      });

      toast.success('Professional comment added');
      setNewComment('');
      
      // Refresh comments
      const { data: commentsData } = await supabase
        .from('physician_comments')
        .select('*')
        .eq('record_id', recordId)
        .order('created_at', { ascending: true });

      setComments(commentsData || []);
    } catch (error: any) {
      console.error('Error adding comment:', error);
      toast.error(error.message || 'Failed to add comment');
    } finally {
      setSubmitting(false);
    }
  };

  const isImageFile = (fileName: string | null) => {
    if (!fileName) return false;
    return /\.(jpg|jpeg|png|gif|webp)$/i.test(fileName);
  };

  if (authLoading || loading) {
    return (
      <PhysicianLayout>
        <div className="space-y-6">
          <Skeleton className="h-10 w-64" />
          <Skeleton className="h-96" />
        </div>
      </PhysicianLayout>
    );
  }

  if (!record) {
    return (
      <PhysicianLayout>
        <div className="text-center py-12">
          <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="font-semibold text-lg mb-2">Record not found</h3>
          <Button onClick={() => navigate(-1)}>Go Back</Button>
        </div>
      </PhysicianLayout>
    );
  }

  return (
    <PhysicianLayout>
      <div className="space-y-6 animate-fade-in">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-display font-bold">{record.title}</h1>
            <div className="flex items-center gap-2 text-muted-foreground">
              <Badge variant="secondary">
                {recordTypeLabels[record.record_type] || record.record_type}
              </Badge>
              <span>•</span>
              <Calendar className="w-4 h-4" />
              <span>{format(new Date(record.created_at), 'MMM d, yyyy')}</span>
            </div>
          </div>
        </div>

        {/* Family Member Info */}
        {familyMember && (
          <Card className="hospi-card border-blue-200 dark:border-blue-800">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <Users className="w-5 h-5 text-blue-500" />
                Family Member Record
              </CardTitle>
              <CardDescription>
                This record belongs to a family member of the patient
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Name</p>
                  <p className="font-medium">{familyMember.full_name}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Relationship</p>
                  <p className="font-medium">{familyMember.relationship}</p>
                </div>
                {familyMember.date_of_birth && (
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      Date of Birth
                    </p>
                    <p className="font-medium">
                      {format(new Date(familyMember.date_of_birth), 'MMM d, yyyy')}
                    </p>
                  </div>
                )}
                {familyMember.gender && (
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">Gender</p>
                    <p className="font-medium capitalize">{familyMember.gender}</p>
                  </div>
                )}
                {familyMember.blood_type && (
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                      <Droplets className="w-3 h-3" />
                      Blood Type
                    </p>
                    <p className="font-medium">{familyMember.blood_type}</p>
                  </div>
                )}
                {familyMember.allergies && familyMember.allergies.length > 0 && (
                  <div className="space-y-1 sm:col-span-2">
                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                      <Heart className="w-3 h-3" />
                      Allergies
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {familyMember.allergies.map((allergy, i) => (
                        <Badge
                          key={i}
                          variant="outline"
                          className="text-xs bg-destructive/10 text-destructive border-destructive/20"
                        >
                          {allergy}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {record.description && (
          <Card className="hospi-card">
            <CardContent className="pt-4">
              <p className="text-muted-foreground">{record.description}</p>
            </CardContent>
          </Card>
        )}

        {/* File Preview */}
        {record.file_url && (
          <Card className="hospi-card">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                {isImageFile(record.file_name) ? (
                  <ImageIcon className="w-5 h-5" />
                ) : (
                  <FileIcon className="w-5 h-5" />
                )}
                Attached File
              </CardTitle>
            </CardHeader>
            <CardContent>
              {isImageFile(record.file_name) ? (
                <img
                  src={record.file_url}
                  alt={record.title}
                  className="max-w-full h-auto rounded-lg border"
                />
              ) : (
                <div className="p-4 bg-muted rounded-lg flex items-center gap-3">
                  <FileIcon className="w-8 h-8 text-muted-foreground" />
                  <div>
                    <p className="font-medium">{record.file_name}</p>
                    <a
                      href={record.file_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-primary hover:underline"
                    >
                      View file
                    </a>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* AI Summary */}
        {record.ai_summary && (
          <Card className="hospi-card border-purple-200 dark:border-purple-800">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-purple-500" />
                AI-Generated Summary
              </CardTitle>
              <CardDescription>
                This summary was generated by AI and should be reviewed by a medical professional
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm whitespace-pre-wrap">{record.ai_summary}</p>
            </CardContent>
          </Card>
        )}

        {/* Comments Section */}
        <Card className="hospi-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MessageSquare className="w-5 h-5" />
              Professional Comments
            </CardTitle>
            <CardDescription>
              Comments are immutable and legally auditable
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Existing Comments */}
            {comments.length === 0 ? (
              <p className="text-muted-foreground text-center py-4">
                No comments yet. Be the first to add a professional comment.
              </p>
            ) : (
              <div className="space-y-4">
                {comments.map((comment) => (
                  <div
                    key={comment.id}
                    className={`p-4 rounded-lg border ${
                      comment.is_professional_comment
                        ? 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800'
                        : 'bg-muted/50'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center flex-shrink-0">
                        <Stethoscope className="w-5 h-5 text-emerald-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-semibold">{comment.doctor_name}</span>
                          {comment.is_professional_comment && (
                            <Badge className="bg-emerald-600 text-white text-xs">
                              Professional Comment
                            </Badge>
                          )}
                        </div>
                        {comment.physician_designation && (
                          <p className="text-sm text-muted-foreground mb-2">
                            {comment.physician_designation}
                          </p>
                        )}
                        <p className="text-sm mb-2">{comment.comment}</p>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <Calendar className="w-3 h-3" />
                          {format(new Date(comment.created_at), 'MMM d, yyyy h:mm a')}
                          {comment.is_professional_comment && (
                            <>
                              <span>•</span>
                              <Shield className="w-3 h-3" />
                              Immutable
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Add Comment Form */}
            <div className="pt-4 border-t">
              <p className="text-sm font-medium mb-2">Add Professional Comment</p>
              <Textarea
                placeholder="Enter your professional assessment or comment..."
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                rows={4}
                className="mb-3"
              />
              <div className="flex items-center justify-between">
                <p className="text-xs text-muted-foreground">
                  Comments are permanent and cannot be edited or deleted.
                </p>
                <Button
                  onClick={handleSubmitComment}
                  disabled={!newComment.trim() || submitting}
                  className="bg-emerald-600 hover:bg-emerald-700"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4 mr-2" />
                      Submit Comment
                    </>
                  )}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Audit Notice */}
        <div className="p-4 bg-muted/50 rounded-lg text-sm text-muted-foreground flex items-start gap-3">
          <Shield className="w-5 h-5 flex-shrink-0 mt-0.5" />
          <div>
            <strong>Audit Trail:</strong> All views and comments are logged for compliance and legal purposes. 
            Professional comments are immutable and attached with your verified credentials.
          </div>
        </div>
      </div>
    </PhysicianLayout>
  );
}
