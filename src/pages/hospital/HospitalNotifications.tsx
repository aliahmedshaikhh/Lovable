import { useState } from "react";
import HospitalLayout from "@/components/hospital/HospitalLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  Bell, 
  FileCheck, 
  AlertTriangle, 
  UserCheck, 
  Clock, 
  CheckCircle2, 
  XCircle,
  Upload,
  Shield,
  Server,
  Info,
  Trash2
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";

// Mock data for access requests
const mockAccessRequests = [
  {
    id: "1",
    patientName: "Maria Santos",
    patientEmail: "maria.santos@email.com",
    requestType: "Full Records Access",
    requestedAt: new Date(Date.now() - 1000 * 60 * 30), // 30 mins ago
    status: "pending",
    reason: "Scheduled surgery consultation"
  },
  {
    id: "2",
    patientName: "John Rivera",
    patientEmail: "john.r@email.com",
    requestType: "Lab Results Only",
    requestedAt: new Date(Date.now() - 1000 * 60 * 60 * 2), // 2 hours ago
    status: "pending",
    reason: "Follow-up appointment"
  },
  {
    id: "3",
    patientName: "Ana Cruz",
    patientEmail: "ana.cruz@email.com",
    requestType: "Imaging Records",
    requestedAt: new Date(Date.now() - 1000 * 60 * 60 * 5), // 5 hours ago
    status: "approved",
    reason: "Second opinion consultation"
  },
  {
    id: "4",
    patientName: "Pedro Lim",
    patientEmail: "pedro.lim@email.com",
    requestType: "Full Records Access",
    requestedAt: new Date(Date.now() - 1000 * 60 * 60 * 24), // 1 day ago
    status: "rejected",
    reason: "Emergency admission"
  },
  {
    id: "5",
    patientName: "Sofia Garcia",
    patientEmail: "sofia.g@email.com",
    requestType: "Prescription History",
    requestedAt: new Date(Date.now() - 1000 * 60 * 45), // 45 mins ago
    status: "pending",
    reason: "Medication review"
  }
];

// Mock data for upload confirmations
const mockUploadConfirmations = [
  {
    id: "1",
    fileName: "blood_test_results_2024.pdf",
    patientName: "Maria Santos",
    uploadedBy: "Dr. Juan Reyes",
    uploadedAt: new Date(Date.now() - 1000 * 60 * 15), // 15 mins ago
    status: "success",
    fileSize: "2.4 MB",
    recordType: "Lab Results"
  },
  {
    id: "2",
    fileName: "chest_xray_anterior.dcm",
    patientName: "Carlos Mendoza",
    uploadedBy: "Dr. Ana Torres",
    uploadedAt: new Date(Date.now() - 1000 * 60 * 45), // 45 mins ago
    status: "success",
    fileSize: "15.2 MB",
    recordType: "Imaging"
  },
  {
    id: "3",
    fileName: "prescription_antibiotics.pdf",
    patientName: "Elena Ramos",
    uploadedBy: "Dr. Miguel Santos",
    uploadedAt: new Date(Date.now() - 1000 * 60 * 60 * 2), // 2 hours ago
    status: "success",
    fileSize: "0.5 MB",
    recordType: "Prescription"
  },
  {
    id: "4",
    fileName: "mri_brain_scan.dcm",
    patientName: "Roberto Cruz",
    uploadedBy: "Dr. Juan Reyes",
    uploadedAt: new Date(Date.now() - 1000 * 60 * 60 * 3), // 3 hours ago
    status: "failed",
    fileSize: "45.8 MB",
    recordType: "Imaging",
    error: "File size exceeds limit"
  },
  {
    id: "5",
    fileName: "annual_checkup_notes.pdf",
    patientName: "Linda Tan",
    uploadedBy: "Dr. Ana Torres",
    uploadedAt: new Date(Date.now() - 1000 * 60 * 60 * 4), // 4 hours ago
    status: "success",
    fileSize: "1.1 MB",
    recordType: "Clinical Notes"
  },
  {
    id: "6",
    fileName: "ecg_report.pdf",
    patientName: "James Ong",
    uploadedBy: "Dr. Miguel Santos",
    uploadedAt: new Date(Date.now() - 1000 * 60 * 60 * 6), // 6 hours ago
    status: "processing",
    fileSize: "3.2 MB",
    recordType: "Lab Results"
  }
];

