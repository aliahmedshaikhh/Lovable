import { useState } from "react";
import HospitalLayout from "@/components/hospital/HospitalLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
  Download,
  Eye,
  Filter,
  Pill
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
  healthScore: number;
  currentMedications: string[];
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
    healthScore: 78,
    currentMedications: ["Metformin", "Lisinopril"],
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
    healthScore: 45,
    currentMedications: ["Aspirin", "Atorvastatin", "Metoprolol"],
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
    healthScore: 82,
    currentMedications: ["Gabapentin"],
    records: [
      { id: "R006", type: "imaging", title: "MRI Brain Scan", date: "2024-01-05", provider: "Dr. Patel", status: "complete" },
      { id: "R007", type: "notes", title: "Neurology Consultation", date: "2024-01-05", provider: "Dr. Patel", status: "complete" },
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
    healthScore: 91,
    currentMedications: ["Levothyroxine"],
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
    healthScore: 65,
    currentMedications: ["Omeprazole", "Simvastatin"],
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
    healthScore: 88,
    currentMedications: [],
    records: [
      { id: "R012", type: "imaging", title: "Ultrasound", date: "2024-01-11", provider: "Dr. Kim", status: "reviewed" },
      { id: "R013", type: "lab", title: "Hormone Panel", date: "2024-01-11", provider: "Dr. Kim", status: "complete" },
    ]
  },
];

const getStatusColor = (status: Patient["status"]) => {
  switch (status) {
    case "active": return "bg-green-500/10 text-green-600 border-green-500/20";
    case "inactive": return "bg-muted text-muted-foreground border-border";
    case "critical": return "bg-red-500/10 text-red-600 border-red-500/20";
  }
};

const getRecordTypeColor = (type: string) => {
  switch (type) {
    case "lab": return "bg-blue-500/10 text-blue-600";
    case "imaging": return "bg-purple-500/10 text-purple-600";
    case "prescription": return "bg-orange-500/10 text-orange-600";
    case "notes": return "bg-green-500/10 text-green-600";
    default: return "bg-muted text-muted-foreground";
  }
};

const getRecordStatusColor = (status: PatientRecord["status"]) => {
  switch (status) {
    case "complete": return "bg-green-500/10 text-green-600";
    case "pending": return "bg-yellow-500/10 text-yellow-600";
    case "reviewed": return "bg-blue-500/10 text-blue-600";
  }
};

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

