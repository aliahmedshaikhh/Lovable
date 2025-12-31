import HospitalLayout from "@/components/hospital/HospitalLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Shield, CheckCircle, AlertTriangle, XCircle, FileText, Lock, Eye, Download, Users, Database, Clock, TrendingUp } from "lucide-react";

const complianceStatus = {
  overall: 94,
  hipaa: {
    score: 96,
    status: "compliant",
    lastAudit: "2024-01-10",
    nextAudit: "2024-04-10",
  },
  gdpr: {
    score: 92,
    status: "compliant",
    lastAudit: "2024-01-05",
    nextAudit: "2024-04-05",
  },
  categories: [
    { name: "Access Controls", score: 98, status: "pass" },
    { name: "Data Encryption", score: 100, status: "pass" },
    { name: "Audit Logging", score: 95, status: "pass" },
    { name: "User Authentication", score: 100, status: "pass" },
    { name: "Data Retention", score: 88, status: "warning" },
    { name: "Breach Notification", score: 92, status: "pass" },
    { name: "Staff Training", score: 85, status: "warning" },
    { name: "Risk Assessment", score: 94, status: "pass" },
  ],
};

const auditLogs = [
  { id: "1", timestamp: "2024-01-15 14:32:15", user: "Dr. Sarah Chen", action: "VIEW_RECORD", target: "Patient #12458 - Lab Results", ip: "192.168.1.45", status: "success" },
  { id: "2", timestamp: "2024-01-15 14:28:03", user: "Nurse Mike Johnson", action: "DOWNLOAD_RECORD", target: "Patient #12460 - X-Ray Images", ip: "192.168.1.52", status: "success" },
  { id: "3", timestamp: "2024-01-15 14:15:22", user: "Dr. James Wilson", action: "UPDATE_RECORD", target: "Patient #12455 - Prescription", ip: "192.168.1.48", status: "success" },
  { id: "4", timestamp: "2024-01-15 13:58:41", user: "Admin User", action: "EXPORT_DATA", target: "Monthly Reports", ip: "192.168.1.10", status: "success" },
  { id: "5", timestamp: "2024-01-15 13:45:10", user: "Unknown", action: "LOGIN_ATTEMPT", target: "Admin Panel", ip: "45.67.89.123", status: "blocked" },
  { id: "6", timestamp: "2024-01-15 13:30:55", user: "Dr. Emily Brown", action: "SHARE_RECORD", target: "Patient #12462 - Full History", ip: "192.168.1.55", status: "success" },
  { id: "7", timestamp: "2024-01-15 13:22:18", user: "System", action: "BACKUP_COMPLETE", target: "Database Backup", ip: "localhost", status: "success" },
  { id: "8", timestamp: "2024-01-15 12:58:33", user: "Dr. Sarah Chen", action: "ACCESS_DENIED", target: "Patient #12470 - Restricted", ip: "192.168.1.45", status: "denied" },
];

const securityMetrics = {
  summary: [
    { label: "Active Sessions", value: "142", icon: Users, trend: "+5%" },
    { label: "Data Requests Today", value: "847", icon: Database, trend: "+12%" },
    { label: "Avg Response Time", value: "45ms", icon: Clock, trend: "-8%" },
    { label: "Uptime (30 days)", value: "99.97%", icon: TrendingUp, trend: "+0.02%" },
  ],
  threats: [
    { type: "Blocked Login Attempts", count: 23, severity: "medium" },
    { type: "Suspicious IP Access", count: 5, severity: "high" },
    { type: "Failed API Requests", count: 12, severity: "low" },
    { type: "Rate Limit Exceeded", count: 3, severity: "medium" },
  ],
  encryption: {
    atRest: true,
    inTransit: true,
    algorithm: "AES-256-GCM",
    keyRotation: "30 days",
    lastRotation: "2024-01-01",
  },
};

