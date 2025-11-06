"use client";

import { useState, useEffect } from "react";
import { Button } from "./ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { Badge } from "./ui/badge";
import { Checkbox } from "./ui/checkbox";
import { Loader2, Send, Info, Download, Upload, Link2 } from "lucide-react";
import { SendPaymentLinkModal } from "./SendPaymentLinkModal";
import { LoanDetailsModal } from "./LoanDetailsModal";
import { apiService } from "../services/api";

interface CollectionRecord {
  id: string;
  application_id: string;
  loan_account_no: string;
  branch: string;
  state: string;
  language: string;
  primary_customer_name: string;
  mobile: string;
  co_applicant_name?: string | null;
  co_applicant_mobile?: string | null;
  co_applicant2_name?: string | null;
  co_applicant2_mobile?: string | null;
  outstanding_amount?: string | null;
  penalty_charge?: string | null;
  emi_amount?: string | null;
  emi_due_date: string;
  dpd?: number | null;
  payment_link?: string | null;
  amount_in_link?: string | null;
  last_channel?: string | null;
  last_status?: string | null;
  last_sent_on?: string | null;
}

interface CollectionsDashboardProps {
  onOpenOutstandingUpload: () => void;
  onOpenPaymentLinkUpload: () => void;
  onOpenReportDownload: () => void;
}