export default function HospitalPatients() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [loading] = useState(false);

  const filteredPatients = dummyPatients.filter(patient => {
    const matchesSearch = patient.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          patient.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          patient.id.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "all" || patient.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <HospitalLayout>
      <div className="space-y-6 animate-fade-in">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-display font-bold text-foreground">
              Patient Records
            </h1>
            <p className="text-muted-foreground mt-1">
              View and manage patient information
            </p>
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full sm:w-48">
              <Filter className="w-4 h-4 mr-2" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Patients</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="critical">Critical</SelectItem>
              <SelectItem value="inactive">Inactive</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Search */}
        <Card className="hospi-card">
          <CardContent className="p-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search by name, email, or patient ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </CardContent>
        </Card>

        {/* Patient List */}
        <Card className="hospi-card">
          <CardHeader>
            <CardTitle className="font-display flex items-center gap-2">
              <User className="w-5 h-5" />
              {statusFilter === 'all' ? 'All Patients' : `${statusFilter.charAt(0).toUpperCase() + statusFilter.slice(1)} Patients`}
              <Badge variant="secondary" className="ml-2">{filteredPatients.length}</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-4">
                {[1, 2, 3, 4].map((i) => (
                  <Skeleton key={i} className="h-20" />
                ))}
              </div>
            ) : filteredPatients.length === 0 ? (
              <div className="text-center py-12">
                <User className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="font-semibold text-lg mb-2">No patients found</h3>
                <p className="text-muted-foreground">
                  {searchTerm ? "Try adjusting your search" : "No patients match the selected filter"}
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredPatients.map((patient) => (
                  <div
                    key={patient.id}
                    className="p-4 rounded-lg border bg-card hover:bg-muted/50 transition-colors cursor-pointer"
                    onClick={() => setSelectedPatient(patient)}
                  >
                    <div className="flex items-start gap-4">
                      <Avatar className="h-10 w-10 sm:h-12 sm:w-12">
                        <AvatarFallback className="bg-primary/10 text-primary font-semibold">
                          {patient.fullName.split(' ').map(n => n[0]).join('')}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2 mb-1">
                          <p className="font-medium truncate">{patient.fullName}</p>
                          <Badge variant="outline" className={`w-fit text-xs ${getStatusColor(patient.status)}`}>
                            {patient.status}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mb-2">
                          {patient.id} • {calculateAge(patient.dateOfBirth)} years • {patient.gender}
                        </p>
                        <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <FileText className="w-3 h-3" />
                            {patient.totalRecords} records
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            Last: {new Date(patient.lastVisit).toLocaleDateString()}
                          </span>
                          <span className="flex items-center gap-1">
                            <Heart className="w-3 h-3" />
                            Score: {patient.healthScore}
                          </span>
                        </div>
                      </div>
                      <Button variant="ghost" size="icon" className="shrink-0">
                        <ChevronRight className="w-5 h-5" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Patient Detail Sheet */}
        <Sheet open={!!selectedPatient} onOpenChange={() => setSelectedPatient(null)}>
          <SheetContent className="w-full sm:max-w-lg overflow-y-auto">
            {selectedPatient && (
              <>
                <SheetHeader className="pb-4">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-12 w-12">
                      <AvatarFallback className="bg-primary/10 text-primary font-bold">
                        {selectedPatient.fullName.split(' ').map(n => n[0]).join('')}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <SheetTitle>{selectedPatient.fullName}</SheetTitle>
                      <SheetDescription>PID: {selectedPatient.id}</SheetDescription>
                    </div>
                  </div>
                </SheetHeader>

                <div className="space-y-6">
                  {/* Status & Health Score */}
                  <div className="flex items-center justify-between p-4 rounded-lg bg-muted/50">
                    <span className="text-sm font-medium">Status</span>
                    <Badge variant="outline" className={getStatusColor(selectedPatient.status)}>
                      {selectedPatient.status.charAt(0).toUpperCase() + selectedPatient.status.slice(1)}
                    </Badge>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-4 rounded-lg border bg-gradient-to-br from-green-500/5 to-green-500/10">
                      <div className="flex items-center gap-2 mb-2">
                        <Heart className="w-4 h-4 text-green-600" />
                        <span className="text-xs text-muted-foreground">Health Score</span>
                      </div>
                      <p className="text-2xl font-bold text-green-600">{selectedPatient.healthScore}</p>
                      <Progress value={selectedPatient.healthScore} className="mt-2 h-1.5" />
                    </div>
                    <div className="p-4 rounded-lg border">
                      <div className="flex items-center gap-2 mb-2">
                        <Droplets className="w-4 h-4 text-red-500" />
                        <span className="text-xs text-muted-foreground">Blood Type</span>
                      </div>
                      <p className="text-2xl font-bold">{selectedPatient.bloodType}</p>
                    </div>
                  </div>

                  <Separator />

                  {/* Tabs for different sections */}
                  <Tabs defaultValue="details" className="w-full">
                    <TabsList className="grid w-full grid-cols-3">
                      <TabsTrigger value="details">Details</TabsTrigger>
                      <TabsTrigger value="records">Records</TabsTrigger>
                      <TabsTrigger value="contact">Contact</TabsTrigger>
                    </TabsList>

                    <TabsContent value="details" className="mt-4 space-y-4">
                      <div className="grid grid-cols-2 gap-3">
                        <div className="p-3 rounded-lg border">
                          <p className="text-xs text-muted-foreground">Age</p>
                          <p className="font-medium">{calculateAge(selectedPatient.dateOfBirth)} years</p>
                        </div>
                        <div className="p-3 rounded-lg border">
                          <p className="text-xs text-muted-foreground">Gender</p>
                          <p className="font-medium">{selectedPatient.gender}</p>
                        </div>
                        <div className="p-3 rounded-lg border">
                          <p className="text-xs text-muted-foreground">DOB</p>
                          <p className="font-medium">{new Date(selectedPatient.dateOfBirth).toLocaleDateString()}</p>
                        </div>
                        <div className="p-3 rounded-lg border">
                          <p className="text-xs text-muted-foreground">Last Visit</p>
                          <p className="font-medium">{new Date(selectedPatient.lastVisit).toLocaleDateString()}</p>
                        </div>
                      </div>

                      {/* Allergies */}
                      <div className="space-y-2">
                        <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide flex items-center gap-2">
                          <AlertCircle className="w-4 h-4 text-destructive" />
                          Allergies
                        </h4>
                        {selectedPatient.allergies.length > 0 ? (
                          <div className="flex flex-wrap gap-2">
                            {selectedPatient.allergies.map((allergy, idx) => (
                              <Badge key={idx} variant="destructive" className="bg-destructive/10 text-destructive">
                                {allergy}
                              </Badge>
                            ))}
                          </div>
                        ) : (
                          <p className="text-sm text-muted-foreground">No known allergies</p>
                        )}
                      </div>

                      {/* Medications */}
                      <div className="space-y-2">
                        <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Current Medications</h4>
                        {selectedPatient.currentMedications.length > 0 ? (
                          <div className="flex flex-wrap gap-2">
                            {selectedPatient.currentMedications.map((med, idx) => (
                              <Badge key={idx} variant="outline" className="gap-1">
                                <Pill className="w-3 h-3" />
                                {med}
                              </Badge>
                            ))}
                          </div>
                        ) : (
                          <p className="text-sm text-muted-foreground">No current medications</p>
                        )}
                      </div>
                    </TabsContent>

                    <TabsContent value="records" className="mt-4 space-y-3">
                      <p className="text-sm text-muted-foreground">{selectedPatient.totalRecords} records on file</p>
                      {selectedPatient.records.map((record) => (
                        <div
                          key={record.id}
                          className="flex items-center justify-between p-3 rounded-lg border hover:bg-muted/50 transition-colors"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <Badge className={`${getRecordTypeColor(record.type)} shrink-0`}>
                              {record.type}
                            </Badge>
                            <div className="min-w-0">
                              <p className="font-medium text-sm truncate">{record.title}</p>
                              <p className="text-xs text-muted-foreground">
                                {new Date(record.date).toLocaleDateString()} • {record.provider}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <Badge variant="outline" className={`${getRecordStatusColor(record.status)} text-xs`}>
                              {record.status}
                            </Badge>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <Eye className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </TabsContent>

                    <TabsContent value="contact" className="mt-4 space-y-4">
                      <div className="space-y-3">
                        <div className="flex items-center gap-3 p-3 rounded-lg border">
                          <Mail className="w-4 h-4 text-muted-foreground shrink-0" />
                          <div className="min-w-0">
                            <p className="text-xs text-muted-foreground">Email</p>
                            <p className="font-medium text-sm truncate">{selectedPatient.email}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3 p-3 rounded-lg border">
                          <Phone className="w-4 h-4 text-muted-foreground shrink-0" />
                          <div>
                            <p className="text-xs text-muted-foreground">Phone</p>
                            <p className="font-medium text-sm">{selectedPatient.phone}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3 p-3 rounded-lg border">
                          <MapPin className="w-4 h-4 text-muted-foreground shrink-0" />
                          <div className="min-w-0">
                            <p className="text-xs text-muted-foreground">Address</p>
                            <p className="font-medium text-sm">{selectedPatient.address}</p>
                          </div>
                        </div>
                      </div>

                      <Separator />

                      <div className="space-y-3">
                        <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide flex items-center gap-2">
                          <Heart className="w-4 h-4 text-red-500" />
                          Emergency Contact
                        </h4>
                        <div className="p-3 rounded-lg border">
                          <p className="font-medium">{selectedPatient.emergencyContact}</p>
                          <p className="text-sm text-muted-foreground">{selectedPatient.emergencyPhone}</p>
                        </div>
                      </div>
                    </TabsContent>
                  </Tabs>

                  <div className="pt-4 flex gap-3">
                    <Button className="flex-1 gap-2">
                      <Eye className="w-4 h-4" />
                      View Full Records
                    </Button>
                    <Button variant="outline" onClick={() => setSelectedPatient(null)}>
                      Close
                    </Button>
                  </div>
                </div>
              </>
            )}
          </SheetContent>
        </Sheet>
      </div>
    </HospitalLayout>
  );
}
