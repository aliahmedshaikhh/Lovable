import { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { toast } from 'sonner';
import {
  Bell,
  Building2,
  Check,
  X,
  Clock,
  Eye,
  Download,
  Edit3,
  Loader2,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Capacitor } from '@capacitor/core';
import { PushNotifications } from '@capacitor/push-notifications';

interface DataRequest {
  id: string;
  hospital_user_id: string;
  hospital_name: string;
  permission: string;
  reason: string;
  status: string;
  created_at: string;
}

const permissionIcons = {
  view: Eye,
  download: Download,
  edit: Edit3,
};

const permissionLabels = {
  view: 'View Only',
  download: 'View & Download',
  edit: 'Full Access',
};

export default function PatientNotifications() {
  const { user } = useAuth();
  const [requests, setRequests] = useState<DataRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRequest, setSelectedRequest] = useState<DataRequest | null>(null);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    if (user) {
      fetchRequests();
      subscribeToRequests();
    }
  }, [user]);

  const fetchRequests = async () => {
    try {
      const { data, error } = await supabase
        .from('data_requests')
        .select('*')
        .eq('patient_user_id', user!.id)
        .eq('status', 'pending')
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Fetch hospital names
      const requestsWithNames: DataRequest[] = [];
      if (data) {
        for (const req of data) {
          const { data: hospital } = await supabase
            .from('hospital_profiles')
            .select('hospital_name')
            .eq('user_id', req.hospital_user_id)
            .maybeSingle();

          requestsWithNames.push({
            ...req,
            hospital_name: hospital?.hospital_name || 'Unknown Hospital',
          });
        }
      }

      setRequests(requestsWithNames);
    } catch (error) {
      console.error('Error fetching requests:', error);
    } finally {
      setLoading(false);
    }
  };

  const subscribeToRequests = () => {
    const channel = supabase
      .channel('patient-requests')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'data_requests',
          filter: `patient_user_id=eq.${user!.id}`,
        },
        async (payload) => {
          fetchRequests();
          
          // Show in-app toast
          toast.info('New data access request received');
          
          // Send native push notification if on mobile
          if (Capacitor.isNativePlatform()) {
            try {
              // Create notification channel for Android
              const result = await PushNotifications.listChannels();
              const channelExists = result.channels.some(c => c.id === 'sharing_alerts');
              
              if (!channelExists) {
                await PushNotifications.createChannel({
                  id: 'sharing_alerts',
                  name: 'Sharing Alerts',
                  description: 'Notifications for record sharing requests',
                  importance: 4, // High importance
                  visibility: 1, // Public
                  sound: 'default',
                  vibration: true,
                });
              }
            } catch (error) {
              console.log('Channel creation not supported or failed:', error);
            }
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  };

  const handleResponse = async (approved: boolean) => {
    if (!selectedRequest) return;

    setProcessing(true);

    try {
      // Calculate expiration (30 days from now if approved)
      const expiresAt = approved
        ? new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
        : null;

      // Update the request status
      const { error: updateError } = await supabase
        .from('data_requests')
        .update({
          status: approved ? 'approved' : 'rejected',
          responded_at: new Date().toISOString(),
          expires_at: expiresAt,
        })
        .eq('id', selectedRequest.id);

      if (updateError) throw updateError;

      // If approved, create an access log entry
      if (approved) {
        const { error: logError } = await supabase.from('access_logs').insert({
          user_id: user!.id,
          accessor_id: selectedRequest.hospital_user_id,
          accessor_email: selectedRequest.hospital_name,
          action: 'hospital_access_granted',
          permission: selectedRequest.permission as 'view' | 'download' | 'edit',
          expires_at: expiresAt,
        });

        if (logError) throw logError;
      }

      toast.success(
        approved
          ? 'Access granted successfully'
          : 'Request rejected'
      );

      setSelectedRequest(null);
      fetchRequests();
    } catch (error: any) {
      console.error('Error processing request:', error);
      toast.error(error.message || 'Failed to process request');
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return null;
  }

  if (requests.length === 0) {
    return null;
  }

  return (
    <>
      <Card className="hospi-card border-warning/30 bg-warning/5">
        <CardHeader className="pb-3">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-warning/10">
              <Bell className="w-5 h-5 text-warning" />
            </div>
            <div className="flex-1">
              <CardTitle className="text-base font-display">
                Pending Access Requests
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                {requests.length} hospital{requests.length > 1 ? 's' : ''} requesting access to your records
              </p>
            </div>
            <Badge variant="secondary" className="bg-warning/10 text-warning">
              {requests.length} pending
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {requests.slice(0, 3).map((request) => {
              const PermIcon = permissionIcons[request.permission as keyof typeof permissionIcons] || Eye;

              return (
                <div
                  key={request.id}
                  className="flex items-center gap-4 p-3 rounded-lg bg-background border cursor-pointer hover:border-primary/30 transition-colors"
                  onClick={() => setSelectedRequest(request)}
                >
                  <div className="p-2 rounded-lg bg-primary/10">
                    <Building2 className="w-4 h-4 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm">{request.hospital_name}</p>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <PermIcon className="w-3 h-3" />
                      <span>{permissionLabels[request.permission as keyof typeof permissionLabels]}</span>
                      <span>•</span>
                      <Clock className="w-3 h-3" />
                      <span>{new Date(request.created_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedRequest(request);
                      }}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                    <Button
                      size="sm"
                      className="h-8 w-8 p-0 bg-success hover:bg-success/90"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedRequest(request);
                      }}
                    >
                      <Check className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              );
            })}
            {requests.length > 3 && (
              <p className="text-sm text-center text-muted-foreground">
                +{requests.length - 3} more requests
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Request Details Dialog */}
      <Dialog open={!!selectedRequest} onOpenChange={() => setSelectedRequest(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Data Access Request</DialogTitle>
            <DialogDescription>
              Review this request from {selectedRequest?.hospital_name}
            </DialogDescription>
          </DialogHeader>

          {selectedRequest && (
            <div className="space-y-4">
              <div className="p-4 rounded-lg bg-muted/50 space-y-3">
                <div className="flex items-center gap-3">
                  <Building2 className="w-5 h-5 text-primary" />
                  <div>
                    <p className="font-medium">{selectedRequest.hospital_name}</p>
                    <p className="text-sm text-muted-foreground">Healthcare Provider</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-2 border-t">
                  <div>
                    <p className="text-xs text-muted-foreground">Permission Requested</p>
                    <p className="font-medium text-sm">
                      {permissionLabels[selectedRequest.permission as keyof typeof permissionLabels]}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Requested On</p>
                    <p className="font-medium text-sm">
                      {new Date(selectedRequest.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              </div>

              <div>
                <p className="text-sm font-medium mb-2">Reason for Request</p>
                <p className="text-sm text-muted-foreground bg-muted/50 p-3 rounded-lg">
                  {selectedRequest.reason}
                </p>
              </div>

              <div className="p-3 rounded-lg bg-warning/10 border border-warning/20">
                <p className="text-sm text-warning-foreground">
                  <strong>Note:</strong> If approved, access will be granted for 30 days. You can revoke access at any time from the Sharing page.
                </p>
              </div>

              <div className="flex gap-3 pt-4">
                <Button
                  variant="outline"
                  className="flex-1 text-destructive hover:text-destructive"
                  onClick={() => handleResponse(false)}
                  disabled={processing}
                >
                  {processing ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <X className="w-4 h-4 mr-2" />
                  )}
                  Reject
                </Button>
                <Button
                  className="flex-1 bg-success hover:bg-success/90"
                  onClick={() => handleResponse(true)}
                  disabled={processing}
                >
                  {processing ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <Check className="w-4 h-4 mr-2" />
                  )}
                  Approve
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}