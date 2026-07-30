import { useState, useCallback } from "react";
import {
  FileText,
  Download,
  FileSpreadsheet,
  Eye,
  Sparkles,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Clock,
  Play
} from "lucide-react";
import {
  ReportPreview,
  AIGenerationProgress,
  defaultMockReportData,
  ReportData
} from "../report-preview";

export function ReportGenerator() {
  const [reportType, setReportType] = useState("Báo cáo Tháng");
  const [dateFrom, setDateFrom] = useState("2026-07-01");
  const [dateTo, setDateTo] = useState("2026-07-30");
  const [scope, setScope] = useState("Toàn xã");

  const [isGenerating, setIsGenerating] = useState(false);
  const [reportData, setReportData] = useState<ReportData | null>(null);
  const [exporting, setExporting] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Trigger simulated AI generation process (8 seconds)
  const handleStartGeneration = () => {
    setReportData(null);
    setIsGenerating(true);
  };

  // Called when 8-second AI simulation completes
  const handleGenerationComplete = useCallback(() => {
    setIsGenerating(false);

    // Build dynamic report title based on user's selected report type and scope
    const dynamicData: ReportData = JSON.parse(JSON.stringify(defaultMockReportData));
    dynamicData.header.subtitle = `Tình hình nhân khẩu xã Ba Na năm 2026 (${reportType} - ${scope})`;
    
    setReportData(dynamicData);
    showToast("✨ Đã tạo bản xem trước báo cáo thành công!");
  }, [reportType, scope]);

  // Helper toast notification
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  // Export handlers (Mock file generation for testing)
  const handleExport = (format: string) => {
    if (!reportData) return;
    setExporting(format);

    setTimeout(() => {
      try {
        if (format === "docx") {
          // Generate a mock formatted Word document string
          const docContent = `
            <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
            <head><meta charset='utf-8'><title>Báo Cáo AI Ba Na SmartLink</title></head>
            <body style="font-family: 'Times New Roman', Times, serif;">
              <h2 style="text-align: center;">${reportData.header.issuingAuthority}</h2>
              <h1 style="text-align: center;">${reportData.header.title}</h1>
              <h3 style="text-align: center;">${reportData.header.subtitle}</h3>
              <hr/>
              <p><b>Kính gửi:</b> ${reportData.header.recipient}</p>
              <h4>I. SỐ LIỆU TỔNG HỢP</h4>
              <table border="1" style="border-collapse: collapse; width: 100%;">
                <tr><th>Chỉ tiêu</th><th>Số liệu</th></tr>
                ${reportData.statistics
                  .map((s) => `<tr><td>${s.indicator}</td><td>${s.value}</td></tr>`)
                  .join("")}
              </table>
              <h4>II. BIẾN ĐỘNG NHÂN KHẨU</h4>
              <ul>
                ${reportData.demographics
                  .map((d) => `<li>${d.label}: ${d.count}</li>`)
                  .join("")}
              </ul>
              <h4>III. NHẬN XÉT - ĐÁNH GIÁ</h4>
              <ul>
                ${reportData.assessments.map((a) => `<li>${a}</li>`).join("")}
              </ul>
              <h4>IV. KIẾN NGHỊ - ĐỀ XUẤT</h4>
              <ul>
                ${reportData.recommendations.map((r) => `<li>${r}</li>`).join("")}
              </ul>
              <br/><br/>
              <p style="text-align: right;"><b>${reportData.signatory.onBehalfOf}</b><br/><b>${reportData.signatory.title}</b></p>
            </body>
            </html>
          `;
          const blob = new Blob([docContent], { type: "application/msword" });
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = `Bao_Cao_Nhan_Khau_Xa_Ba_Na_2026.doc`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          URL.revokeObjectURL(url);
          showToast("📄 Đã xuất file Word (.doc) thành công!");
        } else if (format === "xlsx") {
          // Generate CSV Excel mock export
          const csvHeader = "Chỉ tiêu,Số liệu\n";
          const csvBody = reportData.statistics
            .map((s) => `"${s.indicator}","${s.value}"`)
            .join("\n");
          const blob = new Blob(["\uFEFF" + csvHeader + csvBody], {
            type: "text/csv;charset=utf-8;",
          });
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = `Thong_Ke_Nhan_Khau_Xa_Ba_Na_2026.csv`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          URL.revokeObjectURL(url);
          showToast("📊 Đã xuất file Excel (.csv) thành công!");
        } else if (format === "pdf") {
          window.print();
          showToast("🖨️ Đã mở giao diện in/lưu PDF!");
        }
      } catch (err) {
        console.error("Export error:", err);
      } finally {
        setExporting(null);
      }
    }, 800);
  };

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-[1600px] mx-auto">
      {/* Toast notification */}
      {toastMessage && (
        <div className="fixed top-5 right-5 z-50 bg-gray-900 text-white px-4 py-3 rounded-xl shadow-2xl flex items-center gap-3 text-sm animate-bounce">
          <CheckCircle2 className="w-5 h-5 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Screen Title */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-100 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <span>Tạo Báo cáo AI</span>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-pink-100 text-pink-700">
              Word Online Preview
            </span>
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Tự động tổng hợp dữ liệu hành chính và xem trước giao diện Word chuẩn Nghị định 30/2020
          </p>
        </div>

        {reportData && (
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 text-xs font-semibold border border-emerald-200">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              Đã tạo bản xem trước HTML
            </span>
          </div>
        )}
      </div>

      {/* Main Layout Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Config & Export Panel (4 Cols) */}
        <div className="lg:col-span-4 space-y-5">
          {/* Config Box */}
          <div
            className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm space-y-4"
          >
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-pink-600" />
                <span>Cấu hình Báo cáo AI</span>
              </h3>
              <span className="text-xs text-gray-400 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" /> Mô phỏng 8s
              </span>
            </div>

            <div className="space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1.5">
                  Loại báo cáo
                </label>
                <select
                  value={reportType}
                  onChange={(e) => setReportType(e.target.value)}
                  disabled={isGenerating}
                  className="w-full px-3 py-2 rounded-xl text-sm outline-none border border-gray-200 focus:border-pink-500 bg-white text-gray-800 transition-all"
                >
                  <option>Báo cáo Tháng</option>
                  <option>Báo cáo Quý</option>
                  <option>Báo cáo Năm</option>
                  <option>Báo cáo Tùy chỉnh</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1.5">
                  Khoảng thời gian
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] text-gray-400 mb-1">Từ ngày</label>
                    <input
                      type="date"
                      value={dateFrom}
                      onChange={(e) => setDateFrom(e.target.value)}
                      disabled={isGenerating}
                      className="w-full px-2.5 py-1.5 rounded-xl text-xs outline-none border border-gray-200 focus:border-pink-500 bg-white text-gray-800"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-gray-400 mb-1">Đến ngày</label>
                    <input
                      type="date"
                      value={dateTo}
                      onChange={(e) => setDateTo(e.target.value)}
                      disabled={isGenerating}
                      className="w-full px-2.5 py-1.5 rounded-xl text-xs outline-none border border-gray-200 focus:border-pink-500 bg-white text-gray-800"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1.5">
                  Phạm vi báo cáo
                </label>
                <select
                  value={scope}
                  onChange={(e) => setScope(e.target.value)}
                  disabled={isGenerating}
                  className="w-full px-3 py-2 rounded-xl text-sm outline-none border border-gray-200 focus:border-pink-500 bg-white text-gray-800 transition-all"
                >
                  <option>Toàn xã</option>
                  <option>Theo thôn</option>
                  <option>Theo danh mục nhân khẩu</option>
                </select>
              </div>
            </div>

            <button
              onClick={handleStartGeneration}
              disabled={isGenerating}
              className="w-full py-3 rounded-xl text-sm font-semibold text-white flex justify-center items-center gap-2 shadow-md hover:shadow-lg transition-all active:scale-[0.98]"
              style={{
                background: isGenerating
                  ? "#9CA3AF"
                  : "linear-gradient(135deg, #BE185D, #EC4899)",
              }}
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>AI đang tổng hợp (8s)...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Tạo Báo cáo</span>
                </>
              )}
            </button>
          </div>

          {/* Export Box */}
          <div
            className={`bg-white rounded-2xl p-5 border border-gray-100 shadow-sm space-y-3 transition-all ${
              reportData ? "opacity-100" : "opacity-60"
            }`}
          >
            <h3 className="font-semibold text-gray-900 text-sm flex items-center justify-between mb-1">
              <span>Xuất Báo cáo</span>
              {reportData && (
                <span className="text-[11px] text-emerald-600 font-normal">Sẵn sàng</span>
              )}
            </h3>

            {[
              {
                label: "Xuất Word (.docx)",
                format: "docx",
                icon: FileText,
                color: "#BE185D",
                bg: "#FDF2F8",
              },
              {
                label: "Xuất PDF",
                format: "pdf",
                icon: FileText,
                color: "#EF4444",
                bg: "#FEF2F2",
              },
              {
                label: "Xuất Excel (.xlsx)",
                format: "xlsx",
                icon: FileSpreadsheet,
                color: "#10B981",
                bg: "#ECFDF5",
              },
            ].map((btn) => {
              const Icon = btn.icon;
              const isCurrentExporting = exporting === btn.format;

              return (
                <button
                  key={btn.label}
                  onClick={() => handleExport(btn.format)}
                  disabled={!reportData || exporting !== null}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all border border-transparent hover:border-gray-200 active:scale-[0.99] disabled:cursor-not-allowed"
                  style={{ background: btn.bg }}
                >
                  <Icon size={18} style={{ color: btn.color }} />
                  <span className="font-semibold text-xs" style={{ color: btn.color }}>
                    {isCurrentExporting ? "Đang tạo file..." : btn.label}
                  </span>
                  {isCurrentExporting ? (
                    <Loader2 className="w-4 h-4 ml-auto animate-spin" style={{ color: btn.color }} />
                  ) : (
                    <Download size={14} className="ml-auto" style={{ color: btn.color }} />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Column: Preview Area (8 Cols) */}
        <div className="lg:col-span-8">
          {isGenerating ? (
            /* 8-second AI Generation Progress Component */
            <AIGenerationProgress
              onComplete={handleGenerationComplete}
              durationSeconds={8}
            />
          ) : reportData ? (
            /* Microsoft Word Standard Preview Component */
            <ReportPreview reportData={reportData} />
          ) : (
            /* Empty Initial State */
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm min-h-[600px] flex flex-col items-center justify-center p-8 text-center space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-gray-50 flex items-center justify-center border border-gray-100 text-gray-400">
                <FileText className="w-8 h-8 text-gray-300" />
              </div>
              <div className="max-w-md space-y-1">
                <h3 className="font-bold text-gray-800 text-base">Chưa có bản xem trước</h3>
                <p className="text-xs text-gray-500">
                  Nhấn nút <span className="font-semibold text-pink-600 font-sans">"Tạo Báo cáo"</span> ở bên trái để AI tự động thu thập số liệu và khởi tạo văn bản hành chính theo chuẩn Nghị định 30/2020/NĐ-CP.
                </p>
              </div>
              <button
                onClick={handleStartGeneration}
                className="mt-2 px-5 py-2.5 bg-pink-50 hover:bg-pink-100 text-pink-700 font-semibold text-xs rounded-xl border border-pink-200 transition-all flex items-center gap-2"
              >
                <Play className="w-3.5 h-3.5 fill-pink-700" />
                <span>Bắt đầu tạo báo cáo mẫu</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
