import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/hooks/useAuth";
import { PushNotificationProvider } from "@/components/PushNotificationProvider";
import Index from "./pages/Index";
import Auth from "./pages/Auth";
import Dashboard from "./pages/Dashboard";
import Records from "./pages/Records";
import RecordDetail from "./pages/RecordDetail";
import Profile from "./pages/Profile";
import Sharing from "./pages/Sharing";
import Notifications from "./pages/Notifications";
import Family from "./pages/Family";
import FamilyMemberRecords from "./pages/FamilyMemberRecords";
import Claims from "./pages/Claims";
import InsuranceConsents from "./pages/InsuranceConsents";
import HospitalAuth from "./pages/hospital/HospitalAuth";
import HospitalPending from "./pages/hospital/HospitalPending";
import HospitalDashboard from "./pages/hospital/HospitalDashboard";
import FindPatients from "./pages/hospital/FindPatients";
import HospitalPatients from "./pages/hospital/HospitalPatients";
import HospitalRequests from "./pages/hospital/HospitalRequests";
import HospitalSettings from "./pages/hospital/HospitalSettings";
import HospitalUploadRecords from "./pages/hospital/HospitalUploadRecords";
import HospitalAnalytics from "./pages/hospital/HospitalAnalytics";
import HospitalNotifications from "./pages/hospital/HospitalNotifications";
import HospitalCompliance from "./pages/hospital/HospitalCompliance";
import AdminAuth from "./pages/admin/AdminAuth";
import AdminDashboard from "./pages/admin/AdminDashboard";
import UserManagement from "./pages/admin/UserManagement";
import HospitalApprovals from "./pages/admin/HospitalApprovals";
import PhysicianApprovals from "./pages/admin/PhysicianApprovals";
import InsuranceApprovals from "./pages/admin/InsuranceApprovals";
import Analytics from "./pages/admin/Analytics";
import AuditLogs from "./pages/admin/AuditLogs";
import PhysicianAuth from "./pages/physician/PhysicianAuth";
import PhysicianPending from "./pages/physician/PhysicianPending";
import PhysicianDashboard from "./pages/physician/PhysicianDashboard";
import PhysicianPatients from "./pages/physician/PhysicianPatients";
import PhysicianPatientDetail from "./pages/physician/PhysicianPatientDetail";
import PhysicianRecordView from "./pages/physician/PhysicianRecordView";
import PhysicianComments from "./pages/physician/PhysicianComments";
import PhysicianSettings from "./pages/physician/PhysicianSettings";
import InsuranceAuth from "./pages/insurance/InsuranceAuth";
import InsurancePending from "./pages/insurance/InsurancePending";
import InsuranceDashboard from "./pages/insurance/InsuranceDashboard";
import InsuranceClaimsManagement from "./pages/insurance/InsuranceClaimsManagement";
import InsuranceClaimDetail from "./pages/insurance/InsuranceClaimDetail";
import InsuranceRequests from "./pages/insurance/InsuranceRequests";
import InsuranceAuditLogs from "./pages/insurance/InsuranceAuditLogs";
import InsuranceSettings from "./pages/insurance/InsuranceSettings";
import InsuranceAnalytics from "./pages/insurance/InsuranceAnalytics";
import InsuranceDatasets from "./pages/insurance/InsuranceDatasets";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <PushNotificationProvider>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/auth" element={<Auth />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/dashboard/records" element={<Records />} />
              <Route path="/dashboard/records/:id" element={<RecordDetail />} />
              <Route path="/dashboard/profile" element={<Profile />} />
              <Route path="/dashboard/sharing" element={<Sharing />} />
              <Route path="/dashboard/notifications" element={<Notifications />} />
              <Route path="/dashboard/family" element={<Family />} />
              <Route path="/dashboard/family/:memberId/records" element={<FamilyMemberRecords />} />
              <Route path="/dashboard/claims" element={<Claims />} />
              <Route path="/dashboard/consents" element={<InsuranceConsents />} />
              <Route path="/hospital/auth" element={<HospitalAuth />} />
              <Route path="/hospital/pending" element={<HospitalPending />} />
              <Route path="/hospital/dashboard" element={<HospitalDashboard />} />
              <Route path="/hospital/patients" element={<HospitalPatients />} />
              <Route path="/hospital/find-patients" element={<FindPatients />} />
              <Route path="/hospital/upload" element={<HospitalUploadRecords />} />
              <Route path="/hospital/requests" element={<HospitalRequests />} />
              <Route path="/hospital/analytics" element={<HospitalAnalytics />} />
              <Route path="/hospital/notifications" element={<HospitalNotifications />} />
              <Route path="/hospital/compliance" element={<HospitalCompliance />} />
              <Route path="/hospital/settings" element={<HospitalSettings />} />
              <Route path="/sudo" element={<AdminAuth />} />
              <Route path="/admin/dashboard" element={<AdminDashboard />} />
              <Route path="/admin/users" element={<UserManagement />} />
              <Route path="/admin/hospitals" element={<HospitalApprovals />} />
              <Route path="/admin/physicians" element={<PhysicianApprovals />} />
              <Route path="/admin/insurance" element={<InsuranceApprovals />} />
              <Route path="/admin/analytics" element={<Analytics />} />
              <Route path="/admin/logs" element={<AuditLogs />} />
              <Route path="/physician/auth" element={<PhysicianAuth />} />
              <Route path="/physician/pending" element={<PhysicianPending />} />
              <Route path="/physician/dashboard" element={<PhysicianDashboard />} />
              <Route path="/physician/patients" element={<PhysicianPatients />} />
              <Route path="/physician/patients/:patientId" element={<PhysicianPatientDetail />} />
              <Route path="/physician/records/:recordId" element={<PhysicianRecordView />} />
              <Route path="/physician/comments" element={<PhysicianComments />} />
              <Route path="/physician/settings" element={<PhysicianSettings />} />
              <Route path="/insurance/auth" element={<InsuranceAuth />} />
              <Route path="/insurance/pending" element={<InsurancePending />} />
              <Route path="/insurance/dashboard" element={<InsuranceDashboard />} />
              <Route path="/insurance/claims" element={<InsuranceClaimsManagement />} />
              <Route path="/insurance/claims/:claimId" element={<InsuranceClaimDetail />} />
              <Route path="/insurance/analytics" element={<InsuranceAnalytics />} />
              <Route path="/insurance/datasets" element={<InsuranceDatasets />} />
              <Route path="/insurance/requests" element={<InsuranceRequests />} />
              <Route path="/insurance/audit-logs" element={<InsuranceAuditLogs />} />
              <Route path="/insurance/settings" element={<InsuranceSettings />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </PushNotificationProvider>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;