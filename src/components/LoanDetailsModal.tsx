import { Dialog, DialogContent, DialogHeader, DialogTitle } from "./ui/dialog";
import { Badge } from "./ui/badge";
import { ExternalLink } from "lucide-react";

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

interface LoanDetailsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  record: CollectionRecord | null;
}

const statusColors = {
  Delivered: "bg-green-100 text-green-800 border-green-200",
  Pending: "bg-yellow-100 text-yellow-800 border-yellow-200",
  Failed: "bg-red-100 text-red-800 border-red-200",
  Sent: "bg-blue-100 text-blue-800 border-blue-200",
};

export function LoanDetailsModal({ open, onOpenChange, record }: LoanDetailsModalProps) {
  if (!record) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Loan Account Details</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Loan Information */}
          <div className="bg-gray-50 rounded-lg p-4 space-y-3">
            <h3 className="text-sm mb-3">Loan Information</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-600">Application ID</p>
                <p className="text-sm">{record.application_id}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Loan Account Number</p>
                <p className="text-sm">{record.loan_account_no}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Branch</p>
                <p className="text-sm">{record.branch}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">State</p>
                <p className="text-sm">{record.state}</p>
              </div>
            </div>
          </div>

          {/* Customer Information */}
          <div className="bg-gray-50 rounded-lg p-4 space-y-3">
            <h3 className="text-sm mb-3">Customer Information</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-600">Primary Customer Name</p>
                <p className="text-sm">{record.primary_customer_name}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Mobile Number</p>
                <p className="text-sm">{record.mobile}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Co-applicant Name</p>
                <p className="text-sm">{record.co_applicant_name || '-'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Co-applicant Mobile</p>
                <p className="text-sm">{record.co_applicant_mobile || '-'}</p>
              </div>
              {record.co_applicant2_name && (
                <>
                  <div>
                    <p className="text-sm text-gray-600">Co-applicant 2 Name</p>
                    <p className="text-sm">{record.co_applicant2_name}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Co-applicant 2 Mobile</p>
                    <p className="text-sm">{record.co_applicant2_mobile}</p>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Financial Information */}
          <div className="bg-gray-50 rounded-lg p-4 space-y-3">
            <h3 className="text-sm mb-3">Financial Information</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-600">Due Amount</p>
                <p className="text-sm">{record.outstanding_amount ? `₹${parseFloat(record.outstanding_amount).toLocaleString()}` : '₹0'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Bounce Charge</p>
                <p className="text-sm">{record.penalty_charge ? `₹${parseFloat(record.penalty_charge).toLocaleString()}` : '₹0'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Amount in Link</p>
                <p className="text-sm">{record.amount_in_link ? `₹${parseFloat(record.amount_in_link).toLocaleString()}` : '-'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">EMI Amount</p>
                <p className="text-sm">{record.emi_amount ? `₹${parseFloat(record.emi_amount).toLocaleString()}` : '₹0'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">EMI Due Date</p>
                <p className="text-sm">{record.emi_due_date}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Days Past Due (DPD)</p>
                <span
                  className={`inline-flex items-center justify-center px-2 py-1 rounded text-sm ${
                    record.dpd && record.dpd > 90
                      ? "bg-red-100 text-red-800"
                      : record.dpd && record.dpd > 60
                      ? "bg-orange-100 text-orange-800"
                      : record.dpd && record.dpd > 30
                      ? "bg-yellow-100 text-yellow-800"
                      : "bg-green-100 text-green-800"
                  }`}
                >
                  {record.dpd || 0} days
                </span>
              </div>
            </div>
          </div>

          {/* Communication Information */}
          <div className="bg-gray-50 rounded-lg p-4 space-y-3">
            <h3 className="text-sm mb-3">Communication Information</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-600">Payment Link</p>
                <a
                  href={record.payment_link || '#'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-primary hover:underline inline-flex items-center gap-1"
                >
                  View Link <ExternalLink className="w-3 h-3" />
                </a>
              </div>
              <div>
                <p className="text-sm text-gray-600">Last Channel</p>
                <p className="text-sm">{record.last_channel || '-'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Last Status</p>
                <Badge
                  variant="outline"
                  className={record.last_status ? statusColors[record.last_status as keyof typeof statusColors] : statusColors.Pending}
                >
                  {record.last_status || 'No communication'}
                </Badge>
              </div>
              <div>
                <p className="text-sm text-gray-600">Last Sent On</p>
                <p className="text-sm">{record.last_sent_on || '-'}</p>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

