import { useState } from "react";
import { FileText, Download, FileSpreadsheet, Eye, Sparkles, CheckCircle, Loader2 } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

export function ReportGenerator() {
  const [reportType, setReportType] = useState("Báo cáo Tháng");
  const [dateFrom, setDateFrom] = useState("2026-06-01");
  const [dateTo, setDateTo] = useState("2026-06-30");
  const [scope, setScope] = useState("Toàn xã");
  
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState<string | null>(null);
  const [reportData, setReportData] = useState<any>(null);

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("access_token");
      const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/ai/summary/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          reportType,
          dateRange: { from: dateFrom, to: dateTo },
          scope
        })
      });
      if (res.ok) {
        const data = await res.json();
        setReportData(data);
      } else {
        alert("Lỗi tạo báo cáo");
      }
    } catch (err) {
      console.error(err);
      alert("Lỗi kết nối máy chủ");
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async (format: string) => {
    if (!reportData) return;
    setExporting(format);
    try {
      const token = localStorage.getItem("access_token");
      const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/ai/summary/export`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ reportJson: reportData, format })
      });
      if (res.ok) {
        const data = await res.json();
        if (data.fileUrl) {
          // Trigger download
          window.open(data.fileUrl, '_blank');
        }
      } else {
        alert("Lỗi xuất file");
      }
    } catch (err) {
      console.error(err);
      alert("Lỗi kết nối máy chủ");
    } finally {
      setExporting(null);
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl" style={{ color: "#111827", fontWeight: 700 }}>
          Tạo Báo cáo AI
        </h1>
        <p style={{ color: "#6B7280", fontSize: "14px" }}>
          Tự động tổng hợp và xuất báo cáo từ dữ liệu hệ thống
        </p>
      </div>

      <div className="grid grid-cols-3 gap-6">
        {/* Config Panel */}
        <div className="space-y-4">
          <div
            className="bg-white rounded-2xl p-5"
            style={{ boxShadow: "0 1px 8px rgba(0,0,0,0.06)", border: "1px solid #F3F4F6" }}
          >
            <h3 className="font-semibold mb-4" style={{ color: "#111827" }}>
              Cấu hình Báo cáo
            </h3>
            <div className="space-y-3 mb-5">
              <div>
                <label className="block text-sm font-medium mb-1.5" style={{ color: "#374151" }}>
                  Loại báo cáo
                </label>
                <select 
                  value={reportType}
                  onChange={e => setReportType(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl text-sm outline-none" 
                  style={{ border: "1.5px solid #E5E7EB", color: "#374151", background: "white" }}>
                  <option>Báo cáo Tháng</option>
                  <option>Báo cáo Quý</option>
                  <option>Báo cáo Năm</option>
                  <option>Báo cáo Tùy chỉnh</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5" style={{ color: "#374151" }}>
                  Khoảng thời gian
                </label>
                <div className="space-y-2">
                  <div>
                    <label className="block text-xs mb-1" style={{ color: "#9CA3AF" }}>Từ ngày</label>
                    <input
                      type="date"
                      value={dateFrom}
                      onChange={e => setDateFrom(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl text-sm outline-none"
                      style={{ border: "1.5px solid #E5E7EB", color: "#374151", background: "white" }}
                      onFocus={(e) => ((e.target as HTMLInputElement).style.border = "1.5px solid #BE185D")}
                      onBlur={(e) => ((e.target as HTMLInputElement).style.border = "1.5px solid #E5E7EB")}
                    />
                  </div>
                  <div>
                    <label className="block text-xs mb-1" style={{ color: "#9CA3AF" }}>Đến ngày</label>
                    <input
                      type="date"
                      value={dateTo}
                      onChange={e => setDateTo(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl text-sm outline-none"
                      style={{ border: "1.5px solid #E5E7EB", color: "#374151", background: "white" }}
                      onFocus={(e) => ((e.target as HTMLInputElement).style.border = "1.5px solid #BE185D")}
                      onBlur={(e) => ((e.target as HTMLInputElement).style.border = "1.5px solid #E5E7EB")}
                    />
                  </div>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5" style={{ color: "#374151" }}>
                  Phạm vi
                </label>
                <select 
                  value={scope}
                  onChange={e => setScope(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl text-sm outline-none" 
                  style={{ border: "1.5px solid #E5E7EB", color: "#374151", background: "white" }}>
                  <option>Toàn xã</option>
                  <option>Theo thôn</option>
                  <option>Theo danh mục</option>
                </select>
              </div>
            </div>

            <button
              onClick={handleGenerate}
              disabled={loading}
              className="w-full py-2.5 rounded-xl text-sm font-semibold text-white flex justify-center items-center gap-2"
              style={{ background: loading ? "#9CA3AF" : "linear-gradient(135deg, #BE185D, #EC4899)" }}
            >
              {loading ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
              {loading ? "Đang xử lý AI..." : "Tạo Báo cáo"}
            </button>
          </div>

          {/* Export Buttons */}
          <div
            className="bg-white rounded-2xl p-5 space-y-2"
            style={{ boxShadow: "0 1px 8px rgba(0,0,0,0.06)", border: "1px solid #F3F4F6", opacity: reportData ? 1 : 0.5 }}
          >
            <h3 className="font-semibold mb-3" style={{ color: "#111827" }}>
              Xuất Báo cáo
            </h3>
            {[
              { label: "Xuất Word (.docx)", format: "docx", icon: FileText, color: "#BE185D", bg: "#FDF2F8" },
              { label: "Xuất PDF", format: "pdf", icon: FileText, color: "#EF4444", bg: "#FEF2F2" },
              { label: "Xuất Excel (.xlsx)", format: "xlsx", icon: FileSpreadsheet, color: "#10B981", bg: "#ECFDF5" },
            ].map((btn) => {
              const Icon = btn.icon;
              return (
                <button
                  key={btn.label}
                  onClick={() => handleExport(btn.format)}
                  disabled={!reportData || exporting !== null}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all"
                  style={{ background: btn.bg }}
                  onMouseEnter={(e) => { if (reportData && !exporting) (e.currentTarget as HTMLButtonElement).style.opacity = "0.85" }}
                  onMouseLeave={(e) => { if (reportData && !exporting) (e.currentTarget as HTMLButtonElement).style.opacity = "1" }}
                >
                  <Icon size={16} style={{ color: btn.color }} />
                  <span className="font-medium text-sm" style={{ color: btn.color }}>
                    {exporting === btn.format ? "Đang xuất..." : btn.label}
                  </span>
                  <Download size={14} className="ml-auto" style={{ color: btn.color }} />
                </button>
              );
            })}
          </div>
        </div>

        {/* Preview */}
        <div className="col-span-2">
          <div
            className="bg-white rounded-2xl overflow-hidden"
            style={{ boxShadow: "0 1px 8px rgba(0,0,0,0.06)", border: "1px solid #F3F4F6", minHeight: "600px" }}
          >
            <div className="flex items-center gap-3 px-5 py-3 border-b" style={{ borderColor: "#E5E7EB" }}>
              <Eye size={16} style={{ color: "#BE185D" }} />
              <span className="font-semibold text-sm" style={{ color: "#111827" }}>Xem trước Báo cáo</span>
              {reportData && (
                <span className="ml-auto px-2 py-0.5 rounded-full text-xs" style={{ background: "#FDF2F8", color: "#BE185D" }}>
                  <Sparkles size={10} className="inline mr-1" />
                  AI Generated
                </span>
              )}
            </div>
            
            {!reportData ? (
              <div className="flex items-center justify-center h-full flex-col" style={{ minHeight: "500px" }}>
                {loading ? (
                  <>
                    <Loader2 size={32} className="animate-spin mb-4" style={{ color: "#BE185D" }} />
                    <p style={{ color: "#6B7280" }}>AI đang thu thập dữ liệu và phân tích...</p>
                  </>
                ) : (
                  <>
                    <FileText size={48} style={{ color: "#E5E7EB", marginBottom: 16 }} />
                    <p style={{ color: "#9CA3AF" }}>Bấm "Tạo Báo cáo" để xem bản xem trước</p>
                  </>
                )}
              </div>
            ) : (
              <div className="p-8" style={{ maxHeight: "700px", overflowY: "auto" }}>
                {/* Report Content Preview */}
                <div className="text-center mb-6">
                  <div className="text-xs font-semibold mb-1" style={{ color: "#9CA3AF" }}>
                    UBND XÃ BA NA — HUYỆN HOÀ VANG — TP. ĐÀ NẴNG
                  </div>
                  <h2 style={{ color: "#111827", fontWeight: 700, fontSize: "18px" }}>
                    {reportData.title}
                  </h2>
                  <div style={{ color: "#9CA3AF", fontSize: "13px" }}>
                    Ngày lập: {reportData.date} | Được tạo bởi AI SmartLink
                  </div>
                </div>

                {/* AI Summary */}
                <div
                  className="p-4 rounded-xl mb-5"
                  style={{ background: "linear-gradient(135deg, #EFF6FF, #DBEAFE)", border: "1px solid #BFDBFE" }}
                >
                  <div className="flex items-center gap-2 mb-2">
                    <Sparkles size={14} style={{ color: "#BE185D" }} />
                    <span className="font-semibold text-sm" style={{ color: "#1E40AF" }}>
                      Tóm tắt AI
                    </span>
                  </div>
                  <p 
                    style={{ color: "#374151", fontSize: "13px", lineHeight: 1.7 }}
                    dangerouslySetInnerHTML={{ __html: reportData.aiSummary.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') }}
                  />
                </div>

                {/* Statistics Table */}
                <h4 className="font-semibold mb-3" style={{ color: "#111827", fontSize: "14px" }}>
                  I. THỐNG KÊ DÂN SỐ
                </h4>
                <table className="w-full mb-5" style={{ borderCollapse: "collapse", fontSize: "13px" }}>
                  <thead>
                    <tr style={{ background: "#F9FAFB" }}>
                      {["Chỉ số", "Kỳ trước", "Kỳ này", "Biến động"].map((h) => (
                        <th key={h} className="px-3 py-2 text-left text-xs" style={{ color: "#6B7280", border: "1px solid #E5E7EB" }}>
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {reportData.statistics.map((s: any) => (
                      <tr key={s.label}>
                        <td className="px-3 py-2" style={{ border: "1px solid #E5E7EB", color: "#374151" }}>{s.label}</td>
                        <td className="px-3 py-2" style={{ border: "1px solid #E5E7EB", color: "#6B7280" }}>{s.prev}</td>
                        <td className="px-3 py-2 font-medium" style={{ border: "1px solid #E5E7EB", color: "#111827" }}>{s.curr}</td>
                        <td className="px-3 py-2" style={{ border: "1px solid #E5E7EB", color: s.change.includes("↑") ? "#10B981" : (s.change === "0" ? "#6B7280" : "#EF4444") }}>
                          {s.change}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {/* Chart */}
                <h4 className="font-semibold mb-3" style={{ color: "#111827", fontSize: "14px" }}>
                  II. ĐIỂM AI THEO THÔN
                </h4>
                <ResponsiveContainer width="100%" height={180}>
                  <BarChart data={reportData.chartData} barSize={22}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" />
                    <XAxis dataKey="name" tick={{ fontSize: 10, fill: "#9CA3AF" }} axisLine={false} tickLine={false} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: "#9CA3AF" }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{ borderRadius: "12px", fontSize: "12px" }} />
                    <Bar dataKey="score" fill="#BE185D" radius={[4, 4, 0, 0]} name="Điểm AI" />
                  </BarChart>
                </ResponsiveContainer>

                <div className="mt-4 flex items-center gap-2 p-3 rounded-xl" style={{ background: "#ECFDF5" }}>
                  <CheckCircle size={14} style={{ color: "#10B981" }} />
                  <span style={{ color: "#065F46", fontSize: "13px" }}>
                    Báo cáo đã được AI xác minh và sẵn sàng xuất file.
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