// Mock data for system alerts
const mockSystemAlerts = [
  {
    id: "1",
    type: "warning",
    title: "Scheduled Maintenance",
    message: "System maintenance scheduled for January 5, 2025 from 2:00 AM to 4:00 AM. Some features may be unavailable.",
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 1), // 1 hour ago
    read: false
  },
  {
    id: "2",
    type: "info",
    title: "New Feature Available",
    message: "Bulk upload feature is now available. You can upload multiple records at once from the Upload Records page.",
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 12), // 12 hours ago
    read: false
  },
  {
    id: "3",
    type: "success",
    title: "Compliance Audit Passed",
    message: "Your hospital has successfully passed the quarterly HIPAA compliance audit. No issues found.",
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24), // 1 day ago
    read: true
  },
  {
    id: "4",
    type: "error",
    title: "Failed Login Attempts Detected",
    message: "Multiple failed login attempts detected for staff account dr.reyes@hospital.com. Account temporarily locked.",
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 36), // 1.5 days ago
    read: true
  },
  {
    id: "5",
    type: "info",
    title: "Storage Usage Alert",
    message: "Your hospital has used 75% of allocated storage. Consider archiving old records or requesting additional storage.",
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 48), // 2 days ago
    read: true
  },
  {
    id: "6",
    type: "warning",
    title: "Certificate Expiring Soon",
    message: "Your hospital's data sharing certificate will expire in 30 days. Please renew to maintain access to patient records.",
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 72), // 3 days ago
    read: true
  }
];

