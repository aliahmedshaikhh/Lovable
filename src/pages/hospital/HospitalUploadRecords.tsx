import { useState } from 'react';
import HospitalLayout from '@/components/hospital/HospitalLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Upload,
  FileText,
  X,
  CheckCircle2,
  AlertCircle,
  Clock,
  Search,
  User,
  Calendar,
  Tag,
  FileUp,
  Sparkles,
  Shield,
  Loader2,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

interface UploadedFile {
  id: string;
  file: File;
  status: 'pending' | 'uploading' | 'processing' | 'complete' | 'error';
  progress: number;
  aiSummary?: string;
}

interface PatientSearchResult {
  id: string;
  name: string;
  email: string;
  dob: string;
  hospiId: string;
}

const recordTypes = [
  { value: 'lab', label: 'Lab Results' },
  { value: 'imaging', label: 'Imaging/Radiology' },
  { value: 'prescription', label: 'Prescription' },
  { value: 'notes', label: 'Clinical Notes' },
  { value: 'discharge', label: 'Discharge Summary' },
  { value: 'surgical', label: 'Surgical Report' },
  { value: 'pathology', label: 'Pathology Report' },
  { value: 'other', label: 'Other' },
];

const departments = [
  'Cardiology',
  'Neurology',
  'Orthopedics',
  'General Medicine',
  'Pediatrics',
  'Oncology',
  'Radiology',
  'Emergency',
  'Surgery',
  'Other',
];

// Mock patient search results
const mockPatients: PatientSearchResult[] = [
  { id: '1', name: 'John Smith', email: 'john.smith@email.com', dob: '1985-03-15', hospiId: 'HSP-001234' },
  { id: '2', name: 'Sarah Johnson', email: 'sarah.j@email.com', dob: '1990-07-22', hospiId: 'HSP-001235' },
  { id: '3', name: 'Michael Brown', email: 'michael.b@email.com', dob: '1978-11-08', hospiId: 'HSP-001236' },
  { id: '4', name: 'Emily Davis', email: 'emily.d@email.com', dob: '1995-02-14', hospiId: 'HSP-001237' },
  { id: '5', name: 'Robert Wilson', email: 'robert.w@email.com', dob: '1982-09-30', hospiId: 'HSP-001238' },
  { id: '6', name: 'Jennifer Martinez', email: 'jennifer.m@email.com', dob: '1988-05-20', hospiId: 'HSP-001239' },
  { id: '7', name: 'David Lee', email: 'david.l@email.com', dob: '1975-12-03', hospiId: 'HSP-001240' },
  { id: '8', name: 'Lisa Anderson', email: 'lisa.a@email.com', dob: '1992-08-17', hospiId: 'HSP-001241' },
];

