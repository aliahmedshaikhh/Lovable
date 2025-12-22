import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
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
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import {
  FileText,
  Upload,
  Plus,
  Search,
  Filter,
  Clock,
  Activity,
  Trash2,
  Eye,
  Loader2,
  Sparkles,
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

const recordTypeLabels: Record<RecordType, string> = {
  lab: 'Lab Results',
  imaging: 'Imaging',
  prescription: 'Prescription',
  notes: 'Clinical Notes',
  other: 'Other',
};

export default function Records() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [records, setRecords] = useState<MedicalRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [generatingSummary, setGeneratingSummary] = useState<string | null>(null);

  // Upload form state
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

  const fetchRecords = useCallback(async () => {
    if (!user) return;

    try {
      let query = supabase
        .from('medical_records')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (filterType !== 'all') {
        query = query.eq('record_type', filterType as RecordType);
      }

      if (searchQuery) {
        query = query.or(`title.ilike.%${searchQuery}%,description.ilike.%${searchQuery}%`);
      }

      const { data, error } = await query;

      if (error) throw error;
      setRecords(data || []);
    } catch (error) {
      console.error('Error fetching records:', error);
      toast.error('Failed to load records');
    } finally {
      setLoading(false);
    }
  }, [user, filterType, searchQuery]);

  useEffect(() => {
    if (user) {
      fetchRecords();
    }
  }, [user, fetchRecords]);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setUploading(true);

    try {
      let fileUrl = null;
      let fileName = null;

      // Upload file if provided
      if (uploadForm.file) {
        const fileExt = uploadForm.file.name.split('.').pop();
        const filePath = `${user.id}/${Date.now()}.${fileExt}`;

        const { error: uploadError } = await supabase.storage
          .from('medical-records')
          .upload(filePath, uploadForm.file);

        if (uploadError) throw uploadError;

        const { data: urlData } = supabase.storage
          .from('medical-records')
          .getPublicUrl(filePath);

        fileUrl = urlData.publicUrl;
        fileName = uploadForm.file.name;
      }

      // Insert record
      const { error: insertError } = await supabase.from('medical_records').insert({
        user_id: user.id,
        title: uploadForm.title,
        record_type: uploadForm.record_type,
        description: uploadForm.description || null,
        file_url: fileUrl,
        file_name: fileName,
      });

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
    } catch (error: any) {
      console.error('Upload error:', error);
      toast.error(error.message || 'Failed to upload record');
    } finally {
      setUploading(false);
    }
  };

  const handleGenerateSummary = async (recordId: string, description: string) => {
    setGeneratingSummary(recordId);

    try {
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/summarize-record`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
          },
          body: JSON.stringify({ recordId, content: description }),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to generate summary');
      }

      const { summary } = await response.json();

      // Update the record with the summary
      await supabase
        .from('medical_records')
        .update({ ai_summary: summary })
        .eq('id', recordId);

      toast.success('AI summary generated!');
      fetchRecords();
    } catch (error: any) {
      console.error('Summary error:', error);
      toast.error(error.message || 'Failed to generate summary');
    } finally {
      setGeneratingSummary(null);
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

  if (authLoading) {
    return (
      <DashboardLayout>
        <div className="space-y-6">
          <Skeleton className="h-10 w-64" />
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Skeleton key={i} className="h-48" />
            ))}
          </div>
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
            <h1 className="text-3xl font-display font-bold text-foreground">Medical Records</h1>
            <p className="text-muted-foreground mt-1">
              Manage and organize your health documents
            </p>
          </div>

          <Dialog open={isUploadOpen} onOpenChange={setIsUploadOpen}>
            <DialogTrigger asChild>
              <Button className="hospi-gradient">
                <Plus className="w-4 h-4 mr-2" />
                Upload Record
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Upload Medical Record</DialogTitle>
                <DialogDescription>
                  Add a new medical document to your secure health records
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleUpload} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="title">Title *</Label>
                  <Input
                    id="title"
                    placeholder="e.g., Blood Test Results - Dec 2024"
                    value={uploadForm.title}
                    onChange={(e) =>
                      setUploadForm({ ...uploadForm, title: e.target.value })
                    }
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="type">Record Type</Label>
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
                          {label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    placeholder="Add any notes or details about this record..."
                    value={uploadForm.description}
                    onChange={(e) =>
                      setUploadForm({ ...uploadForm, description: e.target.value })
                    }
                    rows={3}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="file">Attach File (Optional)</Label>
                  <Input
                    id="file"
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png,.csv,.json"
                    onChange={(e) =>
                      setUploadForm({
                        ...uploadForm,
                        file: e.target.files?.[0] || null,
                      })
                    }
                  />
                  <p className="text-xs text-muted-foreground">
                    Supported: PDF, JPG, PNG, CSV, JSON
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
                  <Button type="submit" className="hospi-gradient" disabled={uploading}>
                    {uploading ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Uploading...
                      </>
                    ) : (
                      <>
                        <Upload className="w-4 h-4 mr-2" />
                        Upload
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Search and filters */}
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

        {/* Records grid */}
        {loading ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Skeleton key={i} className="h-48" />
            ))}
          </div>
        ) : records.length === 0 ? (
          <Card className="hospi-card">
            <CardContent className="flex flex-col items-center justify-center py-16">
              <FileText className="w-16 h-16 text-muted-foreground mb-4" />
              <h3 className="text-xl font-semibold mb-2">No records found</h3>
              <p className="text-muted-foreground text-center mb-6">
                {searchQuery || filterType !== 'all'
                  ? 'Try adjusting your search or filters'
                  : 'Upload your first medical record to get started'}
              </p>
              {!searchQuery && filterType === 'all' && (
                <Button onClick={() => setIsUploadOpen(true)} className="hospi-gradient">
                  <Upload className="w-4 h-4 mr-2" />
                  Upload Record
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {records.map((record) => (
              <Card key={record.id} className="hospi-card group">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-primary/10">
                        <FileText className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <CardTitle className="text-base line-clamp-1">
                          {record.title}
                        </CardTitle>
                        <span className="text-xs text-muted-foreground capitalize">
                          {recordTypeLabels[record.record_type]}
                        </span>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {record.description && (
                    <p className="text-sm text-muted-foreground line-clamp-2">
                      {record.description}
                    </p>
                  )}

                  {record.ai_summary && (
                    <div className="p-3 rounded-lg bg-secondary/10 border border-secondary/20">
                      <div className="flex items-center gap-2 mb-2">
                        <Activity className="w-4 h-4 text-secondary" />
                        <span className="text-xs font-medium text-secondary">AI Summary</span>
                      </div>
                      <p className="text-xs text-muted-foreground line-clamp-3">
                        {record.ai_summary}
                      </p>
                    </div>
                  )}

                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Clock className="w-3 h-3" />
                    {new Date(record.created_at).toLocaleDateString()}
                  </div>

                  <div className="flex items-center gap-2 pt-2 border-t">
                    {record.file_url && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => window.open(record.file_url!, '_blank')}
                      >
                        <Eye className="w-4 h-4 mr-1" />
                        View
                      </Button>
                    )}

                    {!record.ai_summary && record.description && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                          handleGenerateSummary(record.id, record.description!)
                        }
                        disabled={generatingSummary === record.id}
                      >
                        {generatingSummary === record.id ? (
                          <Loader2 className="w-4 h-4 mr-1 animate-spin" />
                        ) : (
                          <Sparkles className="w-4 h-4 mr-1" />
                        )}
                        Summarize
                      </Button>
                    )}

                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-destructive hover:text-destructive ml-auto"
                      onClick={() => handleDelete(record.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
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