export function CollectionsDashboard({
  onOpenOutstandingUpload,
  onOpenPaymentLinkUpload,
  onOpenReportDownload,
}: CollectionsDashboardProps) {
  const [data, setData] = useState<CollectionRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedRecords, setSelectedRecords] = useState<string[]>([]);
  const [sendModalOpen, setSendModalOpen] = useState(false);
  const [detailsModalOpen, setDetailsModalOpen] = useState(false);
  const [detailsRecord, setDetailsRecord] = useState<CollectionRecord | null>(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);
      const dashboardData = await apiService.getDashboardData();
      setData(dashboardData);
    } catch (err) {
      setError("Failed to load dashboard data");
      console.error("Dashboard data error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedRecords(data.map(record => record.loan_account_no));
    } else {
      setSelectedRecords([]);
    }
  };

  const handleSelectRecord = (loanAccountNo: string, checked: boolean) => {
    if (checked) {
      setSelectedRecords(prev => [...prev, loanAccountNo]);
    } else {
      setSelectedRecords(prev => prev.filter(no => no !== loanAccountNo));
    }
  };

  const handleSendLink = (record: CollectionRecord) => {
    setSelectedRecords([record.loan_account_no]);
    setSendModalOpen(true);
  };

  const handleShowDetails = (record: CollectionRecord) => {
    setDetailsRecord(record);
    setDetailsModalOpen(true);
  };

  const handleBulkSend = () => {
    if (selectedRecords.length > 0) {
      setSendModalOpen(true);
    }
  };

  const getStatusColor = (status?: string | null) => {
    if (!status) return "bg-gray-100 text-gray-800";
    switch (status.toLowerCase()) {
      case "sent": return "bg-green-100 text-green-800";
      case "delivered": return "bg-blue-100 text-blue-800";
      case "failed": return "bg-red-100 text-red-800";
      case "pending": return "bg-yellow-100 text-yellow-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="h-8 w-8 animate-spin" />
        <span className="ml-2">Loading dashboard data...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-full">
        <p className="text-red-600 mb-4">{error}</p>
        <Button onClick={fetchDashboardData}>Retry</Button>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="p-6 border-b bg-white">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-semibold">Collections Dashboard</h2>
            <p className="text-gray-600">Manage loan collections and send payment reminders</p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" onClick={onOpenOutstandingUpload}>
              <Upload className="w-4 h-4 mr-2" />
              Upload Loan Details
            </Button>
            <Button variant="outline" onClick={onOpenPaymentLinkUpload}>
              <Link2 className="w-4 h-4 mr-2" />
              Upload Payment Links
            </Button>
            <Button variant="outline" onClick={onOpenReportDownload}>
              <Download className="w-4 h-4 mr-2" />
              Download Report
            </Button>
          </div>
        </div>
      </div>

      {/* Bulk Actions */}
      {selectedRecords.length > 0 && (
        <div className="p-4 bg-blue-50 border-b">
          <div className="flex items-center justify-between">
            <span className="text-sm text-blue-700">
              {selectedRecords.length} record{selectedRecords.length > 1 ? 's' : ''} selected
            </span>
            <Button onClick={handleBulkSend} size="sm">
              <Send className="w-4 h-4 mr-2" />
              Send Payment Links
            </Button>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="flex-1 overflow-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-12">
                <Checkbox
                  checked={selectedRecords.length === data.length && data.length > 0}
                  onCheckedChange={handleSelectAll}
                />
              </TableHead>
              <TableHead>Loan Account</TableHead>
              <TableHead>Customer Name</TableHead>
              <TableHead>Mobile</TableHead>
              <TableHead>Outstanding Amount</TableHead>
              <TableHead>Penalty Charge</TableHead>
              <TableHead>EMI Amount</TableHead>
              <TableHead>Due Date</TableHead>
              <TableHead>DPD</TableHead>
              <TableHead>Payment Link</TableHead>
              <TableHead>Last Status</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((record) => (
              <TableRow key={record.id}>
                <TableCell>
                  <Checkbox
                    checked={selectedRecords.includes(record.loan_account_no)}
                    onCheckedChange={(checked) => handleSelectRecord(record.loan_account_no, checked as boolean)}
                  />
                </TableCell>
                <TableCell className="font-medium">{record.loan_account_no}</TableCell>
                <TableCell>{record.primary_customer_name}</TableCell>
                <TableCell>{record.mobile}</TableCell>
                <TableCell className="text-right">
                  {record.outstanding_amount ? `₹${parseFloat(record.outstanding_amount).toLocaleString()}` : '₹0'}
                </TableCell>
                <TableCell className="text-right">
                  {record.penalty_charge ? `₹${parseFloat(record.penalty_charge).toLocaleString()}` : '₹0'}
                </TableCell>
                <TableCell className="text-right">
                  {record.emi_amount ? `₹${parseFloat(record.emi_amount).toLocaleString()}` : '₹0'}
                </TableCell>
                <TableCell>{record.emi_due_date}</TableCell>
                <TableCell>
                  <Badge variant={record.dpd && record.dpd > 0 ? "destructive" : "secondary"}>
                    {record.dpd || 0}
                  </Badge>
                </TableCell>
                <TableCell>
                  {record.payment_link ? (
                    <Badge variant="outline" className="text-xs">
                      Available
                    </Badge>
                  ) : (
                    <Badge variant="secondary" className="text-xs">
                      Not Available
                    </Badge>
                  )}
                </TableCell>
                <TableCell>
                  {record.last_status && (
                    <Badge className={getStatusColor(record.last_status)}>
                      {record.last_status}
                    </Badge>
                  )}
                </TableCell>
                <TableCell>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleSendLink(record)}
                      disabled={!record.payment_link}
                    >
                      <Send className="w-4 h-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleShowDetails(record)}
                    >
                      <Info className="w-4 h-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        {data.length === 0 && (
          <div className="flex flex-col items-center justify-center h-64 text-gray-500">
            <p className="text-lg mb-2">No data available</p>
            <p className="text-sm">Please upload loan details and payment links to get started</p>
          </div>
        )}
      </div>

      {/* Pagination */}
      {data.length > 0 && (
        <div className="p-4 border-t bg-white">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">
              Showing {data.length} records
            </span>
            {/* Add pagination controls here if needed */}
          </div>
        </div>
      )}

      {/* Modals */}
      <SendPaymentLinkModal
        open={sendModalOpen}
        onOpenChange={(open) => {
          setSendModalOpen(open);
          if (!open) {
            // Refresh data when modal closes
            setSelectedRecords([]);
            fetchDashboardData();
          }
        }}
        record={selectedRecords.length === 1 ? data.find(record => record.loan_account_no === selectedRecords[0]) : null}
        bulkCount={selectedRecords.length > 1 ? selectedRecords.length : undefined}
        selectedRecords={selectedRecords.length > 1 ? selectedRecords : undefined}
      />

      {detailsRecord && (
        <LoanDetailsModal
          open={detailsModalOpen}
          onOpenChange={setDetailsModalOpen}
          record={detailsRecord}
        />
      )}
    </div>
  );
}