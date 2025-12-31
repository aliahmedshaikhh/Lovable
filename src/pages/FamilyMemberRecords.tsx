import { useEffect, useState, useCallback } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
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
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import {
  FileText,
  Upload,
  Plus,
  Search,
  Filter,
  Clock,
  Trash2,
  Eye,
  Loader2,
  Sparkles,
  ArrowLeft,
  User,
} from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

type RecordType = 'lab' | 'imaging' | 'prescription' | 'notes' | 'other';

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
}

interface FamilyMember {
  id: string;
  full_name: string;
  relationship: string;
  date_of_birth: string | null;
  gender: string | null;
  blood_type: string | null;
}

const recordTypeLabels: Record<RecordType, string> = {
  lab: 'Lab Results',
  imaging: 'Imaging',
  prescription: 'Prescription',
  notes: 'Clinical Notes',
  other: 'Other',
};

const recordTypeIcons: Record<RecordType, string> = {
  lab: '🧪',
  imaging: '📷',
  prescription: '💊',
  notes: '📝',
  other: '📄',
};

export default function FamilyMemberRecords() {
  const { memberId } = useParams<{ memberId: string }>();
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [familyMember, setFamilyMember] = useState<FamilyMember | null>(null);
  const [records, setRecords] = useState<MedicalRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [parsingRecord, setParsingRecord] = useState<string | null>(null);

  const [uploadForm, setUploadForm] = useState({
    title: '',
    record_type: 'other' as RecordType,
    description: '',
    file: null as File | null,
  });

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth');
    }
  }, [user, authLoading, navigate]);

  const fetchFamilyMember = async () => {
    if (!user || !memberId) return;

    try {
      const { data, error } = await supabase
        .from('family_members')
        .select('*')
        .eq('id', memberId)
        .eq('user_id', user.id)
        .single();

      if (error) throw error;
      setFamilyMember(data);
    } catch (error) {
      console.error('Error fetching family member:', error);
      toast.error('Family member not found');
      navigate('/dashboard/family');
    }
  };

  const fetchRecords = useCallback(async () => {
    if (!user || !memberId) return;

    try {
      let query = supabase
        .from('medical_records')
        .select('*')
        .eq('user_id', user.id)
        .eq('family_member_id', memberId)
        .order('created_at', { ascending: false });

      if (filterType !== 'all') {
        query = query.eq('record_type', filterType as RecordType);
      }

      if (searchQuery) {
        query = query.or(`title.ilike.%${searchQuery}%,description.ilike.%${searchQuery}%`);
      }

      const { data, error } = await query;

      if (error) throw error;
      setRecords((data || []) as MedicalRecord[]);
    } catch (error) {
      console.error('Error fetching records:', error);
      toast.error('Failed to load records');
    } finally {
      setLoading(false);
    }
  }, [user, memberId, filterType, searchQuery]);

  useEffect(() => {
    if (user && memberId) {
      fetchFamilyMember();
      fetchRecords();
    }
  }, [user, memberId, fetchRecords]);

  const isImageFile = (fileName: string | null) => {
    if (!fileName) return false;
    const ext = fileName.toLowerCase().split('.').pop();
    return ['jpg', 'jpeg', 'png', 'webp', 'gif', 'bmp'].includes(ext || '');
  };

  const isPdfFile = (fileName: string | null) => {
    if (!fileName) return false;
    return fileName.toLowerCase().endsWith('.pdf');
  };

  const parseRecordWithAI = async (recordId: string, filePath: string) => {
    setParsingRecord(recordId);
    
    try {
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/parse-medical-record`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
          },
          body: JSON.stringify({ recordId, filePath }),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to parse record');
      }

      const { extractedData } = await response.json();

      await supabase
        .from('medical_records')
        .update({ 
          metadata: extractedData,
          ai_summary: extractedData.summary || null
        })
        .eq('id', recordId);

      toast.success('AI extracted medical information!');
      fetchRecords();
    } catch (error: any) {
      console.error('Parsing error:', error);
      toast.error(error.message || 'Failed to parse record');
    } finally {
      setParsingRecord(null);
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !memberId) return;

    setUploading(true);

    try {
      let fileUrl = null;
      let fileName = null;
      let storagePath = null;

      if (uploadForm.file) {
        const fileExt = uploadForm.file.name.split('.').pop();
        storagePath = `${user.id}/family/${memberId}/${Date.now()}.${fileExt}`;

        const { error: uploadError } = await supabase.storage
          .from('medical-records')
          .upload(storagePath, uploadForm.file);

        if (uploadError) throw uploadError;

        const { data: urlData } = supabase.storage
          .from('medical-records')
          .getPublicUrl(storagePath);

        fileUrl = urlData.publicUrl;
        fileName = uploadForm.file.name;
      }

      const { data: insertedRecord, error: insertError } = await supabase
        .from('medical_records')
        .insert({
          user_id: user.id,
          family_member_id: memberId,
          title: uploadForm.title,
          record_type: uploadForm.record_type,
          description: uploadForm.description || null,
          file_url: fileUrl,
          file_name: fileName,
        })
        .select()
        .single();

      if (insertError) throw insertError;

      toast.success('Record uploaded successfully!');
      setIsUploadOpen(false);
      setUploadForm({
        title: '',
        record_type: 'other',
        description: '',
        file: null,
      });
      fetchRecords();

      if (storagePath && fileName && (isImageFile(fileName) || isPdfFile(fileName))) {
        toast.info('Analyzing document with AI...', { duration: 2000 });
        setTimeout(() => {
          parseRecordWithAI(insertedRecord.id, storagePath);
        }, 500);
      }
    } catch (error: any) {
      console.error('Upload error:', error);
      toast.error(error.message || 'Failed to upload record');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (recordId: string) => {
    if (!confirm('Are you sure you want to delete this record?')) return;

    try {
      const { error } = await supabase.from('medical_records').delete().eq('id', recordId);

      if (error) throw error;

      toast.success('Record deleted');
      fetchRecords();
    } catch (error: any) {
      toast.error(error.message || 'Failed to delete record');
    }
  };

  if (authLoading || loading) {
    return (
      <DashboardLayout>
        <div className="space-y-6">
          <Skeleton className="h-10 w-48" />
          <div className="grid gap-4">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-32" />
            ))}
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (!familyMember) {
    return (
      <DashboardLayout>
        <div className="text-center py-12">
          <p className="text-muted-foreground">Family member not found</p>
          <Button asChild className="mt-4">
            <Link to="/dashboard/family">Back to Family</Link>
          </Button>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-4">
          <Button
            variant="ghost"
            size="sm"
            className="w-fit"
            asChild
          >
            <Link to="/dashboard/family">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Family
            </Link>
          </Button>

          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                <User className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h1 className="text-2xl font-display font-bold">
                  {familyMember.full_name}'s Records
                </h1>
                <p className="text-muted-foreground">
                  {familyMember.relationship}
                  {familyMember.blood_type && ` • ${familyMember.blood_type}`}
                </p>
              </div>
            </div>

            <Dialog open={isUploadOpen} onOpenChange={setIsUploadOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="w-4 h-4 mr-2" />
                  Add Record
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-lg">
                <DialogHeader>
                  <DialogTitle>Upload Medical Record</DialogTitle>
                  <DialogDescription>
                    Add a new record for {familyMember.full_name}
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleUpload} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="title">Title *</Label>
                    <Input
                      id="title"
                      value={uploadForm.title}
                      onChange={(e) =>
                        setUploadForm({ ...uploadForm, title: e.target.value })
                      }
                      placeholder="e.g., Blood Test Results"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="record_type">Record Type</Label>
                    <Select
                      value={uploadForm.record_type}
                      onValueChange={(value) =>
                        setUploadForm({ ...uploadForm, record_type: value as RecordType })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {Object.entries(recordTypeLabels).map(([value, label]) => (
                          <SelectItem key={value} value={value}>
                            {recordTypeIcons[value as RecordType]} {label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      value={uploadForm.description}
                      onChange={(e) =>
                        setUploadForm({ ...uploadForm, description: e.target.value })
                      }
                      placeholder="Add any notes or details..."
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="file">File (Image or PDF)</Label>
                    <Input
                      id="file"
                      type="file"
                      accept="image/*,.pdf"
                      onChange={(e) =>
                        setUploadForm({
                          ...uploadForm,
                          file: e.target.files?.[0] || null,
                        })
                      }
                    />
                    <p className="text-xs text-muted-foreground">
                      Upload images or PDFs for automatic AI extraction
                    </p>
                  </div>

                  <div className="flex justify-end gap-3 pt-4">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setIsUploadOpen(false)}
                    >
                      Cancel
                    </Button>
                    <Button type="submit" disabled={uploading || !uploadForm.title}>
                      {uploading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                      <Upload className="w-4 h-4 mr-2" />
                      Upload
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search records..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={filterType} onValueChange={setFilterType}>
            <SelectTrigger className="w-full sm:w-48">
              <Filter className="w-4 h-4 mr-2" />
              <SelectValue placeholder="Filter by type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              {Object.entries(recordTypeLabels).map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Records List */}
        {records.length === 0 ? (
          <Card className="p-12 text-center">
            <FileText className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">No records yet</h3>
            <p className="text-muted-foreground mb-4">
              Upload medical records for {familyMember.full_name}
            </p>
            <Button onClick={() => setIsUploadOpen(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Add Record
            </Button>
          </Card>
        ) : (
          <div className="space-y-4">
            {records.map((record) => (
              <Card key={record.id}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3 flex-1">
                      <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center text-lg">
                        {recordTypeIcons[record.record_type]}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-medium">{record.title}</h3>
                          <Badge variant="secondary" className="text-xs">
                            {recordTypeLabels[record.record_type]}
                          </Badge>
                        </div>
                        {record.description && (
                          <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                            {record.description}
                          </p>
                        )}
                        {record.ai_summary && (
                          <div className="mt-2 p-2 rounded bg-primary/5 border border-primary/10">
                            <div className="flex items-center gap-1 text-xs text-primary mb-1">
                              <Sparkles className="w-3 h-3" />
                              AI Summary
                            </div>
                            <p className="text-xs text-muted-foreground line-clamp-2">
                              {record.ai_summary}
                            </p>
                          </div>
                        )}
                        <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
                          <Clock className="w-3 h-3" />
                          {new Date(record.created_at).toLocaleDateString()}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        asChild
                      >
                        <Link to={`/dashboard/records/${record.id}`}>
                          <Eye className="w-4 h-4" />
                        </Link>
                      </Button>
                      {parsingRecord === record.id ? (
                        <Button variant="ghost" size="icon" className="h-8 w-8" disabled>
                          <Loader2 className="w-4 h-4 animate-spin" />
                        </Button>
                      ) : (
                        record.file_url && !record.ai_summary && (
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => {
                              const match = record.file_url?.match(/\/medical-records\/(.+)$/);
                              if (match) {
                                parseRecordWithAI(record.id, match[1]);
                              }
                            }}
                          >
                            <Sparkles className="w-4 h-4" />
                          </Button>
                        )
                      )}
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-destructive hover:text-destructive"
                        onClick={() => handleDelete(record.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