export default function HospitalUploadRecords() {
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [patientSearch, setPatientSearch] = useState('');
  const [selectedPatient, setSelectedPatient] = useState<PatientSearchResult | null>(null);
  const [showPatientResults, setShowPatientResults] = useState(false);
  const [recordType, setRecordType] = useState('');
  const [department, setDepartment] = useState('');
  const [recordDate, setRecordDate] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');
  const [isUploading, setIsUploading] = useState(false);

  const filteredPatients = mockPatients.filter(
    (p) =>
      p.name.toLowerCase().includes(patientSearch.toLowerCase()) ||
      p.email.toLowerCase().includes(patientSearch.toLowerCase()) ||
      p.hospiId.toLowerCase().includes(patientSearch.toLowerCase())
  );

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const droppedFiles = Array.from(e.dataTransfer.files);
    addFiles(droppedFiles);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const selectedFiles = Array.from(e.target.files);
      addFiles(selectedFiles);
    }
  };

  const addFiles = (newFiles: File[]) => {
    const uploadedFiles: UploadedFile[] = newFiles.map((file) => ({
      id: Math.random().toString(36).substring(7),
      file,
      status: 'pending',
      progress: 0,
    }));
    setFiles((prev) => [...prev, ...uploadedFiles]);
  };

  const removeFile = (id: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== id));
  };

  const addTag = () => {
    if (tagInput.trim() && !tags.includes(tagInput.trim())) {
      setTags((prev) => [...prev, tagInput.trim()]);
      setTagInput('');
    }
  };

  const removeTag = (tag: string) => {
    setTags((prev) => prev.filter((t) => t !== tag));
  };

  const handleTagKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addTag();
    }
  };

  const simulateUpload = async () => {
    if (!selectedPatient) {
      toast.error('Please select a patient');
      return;
    }
    if (!recordType) {
      toast.error('Please select a record type');
      return;
    }
    if (files.length === 0) {
      toast.error('Please add at least one file');
      return;
    }

    setIsUploading(true);

    // Simulate upload progress for each file
    for (const file of files) {
      setFiles((prev) =>
        prev.map((f) => (f.id === file.id ? { ...f, status: 'uploading' } : f))
      );

      // Simulate upload progress
      for (let progress = 0; progress <= 100; progress += 20) {
        await new Promise((resolve) => setTimeout(resolve, 200));
        setFiles((prev) =>
          prev.map((f) => (f.id === file.id ? { ...f, progress } : f))
        );
      }

      // Simulate AI processing
      setFiles((prev) =>
        prev.map((f) => (f.id === file.id ? { ...f, status: 'processing' } : f))
      );
      await new Promise((resolve) => setTimeout(resolve, 1500));

      // Complete with AI summary
      setFiles((prev) =>
        prev.map((f) =>
          f.id === file.id
            ? {
                ...f,
                status: 'complete',
                aiSummary: 'AI has analyzed this document and extracted key medical information including vital signs, diagnoses, and treatment recommendations.',
              }
            : f
        )
      );
    }

    setIsUploading(false);
    toast.success('Records uploaded successfully!', {
      description: `${files.length} file(s) have been uploaded and processed.`,
    });
  };

  const getStatusIcon = (status: UploadedFile['status']) => {
    switch (status) {
      case 'pending':
        return <Clock className="w-4 h-4 text-muted-foreground" />;
      case 'uploading':
        return <Loader2 className="w-4 h-4 text-primary animate-spin" />;
      case 'processing':
        return <Sparkles className="w-4 h-4 text-amber-500 animate-pulse" />;
      case 'complete':
        return <CheckCircle2 className="w-4 h-4 text-emerald-500" />;
      case 'error':
        return <AlertCircle className="w-4 h-4 text-destructive" />;
    }
  };

  const getStatusText = (status: UploadedFile['status']) => {
    switch (status) {
      case 'pending':
        return 'Pending';
      case 'uploading':
        return 'Uploading...';
      case 'processing':
        return 'AI Processing...';
      case 'complete':
        return 'Complete';
      case 'error':
        return 'Error';
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  return (
    <HospitalLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-display font-bold">Upload Records</h1>
          <p className="text-muted-foreground mt-1">
            Upload patient medical records with AI-powered parsing and blockchain verification
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main Upload Form */}
          <div className="lg:col-span-2 space-y-6">
            {/* Patient Selection */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="w-5 h-5" />
                  Patient Selection
                </CardTitle>
                <CardDescription>
                  Search and select the patient for this record upload
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="Search by name, email, or Hospi ID..."
                    value={patientSearch}
                    onChange={(e) => {
                      setPatientSearch(e.target.value);
                      setShowPatientResults(true);
                    }}
                    onFocus={() => setShowPatientResults(true)}
                    className="pl-10"
                  />
                  {showPatientResults && patientSearch && (
                    <div className="absolute top-full left-0 right-0 mt-1 bg-card border rounded-lg shadow-lg z-10 max-h-60 overflow-auto">
                      {filteredPatients.length > 0 ? (
                        filteredPatients.map((patient) => (
                          <button
                            key={patient.id}
                            onClick={() => {
                              setSelectedPatient(patient);
                              setPatientSearch(patient.name);
                              setShowPatientResults(false);
                            }}
                            className="w-full p-3 text-left hover:bg-accent transition-colors flex items-center gap-3"
                          >
                            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                              <User className="w-5 h-5 text-primary" />
                            </div>
                            <div className="flex-1">
                              <p className="font-medium">{patient.name}</p>
                              <p className="text-sm text-muted-foreground">
                                {patient.hospiId} • {patient.email}
                              </p>
                            </div>
                          </button>
                        ))
                      ) : (
                        <div className="p-4 text-center text-muted-foreground">
                          No patients found
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {selectedPatient && (
                  <div className="p-4 bg-primary/5 rounded-lg border border-primary/20">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                          <User className="w-6 h-6 text-primary" />
                        </div>
                        <div>
                          <p className="font-medium">{selectedPatient.name}</p>
                          <p className="text-sm text-muted-foreground">
                            {selectedPatient.hospiId} • DOB: {selectedPatient.dob}
                          </p>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => {
                          setSelectedPatient(null);
                          setPatientSearch('');
                        }}
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Record Metadata */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="w-5 h-5" />
                  Record Details
                </CardTitle>
                <CardDescription>
                  Provide metadata for the medical record
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="recordType">Record Type *</Label>
                    <Select value={recordType} onValueChange={setRecordType}>
                      <SelectTrigger id="recordType">
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                      <SelectContent>
                        {recordTypes.map((type) => (
                          <SelectItem key={type.value} value={type.value}>
                            {type.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="department">Department</Label>
                    <Select value={department} onValueChange={setDepartment}>
                      <SelectTrigger id="department">
                        <SelectValue placeholder="Select department" />
                      </SelectTrigger>
                      <SelectContent>
                        {departments.map((dept) => (
                          <SelectItem key={dept} value={dept.toLowerCase()}>
                            {dept}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="title">Record Title *</Label>
                    <Input
                      id="title"
                      placeholder="e.g., Annual Blood Test Results"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="recordDate">Record Date</Label>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        id="recordDate"
                        type="date"
                        value={recordDate}
                        onChange={(e) => setRecordDate(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    placeholder="Add any additional notes or context..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={3}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="tags">Tags</Label>
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Tag className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        id="tags"
                        placeholder="Add tags and press Enter"
                        value={tagInput}
                        onChange={(e) => setTagInput(e.target.value)}
                        onKeyDown={handleTagKeyDown}
                        className="pl-10"
                      />
                    </div>
                    <Button type="button" variant="secondary" onClick={addTag}>
                      Add
                    </Button>
                  </div>
                  {tags.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-2">
                      {tags.map((tag) => (
                        <Badge key={tag} variant="secondary" className="gap-1">
                          {tag}
                          <button onClick={() => removeTag(tag)}>
                            <X className="w-3 h-3" />
                          </button>
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* File Upload */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Upload className="w-5 h-5" />
                  Upload Files
                </CardTitle>
                <CardDescription>
                  Drag and drop files or click to browse. Supported: PDF, JPG, PNG, DICOM
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  className={cn(
                    'border-2 border-dashed rounded-xl p-8 text-center transition-all duration-200',
                    isDragging
                      ? 'border-primary bg-primary/5'
                      : 'border-muted-foreground/25 hover:border-primary/50 hover:bg-accent/50'
                  )}
                >
                  <input
                    type="file"
                    multiple
                    accept=".pdf,.jpg,.jpeg,.png,.dcm"
                    onChange={handleFileSelect}
                    className="hidden"
                    id="file-upload"
                  />
                  <label htmlFor="file-upload" className="cursor-pointer">
                    <div className="flex flex-col items-center gap-3">
                      <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
                        <FileUp className="w-8 h-8 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium">Drop files here or click to upload</p>
                        <p className="text-sm text-muted-foreground mt-1">
                          Maximum file size: 50MB
                        </p>
                      </div>
                    </div>
                  </label>
                </div>

                {/* File List */}
                {files.length > 0 && (
                  <div className="space-y-3">
                    {files.map((file) => (
                      <div
                        key={file.id}
                        className="p-4 bg-accent/50 rounded-lg border"
                      >
                        <div className="flex items-start gap-3">
                          <div className="w-10 h-10 rounded-lg bg-background flex items-center justify-center flex-shrink-0">
                            <FileText className="w-5 h-5 text-primary" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2">
                              <p className="font-medium truncate">{file.file.name}</p>
                              <div className="flex items-center gap-2">
                                {getStatusIcon(file.status)}
                                <span className="text-sm text-muted-foreground">
                                  {getStatusText(file.status)}
                                </span>
                              </div>
                            </div>
                            <p className="text-sm text-muted-foreground">
                              {formatFileSize(file.file.size)}
                            </p>
                            {file.status === 'uploading' && (
                              <div className="mt-2 h-1.5 bg-muted rounded-full overflow-hidden">
                                <div
                                  className="h-full bg-primary transition-all duration-300"
                                  style={{ width: `${file.progress}%` }}
                                />
                              </div>
                            )}
                            {file.aiSummary && (
                              <div className="mt-3 p-3 bg-amber-500/10 rounded-lg border border-amber-500/20">
                                <div className="flex items-center gap-2 mb-1">
                                  <Sparkles className="w-4 h-4 text-amber-500" />
                                  <span className="text-sm font-medium text-amber-700 dark:text-amber-400">
                                    AI Summary
                                  </span>
                                </div>
                                <p className="text-sm text-muted-foreground">
                                  {file.aiSummary}
                                </p>
                              </div>
                            )}
                          </div>
                          {file.status === 'pending' && (
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => removeFile(file.id)}
                            >
                              <X className="w-4 h-4" />
                            </Button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Upload Summary */}
            <Card>
              <CardHeader>
                <CardTitle>Upload Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Patient</span>
                    <span className="font-medium">
                      {selectedPatient?.name || 'Not selected'}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Record Type</span>
                    <span className="font-medium">
                      {recordTypes.find((t) => t.value === recordType)?.label || 'Not selected'}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Files</span>
                    <span className="font-medium">{files.length} file(s)</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Total Size</span>
                    <span className="font-medium">
                      {formatFileSize(files.reduce((acc, f) => acc + f.file.size, 0))}
                    </span>
                  </div>
                </div>

                <div className="pt-4 border-t">
                  <Button
                    className="w-full"
                    size="lg"
                    onClick={simulateUpload}
                    disabled={isUploading || !selectedPatient || !recordType || files.length === 0}
                  >
                    {isUploading ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Uploading...
                      </>
                    ) : (
                      <>
                        <Upload className="w-4 h-4 mr-2" />
                        Upload Records
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Security Info */}
            <Card className="bg-emerald-500/5 border-emerald-500/20">
              <CardContent className="pt-6">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full bg-emerald-500/10 flex items-center justify-center flex-shrink-0">
                    <Shield className="w-5 h-5 text-emerald-500" />
                  </div>
                  <div>
                    <h4 className="font-medium text-emerald-700 dark:text-emerald-400">
                      Secure Upload
                    </h4>
                    <p className="text-sm text-muted-foreground mt-1">
                      All uploads are encrypted and logged on the blockchain for auditability.
                      Patient consent is verified before access.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* AI Features */}
            <Card className="bg-amber-500/5 border-amber-500/20">
              <CardContent className="pt-6">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full bg-amber-500/10 flex items-center justify-center flex-shrink-0">
                    <Sparkles className="w-5 h-5 text-amber-500" />
                  </div>
                  <div>
                    <h4 className="font-medium text-amber-700 dark:text-amber-400">
                      AI-Powered Analysis
                    </h4>
                    <p className="text-sm text-muted-foreground mt-1">
                      Documents are automatically parsed by AI to extract key medical information,
                      vitals, and diagnoses.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </HospitalLayout>
  );
}
