import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "./ui/dialog";
import { Button } from "./ui/button";
import { RadioGroup, RadioGroupItem } from "./ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Label } from "./ui/label";
import { Download, Loader2 } from "lucide-react";
import { toast } from "sonner";

interface ReportDownloadModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ReportDownloadModal({ open, onOpenChange }: ReportDownloadModalProps) {
  const [reportType, setReportType] = useState("summary");
  const [format, setFormat] = useState("csv");
  const [isProcessing, setIsProcessing] = useState(false);

  const handleDownload = () => {
    setIsProcessing(true);
    
    // Simulate processing
    setTimeout(() => {
      setIsProcessing(false);
      const reportName = reportType === "summary" ? "Summary Report" : "Detail Report";
      toast.success(`${reportName} downloaded successfully as ${format.toUpperCase()}`);
      onOpenChange(false);
    }, 2000);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Download Reports</DialogTitle>
          <DialogDescription>
            Select report type and format to generate and download
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Report Type Selection */}
          <div className="space-y-3">
            <Label>Report Type</Label>
            <RadioGroup value={reportType} onValueChange={setReportType}>
              <div className="flex items-start space-x-3 p-3 border rounded-lg hover:bg-gray-50 cursor-pointer">
                <RadioGroupItem value="summary" id="summary" className="mt-1" />
                <div className="flex-1">
                  <Label htmlFor="summary" className="cursor-pointer">
                    Summary Report
                  </Label>
                  <p className="text-sm text-gray-500 mt-1">
                    Aggregated counts by DPD bucket, communication channel, and status
                  </p>
                </div>
              </div>
              
              <div className="flex items-start space-x-3 p-3 border rounded-lg hover:bg-gray-50 cursor-pointer">
                <RadioGroupItem value="detail" id="detail" className="mt-1" />
                <div className="flex-1">
                  <Label htmlFor="detail" className="cursor-pointer">
                    Detail Report
                  </Label>
                  <p className="text-sm text-gray-500 mt-1">
                    Record-level data with all applied filters and columns
                  </p>
                </div>
              </div>
            </RadioGroup>
          </div>

          {/* Format Selection */}
          <div className="space-y-3">
            <Label htmlFor="format">Export Format</Label>
            <Select value={format} onValueChange={setFormat}>
              <SelectTrigger id="format">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="csv">CSV (.csv)</SelectItem>
                <SelectItem value="excel">Excel (.xlsx)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Info Box */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-sm text-blue-800">
              {reportType === "summary" ? (
                <>
                  The summary report will include aggregated statistics grouped by DPD buckets, 
                  communication channels, and delivery status.
                </>
              ) : (
                <>
                  The detail report will include all records matching your current filter criteria 
                  with complete loan and customer information.
                </>
              )}
            </p>
          </div>
        </div>

        <div className="flex justify-end gap-3">
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isProcessing}>
            Cancel
          </Button>
          <Button onClick={handleDownload} disabled={isProcessing}>
            {isProcessing ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Download className="w-4 h-4 mr-2" />
                Generate & Download
              </>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
