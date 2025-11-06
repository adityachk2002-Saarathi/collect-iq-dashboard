"use client";

import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { CollectionsDashboard } from "../components/CollectionsDashboard";
import { LoanDetails } from "../components/LoanDetails";
import { PaymentLinkUpload } from "../components/PaymentLinkUpload";
import { AuditLog } from "../components/AuditLog";
import { ReportDownloadModal } from "../components/ReportDownloadModal";
import { Toaster } from "../components/ui/sonner";
import { LayoutDashboard, Upload, Link2, FileText } from "lucide-react";

export default function Home() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [reportModalOpen, setReportModalOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#f6f8fa]">
      {/* Top Navigation Bar */}
      <div className="bg-white border-b shadow-sm">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
                <span className="text-white">MS</span>
              </div>
              <div>
                <h1 className="text-xl">MySaarathi</h1>
                <p className="text-sm text-gray-600">Collections Management</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-sm">Welcome, Admin</p>
                <p className="text-xs text-gray-600">Collections & Ops Team</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="h-[calc(100vh-89px)]">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="h-full flex flex-col">
          <div className="bg-white border-b px-6">
            <TabsList className="bg-transparent h-auto p-0 gap-6">
              <TabsTrigger
                value="dashboard"
                className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-0 pb-3"
              >
                <LayoutDashboard className="w-4 h-4 mr-2" />
                Dashboard
              </TabsTrigger>
              <TabsTrigger
                value="outstanding"
                className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-0 pb-3"
              >
                <Upload className="w-4 h-4 mr-2" />
                Loan Details
              </TabsTrigger>
              <TabsTrigger
                value="payment-links"
                className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-0 pb-3"
              >
                <Link2 className="w-4 h-4 mr-2" />
                Payment Links
              </TabsTrigger>
              <TabsTrigger
                value="audit"
                className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-0 pb-3"
              >
                <FileText className="w-4 h-4 mr-2" />
                Audit Log
              </TabsTrigger>
            </TabsList>
          </div>

          <div className="flex-1 overflow-hidden">
            <TabsContent value="dashboard" className="h-full m-0">
              <CollectionsDashboard
                onOpenOutstandingUpload={() => setActiveTab("outstanding")}
                onOpenPaymentLinkUpload={() => setActiveTab("payment-links")}
                onOpenReportDownload={() => setReportModalOpen(true)}
              />
            </TabsContent>

            <TabsContent value="outstanding" className="h-full m-0">
              <LoanDetails />
            </TabsContent>

            <TabsContent value="payment-links" className="h-full m-0">
              <PaymentLinkUpload />
            </TabsContent>

            <TabsContent value="audit" className="h-full m-0">
              <AuditLog />
            </TabsContent>
          </div>
        </Tabs>
      </div>

      <ReportDownloadModal open={reportModalOpen} onOpenChange={setReportModalOpen} />
      <Toaster position="top-right" />
    </div>
  );
}
