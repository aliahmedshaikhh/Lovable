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
import { Search, Stethoscope, CheckCircle, XCircle, Eye, MapPin, Phone, Mail, Award } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { format } from 'date-fns';
import { useToast } from '@/hooks/use-toast';

interface PhysicianProfile {
  id: string;
  user_id: string;
  full_name: string;
  email: string;
  phone: string | null;
  designation: string;
  license_number: string;
  jurisdiction: string;
  photo_url: string | null;
  verification_status: string;
  rejection_reason: string | null;
  created_at: string;
}

export default function PhysicianApprovals() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [physicians, setPhysicians] = useState<PhysicianProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedPhysician, setSelectedPhysician] = useState<PhysicianProfile | null>(null);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    fetchPhysicians();
  }, []);

  const fetchPhysicians = async () => {
    try {
      const { data, error } = await supabase
        .from('physician_profiles')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setPhysicians(data || []);
    } catch (error) {
      console.error('Error fetching physicians:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (physician: PhysicianProfile) => {
    setProcessing(true);
    try {
      const { error } = await supabase
        .from('physician_profiles')
        .update({
          verification_status: 'approved',
          approved_by: user?.id,
          approved_at: new Date().toISOString(),
          rejection_reason: null,
        })
        .eq('id', physician.id);

      if (error) throw error;

      // Log audit action
      await supabase.from('admin_audit_logs').insert({
        admin_user_id: user!.id,
        action: 'physician_approved',
        target_type: 'physician',
        target_id: physician.id,
        details: { physician_name: physician.full_name, designation: physician.designation },
      });

      toast({
        title: 'Physician Approved',
        description: `${physician.full_name} has been approved.`,
      });

      fetchPhysicians();
      setViewDialogOpen(false);
    } catch (error) {
      console.error('Error approving physician:', error);
      toast({
        title: 'Error',
        description: 'Failed to approve physician.',
        variant: 'destructive',
      });
    } finally {
      setProcessing(false);
    }
  };

  const handleReject = async () => {
    if (!selectedPhysician || !rejectionReason.trim()) return;

    setProcessing(true);
    try {
      const { error } = await supabase
        .from('physician_profiles')
        .update({
          verification_status: 'rejected',
          rejection_reason: rejectionReason,
        })
        .eq('id', selectedPhysician.id);

      if (error) throw error;

      // Log audit action
      await supabase.from('admin_audit_logs').insert({
        admin_user_id: user!.id,
        action: 'physician_rejected',
        target_type: 'physician',
        target_id: selectedPhysician.id,
        details: { physician_name: selectedPhysician.full_name, reason: rejectionReason },
      });

      toast({
        title: 'Physician Rejected',
        description: `${selectedPhysician.full_name} has been rejected.`,
      });

      fetchPhysicians();
      setRejectDialogOpen(false);
      setViewDialogOpen(false);
      setRejectionReason('');
    } catch (error) {
      console.error('Error rejecting physician:', error);
      toast({
        title: 'Error',
        description: 'Failed to reject physician.',
        variant: 'destructive',
      });
    } finally {
      setProcessing(false);
    }
  };

  const handleSuspend = async (physician: PhysicianProfile) => {
    setProcessing(true);
    try {
      const { error } = await supabase
        .from('physician_profiles')
        .update({
          verification_status: 'suspended',
        })
        .eq('id', physician.id);

      if (error) throw error;

      await supabase.from('admin_audit_logs').insert({
        admin_user_id: user!.id,
        action: 'physician_suspended',
        target_type: 'physician',
        target_id: physician.id,
        details: { physician_name: physician.full_name },
      });

      toast({
        title: 'Physician Suspended',
        description: `${physician.full_name} has been suspended.`,
      });

      fetchPhysicians();
      setViewDialogOpen(false);
    } catch (error) {
      console.error('Error suspending physician:', error);
      toast({
        title: 'Error',
        description: 'Failed to suspend physician.',
        variant: 'destructive',
      });
    } finally {
      setProcessing(false);
    }
  };

  const filteredPhysicians = physicians.filter((physician) => {
    const matchesSearch =
      !searchTerm ||
      physician.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      physician.designation.toLowerCase().includes(searchTerm.toLowerCase()) ||
      physician.license_number.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      statusFilter === 'all' || physician.verification_status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'approved':
        return <Badge className="bg-success text-success-foreground">Approved</Badge>;
      case 'rejected':
        return <Badge variant="destructive">Rejected</Badge>;
      case 'suspended':
        return <Badge variant="outline" className="border-warning text-warning">Suspended</Badge>;
      default:
        return <Badge variant="secondary">Pending</Badge>;
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-display font-bold">Physician Approvals</h1>
          <p className="text-muted-foreground">Review and manage physician registrations</p>
        </div>

        <Card className="hospi-card">
          <CardHeader>
            <CardTitle>Physician Registrations</CardTitle>
          </CardHeader>
          <CardContent>
            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-4 mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search by name, designation, or license..."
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
                  <SelectItem value="suspended">Suspended</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {loading ? (
              <div className="space-y-4">
                {[...Array(5)].map((_, i) => (
                  <Skeleton key={i} className="h-16" />
                ))}
              </div>
            ) : filteredPhysicians.length === 0 ? (
              <div className="text-center py-12">
                <Stethoscope className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No physicians found</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Physician</TableHead>
                      <TableHead>Designation</TableHead>
                      <TableHead>License</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Applied</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredPhysicians.map((physician) => (
                      <TableRow key={physician.id}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                              <Stethoscope className="w-5 h-5 text-primary" />
                            </div>
                            <div>
                              <p className="font-medium">{physician.full_name}</p>
                              <p className="text-xs text-muted-foreground">{physician.email}</p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1 text-muted-foreground">
                            <Award className="w-3 h-3" />
                            {physician.designation}
                          </div>
                        </TableCell>
                        <TableCell>
                          <span className="text-sm">{physician.license_number}</span>
                          <p className="text-xs text-muted-foreground">{physician.jurisdiction}</p>
                        </TableCell>
                        <TableCell>{getStatusBadge(physician.verification_status)}</TableCell>
                        <TableCell className="text-muted-foreground">
                          {format(new Date(physician.created_at), 'MMM d, yyyy')}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                setSelectedPhysician(physician);
                                setViewDialogOpen(true);
                              }}
                            >
                              <Eye className="w-4 h-4 mr-1" />
                              View
                            </Button>
                            {physician.verification_status === 'pending' && (
                              <>
                                <Button
                                  size="sm"
                                  onClick={() => handleApprove(physician)}
                                  disabled={processing}
                                >
                                  <CheckCircle className="w-4 h-4 mr-1" />
                                  Approve
                                </Button>
                                <Button
                                  variant="destructive"
                                  size="sm"
                                  onClick={() => {
                                    setSelectedPhysician(physician);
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
              Showing {filteredPhysicians.length} of {physicians.length} physicians
            </div>
          </CardContent>
        </Card>
      </div>

      {/* View Physician Dialog */}
      <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{selectedPhysician?.full_name}</DialogTitle>
            <DialogDescription>Physician registration details</DialogDescription>
          </DialogHeader>

          {selectedPhysician && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                {getStatusBadge(selectedPhysician.verification_status)}
                <span className="text-sm text-muted-foreground">
                  Applied {format(new Date(selectedPhysician.created_at), 'PPP')}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h4 className="font-medium mb-1">Designation</h4>
                  <p className="text-sm text-muted-foreground flex items-center gap-1">
                    <Award className="w-3 h-3" />
                    {selectedPhysician.designation}
                  </p>
                </div>

                <div>
                  <h4 className="font-medium mb-1">License Number</h4>
                  <p className="text-sm text-muted-foreground">
                    {selectedPhysician.license_number}
                  </p>
                </div>

                <div>
                  <h4 className="font-medium mb-1">Jurisdiction</h4>
                  <p className="text-sm text-muted-foreground flex items-center gap-1">
                    <MapPin className="w-3 h-3" />
                    {selectedPhysician.jurisdiction}
                  </p>
                </div>

                <div>
                  <h4 className="font-medium mb-1">Email</h4>
                  <p className="text-sm text-muted-foreground flex items-center gap-1">
                    <Mail className="w-3 h-3" />
                    {selectedPhysician.email}
                  </p>
                </div>

                {selectedPhysician.phone && (
                  <div>
                    <h4 className="font-medium mb-1">Phone</h4>
                    <p className="text-sm text-muted-foreground flex items-center gap-1">
                      <Phone className="w-3 h-3" />
                      {selectedPhysician.phone}
                    </p>
                  </div>
                )}
              </div>

              {selectedPhysician.rejection_reason && (
                <div className="p-4 bg-destructive/10 rounded-lg">
                  <h4 className="font-medium text-destructive mb-1">Rejection Reason</h4>
                  <p className="text-sm text-muted-foreground">{selectedPhysician.rejection_reason}</p>
                </div>
              )}
            </div>
          )}

          <DialogFooter>
            {selectedPhysician?.verification_status === 'pending' && (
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
                  onClick={() => selectedPhysician && handleApprove(selectedPhysician)}
                  disabled={processing}
                >
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Approve
                </Button>
              </div>
            )}
            {selectedPhysician?.verification_status === 'approved' && (
              <Button
                variant="destructive"
                onClick={() => selectedPhysician && handleSuspend(selectedPhysician)}
                disabled={processing}
              >
                Suspend Physician
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reject Dialog */}
      <Dialog open={rejectDialogOpen} onOpenChange={setRejectDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject Physician</DialogTitle>
            <DialogDescription>
              Please provide a reason for rejecting {selectedPhysician?.full_name}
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
              disabled={!rejectionReason.trim() || processing}
            >
              Reject Physician
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
