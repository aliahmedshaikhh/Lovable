import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import AdminLayout from '@/components/admin/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Search, Shield, CheckCircle, XCircle, Eye, MapPin, Phone, Mail, Globe, FileText, Users, Building } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { format } from 'date-fns';
import { useToast } from '@/hooks/use-toast';

interface InsuranceOrganization {
  id: string;
  organization_name: string;
  registration_number: string;
  country: string;
  jurisdiction: string | null;
  address: string | null;
  email: string | null;
  phone: string | null;
  logo_url: string | null;
  compliance_status: string;
  rejection_reason: string | null;
  created_at: string;
  approved_at: string | null;
  approved_by: string | null;
}

interface InsuranceUser {
  id: string;
  user_id: string;
  organization_id: string;
  full_name: string;
  email: string;
  insurance_role: string;
  verification_status: string;
  created_at: string;
}

export default function InsuranceApprovals() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [organizations, setOrganizations] = useState<InsuranceOrganization[]>([]);
  const [orgUsers, setOrgUsers] = useState<InsuranceUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedOrg, setSelectedOrg] = useState<InsuranceOrganization | null>(null);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    fetchOrganizations();
  }, []);

  const fetchOrganizations = async () => {
    try {
      const { data, error } = await supabase
        .from('insurance_organizations')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setOrganizations(data || []);
    } catch (error) {
      console.error('Error fetching insurance organizations:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchOrgUsers = async (orgId: string) => {
    try {
      const { data, error } = await supabase
        .from('insurance_users')
        .select('*')
        .eq('organization_id', orgId);

      if (error) throw error;
      setOrgUsers(data || []);
    } catch (error) {
      console.error('Error fetching org users:', error);
    }
  };

  const handleApprove = async (org: InsuranceOrganization) => {
    setProcessing(true);
    try {
      const { error } = await supabase
        .from('insurance_organizations')
        .update({
          compliance_status: 'verified',
          approved_by: user?.id,
          approved_at: new Date().toISOString(),
          rejection_reason: null,
        })
        .eq('id', org.id);

      if (error) throw error;

      // Also verify the primary user
      await supabase
        .from('insurance_users')
        .update({ verification_status: 'verified', verified_at: new Date().toISOString() })
        .eq('organization_id', org.id);

      // Log audit action
      await supabase.from('admin_audit_logs').insert({
        admin_user_id: user!.id,
        action: 'insurance_org_approved',
        target_type: 'insurance_organization',
        target_id: org.id,
        details: { organization_name: org.organization_name },
      });

      toast({
        title: 'Organization Approved',
        description: `${org.organization_name} has been approved.`,
      });

      fetchOrganizations();
      setViewDialogOpen(false);
    } catch (error) {
      console.error('Error approving organization:', error);
      toast({
        title: 'Error',
        description: 'Failed to approve organization.',
        variant: 'destructive',
      });
    } finally {
      setProcessing(false);
    }
  };

  const handleReject = async () => {
    if (!selectedOrg || !rejectionReason.trim()) return;

    setProcessing(true);
    try {
      const { error } = await supabase
        .from('insurance_organizations')
        .update({
          compliance_status: 'rejected',
          rejection_reason: rejectionReason,
        })
        .eq('id', selectedOrg.id);

      if (error) throw error;

      // Log audit action
      await supabase.from('admin_audit_logs').insert({
        admin_user_id: user!.id,
        action: 'insurance_org_rejected',
        target_type: 'insurance_organization',
        target_id: selectedOrg.id,
        details: { organization_name: selectedOrg.organization_name, reason: rejectionReason },
      });

      toast({
        title: 'Organization Rejected',
        description: `${selectedOrg.organization_name} has been rejected.`,
      });

      fetchOrganizations();
      setRejectDialogOpen(false);
      setViewDialogOpen(false);
      setRejectionReason('');
    } catch (error) {
      console.error('Error rejecting organization:', error);
      toast({
        title: 'Error',
        description: 'Failed to reject organization.',
        variant: 'destructive',
      });
    } finally {
      setProcessing(false);
    }
  };

  const handleSuspend = async (org: InsuranceOrganization) => {
    setProcessing(true);
    try {
      const { error } = await supabase
        .from('insurance_organizations')
        .update({
          compliance_status: 'suspended',
        })
        .eq('id', org.id);

      if (error) throw error;

      await supabase.from('admin_audit_logs').insert({
        admin_user_id: user!.id,
        action: 'insurance_org_suspended',
        target_type: 'insurance_organization',
        target_id: org.id,
        details: { organization_name: org.organization_name },
      });

      toast({
        title: 'Organization Suspended',
        description: `${org.organization_name} has been suspended.`,
      });

      fetchOrganizations();
      setViewDialogOpen(false);
    } catch (error) {
      console.error('Error suspending organization:', error);
      toast({
        title: 'Error',
        description: 'Failed to suspend organization.',
        variant: 'destructive',
      });
    } finally {
      setProcessing(false);
    }
  };

  const filteredOrganizations = organizations.filter((org) => {
    const matchesSearch =
      !searchTerm ||
      org.organization_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      org.registration_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
      org.country.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      statusFilter === 'all' || org.compliance_status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'verified':
        return <Badge className="bg-success text-success-foreground">Verified</Badge>;
      case 'rejected':
        return <Badge variant="destructive">Rejected</Badge>;
      case 'suspended':
        return <Badge variant="outline" className="border-warning text-warning">Suspended</Badge>;
      default:
        return <Badge variant="secondary">Pending</Badge>;
    }
  };

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'admin':
        return <Badge className="bg-purple-500/10 text-purple-600 border-purple-500/20">Admin</Badge>;
      case 'claims_officer':
        return <Badge className="bg-blue-500/10 text-blue-600 border-blue-500/20">Claims Officer</Badge>;
      case 'medical_reviewer':
        return <Badge className="bg-emerald-500/10 text-emerald-600 border-emerald-500/20">Medical Reviewer</Badge>;
      case 'finance':
        return <Badge className="bg-amber-500/10 text-amber-600 border-amber-500/20">Finance</Badge>;
      default:
        return <Badge variant="outline">{role}</Badge>;
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-display font-bold">Insurance Approvals</h1>
          <p className="text-muted-foreground">Review and manage insurance organization registrations</p>
        </div>

        <Card className="hospi-card">
          <CardHeader>
            <CardTitle>Insurance Organizations</CardTitle>
          </CardHeader>
          <CardContent>
            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-4 mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search by name, registration #, or country..."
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
                  <SelectItem value="verified">Verified</SelectItem>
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
            ) : filteredOrganizations.length === 0 ? (
              <div className="text-center py-12">
                <Shield className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No insurance organizations found</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Organization</TableHead>
                      <TableHead>Registration #</TableHead>
                      <TableHead>Country</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Applied</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredOrganizations.map((org) => (
                      <TableRow key={org.id}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                              <Shield className="w-5 h-5 text-primary" />
                            </div>
                            <div>
                              <p className="font-medium">{org.organization_name}</p>
                              <p className="text-xs text-muted-foreground">{org.email || 'No email'}</p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <span className="text-sm font-mono">{org.registration_number}</span>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1 text-muted-foreground">
                            <MapPin className="w-3 h-3" />
                            {org.country}
                          </div>
                        </TableCell>
                        <TableCell>{getStatusBadge(org.compliance_status)}</TableCell>
                        <TableCell className="text-muted-foreground">
                          {format(new Date(org.created_at), 'MMM d, yyyy')}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                setSelectedOrg(org);
                                fetchOrgUsers(org.id);
                                setViewDialogOpen(true);
                              }}
                            >
                              <Eye className="w-4 h-4 mr-1" />
                              View
                            </Button>
                            {org.compliance_status === 'pending' && (
                              <>
                                <Button
                                  size="sm"
                                  onClick={() => handleApprove(org)}
                                  disabled={processing}
                                >
                                  <CheckCircle className="w-4 h-4 mr-1" />
                                  Approve
                                </Button>
                                <Button
                                  variant="destructive"
                                  size="sm"
                                  onClick={() => {
                                    setSelectedOrg(org);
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
              Showing {filteredOrganizations.length} of {organizations.length} organizations
            </div>
          </CardContent>
        </Card>
      </div>

      {/* View Organization Dialog */}
      <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Shield className="w-5 h-5 text-primary" />
              {selectedOrg?.organization_name}
            </DialogTitle>
            <DialogDescription>Insurance organization details and verification</DialogDescription>
          </DialogHeader>

          {selectedOrg && (
            <Tabs defaultValue="details" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="details">Details</TabsTrigger>
                <TabsTrigger value="users">Users ({orgUsers.length})</TabsTrigger>
                <TabsTrigger value="documents">Documents</TabsTrigger>
              </TabsList>

              <TabsContent value="details" className="space-y-4 mt-4">
                <div className="flex items-center gap-2">
                  {getStatusBadge(selectedOrg.compliance_status)}
                  <span className="text-sm text-muted-foreground">
                    Applied {format(new Date(selectedOrg.created_at), 'PPP')}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-medium mb-1">Registration Number</h4>
                    <p className="text-sm text-muted-foreground font-mono">
                      {selectedOrg.registration_number}
                    </p>
                  </div>

                  <div>
                    <h4 className="font-medium mb-1">Country</h4>
                    <p className="text-sm text-muted-foreground flex items-center gap-1">
                      <MapPin className="w-3 h-3" />
                      {selectedOrg.country}
                    </p>
                  </div>

                  {selectedOrg.jurisdiction && (
                    <div>
                      <h4 className="font-medium mb-1">Jurisdiction</h4>
                      <p className="text-sm text-muted-foreground">
                        {selectedOrg.jurisdiction}
                      </p>
                    </div>
                  )}

                  {selectedOrg.address && (
                    <div>
                      <h4 className="font-medium mb-1">Address</h4>
                      <p className="text-sm text-muted-foreground">
                        {selectedOrg.address}
                      </p>
                    </div>
                  )}

                  {selectedOrg.email && (
                    <div>
                      <h4 className="font-medium mb-1">Email</h4>
                      <p className="text-sm text-muted-foreground flex items-center gap-1">
                        <Mail className="w-3 h-3" />
                        {selectedOrg.email}
                      </p>
                    </div>
                  )}

                  {selectedOrg.phone && (
                    <div>
                      <h4 className="font-medium mb-1">Phone</h4>
                      <p className="text-sm text-muted-foreground flex items-center gap-1">
                        <Phone className="w-3 h-3" />
                        {selectedOrg.phone}
                      </p>
                    </div>
                  )}
                </div>

                {selectedOrg.rejection_reason && (
                  <div className="p-4 bg-destructive/10 rounded-lg">
                    <h4 className="font-medium text-destructive mb-1">Rejection Reason</h4>
                    <p className="text-sm text-muted-foreground">{selectedOrg.rejection_reason}</p>
                  </div>
                )}
              </TabsContent>

              <TabsContent value="users" className="mt-4">
                {orgUsers.length === 0 ? (
                  <div className="text-center py-8">
                    <Users className="w-10 h-10 text-muted-foreground mx-auto mb-2" />
                    <p className="text-muted-foreground">No users found for this organization</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {orgUsers.map((u) => (
                      <div key={u.id} className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex items-center gap-3">
                          <Avatar className="h-9 w-9">
                            <AvatarFallback className="bg-primary/10 text-primary text-xs">
                              {u.full_name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-medium text-sm">{u.full_name}</p>
                            <p className="text-xs text-muted-foreground">{u.email}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {getRoleBadge(u.insurance_role)}
                          {u.verification_status === 'verified' ? (
                            <Badge className="bg-success/10 text-success">Verified</Badge>
                          ) : (
                            <Badge variant="secondary">Pending</Badge>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </TabsContent>

              <TabsContent value="documents" className="mt-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between p-3 rounded-lg border">
                    <div className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-muted-foreground" />
                      <span className="text-sm">Business Registration Certificate</span>
                    </div>
                    <Button variant="ghost" size="sm">
                      <Eye className="w-4 h-4" />
                    </Button>
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-lg border">
                    <div className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-muted-foreground" />
                      <span className="text-sm">Insurance License</span>
                    </div>
                    <Button variant="ghost" size="sm">
                      <Eye className="w-4 h-4" />
                    </Button>
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-lg border">
                    <div className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-muted-foreground" />
                      <span className="text-sm">Compliance Certificate</span>
                    </div>
                    <Button variant="ghost" size="sm">
                      <Eye className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          )}

          <DialogFooter>
            {selectedOrg?.compliance_status === 'pending' && (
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
                  onClick={() => selectedOrg && handleApprove(selectedOrg)}
                  disabled={processing}
                >
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Approve
                </Button>
              </div>
            )}
            {selectedOrg?.compliance_status === 'verified' && (
              <Button
                variant="destructive"
                onClick={() => selectedOrg && handleSuspend(selectedOrg)}
                disabled={processing}
              >
                Suspend Organization
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reject Dialog */}
      <Dialog open={rejectDialogOpen} onOpenChange={setRejectDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject Organization</DialogTitle>
            <DialogDescription>
              Please provide a reason for rejecting {selectedOrg?.organization_name}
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
              {processing ? 'Rejecting...' : 'Reject Organization'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
