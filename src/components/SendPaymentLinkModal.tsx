import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "./ui/dialog";
import { Button } from "./ui/button";
import { Checkbox } from "./ui/checkbox";
import { Label } from "./ui/label";
import { ExternalLink } from "lucide-react";
// import { toast } from "sonner";
import { apiService } from "../services/api";

interface CollectionRecord {
  id: string;
  loan_account_no: string;
  primary_customer_name: string;
  mobile: string;
  co_applicant_name?: string | null;
  co_applicant_mobile?: string | null;
  co_applicant2_name?: string | null;
  co_applicant2_mobile?: string | null;
  payment_link?: string | null;
}

interface SendPaymentLinkModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  record?: CollectionRecord | null;
  bulkCount?: number;
  selectedRecords?: string[];
}

export function SendPaymentLinkModal({ open, onOpenChange, record, bulkCount, selectedRecords }: SendPaymentLinkModalProps) {
  const [recipientType, setRecipientType] = useState<'applicant' | 'co_applicants' | 'guarantor' | 'all'>('applicant');
  const [isLoading, setIsLoading] = useState(false);

  // Individual recipient checkboxes
  const [sendToPrimary, setSendToPrimary] = useState(true);
  const [sendToCoApplicant, setSendToCoApplicant] = useState(false);
  const [sendToCoApplicant2, setSendToCoApplicant2] = useState(false);

  // Communication type checkboxes
  const [whatsapp, setWhatsapp] = useState(true);
  const [sms, setSms] = useState(false);
  const [email, setEmail] = useState(false);

  const handleSend = async () => {
    // Determine communication type from checkboxes
    let selectedCommType: 'whatsapp' | 'sms' | 'email' | null = null;
    if (whatsapp) selectedCommType = 'whatsapp';
    else if (sms) selectedCommType = 'sms';
    else if (email) selectedCommType = 'email';

    if (!selectedCommType) {
      alert("Please select at least one communication channel (WhatsApp, SMS, or Email)");
      return;
    }

    // Determine recipient type from checkboxes
    let selectedRecipientType: 'applicant' | 'co_applicants' | 'guarantor' | 'all' = 'applicant';
    if (sendToPrimary && sendToCoApplicant && sendToCoApplicant2) {
      selectedRecipientType = 'all';
    } else if (sendToCoApplicant || sendToCoApplicant2) {
      selectedRecipientType = 'co_applicants';
    } else if (sendToPrimary) {
      selectedRecipientType = 'applicant';
    }

    setIsLoading(true);

    try {
      if (bulkCount && bulkCount > 0) {
        // Bulk communication
        if (!selectedRecords || selectedRecords.length === 0) {
          alert("No records selected for bulk communication");
          setIsLoading(false);
          return;
        }

        await apiService.sendBulkCommunication({
          loan_account_numbers: selectedRecords,
          communication_type: selectedCommType,
          recipient_type: selectedRecipientType,
        });

        alert(`Bulk communication sent successfully to ${bulkCount} records`);
        onOpenChange(false);
      } else if (record) {
        // Individual communication
        await apiService.sendIndividualCommunication(
          record.loan_account_no,
          {
            communication_type: selectedCommType,
            recipient_type: selectedRecipientType,
          }
        );

        alert(`Communication sent successfully to ${record.primary_customer_name}`);
        onOpenChange(false);
      }
    } catch (error) {
      console.error('Communication error:', error);
      alert(error instanceof Error ? error.message : 'Failed to send communication');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md bg-white">
        <DialogHeader>
          <DialogTitle>{bulkCount ? "Bulk Send Payment Links" : "Send Payment Link"}</DialogTitle>
          <DialogDescription>
            {bulkCount
              ? `You are about to send payment links to primary applicants of ${bulkCount} loan${bulkCount > 1 ? "s" : ""}.`
              : "Send payment link to customer via selected channels."}
          </DialogDescription>
        </DialogHeader>

        {record && (
          <div className="bg-gray-50 rounded-lg p-4 space-y-2 my-4">
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Loan Account:</span>
              <span className="text-sm font-medium">{record.loan_account_no}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Customer:</span>
              <span className="text-sm">{record.primary_customer_name}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Payment Link:</span>
              <a
                href={record.payment_link || undefined}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-primary hover:underline inline-flex items-center gap-1"
              >
                View Link <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        )}

        {record && !bulkCount && (
          <div className="space-y-4 mb-6">
            <p className="text-sm">Select recipient(s):</p>
            
            <div className="flex items-center space-x-2">
              <Checkbox 
                id="primary" 
                checked={sendToPrimary} 
                onCheckedChange={(checked) => setSendToPrimary(checked as boolean)} 
              />
              <Label htmlFor="primary" className="cursor-pointer">
                <div className="flex flex-col">
                  <span>Primary Applicant - {record.primary_customer_name}</span>
                  <span className="text-xs text-gray-500">{record.mobile}</span>
                </div>
              </Label>
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox 
                id="coapplicant" 
                checked={sendToCoApplicant} 
                onCheckedChange={(checked) => setSendToCoApplicant(checked as boolean)} 
              />
              <Label htmlFor="coapplicant" className="cursor-pointer">
                <div className="flex flex-col">
                  <span>Co-Applicant - {record.co_applicant_name}</span>
                  <span className="text-xs text-gray-500">{record.co_applicant_mobile}</span>
                </div>
              </Label>
            </div>

            {record.co_applicant2_name && (
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="coapplicant2"
                  checked={sendToCoApplicant2}
                  onCheckedChange={(checked) => setSendToCoApplicant2(checked as boolean)}
                />
                <Label htmlFor="coapplicant2" className="cursor-pointer">
                  <div className="flex flex-col">
                    <span>Co-Applicant 2 - {record.co_applicant2_name}</span>
                    <span className="text-xs text-gray-500">{record.co_applicant2_mobile}</span>
                  </div>
                </Label>
              </div>
            )}
          </div>
        )}

        <div className="space-y-4">
          <p className="text-sm">Select channel(s) to send:</p>
          
          <div className="flex items-center space-x-2">
            <Checkbox id="whatsapp" checked={whatsapp} onCheckedChange={(checked) => setWhatsapp(checked as boolean)} />
            <Label htmlFor="whatsapp" className="cursor-pointer">
              WhatsApp
            </Label>
          </div>

          <div className="flex items-center space-x-2">
            <Checkbox id="sms" checked={sms} onCheckedChange={(checked) => setSms(checked as boolean)} />
            <Label htmlFor="sms" className="cursor-pointer">
              SMS
            </Label>
          </div>

          <div className="flex items-center space-x-2">
            <Checkbox id="email" checked={email} onCheckedChange={(checked) => setEmail(checked as boolean)} />
            <Label htmlFor="email" className="cursor-pointer">
              Email
            </Label>
          </div>
        </div>

        <div className="flex justify-end gap-3 mt-6">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSend}>Send Now</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
