import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import AdminLayout from '@/components/admin/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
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
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Search, Building2, CheckCircle, XCircle, Eye, MapPin, Phone, Mail, Globe } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { format } from 'date-fns';
import { useToast } from '@/hooks/use-toast';
import { Database } from '@/integrations/supabase/types';

type ApprovalStatus = Database['public']['Enums']['approval_status'];

interface HospitalProfile {
  id: string;
  user_id: string;
  hospital_name: string;
  registration_number: string | null;
  description: string | null;
  address: string | null;
  city: string | null;
  country: string | null;
  phone: string | null;
  email: string | null;
  website: string | null;
  departments: string[] | null;
  approval_status: ApprovalStatus;
  rejection_reason: string | null;
  created_at: string;
}

export default function HospitalApprovals() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [hospitals, setHospitals] = useState<HospitalProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedHospital, setSelectedHospital] = useState<HospitalProfile | null>(null);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    fetchHospitals();
  }, []);

  const fetchHospitals = async () => {
    try {
      const { data, error } = await supabase
        .from('hospital_profiles')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setHospitals(data || []);
    } catch (error) {
      console.error('Error fetching hospitals:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (hospital: HospitalProfile) => {
    setProcessing(true);
    try {
      const { error } = await supabase
        .from('hospital_profiles')
        .update({
          approval_status: 'approved' as ApprovalStatus,
          approved_by: user?.id,
          approved_at: new Date().toISOString(),
          rejection_reason: null,
        })
        .eq('id', hospital.id);

      if (error) throw error;

      // Log audit action
      await supabase.from('admin_audit_logs').insert({
        admin_user_id: user!.id,
        action: 'hospital_approved',
        target_type: 'hospital',
        target_id: hospital.id,
        details: { hospital_name: hospital.hospital_name },
      });

      toast({
        title: 'Hospital Approved',
        description: `${hospital.hospital_name} has been approved.`,
      });

      fetchHospitals();
      setViewDialogOpen(false);
    } catch (error) {
      console.error('Error approving hospital:', error);
      toast({
        title: 'Error',
        description: 'Failed to approve hospital.',
        variant: 'destructive',
      });
    } finally {
      setProcessing(false);
    }
  };

  const handleReject = async () => {
    if (!selectedHospital || !rejectionReason.trim()) return;

    setProcessing(true);
    try {
      const { error } = await supabase
        .from('hospital_profiles')
        .update({
          approval_status: 'rejected' as ApprovalStatus,
          rejection_reason: rejectionReason,
        })
        .eq('id', selectedHospital.id);

      if (error) throw error;

      // Log audit action
      await supabase.from('admin_audit_logs').insert({
        admin_user_id: user!.id,
        action: 'hospital_rejected',
        target_type: 'hospital',
        target_id: selectedHospital.id,
        details: { hospital_name: selectedHospital.hospital_name, reason: rejectionReason },
      });

      toast({
        title: 'Hospital Rejected',
        description: `${selectedHospital.hospital_name} has been rejected.`,
      });

      fetchHospitals();
      setRejectDialogOpen(false);
      setViewDialogOpen(false);
      setRejectionReason('');
    } catch (error) {
      console.error('Error rejecting hospital:', error);
      toast({
        title: 'Error',
        description: 'Failed to reject hospital.',
        variant: 'destructive',
      });
    } finally {
      setProcessing(false);
    }
  };

  const filteredHospitals = hospitals.filter((hospital) => {
    const matchesSearch =
      !searchTerm ||
      hospital.hospital_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      hospital.city?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      statusFilter === 'all' || hospital.approval_status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status: ApprovalStatus) => {
    switch (status) {
      case 'approved':
        return <Badge className="bg-success text-success-foreground">Approved</Badge>;
      case 'rejected':
        return <Badge variant="destructive">Rejected</Badge>;
      default:
        return <Badge variant="secondary">Pending</Badge>;
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-display font-bold">Hospital Approvals</h1>
          <p className="text-muted-foreground">Review and manage hospital registrations</p>
        </div>

        <Card className="hospi-card">
          <CardHeader>
            <CardTitle>Hospital Registrations</CardTitle>
          </CardHeader>
          <CardContent>
            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-4 mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search by name or city..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full sm:w-40">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="approved">Approved</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {loading ? (
              <div className="space-y-4">
                {[...Array(5)].map((_, i) => (
                  <Skeleton key={i} className="h-16" />
                ))}
              </div>
            ) : filteredHospitals.length === 0 ? (
              <div className="text-center py-12">
                <Building2 className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No hospitals found</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Hospital</TableHead>
                      <TableHead>Location</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Applied</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredHospitals.map((hospital) => (
                      <TableRow key={hospital.id}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                              <Building2 className="w-5 h-5 text-primary" />
                            </div>
                            <div>
                              <p className="font-medium">{hospital.hospital_name}</p>
                              <p className="text-xs text-muted-foreground">
                                {hospital.registration_number || 'No registration #'}
                              </p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1 text-muted-foreground">
                            <MapPin className="w-3 h-3" />
                            {hospital.city || 'Unknown'}, {hospital.country || ''}
                          </div>
                        </TableCell>
                        <TableCell>{getStatusBadge(hospital.approval_status)}</TableCell>
                        <TableCell className="text-muted-foreground">
                          {format(new Date(hospital.created_at), 'MMM d, yyyy')}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                setSelectedHospital(hospital);
                                setViewDialogOpen(true);
                              }}
                            >
                              <Eye className="w-4 h-4 mr-1" />
                              View
                            </Button>
                            {hospital.approval_status === 'pending' && (
                              <>
                                <Button
                                  size="sm"
                                  onClick={() => handleApprove(hospital)}
                                  disabled={processing}
                                >
                                  <CheckCircle className="w-4 h-4 mr-1" />
                                  Approve
                                </Button>
                                <Button
                                  variant="destructive"
                                  size="sm"
                                  onClick={() => {
                                    setSelectedHospital(hospital);
                                    setRejectDialogOpen(true);
                                  }}
                                >
                                  <XCircle className="w-4 h-4 mr-1" />
                                  Reject
                                </Button>
                              </>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}

            <div className="mt-4 text-sm text-muted-foreground">
              Showing {filteredHospitals.length} of {hospitals.length} hospitals
            </div>
          </CardContent>
        </Card>
      </div>

      {/* View Hospital Dialog */}
      <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{selectedHospital?.hospital_name}</DialogTitle>
            <DialogDescription>Hospital registration details</DialogDescription>
          </DialogHeader>

          {selectedHospital && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                {getStatusBadge(selectedHospital.approval_status)}
                <span className="text-sm text-muted-foreground">
                  Applied {format(new Date(selectedHospital.created_at), 'PPP')}
                </span>
              </div>

              {selectedHospital.description && (
                <div>
                  <h4 className="font-medium mb-1">Description</h4>
                  <p className="text-sm text-muted-foreground">{selectedHospital.description}</p>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h4 className="font-medium mb-1">Registration Number</h4>
                  <p className="text-sm text-muted-foreground">
                    {selectedHospital.registration_number || 'Not provided'}
                  </p>
                </div>

                <div>
                  <h4 className="font-medium mb-1">Location</h4>
                  <p className="text-sm text-muted-foreground flex items-center gap-1">
                    <MapPin className="w-3 h-3" />
                    {selectedHospital.address || ''} {selectedHospital.city || ''},{' '}
                    {selectedHospital.country || ''}
                  </p>
                </div>

                {selectedHospital.phone && (
                  <div>
                    <h4 className="font-medium mb-1">Phone</h4>
                    <p className="text-sm text-muted-foreground flex items-center gap-1">
                      <Phone className="w-3 h-3" />
                      {selectedHospital.phone}
                    </p>
                  </div>
                )}

                {selectedHospital.email && (
                  <div>
                    <h4 className="font-medium mb-1">Email</h4>
                    <p className="text-sm text-muted-foreground flex items-center gap-1">
                      <Mail className="w-3 h-3" />
                      {selectedHospital.email}
                    </p>
                  </div>
                )}

                {selectedHospital.website && (
                  <div>
                    <h4 className="font-medium mb-1">Website</h4>
                    <p className="text-sm text-muted-foreground flex items-center gap-1">
                      <Globe className="w-3 h-3" />
                      {selectedHospital.website}
                    </p>
                  </div>
                )}
              </div>

              {selectedHospital.departments && selectedHospital.departments.length > 0 && (
                <div>
                  <h4 className="font-medium mb-2">Departments</h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedHospital.departments.map((dept) => (
                      <Badge key={dept} variant="outline">
                        {dept}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {selectedHospital.rejection_reason && (
                <div className="p-4 bg-destructive/10 rounded-lg">
                  <h4 className="font-medium text-destructive mb-1">Rejection Reason</h4>
                  <p className="text-sm text-muted-foreground">{selectedHospital.rejection_reason}</p>
                </div>
              )}
            </div>
          )}

          <DialogFooter>
            {selectedHospital?.approval_status === 'pending' && (
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => {
                    setRejectDialogOpen(true);
                  }}
                >
                  <XCircle className="w-4 h-4 mr-2" />
                  Reject
                </Button>
                <Button
                  onClick={() => selectedHospital && handleApprove(selectedHospital)}
                  disabled={processing}
                >
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Approve
                </Button>
              </div>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reject Dialog */}
      <Dialog open={rejectDialogOpen} onOpenChange={setRejectDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject Hospital</DialogTitle>
            <DialogDescription>
              Please provide a reason for rejecting {selectedHospital?.hospital_name}
            </DialogDescription>
          </DialogHeader>

          <Textarea
            placeholder="Enter rejection reason..."
            value={rejectionReason}
            onChange={(e) => setRejectionReason(e.target.value)}
            rows={4}
          />

          <DialogFooter>
            <Button variant="outline" onClick={() => setRejectDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleReject}
              disabled={processing || !rejectionReason.trim()}
            >
              Reject Hospital
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
