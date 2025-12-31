import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import HospitalLayout from '@/components/hospital/HospitalLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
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
} from '@/components/ui/dialog';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { Search, User, FileText, Loader2, Send } from 'lucide-react';

interface PatientResult {
  user_id: string;
  full_name: string | null;
  blood_type: string | null;
  email?: string;
  date_of_birth?: string;
  gender?: string;
  phone?: string;
}

type PermissionType = 'view' | 'download' | 'edit';

// Dummy patients for demo
const dummyPatients: PatientResult[] = [
  { user_id: 'p1', full_name: 'John Smith', blood_type: 'A+', email: 'john.smith@email.com', date_of_birth: '1985-03-15', gender: 'Male', phone: '+1-555-0101' },
  { user_id: 'p2', full_name: 'Sarah Johnson', blood_type: 'O-', email: 'sarah.j@email.com', date_of_birth: '1990-07-22', gender: 'Female', phone: '+1-555-0102' },
  { user_id: 'p3', full_name: 'Michael Brown', blood_type: 'B+', email: 'michael.b@email.com', date_of_birth: '1978-11-08', gender: 'Male', phone: '+1-555-0103' },
  { user_id: 'p4', full_name: 'Emily Davis', blood_type: 'AB+', email: 'emily.d@email.com', date_of_birth: '1995-02-14', gender: 'Female', phone: '+1-555-0104' },
  { user_id: 'p5', full_name: 'Robert Wilson', blood_type: 'A-', email: 'robert.w@email.com', date_of_birth: '1982-09-30', gender: 'Male', phone: '+1-555-0105' },
  { user_id: 'p6', full_name: 'Jennifer Martinez', blood_type: 'O+', email: 'jennifer.m@email.com', date_of_birth: '1988-05-20', gender: 'Female', phone: '+1-555-0106' },
  { user_id: 'p7', full_name: 'David Lee', blood_type: 'B-', email: 'david.l@email.com', date_of_birth: '1975-12-03', gender: 'Male', phone: '+1-555-0107' },
  { user_id: 'p8', full_name: 'Lisa Anderson', blood_type: 'AB-', email: 'lisa.a@email.com', date_of_birth: '1992-08-17', gender: 'Female', phone: '+1-555-0108' },
];

