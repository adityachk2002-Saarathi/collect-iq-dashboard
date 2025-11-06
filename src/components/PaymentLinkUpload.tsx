import { useState } from "react";
import { Button } from "./ui/button";
import { Alert, AlertDescription } from "./ui/alert";
import { Upload, FileText, AlertTriangle, CheckCircle2, Info, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { apiService } from "../services/api";

export function PaymentLinkUpload() {
  const [file, setFile] = useState<File | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<"idle" | "uploading" | "uploaded">("idle");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploadResult, setUploadResult] = useState<{
    message: string;
    records_processed: number;
    records_failed: number;
    errors?: string[];
  } | null>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleFile = (file: File) => {
    if (file.type !== 'text/csv' && !file.name.endsWith('.csv')) {
      setError('Please select a CSV file');
      return;
    }

    setFile(file);
    setUploadStatus("idle");
    setError(null);
    setUploadResult(null);
  };

  const handleConfirmUpload = async () => {
    if (!file) return;

    setIsLoading(true);
    setError(null);

    try {
      const result = await apiService.uploadCSV(file, 'payment_links');
      setUploadResult(result);
      setUploadStatus("uploaded");

      if (result.records_failed > 0) {
        toast.warning(`Upload completed with ${result.records_failed} failed records`);
      } else {
        toast.success("Payment links uploaded successfully!");
      }
    } catch (error) {
      console.error('Upload failed:', error);
      setError(error instanceof Error ? error.message : 'Upload failed');
      toast.error('Failed to upload payment links');
    } finally {
      setIsLoading(false);
    }
  };


  const handleReset = () => {
    setFile(null);
    setUploadStatus("idle");
    setError(null);
    setUploadResult(null);
  };

  return (
    <div className="flex flex-col h-full">
      <div className="p-6 bg-white border-b">
        <h2>Upload Payment Links</h2>
        <p className="text-sm text-gray-600 mt-1">
          Upload a CSV or Excel file containing payment links for loan accounts
        </p>
      </div>

      <div className="flex-1 overflow-auto p-6">
        <div className="max-w-3xl mx-auto space-y-6">
          {/* Info Alert */}
          <Alert className="border-blue-200 bg-blue-50">
            <Info className="h-4 w-4 text-blue-600" />
            <AlertDescription className="text-blue-800">
              <p className="mb-2">Required columns in your file:</p>
              <ul className="list-disc list-inside space-y-1 text-sm">
                <li>Loan Account Number</li>
                <li>Payment Link URL</li>
              </ul>
            </AlertDescription>
          </Alert>

          {/* Upload Zone */}
          <div
            className={`border-2 border-dashed rounded-lg p-12 text-center transition-colors ${
              dragActive ? "border-primary bg-blue-50" : "border-gray-300"
            }`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
          >
            <Upload className="w-12 h-12 mx-auto mb-4 text-gray-400" />
            <p className="mb-2">Drag and drop your file here, or</p>
            <label htmlFor="file-upload">
              <Button variant="outline" className="cursor-pointer" asChild>
                <span>Browse Files</span>
              </Button>
            </label>
            <input
              id="file-upload"
              type="file"
              className="hidden"
              accept=".csv,.xlsx,.xls"
              onChange={handleChange}
            />
            <p className="text-sm text-gray-500 mt-3">Supported formats: CSV, Excel (.xlsx, .xls)</p>
          </div>

          {/* File Preview */}
          {file && (
            <div className="bg-white border rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <FileText className="w-8 h-8 text-primary" />
                  <div>
                    <p>{file.name}</p>
                    <p className="text-sm text-gray-500">{(file.size / 1024).toFixed(2)} KB</p>
                  </div>
                </div>
                <Button variant="ghost" size="sm" onClick={handleReset}>
                  Remove
                </Button>
              </div>
            </div>
          )}

          {/* Error Display */}
          {error && (
            <Alert className="border-red-200 bg-red-50">
              <AlertTriangle className="h-4 w-4 text-red-600" />
              <AlertDescription className="text-red-800">
                {error}
              </AlertDescription>
            </Alert>
          )}

          {/* Upload Button */}
          {file && uploadStatus !== "uploaded" && (
            <div className="bg-white border rounded-lg p-6">
              <Alert className="border-amber-200 bg-amber-50 mb-4">
                <AlertTriangle className="h-4 w-4 text-amber-600" />
                <AlertDescription className="text-amber-800">
                  Uploading will update payment links for matched loan accounts. This action cannot be undone.
                </AlertDescription>
              </Alert>

              <div className="flex gap-3">
                <Button
                  className="flex-1"
                  onClick={handleConfirmUpload}
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Uploading...
                    </>
                  ) : (
                    <>
                      <Upload className="w-4 h-4 mr-2" />
                      Upload Payment Links
                    </>
                  )}
                </Button>
                <Button variant="outline" onClick={handleReset} disabled={isLoading}>
                  Cancel
                </Button>
              </div>
            </div>
          )}

          {/* Upload Results */}
          {uploadResult && (
            <div className="bg-white border rounded-lg p-6 space-y-4">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="w-6 h-6 text-green-600" />
                <h3 className="text-lg font-medium">Upload Successful</h3>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-green-50 rounded-lg p-4 text-center">
                  <p className="text-sm text-gray-600 mb-1">Records Processed</p>
                  <p className="text-2xl text-green-700">{uploadResult.records_processed}</p>
                </div>
                <div className="bg-blue-50 rounded-lg p-4 text-center">
                  <p className="text-sm text-gray-600 mb-1">Audit ID</p>
                  <p className="text-2xl text-blue-700">{uploadResult.records_processed}</p>
                </div>
              </div>

              {uploadResult.errors && uploadResult.errors.length > 0 && (
                <Alert className="border-red-200 bg-red-50">
                  <AlertTriangle className="h-4 w-4 text-red-600" />
                  <AlertDescription className="text-red-800">
                    <p className="mb-2">Upload completed with {uploadResult.errors.length} errors:</p>
                    <ul className="list-disc list-inside space-y-1 text-sm max-h-32 overflow-y-auto">
                      {uploadResult.errors.slice(0, 5).map((error, index) => (
                        <li key={index}>{error}</li>
                      ))}
                      {uploadResult.errors.length > 5 && (
                        <li>... and {uploadResult.errors.length - 5} more errors</li>
                      )}
                    </ul>
                  </AlertDescription>
                </Alert>
              )}

              <p className="text-sm text-gray-600">{uploadResult.message}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
