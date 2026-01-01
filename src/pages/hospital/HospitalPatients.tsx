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
      <div className="flex flex-col h-[calc(100vh-4rem)]">
        {/* Header */}
        <div className="p-6 border-b border-border">
          <h1 className="text-2xl font-bold text-foreground mb-4">Patient Records</h1>
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by name, email, or patient ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex gap-2">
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
        <div className="flex flex-1 overflow-hidden">
          {/* Patient List */}
          <div className={`${selectedPatient ? 'hidden md:block md:w-1/3 lg:w-2/5' : 'w-full'} border-r border-border`}>
            <ScrollArea className="h-full">
              <div className="p-4 space-y-2">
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
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                              <span className="text-primary font-semibold text-sm">
                                {patient.fullName.split(' ').map(n => n[0]).join('')}
                              </span>
                            </div>
                            <div>
                              <h3 className="font-medium text-foreground">{patient.fullName}</h3>
                              <p className="text-sm text-muted-foreground">{patient.id} • {calculateAge(patient.dateOfBirth)} yrs</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge variant="outline" className={getStatusColor(patient.status)}>
                              {patient.status}
                            </Badge>
                            <ChevronRight className="h-4 w-4 text-muted-foreground" />
                          </div>
                        </div>
                        <div className="mt-3 flex items-center gap-4 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <FileText className="h-3 w-3" />
                            {patient.totalRecords} records
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            Last visit: {new Date(patient.lastVisit).toLocaleDateString()}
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
            <div className="flex-1 overflow-hidden">
              <ScrollArea className="h-full">
                <div className="p-6">
                  {/* Detail Header */}
                  <div className="flex items-start justify-between mb-6">
                    <div className="flex items-center gap-4">
                      <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center">
                        <span className="text-primary font-bold text-xl">
                          {selectedPatient.fullName.split(' ').map(n => n[0]).join('')}
                        </span>
                      </div>
                      <div>
                        <h2 className="text-2xl font-bold text-foreground">{selectedPatient.fullName}</h2>
                        <p className="text-muted-foreground">{selectedPatient.id} • {selectedPatient.gender} • {calculateAge(selectedPatient.dateOfBirth)} years old</p>
                        <Badge variant="outline" className={`mt-2 ${getStatusColor(selectedPatient.status)}`}>
                          {selectedPatient.status.charAt(0).toUpperCase() + selectedPatient.status.slice(1)}
                        </Badge>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="md:hidden"
                      onClick={() => setSelectedPatient(null)}
                    >
                      <X className="h-5 w-5" />
                    </Button>
                  </div>

                  <Tabs defaultValue="overview" className="w-full">
                    <TabsList className="grid w-full grid-cols-3">
                      <TabsTrigger value="overview">Overview</TabsTrigger>
                      <TabsTrigger value="records">Records</TabsTrigger>
                      <TabsTrigger value="history">History</TabsTrigger>
                    </TabsList>

                    <TabsContent value="overview" className="mt-6 space-y-6">
                      {/* Contact Information */}
                      <Card>
                        <CardHeader>
                          <CardTitle className="text-lg">Contact Information</CardTitle>
                        </CardHeader>
                        <CardContent className="grid gap-4 sm:grid-cols-2">
                          <div className="flex items-center gap-3">
                            <Mail className="h-4 w-4 text-muted-foreground" />
                            <div>
                              <p className="text-sm text-muted-foreground">Email</p>
                              <p className="font-medium">{selectedPatient.email}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <Phone className="h-4 w-4 text-muted-foreground" />
                            <div>
                              <p className="text-sm text-muted-foreground">Phone</p>
                              <p className="font-medium">{selectedPatient.phone}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-3 sm:col-span-2">
                            <MapPin className="h-4 w-4 text-muted-foreground" />
                            <div>
                              <p className="text-sm text-muted-foreground">Address</p>
                              <p className="font-medium">{selectedPatient.address}</p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>

                      {/* Medical Information */}
                      <Card>
                        <CardHeader>
                          <CardTitle className="text-lg">Medical Information</CardTitle>
                        </CardHeader>
                        <CardContent className="grid gap-4 sm:grid-cols-3">
                          <div className="flex items-center gap-3">
                            <Droplets className="h-4 w-4 text-red-500" />
                            <div>
                              <p className="text-sm text-muted-foreground">Blood Type</p>
                              <p className="font-medium">{selectedPatient.bloodType}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <Calendar className="h-4 w-4 text-muted-foreground" />
                            <div>
                              <p className="text-sm text-muted-foreground">Date of Birth</p>
                              <p className="font-medium">{new Date(selectedPatient.dateOfBirth).toLocaleDateString()}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <Activity className="h-4 w-4 text-muted-foreground" />
                            <div>
                              <p className="text-sm text-muted-foreground">Last Visit</p>
                              <p className="font-medium">{new Date(selectedPatient.lastVisit).toLocaleDateString()}</p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>

                      {/* Allergies */}
                      <Card>
                        <CardHeader>
                          <CardTitle className="text-lg flex items-center gap-2">
                            <AlertCircle className="h-4 w-4 text-destructive" />
                            Allergies
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          {selectedPatient.allergies.length > 0 ? (
                            <div className="flex flex-wrap gap-2">
                              {selectedPatient.allergies.map((allergy, index) => (
                                <Badge key={index} variant="destructive" className="bg-destructive/10 text-destructive">
                                  {allergy}
                                </Badge>
                              ))}
                            </div>
                          ) : (
                            <p className="text-muted-foreground">No known allergies</p>
                          )}
                        </CardContent>
                      </Card>

                      {/* Emergency Contact */}
                      <Card>
                        <CardHeader>
                          <CardTitle className="text-lg flex items-center gap-2">
                            <Heart className="h-4 w-4 text-red-500" />
                            Emergency Contact
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="grid gap-4 sm:grid-cols-2">
                          <div>
                            <p className="text-sm text-muted-foreground">Name</p>
                            <p className="font-medium">{selectedPatient.emergencyContact}</p>
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground">Phone</p>
                            <p className="font-medium">{selectedPatient.emergencyPhone}</p>
                          </div>
                        </CardContent>
                      </Card>
                    </TabsContent>

                    <TabsContent value="records" className="mt-6">
                      <Card>
                        <CardHeader>
                          <CardTitle className="text-lg">Medical Records</CardTitle>
                          <CardDescription>
                            {selectedPatient.totalRecords} total records on file
                          </CardDescription>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-3">
                            {selectedPatient.records.map((record) => (
                              <div
                                key={record.id}
                                className="flex items-center justify-between p-4 rounded-lg border border-border hover:bg-muted/50 transition-colors"
                              >
                                <div className="flex items-center gap-3">
                                  <Badge className={getRecordTypeColor(record.type)}>
                                    {record.type}
                                  </Badge>
                                  <div>
                                    <p className="font-medium">{record.title}</p>
                                    <p className="text-sm text-muted-foreground">
                                      {new Date(record.date).toLocaleDateString()} • {record.provider}
                                    </p>
                                  </div>
                                </div>
                                <div className="flex items-center gap-2">
                                  <Badge variant="outline" className={getRecordStatusColor(record.status)}>
                                    {record.status}
                                  </Badge>
                                  <Button variant="ghost" size="icon">
                                    <Eye className="h-4 w-4" />
                                  </Button>
                                  <Button variant="ghost" size="icon">
                                    <Download className="h-4 w-4" />
                                  </Button>
                                </div>
                              </div>
                            ))}
                          </div>
                        </CardContent>
                      </Card>
                    </TabsContent>

                    <TabsContent value="history" className="mt-6">
                      <Card>
                        <CardHeader>
                          <CardTitle className="text-lg">Visit History</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-4">
                            {[
                              { date: "2024-01-10", type: "Regular Checkup", provider: "Dr. Wilson", notes: "Routine examination, all vitals normal" },
                              { date: "2023-12-15", type: "Lab Work", provider: "Dr. Wilson", notes: "Annual blood work completed" },
                              { date: "2023-11-20", type: "Specialist Referral", provider: "Dr. Chen", notes: "Referred for cardiology consultation" },
                              { date: "2023-10-05", type: "Follow-up", provider: "Dr. Wilson", notes: "Post-procedure follow-up, healing well" },
                            ].map((visit, index) => (
                              <div key={index} className="flex gap-4">
                                <div className="flex flex-col items-center">
                                  <div className="h-3 w-3 rounded-full bg-primary" />
                                  {index < 3 && <div className="w-0.5 flex-1 bg-border mt-2" />}
                                </div>
                                <div className="flex-1 pb-4">
                                  <div className="flex items-center justify-between">
                                    <p className="font-medium">{visit.type}</p>
                                    <span className="text-sm text-muted-foreground">
                                      {new Date(visit.date).toLocaleDateString()}
                                    </span>
                                  </div>
                                  <p className="text-sm text-muted-foreground">{visit.provider}</p>
                                  <p className="text-sm mt-1">{visit.notes}</p>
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
            <div className="hidden md:flex flex-1 items-center justify-center text-muted-foreground">
              <div className="text-center">
                <User className="h-16 w-16 mx-auto mb-4 opacity-50" />
                <p className="text-lg font-medium">Select a patient</p>
                <p className="text-sm">Choose a patient from the list to view their details</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </HospitalLayout>
  );
}
