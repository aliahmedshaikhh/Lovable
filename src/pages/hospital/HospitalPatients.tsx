import { useState } from "react";
import HospitalLayout from "@/components/hospital/HospitalLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { 
  Search, 
  User, 
  FileText, 
  Calendar, 
  Phone, 
  Mail, 
  MapPin,
  Activity,
  Heart,
  Droplets,
  AlertCircle,
  Clock,
  ChevronRight,
  X,
  Download,
  Eye
} from "lucide-react";

interface Patient {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  gender: string;
  bloodType: string;
  address: string;
  emergencyContact: string;
  emergencyPhone: string;
  allergies: string[];
  lastVisit: string;
  totalRecords: number;
  status: "active" | "inactive" | "critical";
  records: PatientRecord[];
}

interface PatientRecord {
  id: string;
  type: string;
  title: string;
  date: string;
  provider: string;
  status: "complete" | "pending" | "reviewed";
}

const dummyPatients: Patient[] = [
  {
    id: "P001",
    fullName: "John Smith",
    email: "john.smith@email.com",
    phone: "+1 (555) 123-4567",
    dateOfBirth: "1985-03-15",
    gender: "Male",
    bloodType: "O+",
    address: "123 Main Street, New York, NY 10001",
    emergencyContact: "Jane Smith",
    emergencyPhone: "+1 (555) 987-6543",
    allergies: ["Penicillin", "Peanuts"],
    lastVisit: "2024-01-10",
    totalRecords: 15,
    status: "active",
    records: [
      { id: "R001", type: "lab", title: "Complete Blood Count", date: "2024-01-10", provider: "Dr. Wilson", status: "complete" },
      { id: "R002", type: "imaging", title: "Chest X-Ray", date: "2024-01-08", provider: "Dr. Chen", status: "complete" },
      { id: "R003", type: "prescription", title: "Medication Refill", date: "2024-01-05", provider: "Dr. Wilson", status: "pending" },
    ]
  },
  {
    id: "P002",
    fullName: "Sarah Johnson",
    email: "sarah.j@email.com",
    phone: "+1 (555) 234-5678",
    dateOfBirth: "1990-07-22",
    gender: "Female",
    bloodType: "A-",
    address: "456 Oak Avenue, Los Angeles, CA 90001",
    emergencyContact: "Mike Johnson",
    emergencyPhone: "+1 (555) 876-5432",
    allergies: ["Sulfa drugs"],
    lastVisit: "2024-01-12",
    totalRecords: 8,
    status: "critical",
    records: [
      { id: "R004", type: "notes", title: "Emergency Visit Notes", date: "2024-01-12", provider: "Dr. Adams", status: "reviewed" },
      { id: "R005", type: "lab", title: "Metabolic Panel", date: "2024-01-12", provider: "Dr. Adams", status: "complete" },
    ]
  },
  {
    id: "P003",
    fullName: "Michael Brown",
    email: "m.brown@email.com",
    phone: "+1 (555) 345-6789",
    dateOfBirth: "1978-11-30",
    gender: "Male",
    bloodType: "B+",
    address: "789 Pine Road, Chicago, IL 60601",
    emergencyContact: "Emily Brown",
    emergencyPhone: "+1 (555) 765-4321",
    allergies: [],
    lastVisit: "2024-01-05",
    totalRecords: 22,
    status: "active",
    records: [
      { id: "R006", type: "imaging", title: "MRI Brain Scan", date: "2024-01-05", provider: "Dr. Patel", status: "complete" },
      { id: "R007", type: "notes", title: "Neurology Consultation", date: "2024-01-05", provider: "Dr. Patel", status: "complete" },
      { id: "R008", type: "prescription", title: "New Medication", date: "2024-01-05", provider: "Dr. Patel", status: "complete" },
    ]
  },
  {
    id: "P004",
    fullName: "Emily Davis",
    email: "emily.davis@email.com",
    phone: "+1 (555) 456-7890",
    dateOfBirth: "1995-02-14",
    gender: "Female",
    bloodType: "AB+",
    address: "321 Elm Street, Houston, TX 77001",
    emergencyContact: "Robert Davis",
    emergencyPhone: "+1 (555) 654-3210",
    allergies: ["Latex", "Iodine"],
    lastVisit: "2024-01-08",
    totalRecords: 5,
    status: "active",
    records: [
      { id: "R009", type: "lab", title: "Thyroid Panel", date: "2024-01-08", provider: "Dr. Lee", status: "pending" },
    ]
  },
  {
    id: "P005",
    fullName: "Robert Wilson",
    email: "r.wilson@email.com",
    phone: "+1 (555) 567-8901",
    dateOfBirth: "1965-09-08",
    gender: "Male",
    bloodType: "O-",
    address: "654 Maple Drive, Phoenix, AZ 85001",
    emergencyContact: "Mary Wilson",
    emergencyPhone: "+1 (555) 543-2109",
    allergies: ["Aspirin"],
    lastVisit: "2023-12-20",
    totalRecords: 35,
    status: "inactive",
    records: [
      { id: "R010", type: "notes", title: "Annual Checkup", date: "2023-12-20", provider: "Dr. Garcia", status: "complete" },
      { id: "R011", type: "lab", title: "Lipid Panel", date: "2023-12-20", provider: "Dr. Garcia", status: "complete" },
    ]
  },
  {
    id: "P006",
    fullName: "Jennifer Martinez",
    email: "j.martinez@email.com",
    phone: "+1 (555) 678-9012",
    dateOfBirth: "1988-05-25",
    gender: "Female",
    bloodType: "A+",
    address: "987 Cedar Lane, Philadelphia, PA 19101",
    emergencyContact: "Carlos Martinez",
    emergencyPhone: "+1 (555) 432-1098",
    allergies: ["Codeine"],
    lastVisit: "2024-01-11",
    totalRecords: 12,
    status: "active",
    records: [
      { id: "R012", type: "imaging", title: "Ultrasound", date: "2024-01-11", provider: "Dr. Kim", status: "reviewed" },
      { id: "R013", type: "lab", title: "Hormone Panel", date: "2024-01-11", provider: "Dr. Kim", status: "complete" },
    ]
  },
];

