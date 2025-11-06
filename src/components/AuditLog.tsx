import { useState, useEffect } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { Badge } from "./ui/badge";
import { Download, AlertCircle, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { apiService } from "../services/api";

interface AuditRecord {
  id: number;
  uploaded_by: string;
  file_type: string;
  file_name: string;
  upload_timestamp: string;
  records_processed: number;
  status: string;
  error_message: string | null;
  file_type_display: string;
  status_display: string;
  uploaded_by_username: string;
}


const statusColors = {
  Success: "bg-green-100 text-green-800 border-green-200",
  Failed: "bg-red-100 text-red-800 border-red-200",
  Partial: "bg-amber-100 text-amber-800 border-amber-200",
};

export function AuditLog() {
  const [data, setData] = useState<AuditRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");

  // Fetch audit data on component mount
  useEffect(() => {
    fetchAuditData();
  }, []);

  const fetchAuditData = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await apiService.getUploadHistory();
      setData(Array.isArray(response) ? response : []);
    } catch (error) {
      console.error('Failed to fetch audit data:', error);
      setError(error instanceof Error ? error.message : 'Failed to load audit data');
      toast.error('Failed to load audit data');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadAuditLog = () => {
    toast.success("Audit log downloaded successfully");
  };

  // Show loading state
  if (loading) {
    return (
      <div className="flex flex-col h-full">
        <div className="flex items-center justify-between p-6 bg-white border-b">
          <div>
            <h2>Audit Trail</h2>
            <p className="text-sm text-gray-600 mt-1">
              Complete log of all actions performed in the system
            </p>
          </div>
          <Button disabled>
            <Download className="w-4 h-4 mr-2" />
            Download Audit Log
          </Button>
        </div>
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4" />
            <p className="text-gray-600">Loading audit data...</p>
          </div>
        </div>
      </div>
    );
  }

  // Show error state
  if (error) {
    return (
      <div className="flex flex-col h-full">
        <div className="flex items-center justify-between p-6 bg-white border-b">
          <div>
            <h2>Audit Trail</h2>
            <p className="text-sm text-gray-600 mt-1">
              Complete log of all actions performed in the system
            </p>
          </div>
          <Button disabled>
            <Download className="w-4 h-4 mr-2" />
            Download Audit Log
          </Button>
        </div>
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center max-w-md">
            <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Failed to Load Audit Data</h3>
            <p className="text-gray-600 mb-4">{error}</p>
            <Button onClick={fetchAuditData}>
              Try Again
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between p-6 bg-white border-b">
        <div>
          <h2>Audit Trail</h2>
          <p className="text-sm text-gray-600 mt-1">
            Complete log of all actions performed in the system
          </p>
        </div>
        <Button onClick={handleDownloadAuditLog}>
          <Download className="w-4 h-4 mr-2" />
          Download Audit Log
        </Button>
      </div>

      {/* Filter Bar */}
      <div className="p-6 bg-[#f6f8fa] border-b">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Select>
            <SelectTrigger>
              <SelectValue placeholder="Action Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Actions</SelectItem>
              <SelectItem value="upload">Upload</SelectItem>
              <SelectItem value="send">Send</SelectItem>
              <SelectItem value="download">Download</SelectItem>
            </SelectContent>
          </Select>
          <Input type="date" placeholder="From Date" />
          <Input type="date" placeholder="To Date" />
          <Input
            placeholder="Search by user..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex gap-2 mt-4">
          <Button className="flex-1">Apply Filters</Button>
          <Button variant="outline" className="flex-1">
            Clear
          </Button>
        </div>
      </div>

      {/* Table */}
      <div className="flex-1 overflow-auto p-6">
        <div className="bg-white rounded-lg shadow-sm border">
          <Table>
            <TableHeader className="sticky top-0 bg-gray-50 z-10">
              <TableRow>
                <TableHead>Timestamp</TableHead>
                <TableHead>Performed By</TableHead>
                <TableHead>Action Type</TableHead>
                <TableHead>Sub-Action</TableHead>
                <TableHead className="text-right">Record Count</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Remarks</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.map((record) => (
                <TableRow key={record.id} className="hover:bg-gray-50">
                  <TableCell>{new Date(record.upload_timestamp).toLocaleString()}</TableCell>
                  <TableCell>{record.uploaded_by_username}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className="bg-blue-50 text-blue-800 border-blue-200">
                      Upload
                    </Badge>
                  </TableCell>
                  <TableCell>{record.file_type_display}</TableCell>
                  <TableCell className="text-right">{record.records_processed.toLocaleString()}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className={
                      record.status === 'success' ? statusColors.Success :
                      record.status === 'failed' ? statusColors.Failed :
                      statusColors.Partial
                    }>
                      {record.status_display}
                    </Badge>
                  </TableCell>
                  <TableCell className="max-w-xs truncate" title={record.error_message || 'Upload completed successfully'}>
                    {record.error_message || 'Upload completed successfully'}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between mt-4">
          <p className="text-sm text-gray-600">Showing 1 to {data.length} of {data.length} records</p>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" disabled>
              Previous
            </Button>
            <Button variant="outline" size="sm" className="bg-primary text-white">
              1
            </Button>
            <Button variant="outline" size="sm" disabled>
              Next
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