export default function HospitalCompliance() {
  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pass":
      case "success":
      case "compliant":
        return <Badge className="bg-green-500/10 text-green-600 border-green-500/20"><CheckCircle className="w-3 h-3 mr-1" />Pass</Badge>;
      case "warning":
        return <Badge className="bg-yellow-500/10 text-yellow-600 border-yellow-500/20"><AlertTriangle className="w-3 h-3 mr-1" />Warning</Badge>;
      case "fail":
      case "blocked":
      case "denied":
        return <Badge className="bg-red-500/10 text-red-600 border-red-500/20"><XCircle className="w-3 h-3 mr-1" />Blocked</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const getSeverityBadge = (severity: string) => {
    switch (severity) {
      case "high":
        return <Badge className="bg-red-500/10 text-red-600 border-red-500/20">High</Badge>;
      case "medium":
        return <Badge className="bg-yellow-500/10 text-yellow-600 border-yellow-500/20">Medium</Badge>;
      case "low":
        return <Badge className="bg-blue-500/10 text-blue-600 border-blue-500/20">Low</Badge>;
      default:
        return <Badge variant="secondary">{severity}</Badge>;
    }
  };

  const getActionIcon = (action: string) => {
    if (action.includes("VIEW")) return <Eye className="w-4 h-4 text-blue-500" />;
    if (action.includes("DOWNLOAD") || action.includes("EXPORT")) return <Download className="w-4 h-4 text-green-500" />;
    if (action.includes("UPDATE") || action.includes("SHARE")) return <FileText className="w-4 h-4 text-purple-500" />;
    if (action.includes("LOGIN") || action.includes("ACCESS")) return <Lock className="w-4 h-4 text-orange-500" />;
    return <Shield className="w-4 h-4 text-muted-foreground" />;
  };

  return (
    <HospitalLayout>
      <div className="space-y-4 md:space-y-6">
        <div>
          <h1 className="text-xl md:text-2xl font-bold">Compliance & Security</h1>
          <p className="text-sm text-muted-foreground">HIPAA compliance status, audit logs, and security monitoring</p>
        </div>

        {/* Overall Compliance Score */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="md:col-span-1">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Overall Compliance</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-center">
                <div className="relative w-32 h-32">
                  <svg className="w-32 h-32 transform -rotate-90">
                    <circle cx="64" cy="64" r="56" stroke="currentColor" strokeWidth="8" fill="none" className="text-muted" />
                    <circle cx="64" cy="64" r="56" stroke="currentColor" strokeWidth="8" fill="none" 
                      strokeDasharray={`${complianceStatus.overall * 3.52} 352`}
                      className="text-green-500" />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-3xl font-bold">{complianceStatus.overall}%</span>
                  </div>
                </div>
              </div>
              <p className="text-center text-sm text-muted-foreground mt-2">Fully Compliant</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Shield className="w-4 h-4 text-blue-500" />
                HIPAA Status
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-2xl font-bold">{complianceStatus.hipaa.score}%</span>
                <Badge className="bg-green-500/10 text-green-600 border-green-500/20">Compliant</Badge>
              </div>
              <Progress value={complianceStatus.hipaa.score} className="h-2" />
              <div className="text-xs text-muted-foreground space-y-1">
                <p>Last Audit: {complianceStatus.hipaa.lastAudit}</p>
                <p>Next Audit: {complianceStatus.hipaa.nextAudit}</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Shield className="w-4 h-4 text-purple-500" />
                GDPR Status
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-2xl font-bold">{complianceStatus.gdpr.score}%</span>
                <Badge className="bg-green-500/10 text-green-600 border-green-500/20">Compliant</Badge>
              </div>
              <Progress value={complianceStatus.gdpr.score} className="h-2" />
              <div className="text-xs text-muted-foreground space-y-1">
                <p>Last Audit: {complianceStatus.gdpr.lastAudit}</p>
                <p>Next Audit: {complianceStatus.gdpr.nextAudit}</p>
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="categories" className="space-y-4">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="categories" className="text-xs md:text-sm">Compliance Areas</TabsTrigger>
            <TabsTrigger value="audit" className="text-xs md:text-sm">Audit Logs</TabsTrigger>
            <TabsTrigger value="security" className="text-xs md:text-sm">Security Metrics</TabsTrigger>
          </TabsList>

          {/* Compliance Categories */}
          <TabsContent value="categories" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Compliance Categories</CardTitle>
                <CardDescription>Detailed breakdown of compliance areas</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {complianceStatus.categories.map((category) => (
                    <div key={category.name} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-medium">{category.name}</span>
                          {getStatusBadge(category.status)}
                        </div>
                        <Progress value={category.score} className="h-2" />
                      </div>
                      <span className="ml-4 text-lg font-semibold">{category.score}%</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Audit Logs */}
          <TabsContent value="audit" className="space-y-4">
            <Card>
              <CardHeader>
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
                  <div>
                    <CardTitle className="text-base">Audit Logs</CardTitle>
                    <CardDescription>Complete activity history with blockchain verification</CardDescription>
                  </div>
                  <Button variant="outline" size="sm">
                    <Download className="w-4 h-4 mr-2" />
                    Export Logs
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {/* Mobile View */}
                <div className="md:hidden space-y-3">
                  {auditLogs.map((log) => (
                    <div key={log.id} className="p-3 border rounded-lg space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          {getActionIcon(log.action)}
                          <span className="text-sm font-medium">{log.action.replace(/_/g, " ")}</span>
                        </div>
                        {getStatusBadge(log.status)}
                      </div>
                      <p className="text-sm text-muted-foreground">{log.target}</p>
                      <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <span>{log.user}</span>
                        <span>{log.timestamp}</span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Desktop View */}
                <div className="hidden md:block">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Timestamp</TableHead>
                        <TableHead>User</TableHead>
                        <TableHead>Action</TableHead>
                        <TableHead>Target</TableHead>
                        <TableHead>IP Address</TableHead>
                        <TableHead>Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {auditLogs.map((log) => (
                        <TableRow key={log.id}>
                          <TableCell className="text-xs">{log.timestamp}</TableCell>
                          <TableCell className="text-sm">{log.user}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              {getActionIcon(log.action)}
                              <span className="text-xs">{log.action.replace(/_/g, " ")}</span>
                            </div>
                          </TableCell>
                          <TableCell className="text-sm max-w-[200px] truncate">{log.target}</TableCell>
                          <TableCell className="text-xs font-mono">{log.ip}</TableCell>
                          <TableCell>{getStatusBadge(log.status)}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Security Metrics */}
          <TabsContent value="security" className="space-y-4">
            {/* Summary Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {securityMetrics.summary.map((metric) => (
                <Card key={metric.label}>
                  <CardContent className="p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <metric.icon className="w-4 h-4 text-muted-foreground" />
                      <span className="text-xs text-muted-foreground">{metric.label}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-xl font-bold">{metric.value}</span>
                      <span className={`text-xs ${metric.trend.startsWith('+') ? 'text-green-600' : 'text-blue-600'}`}>
                        {metric.trend}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Threat Detection */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-orange-500" />
                    Threat Detection (24h)
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {securityMetrics.threats.map((threat, index) => (
                    <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                      <div>
                        <p className="text-sm font-medium">{threat.type}</p>
                        <p className="text-xs text-muted-foreground">{threat.count} incidents</p>
                      </div>
                      {getSeverityBadge(threat.severity)}
                    </div>
                  ))}
                </CardContent>
              </Card>

              {/* Encryption Status */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <Lock className="w-4 h-4 text-green-500" />
                    Encryption Status
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-3 border rounded-lg text-center">
                      <div className="flex items-center justify-center mb-2">
                        {securityMetrics.encryption.atRest ? (
                          <CheckCircle className="w-6 h-6 text-green-500" />
                        ) : (
                          <XCircle className="w-6 h-6 text-red-500" />
                        )}
                      </div>
                      <p className="text-sm font-medium">Data at Rest</p>
                      <p className="text-xs text-muted-foreground">Encrypted</p>
                    </div>
                    <div className="p-3 border rounded-lg text-center">
                      <div className="flex items-center justify-center mb-2">
                        {securityMetrics.encryption.inTransit ? (
                          <CheckCircle className="w-6 h-6 text-green-500" />
                        ) : (
                          <XCircle className="w-6 h-6 text-red-500" />
                        )}
                      </div>
                      <p className="text-sm font-medium">Data in Transit</p>
                      <p className="text-xs text-muted-foreground">TLS 1.3</p>
                    </div>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Algorithm</span>
                      <span className="font-mono">{securityMetrics.encryption.algorithm}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Key Rotation</span>
                      <span>{securityMetrics.encryption.keyRotation}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Last Rotation</span>
                      <span>{securityMetrics.encryption.lastRotation}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </HospitalLayout>
  );
}