const getStatusColor = (status: Patient["status"]) => {
  switch (status) {
    case "active": return "bg-green-500/10 text-green-500 border-green-500/20";
    case "inactive": return "bg-muted text-muted-foreground border-border";
    case "critical": return "bg-destructive/10 text-destructive border-destructive/20";
  }
};

const getRecordTypeColor = (type: string) => {
  switch (type) {
    case "lab": return "bg-blue-500/10 text-blue-500";
    case "imaging": return "bg-purple-500/10 text-purple-500";
    case "prescription": return "bg-orange-500/10 text-orange-500";
    case "notes": return "bg-green-500/10 text-green-500";
    default: return "bg-muted text-muted-foreground";
  }
};

const getRecordStatusColor = (status: PatientRecord["status"]) => {
  switch (status) {
    case "complete": return "bg-green-500/10 text-green-500";
    case "pending": return "bg-yellow-500/10 text-yellow-500";
    case "reviewed": return "bg-blue-500/10 text-blue-500";
  }
};

export default function HospitalPatients() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const filteredPatients = dummyPatients.filter(patient => {
    const matchesSearch = patient.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          patient.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          patient.id.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "all" || patient.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const calculateAge = (dob: string) => {
    const birthDate = new Date(dob);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  return (
    <HospitalLayout>
      <div className="-m-6 lg:-m-8 flex flex-col h-[calc(100vh-4rem)] lg:h-screen">
        {/* Header */}
        <div className="p-4 md:p-6 border-b border-border bg-background">
          <h1 className="text-xl md:text-2xl font-bold text-foreground mb-4">Patient Records</h1>
          <div className="flex flex-col gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by name, email, or patient ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                variant={statusFilter === "all" ? "default" : "outline"}
                size="sm"
                onClick={() => setStatusFilter("all")}
              >
                All
              </Button>
              <Button
                variant={statusFilter === "active" ? "default" : "outline"}
                size="sm"
                onClick={() => setStatusFilter("active")}
              >
                Active
              </Button>
              <Button
                variant={statusFilter === "critical" ? "default" : "outline"}
                size="sm"
                onClick={() => setStatusFilter("critical")}
              >
                Critical
              </Button>
              <Button
                variant={statusFilter === "inactive" ? "default" : "outline"}
                size="sm"
                onClick={() => setStatusFilter("inactive")}
              >
                Inactive
              </Button>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex flex-1 overflow-hidden bg-background">
          {/* Patient List */}
          <div className={`${selectedPatient ? 'hidden lg:block lg:w-2/5 xl:w-1/3' : 'w-full'} border-r border-border bg-background`}>
            <ScrollArea className="h-full">
              <div className="p-3 md:p-4 space-y-2">
                {filteredPatients.length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground">
                    <User className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No patients found</p>
                  </div>
                ) : (
                  filteredPatients.map((patient) => (
                    <Card
                      key={patient.id}
                      className={`cursor-pointer transition-all hover:shadow-md ${
                        selectedPatient?.id === patient.id ? 'ring-2 ring-primary' : ''
                      }`}
                      onClick={() => setSelectedPatient(patient)}
                    >
                      <CardContent className="p-3 md:p-4">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2 md:gap-3 min-w-0">
                            <div className="h-9 w-9 md:h-10 md:w-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                              <span className="text-primary font-semibold text-xs md:text-sm">
                                {patient.fullName.split(' ').map(n => n[0]).join('')}
                              </span>
                            </div>
                            <div className="min-w-0">
                              <h3 className="font-medium text-foreground text-sm md:text-base truncate">{patient.fullName}</h3>
                              <p className="text-xs md:text-sm text-muted-foreground">{patient.id} • {calculateAge(patient.dateOfBirth)} yrs</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-1 md:gap-2 shrink-0">
                            <Badge variant="outline" className={`text-xs ${getStatusColor(patient.status)}`}>
                              {patient.status}
                            </Badge>
                            <ChevronRight className="h-4 w-4 text-muted-foreground hidden sm:block" />
                          </div>
                        </div>
                        <div className="mt-2 md:mt-3 flex items-center gap-3 md:gap-4 text-xs md:text-sm text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <FileText className="h-3 w-3" />
                            {patient.totalRecords} records
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            <span className="hidden sm:inline">Last visit: </span>{new Date(patient.lastVisit).toLocaleDateString()}
                          </span>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            </ScrollArea>
          </div>

          {/* Patient Detail Panel */}
          {selectedPatient ? (
            <div className="flex-1 overflow-hidden bg-background">
              <ScrollArea className="h-full">
                <div className="p-4 md:p-6">
                  {/* Detail Header */}
                  <div className="flex items-start justify-between mb-4 md:mb-6 gap-4">
                    <div className="flex items-center gap-3 md:gap-4 min-w-0">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="lg:hidden shrink-0"
                        onClick={() => setSelectedPatient(null)}
                      >
                        <X className="h-5 w-5" />
                      </Button>
                      <div className="h-12 w-12 md:h-16 md:w-16 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                        <span className="text-primary font-bold text-lg md:text-xl">
                          {selectedPatient.fullName.split(' ').map(n => n[0]).join('')}
                        </span>
                      </div>
                      <div className="min-w-0">
                        <h2 className="text-lg md:text-2xl font-bold text-foreground truncate">{selectedPatient.fullName}</h2>
                        <p className="text-sm md:text-base text-muted-foreground truncate">{selectedPatient.id} • {selectedPatient.gender} • {calculateAge(selectedPatient.dateOfBirth)} yrs</p>
                        <Badge variant="outline" className={`mt-1 md:mt-2 text-xs ${getStatusColor(selectedPatient.status)}`}>
                          {selectedPatient.status.charAt(0).toUpperCase() + selectedPatient.status.slice(1)}
                        </Badge>
                      </div>
                    </div>
                  </div>

                  <Tabs defaultValue="overview" className="w-full">
                    <TabsList className="grid w-full grid-cols-3">
                      <TabsTrigger value="overview" className="text-xs md:text-sm">Overview</TabsTrigger>
                      <TabsTrigger value="records" className="text-xs md:text-sm">Records</TabsTrigger>
                      <TabsTrigger value="history" className="text-xs md:text-sm">History</TabsTrigger>
                    </TabsList>

                    <TabsContent value="overview" className="mt-4 md:mt-6 space-y-4 md:space-y-6">
                      {/* Contact Information */}
                      <Card>
                        <CardHeader className="pb-2 md:pb-4">
                          <CardTitle className="text-base md:text-lg">Contact Information</CardTitle>
                        </CardHeader>
                        <CardContent className="grid gap-3 md:gap-4">
                          <div className="flex items-center gap-3">
                            <Mail className="h-4 w-4 text-muted-foreground shrink-0" />
                            <div className="min-w-0">
                              <p className="text-xs md:text-sm text-muted-foreground">Email</p>
                              <p className="font-medium text-sm md:text-base truncate">{selectedPatient.email}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <Phone className="h-4 w-4 text-muted-foreground shrink-0" />
                            <div className="min-w-0">
                              <p className="text-xs md:text-sm text-muted-foreground">Phone</p>
                              <p className="font-medium text-sm md:text-base">{selectedPatient.phone}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <MapPin className="h-4 w-4 text-muted-foreground shrink-0" />
                            <div className="min-w-0">
                              <p className="text-xs md:text-sm text-muted-foreground">Address</p>
                              <p className="font-medium text-sm md:text-base">{selectedPatient.address}</p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>

                      <Card>
                        <CardHeader className="pb-2 md:pb-4">
                          <CardTitle className="text-base md:text-lg">Medical Information</CardTitle>
                        </CardHeader>
                        <CardContent className="grid gap-3 md:gap-4 grid-cols-2 md:grid-cols-3">
                          <div className="flex items-center gap-2 md:gap-3">
                            <Droplets className="h-4 w-4 text-red-500 shrink-0" />
                            <div>
                              <p className="text-xs md:text-sm text-muted-foreground">Blood Type</p>
                              <p className="font-medium text-sm md:text-base">{selectedPatient.bloodType}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 md:gap-3">
                            <Calendar className="h-4 w-4 text-muted-foreground shrink-0" />
                            <div>
                              <p className="text-xs md:text-sm text-muted-foreground">DOB</p>
                              <p className="font-medium text-sm md:text-base">{new Date(selectedPatient.dateOfBirth).toLocaleDateString()}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 md:gap-3 col-span-2 md:col-span-1">
                            <Activity className="h-4 w-4 text-muted-foreground shrink-0" />
                            <div>
                              <p className="text-xs md:text-sm text-muted-foreground">Last Visit</p>
                              <p className="font-medium text-sm md:text-base">{new Date(selectedPatient.lastVisit).toLocaleDateString()}</p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>

                      {/* Allergies */}
                      <Card>
                        <CardHeader className="pb-2 md:pb-4">
                          <CardTitle className="text-base md:text-lg flex items-center gap-2">
                            <AlertCircle className="h-4 w-4 text-destructive" />
                            Allergies
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          {selectedPatient.allergies.length > 0 ? (
                            <div className="flex flex-wrap gap-2">
                              {selectedPatient.allergies.map((allergy, index) => (
                                <Badge key={index} variant="destructive" className="bg-destructive/10 text-destructive text-xs">
                                  {allergy}
                                </Badge>
                              ))}
                            </div>
                          ) : (
                            <p className="text-sm text-muted-foreground">No known allergies</p>
                          )}
                        </CardContent>
                      </Card>

                      {/* Emergency Contact */}
                      <Card>
                        <CardHeader className="pb-2 md:pb-4">
                          <CardTitle className="text-base md:text-lg flex items-center gap-2">
                            <Heart className="h-4 w-4 text-red-500" />
                            Emergency Contact
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="grid gap-3 md:gap-4 grid-cols-1 sm:grid-cols-2">
                          <div>
                            <p className="text-xs md:text-sm text-muted-foreground">Name</p>
                            <p className="font-medium text-sm md:text-base">{selectedPatient.emergencyContact}</p>
                          </div>
                          <div>
                            <p className="text-xs md:text-sm text-muted-foreground">Phone</p>
                            <p className="font-medium text-sm md:text-base">{selectedPatient.emergencyPhone}</p>
                          </div>
                        </CardContent>
                      </Card>
                    </TabsContent>

                    <TabsContent value="records" className="mt-4 md:mt-6">
                      <Card>
                        <CardHeader className="pb-2 md:pb-4">
                          <CardTitle className="text-base md:text-lg">Medical Records</CardTitle>
                          <CardDescription className="text-xs md:text-sm">
                            {selectedPatient.totalRecords} total records on file
                          </CardDescription>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-2 md:space-y-3">
                            {selectedPatient.records.map((record) => (
                              <div
                                key={record.id}
                                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 md:p-4 rounded-lg border border-border hover:bg-muted/50 transition-colors"
                              >
                                <div className="flex items-center gap-2 md:gap-3 min-w-0">
                                  <Badge className={`${getRecordTypeColor(record.type)} text-xs shrink-0`}>
                                    {record.type}
                                  </Badge>
                                  <div className="min-w-0">
                                    <p className="font-medium text-sm md:text-base truncate">{record.title}</p>
                                    <p className="text-xs md:text-sm text-muted-foreground">
                                      {new Date(record.date).toLocaleDateString()} • {record.provider}
                                    </p>
                                  </div>
                                </div>
                                <div className="flex items-center gap-2 justify-end">
                                  <Badge variant="outline" className={`${getRecordStatusColor(record.status)} text-xs`}>
                                    {record.status}
                                  </Badge>
                                  <Button variant="ghost" size="icon" className="h-8 w-8">
                                    <Eye className="h-4 w-4" />
                                  </Button>
                                  <Button variant="ghost" size="icon" className="h-8 w-8">
                                    <Download className="h-4 w-4" />
                                  </Button>
                                </div>
                              </div>
                            ))}
                          </div>
                        </CardContent>
                      </Card>
                    </TabsContent>

                    <TabsContent value="history" className="mt-4 md:mt-6">
                      <Card>
                        <CardHeader className="pb-2 md:pb-4">
                          <CardTitle className="text-base md:text-lg">Visit History</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-3 md:space-y-4">
                            {[
                              { date: "2024-01-10", type: "Regular Checkup", provider: "Dr. Wilson", notes: "Routine examination, all vitals normal" },
                              { date: "2023-12-15", type: "Lab Work", provider: "Dr. Wilson", notes: "Annual blood work completed" },
                              { date: "2023-11-20", type: "Specialist Referral", provider: "Dr. Chen", notes: "Referred for cardiology consultation" },
                              { date: "2023-10-05", type: "Follow-up", provider: "Dr. Wilson", notes: "Post-procedure follow-up, healing well" },
                            ].map((visit, index) => (
                              <div key={index} className="flex gap-3 md:gap-4">
                                <div className="flex flex-col items-center">
                                  <div className="h-2.5 w-2.5 md:h-3 md:w-3 rounded-full bg-primary shrink-0" />
                                  {index < 3 && <div className="w-0.5 flex-1 bg-border mt-2" />}
                                </div>
                                <div className="flex-1 pb-3 md:pb-4 min-w-0">
                                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                                    <p className="font-medium text-sm md:text-base">{visit.type}</p>
                                    <span className="text-xs md:text-sm text-muted-foreground">
                                      {new Date(visit.date).toLocaleDateString()}
                                    </span>
                                  </div>
                                  <p className="text-xs md:text-sm text-muted-foreground">{visit.provider}</p>
                                  <p className="text-xs md:text-sm mt-1">{visit.notes}</p>
                                </div>
                              </div>
                            ))}
                          </div>
                        </CardContent>
                      </Card>
                    </TabsContent>
                  </Tabs>
                </div>
              </ScrollArea>
            </div>
          ) : (
            <div className="hidden lg:flex flex-1 items-center justify-center text-muted-foreground bg-muted/20">
              <div className="text-center">
                <User className="h-12 w-12 md:h-16 md:w-16 mx-auto mb-4 opacity-50" />
                <p className="text-base md:text-lg font-medium">Select a patient</p>
                <p className="text-xs md:text-sm">Choose a patient from the list to view their details</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </HospitalLayout>
  );
}
