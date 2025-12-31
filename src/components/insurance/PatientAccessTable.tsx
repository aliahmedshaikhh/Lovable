import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Search, ChevronRight, ChevronDown, ArrowRight } from 'lucide-react';

interface AccessRequest {
  patientId: string;
  policyNumber: string;
  requestType: string;
  status: 'pending' | 'approved' | 'rejected';
  onView: () => void;
  onRetry?: () => void;
}

interface PatientAccessTableProps {
  requests: AccessRequest[];
  onRequestDataAccess: () => void;
  onViewPatient?: (patientId: string) => void;
  maxItems?: number;
  showViewAll?: boolean;
}

export default function PatientAccessTable({ 
  requests, 
  onRequestDataAccess,
  onViewPatient,
  maxItems = 5,
  showViewAll = true,
}: PatientAccessTableProps) {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');

  const filteredRequests = requests.filter(
    (r) =>
      r.patientId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.policyNumber.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const displayedRequests = filteredRequests.slice(0, maxItems);

  const getStatusBadge = (status: AccessRequest['status']) => {
    switch (status) {
      case 'approved':
        return <span className="text-success font-medium">Approved</span>;
      case 'rejected':
        return <span className="text-destructive font-medium">Rejected</span>;
      default:
        return <span className="text-warning font-medium">Pending</span>;
    }
  };

  return (
    <Card className="hospi-card">
      <CardHeader className="pb-4">
        <CardTitle className="text-lg font-display">Recent Access Requests</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Search and action row */}
        <div className="flex items-center gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search by Patient ID or Policy Number"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>
          <Button onClick={onRequestDataAccess} className="hospi-gradient whitespace-nowrap">
            Request Data Access
          </Button>
        </div>

        {/* Table */}
        <div className="border rounded-lg overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50">
                <TableHead className="font-semibold">
                  <div className="flex items-center gap-1">
                    Patient ID
                    <ChevronDown className="w-3 h-3" />
                  </div>
                </TableHead>
                <TableHead className="font-semibold">
                  <div className="flex items-center gap-1">
                    Policy Number
                    <ChevronDown className="w-3 h-3" />
                  </div>
                </TableHead>
                <TableHead className="font-semibold">
                  <div className="flex items-center gap-1">
                    Request Type
                    <ChevronDown className="w-3 h-3" />
                  </div>
                </TableHead>
                <TableHead className="font-semibold">Status</TableHead>
                <TableHead className="font-semibold">
                  <div className="flex items-center gap-1">
                    Actions
                    <ChevronDown className="w-3 h-3" />
                  </div>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {displayedRequests.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                    No access requests found
                  </TableCell>
                </TableRow>
              ) : (
                displayedRequests.map((request, idx) => (
                  <TableRow key={idx} className="hover:bg-muted/30">
                    <TableCell className="font-medium">{request.patientId}</TableCell>
                    <TableCell>{request.policyNumber}</TableCell>
                    <TableCell>{request.requestType}</TableCell>
                    <TableCell>{getStatusBadge(request.status)}</TableCell>
                    <TableCell>
                      {request.status === 'rejected' ? (
                        <Button
                          size="sm"
                          variant="destructive"
                          className="h-7 px-3 text-xs"
                          onClick={request.onRetry}
                        >
                          Retry
                          <ChevronRight className="w-3 h-3 ml-1" />
                        </Button>
                      ) : (
                        <Button
                          size="sm"
                          className="h-7 px-3 text-xs hospi-gradient"
                          onClick={request.onView}
                        >
                          View
                          <ChevronRight className="w-3 h-3 ml-1" />
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>

        {/* View All Button */}
        {showViewAll && filteredRequests.length > maxItems && (
          <div className="flex justify-center pt-2">
            <Button 
              variant="outline" 
              onClick={() => navigate('/insurance/claims')}
              className="gap-2"
            >
              View All Requests ({filteredRequests.length})
              <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