export default function FindPatients() {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [results, setResults] = useState<PatientResult[]>([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [useDummyData, setUseDummyData] = useState(false);

  const [requestDialogOpen, setRequestDialogOpen] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState<PatientResult | null>(null);
  const [requestForm, setRequestForm] = useState({
    reason: '',
    permission: 'view' as PermissionType,
  });
  const [submitting, setSubmitting] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setSearching(true);
    setHasSearched(true);

    try {
      // Search by name (case-insensitive)
      const { data, error } = await supabase
        .from('profiles')
        .select('user_id, full_name, blood_type')
        .ilike('full_name', `%${searchQuery}%`)
        .limit(20);

      if (error) throw error;
      
      // If no real data, use dummy data filtered by search
      if (!data || data.length === 0) {
        const filteredDummy = dummyPatients.filter(p => 
          p.full_name?.toLowerCase().includes(searchQuery.toLowerCase())
        );
        setResults(filteredDummy);
        setUseDummyData(true);
      } else {
        setResults(data || []);
        setUseDummyData(false);
      }
    } catch (error) {
      console.error('Search error:', error);
      // Fall back to dummy data on error
      const filteredDummy = dummyPatients.filter(p => 
        p.full_name?.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setResults(filteredDummy);
      setUseDummyData(true);
    } finally {
      setSearching(false);
    }
  };

  const handleRequestAccess = (patient: PatientResult) => {
    setSelectedPatient(patient);
    setRequestForm({ reason: '', permission: 'view' });
    setRequestDialogOpen(true);
  };

  const handleSubmitRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPatient || !user) return;

    setSubmitting(true);

    try {
      // If using dummy data, just simulate success
      if (useDummyData) {
        await new Promise(resolve => setTimeout(resolve, 1000));
        toast.success('Data access request sent!');
        setRequestDialogOpen(false);
        setSelectedPatient(null);
        return;
      }

      const { error } = await supabase.from('data_requests').insert({
        hospital_user_id: user.id,
        patient_user_id: selectedPatient.user_id,
        permission: requestForm.permission,
        reason: requestForm.reason,
      });

      if (error) throw error;

      toast.success('Data access request sent!');
      setRequestDialogOpen(false);
      setSelectedPatient(null);
    } catch (error: any) {
      console.error('Request error:', error);
      toast.error(error.message || 'Failed to send request');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <HospitalLayout>
      <div className="space-y-6 animate-fade-in">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">Find Patients</h1>
          <p className="text-muted-foreground mt-1">
            Search for patients and request access to their medical records
          </p>
        </div>

        {/* Search */}
        <Card className="hospi-card">
          <CardHeader>
            <CardTitle>Patient Search</CardTitle>
            <CardDescription>
              Search by patient name to request access to their records
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSearch} className="flex gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Enter patient name..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Button type="submit" className="hospi-gradient" disabled={searching}>
                {searching ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  'Search'
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Results */}
        {hasSearched && (
          <Card className="hospi-card">
            <CardHeader>
              <CardTitle>
                Search Results
                {results.length > 0 && (
                  <span className="text-muted-foreground font-normal ml-2">
                    ({results.length} found)
                  </span>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {results.length === 0 ? (
                <div className="text-center py-12">
                  <User className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="font-semibold text-lg mb-2">No patients found</h3>
                  <p className="text-muted-foreground">
                    Try searching with a different name
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {results.map((patient) => (
                    <div
                      key={patient.user_id}
                      className="flex flex-col sm:flex-row sm:items-center gap-4 p-4 rounded-lg bg-muted/50 hover:bg-muted transition-colors"
                    >
                      <div className="p-2 rounded-lg bg-primary/10 w-fit">
                        <User className="w-5 h-5 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium">
                          {patient.full_name || 'Unknown Name'}
                        </p>
                        <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground mt-1">
                          {patient.blood_type && (
                            <span>Blood: {patient.blood_type}</span>
                          )}
                          {patient.gender && (
                            <span>{patient.gender}</span>
                          )}
                          {patient.date_of_birth && (
                            <span>DOB: {patient.date_of_birth}</span>
                          )}
                          {patient.email && (
                            <span className="truncate">{patient.email}</span>
                          )}
                        </div>
                      </div>
                      <Button
                        variant="outline"
                        onClick={() => handleRequestAccess(patient)}
                        className="w-full sm:w-auto"
                      >
                        <FileText className="w-4 h-4 mr-2" />
                        Request Access
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Quick Search Suggestions */}
        {!hasSearched && (
          <Card className="hospi-card">
            <CardHeader>
              <CardTitle>Quick Search</CardTitle>
              <CardDescription>
                Click on a patient name to search
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {dummyPatients.slice(0, 6).map((patient) => (
                  <Button
                    key={patient.user_id}
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setSearchQuery(patient.full_name || '');
                    }}
                  >
                    {patient.full_name}
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Request Dialog */}
        <Dialog open={requestDialogOpen} onOpenChange={setRequestDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Request Data Access</DialogTitle>
              <DialogDescription>
                Request access to {selectedPatient?.full_name}'s medical records
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmitRequest} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="reason">Reason for Request *</Label>
                <Textarea
                  id="reason"
                  placeholder="Please explain why you need access to this patient's records..."
                  value={requestForm.reason}
                  onChange={(e) =>
                    setRequestForm({ ...requestForm, reason: e.target.value })
                  }
                  rows={3}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="permission">Permission Level</Label>
                <Select
                  value={requestForm.permission}
                  onValueChange={(value: PermissionType) =>
                    setRequestForm({ ...requestForm, permission: value })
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

              <div className="flex justify-end gap-3 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setRequestDialogOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" className="hospi-gradient" disabled={submitting}>
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Sending...
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4 mr-2" />
                      Send Request
                    </>
                  )}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </HospitalLayout>
  );
}