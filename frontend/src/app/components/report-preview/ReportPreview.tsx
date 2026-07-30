import React, { useState } from "react";
import { ReportData } from "./types";
import { ReportHeader } from "./ReportHeader";
import { ReportTable } from "./ReportTable";
import { ReportSections } from "./ReportSections";
import { ReportSignature } from "./ReportSignature";
import { Printer, ZoomIn, ZoomOut, FileText, CheckCircle2, ShieldCheck } from "lucide-react";

interface ReportPreviewProps {
  reportData: ReportData;
}

export const ReportPreview: React.FC<ReportPreviewProps> = ({ reportData }) => {
  const [zoomLevel, setZoomLevel] = useState<number>(100);

  const handlePrint = () => {
    window.print();
  };

  const zoomIn = () => setZoomLevel((prev) => Math.min(prev + 10, 150));
  const zoomOut = () => setZoomLevel((prev) => Math.max(prev - 10, 70));

  return (
    <div className="w-full flex flex-col bg-gray-200/80 rounded-2xl overflow-hidden border border-gray-300 shadow-sm font-sans">
      {/* Word Online Bar / Header Control Bar */}
      <div className="bg-white px-4 py-2.5 border-b border-gray-200 flex flex-wrap items-center justify-between gap-3 text-xs text-gray-600 select-none">
        {/* Left side: Document Info & Badge */}
        <div className="flex items-center gap-3">
          <style>{`
            @keyframes fadeInUp {
              from {
                opacity: 0;
                transform: translateY(20px);
              }
              to {
                opacity: 1;
                transform: translateY(0);
              }
            }
            .animate-fadeInUp {
              animation: fadeInUp 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards;
            }
          `}</style>
          <div className="flex items-center gap-1.5 font-semibold text-gray-800">
            <div className="w-6 h-6 rounded bg-blue-700 flex items-center justify-center text-white font-bold text-xs">
              W
            </div>
            <span className="hidden sm:inline">Microsoft Word Preview</span>
          </div>

          <div className="h-4 w-[1px] bg-gray-300 hidden sm:block" />

          <div className="flex items-center gap-1 bg-emerald-50 text-emerald-700 px-2 py-1 rounded-md border border-emerald-200 text-[11px] font-medium">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Chuẩn NĐ 30/2020/NĐ-CP</span>
          </div>
        </div>

        {/* Center / Right side: Zoom & Print Controls */}
        <div className="flex items-center gap-2 ml-auto">
          {/* Zoom controls */}
          <div className="flex items-center bg-gray-100 rounded-lg p-1 border border-gray-200">
            <button
              onClick={zoomOut}
              title="Thu nhỏ"
              className="p-1 hover:bg-white rounded transition-colors text-gray-600"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="px-2 text-[11px] font-semibold text-gray-700 w-12 text-center">
              {zoomLevel}%
            </span>
            <button
              onClick={zoomIn}
              title="Phóng to"
              className="p-1 hover:bg-white rounded transition-colors text-gray-600"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="h-4 w-[1px] bg-gray-300" />

          {/* Quick Print / View button */}
          <button
            onClick={handlePrint}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-lg transition-all font-medium text-xs border border-gray-200"
          >
            <Printer className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">In trang</span>
          </button>
        </div>
      </div>

      {/* A4 Canvas Container */}
      <div className="p-4 sm:p-8 md:p-10 overflow-x-auto flex justify-center bg-[#e5e7eb] min-h-[700px]">
        <div
          className="transition-all duration-300 transform origin-top w-full max-w-[794px]"
          style={{ transform: `scale(${zoomLevel / 100})` }}
        >
          {/* Paper Sheet (Standard A4 Simulation) */}
          <div
            className="bg-white text-black mx-auto shadow-2xl rounded-sm border border-gray-300 p-8 sm:p-12 md:p-14 relative transition-all duration-500 animate-fadeInUp"
            style={{
              minHeight: "1123px", // A4 Aspect Ratio standard 210mm x 297mm
              boxShadow:
                "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1), 0 0 0 1px rgba(0,0,0,0.05)",
            }}
          >
            {/* Header section */}
            <ReportHeader header={reportData.header} />

            {/* Section I: Statistics Table */}
            <ReportTable statistics={reportData.statistics} />

            {/* Sections II, III, IV */}
            <ReportSections
              demographics={reportData.demographics}
              assessments={reportData.assessments}
              recommendations={reportData.recommendations}
            />

            {/* Signature section */}
            <ReportSignature signatory={reportData.signatory} />
          </div>
        </div>
      </div>

      {/* Bottom Status bar */}
      <div className="bg-white border-t border-gray-200 px-4 py-1.5 flex items-center justify-between text-[11px] text-gray-500">
        <div className="flex items-center gap-4">
          <span>Trang 1 / 1</span>
          <span>Từ ngữ: 342 từ</span>
          <span>Tiếng Việt</span>
        </div>
        <div className="flex items-center gap-1 text-emerald-600 font-medium">
          <CheckCircle2 className="w-3 h-3" />
          <span>Đã hoàn tất định dạng HTML</span>
        </div>
      </div>
    </div>
  );
};