export default function HospitalNotifications() {
  const [accessRequests, setAccessRequests] = useState(mockAccessRequests);
  const [uploadConfirmations] = useState(mockUploadConfirmations);
  const [systemAlerts, setSystemAlerts] = useState(mockSystemAlerts);

  const pendingRequests = accessRequests.filter(r => r.status === "pending");
  const unreadAlerts = systemAlerts.filter(a => !a.read);

  const handleApproveRequest = (id: string) => {
    setAccessRequests(prev => 
      prev.map(r => r.id === id ? { ...r, status: "approved" } : r)
    );
  };

  const handleRejectRequest = (id: string) => {
    setAccessRequests(prev => 
      prev.map(r => r.id === id ? { ...r, status: "rejected" } : r)
    );
  };

  const handleMarkAlertRead = (id: string) => {
    setSystemAlerts(prev => 
      prev.map(a => a.id === id ? { ...a, read: true } : a)
    );
  };

  const handleDismissAlert = (id: string) => {
    setSystemAlerts(prev => prev.filter(a => a.id !== id));
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return <Badge variant="outline" className="bg-yellow-500/10 text-yellow-600 border-yellow-500/30"><Clock className="h-3 w-3 mr-1" />Pending</Badge>;
      case "approved":
        return <Badge variant="outline" className="bg-green-500/10 text-green-600 border-green-500/30"><CheckCircle2 className="h-3 w-3 mr-1" />Approved</Badge>;
      case "rejected":
        return <Badge variant="outline" className="bg-red-500/10 text-red-600 border-red-500/30"><XCircle className="h-3 w-3 mr-1" />Rejected</Badge>;
      default:
        return null;
    }
  };

  const getUploadStatusBadge = (status: string) => {
    switch (status) {
      case "success":
        return <Badge variant="outline" className="bg-green-500/10 text-green-600 border-green-500/30"><CheckCircle2 className="h-3 w-3 mr-1" />Success</Badge>;
      case "failed":
        return <Badge variant="outline" className="bg-red-500/10 text-red-600 border-red-500/30"><XCircle className="h-3 w-3 mr-1" />Failed</Badge>;
      case "processing":
        return <Badge variant="outline" className="bg-blue-500/10 text-blue-600 border-blue-500/30"><Clock className="h-3 w-3 mr-1" />Processing</Badge>;
      default:
        return null;
    }
  };

  const getAlertIcon = (type: string) => {
    switch (type) {
      case "warning":
        return <AlertTriangle className="h-5 w-5 text-yellow-500" />;
      case "error":
        return <Shield className="h-5 w-5 text-red-500" />;
      case "success":
        return <CheckCircle2 className="h-5 w-5 text-green-500" />;
      case "info":
      default:
        return <Info className="h-5 w-5 text-blue-500" />;
    }
  };

  const getAlertBg = (type: string, read: boolean) => {
    if (read) return "bg-muted/30";
    switch (type) {
      case "warning":
        return "bg-yellow-500/5 border-yellow-500/20";
      case "error":
        return "bg-red-500/5 border-red-500/20";
      case "success":
        return "bg-green-500/5 border-green-500/20";
      case "info":
      default:
        return "bg-blue-500/5 border-blue-500/20";
    }
  };

  return (
    <HospitalLayout>
      <div className="space-y-4 md:space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-xl md:text-2xl font-bold text-foreground">Notifications</h1>
            <p className="text-xs md:text-sm text-muted-foreground">
              Manage access requests, uploads, and system alerts
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="text-xs">
              {pendingRequests.length} pending requests
            </Badge>
            <Badge variant="secondary" className="text-xs">
              {unreadAlerts.length} unread alerts
            </Badge>
          </div>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="requests" className="w-full">
          <TabsList className="grid w-full grid-cols-3 h-auto">
            <TabsTrigger value="requests" className="text-xs md:text-sm py-2 flex items-center gap-1 md:gap-2">
              <UserCheck className="h-3 w-3 md:h-4 md:w-4" />
              <span className="hidden sm:inline">Access</span> Requests
              {pendingRequests.length > 0 && (
                <Badge variant="destructive" className="ml-1 h-5 w-5 p-0 text-[10px] flex items-center justify-center rounded-full">
                  {pendingRequests.length}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="uploads" className="text-xs md:text-sm py-2 flex items-center gap-1 md:gap-2">
              <Upload className="h-3 w-3 md:h-4 md:w-4" />
              <span className="hidden sm:inline">Upload</span> History
            </TabsTrigger>
            <TabsTrigger value="alerts" className="text-xs md:text-sm py-2 flex items-center gap-1 md:gap-2">
              <Bell className="h-3 w-3 md:h-4 md:w-4" />
              <span className="hidden sm:inline">System</span> Alerts
              {unreadAlerts.length > 0 && (
                <Badge variant="destructive" className="ml-1 h-5 w-5 p-0 text-[10px] flex items-center justify-center rounded-full">
                  {unreadAlerts.length}
                </Badge>
              )}
            </TabsTrigger>
          </TabsList>

          {/* Access Requests Tab */}
          <TabsContent value="requests" className="mt-4">
            <Card>
              <CardHeader className="p-3 md:p-4">
                <CardTitle className="text-sm md:text-base flex items-center gap-2">
                  <UserCheck className="h-4 w-4" />
                  Patient Access Requests
                </CardTitle>
                <CardDescription className="text-xs md:text-sm">
                  Review and respond to patient record access requests
                </CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                <ScrollArea className="h-[500px]">
                  <div className="divide-y divide-border">
                    {accessRequests.map((request) => (
                      <div key={request.id} className="p-3 md:p-4 hover:bg-muted/50 transition-colors">
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h4 className="font-medium text-sm md:text-base truncate">{request.patientName}</h4>
                              {getStatusBadge(request.status)}
                            </div>
                            <p className="text-xs text-muted-foreground mt-1">{request.patientEmail}</p>
                            <div className="flex items-center gap-2 mt-2 flex-wrap">
                              <Badge variant="outline" className="text-xs">{request.requestType}</Badge>
                              <span className="text-xs text-muted-foreground">
                                {formatDistanceToNow(request.requestedAt, { addSuffix: true })}
                              </span>
                            </div>
                            <p className="text-xs text-muted-foreground mt-2 italic">"{request.reason}"</p>
                          </div>
                          {request.status === "pending" && (
                            <div className="flex items-center gap-2 shrink-0">
                              <Button 
                                size="sm" 
                                variant="outline"
                                className="text-xs h-8"
                                onClick={() => handleRejectRequest(request.id)}
                              >
                                <XCircle className="h-3 w-3 mr-1" />
                                Reject
                              </Button>
                              <Button 
                                size="sm"
                                className="text-xs h-8"
                                onClick={() => handleApproveRequest(request.id)}
                              >
                                <CheckCircle2 className="h-3 w-3 mr-1" />
                                Approve
                              </Button>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Upload Confirmations Tab */}
          <TabsContent value="uploads" className="mt-4">
            <Card>
              <CardHeader className="p-3 md:p-4">
                <CardTitle className="text-sm md:text-base flex items-center gap-2">
                  <FileCheck className="h-4 w-4" />
                  Upload History
                </CardTitle>
                <CardDescription className="text-xs md:text-sm">
                  Recent record uploads and their status
                </CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                <ScrollArea className="h-[500px]">
                  <div className="divide-y divide-border">
                    {uploadConfirmations.map((upload) => (
                      <div key={upload.id} className="p-3 md:p-4 hover:bg-muted/50 transition-colors">
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h4 className="font-medium text-sm md:text-base truncate">{upload.fileName}</h4>
                              {getUploadStatusBadge(upload.status)}
                            </div>
                            <p className="text-xs text-muted-foreground mt-1">
                              Patient: {upload.patientName}
                            </p>
                            <div className="flex items-center gap-2 mt-2 flex-wrap">
                              <Badge variant="outline" className="text-xs">{upload.recordType}</Badge>
                              <span className="text-xs text-muted-foreground">{upload.fileSize}</span>
                              <span className="text-xs text-muted-foreground">•</span>
                              <span className="text-xs text-muted-foreground">
                                {formatDistanceToNow(upload.uploadedAt, { addSuffix: true })}
                              </span>
                            </div>
                            <p className="text-xs text-muted-foreground mt-1">
                              Uploaded by: {upload.uploadedBy}
                            </p>
                            {upload.error && (
                              <p className="text-xs text-red-500 mt-1">Error: {upload.error}</p>
                            )}
                          </div>
                          <div className="shrink-0">
                            {upload.status === "success" && (
                              <Button size="sm" variant="outline" className="text-xs h-8">
                                View Record
                              </Button>
                            )}
                            {upload.status === "failed" && (
                              <Button size="sm" variant="outline" className="text-xs h-8">
                                Retry Upload
                              </Button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </TabsContent>

          {/* System Alerts Tab */}
          <TabsContent value="alerts" className="mt-4">
            <Card>
              <CardHeader className="p-3 md:p-4">
                <CardTitle className="text-sm md:text-base flex items-center gap-2">
                  <Server className="h-4 w-4" />
                  System Alerts
                </CardTitle>
                <CardDescription className="text-xs md:text-sm">
                  Important system notifications and updates
                </CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                <ScrollArea className="h-[500px]">
                  <div className="divide-y divide-border">
                    {systemAlerts.map((alert) => (
                      <div 
                        key={alert.id} 
                        className={`p-3 md:p-4 border-l-4 transition-colors ${getAlertBg(alert.type, alert.read)}`}
                      >
                        <div className="flex items-start gap-3">
                          <div className="shrink-0 mt-0.5">
                            {getAlertIcon(alert.type)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2">
                              <h4 className={`font-medium text-sm md:text-base ${alert.read ? 'text-muted-foreground' : ''}`}>
                                {alert.title}
                              </h4>
                              {!alert.read && (
                                <Badge variant="secondary" className="text-[10px] shrink-0">New</Badge>
                              )}
                            </div>
                            <p className={`text-xs md:text-sm mt-1 ${alert.read ? 'text-muted-foreground' : ''}`}>
                              {alert.message}
                            </p>
                            <p className="text-xs text-muted-foreground mt-2">
                              {formatDistanceToNow(alert.createdAt, { addSuffix: true })}
                            </p>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            {!alert.read && (
                              <Button 
                                size="icon" 
                                variant="ghost" 
                                className="h-7 w-7"
                                onClick={() => handleMarkAlertRead(alert.id)}
                              >
                                <CheckCircle2 className="h-4 w-4" />
                              </Button>
                            )}
                            <Button 
                              size="icon" 
                              variant="ghost" 
                              className="h-7 w-7 text-muted-foreground hover:text-destructive"
                              onClick={() => handleDismissAlert(alert.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </HospitalLayout>
  );
}
