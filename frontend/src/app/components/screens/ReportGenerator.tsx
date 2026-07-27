import { FileText, Download, FileSpreadsheet, Eye, Sparkles, CheckCircle } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

const summaryData = [
  { name: "Thôn 1", score: 78 },
  { name: "Thôn 2", score: 95 },
  { name: "Thôn 3", score: 72 },
  { name: "Thôn 4", score: 0 },
  { name: "Thôn 5", score: 88 },
  { name: "Thôn 6", score: 84 },
  { name: "Thôn 7", score: 97 },
  { name: "Thôn 8", score: 64 },
  { name: "Thôn 9", score: 0 },
  { name: "Thôn 10", score: 40 },
];

export function ReportGenerator() {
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
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium mb-1.5" style={{ color: "#374151" }}>
                  Loại báo cáo
                </label>
                <select className="w-full px-3 py-2 rounded-xl text-sm outline-none" style={{ border: "1.5px solid #E5E7EB", color: "#374151", background: "white" }}>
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
                      defaultValue="2026-06-01"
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
                      defaultValue="2026-06-30"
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
                <select className="w-full px-3 py-2 rounded-xl text-sm outline-none" style={{ border: "1.5px solid #E5E7EB", color: "#374151", background: "white" }}>
                  <option>Toàn xã</option>
                  <option>Theo thôn</option>
                  <option>Theo danh mục</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: "#374151" }}>
                  Nội dung bao gồm
                </label>
                {["Thống kê dân số", "Hộ nghèo", "Y tế - Trẻ em", "An ninh", "Biểu đồ", "Phân tích AI"].map((item) => (
                  <label key={item} className="flex items-center gap-2 py-1.5 cursor-pointer">
                    <input type="checkbox" defaultChecked style={{ accentColor: "#BE185D" }} />
                    <span style={{ color: "#374151", fontSize: "13px" }}>{item}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>

          {/* Export Buttons */}
          <div
            className="bg-white rounded-2xl p-5 space-y-2"
            style={{ boxShadow: "0 1px 8px rgba(0,0,0,0.06)", border: "1px solid #F3F4F6" }}
          >
            <h3 className="font-semibold mb-3" style={{ color: "#111827" }}>
              Xuất Báo cáo
            </h3>
            {[
              { label: "Xuất Word (.docx)", icon: FileText, color: "#BE185D", bg: "#FDF2F8" },
              { label: "Xuất PDF", icon: FileText, color: "#EF4444", bg: "#FEF2F2" },
              { label: "Xuất Excel (.xlsx)", icon: FileSpreadsheet, color: "#10B981", bg: "#ECFDF5" },
            ].map((btn) => {
              const Icon = btn.icon;
              return (
                <button
                  key={btn.label}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all"
                  style={{ background: btn.bg }}
                  onMouseEnter={(e) => ((e.currentTarget as HTMLButtonElement).style.opacity = "0.85")}
                  onMouseLeave={(e) => ((e.currentTarget as HTMLButtonElement).style.opacity = "1")}
                >
                  <Icon size={16} style={{ color: btn.color }} />
                  <span className="font-medium text-sm" style={{ color: btn.color }}>{btn.label}</span>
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
            style={{ boxShadow: "0 1px 8px rgba(0,0,0,0.06)", border: "1px solid #F3F4F6" }}
          >
            <div className="flex items-center gap-3 px-5 py-3 border-b" style={{ borderColor: "#E5E7EB" }}>
              <Eye size={16} style={{ color: "#BE185D" }} />
              <span className="font-semibold text-sm" style={{ color: "#111827" }}>Xem trước Báo cáo</span>
              <span className="ml-auto px-2 py-0.5 rounded-full text-xs" style={{ background: "#FDF2F8", color: "#BE185D" }}>
                <Sparkles size={10} className="inline mr-1" />
                AI Generated
              </span>
            </div>
            <div className="p-8" style={{ maxHeight: "600px", overflowY: "auto" }}>
              {/* Report Content Preview */}
              <div className="text-center mb-6">
                <div className="text-xs font-semibold mb-1" style={{ color: "#9CA3AF" }}>
                  UBND XÃ BA NA — HUYỆN HOÀ VANG — TP. ĐÀ NẴNG
                </div>
                <h2 style={{ color: "#111827", fontWeight: 700, fontSize: "18px" }}>
                  BÁO CÁO TỔNG HỢP THÁNG 6/2026
                </h2>
                <div style={{ color: "#9CA3AF", fontSize: "13px" }}>
                  Ngày lập: 03/07/2026 | Được tạo bởi AI SmartLink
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
                <p style={{ color: "#374151", fontSize: "13px", lineHeight: 1.7 }}>
                  Tháng 6/2026, Xã Ba Na ghi nhận dân số toàn xã đạt <strong>12,590 người</strong>, tăng 30 người so với tháng trước. Tỷ lệ nộp báo cáo đạt <strong>80%</strong> (8/10 thôn), cải thiện 12% so với tháng 5. Số hộ nghèo giảm xuống còn <strong>828 hộ</strong> (-13 hộ), đây là tín hiệu tích cực. AI phát hiện 2 bất thường cần xem xét tại Thôn 8 và Thôn 3.
                </p>
              </div>

              {/* Statistics Table */}
              <h4 className="font-semibold mb-3" style={{ color: "#111827", fontSize: "14px" }}>
                I. THỐNG KÊ DÂN SỐ
              </h4>
              <table className="w-full mb-5" style={{ borderCollapse: "collapse", fontSize: "13px" }}>
                <thead>
                  <tr style={{ background: "#F9FAFB" }}>
                    {["Chỉ số", "Tháng 5/2026", "Tháng 6/2026", "Biến động"].map((h) => (
                      <th key={h} className="px-3 py-2 text-left text-xs" style={{ color: "#6B7280", border: "1px solid #E5E7EB" }}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {[
                    ["Tổng dân số", "12,560", "12,590", "+30 ↑"],
                    ["Nam", "6,165", "6,180", "+15 ↑"],
                    ["Nữ", "6,395", "6,410", "+15 ↑"],
                    ["Hộ nghèo", "841", "828", "-13 ↓"],
                    ["Trẻ em < 6 tuổi", "1,202", "1,198", "-4 ↓"],
                    ["Người cao tuổi", "1,552", "1,560", "+8 ↑"],
                  ].map(([label, prev, curr, change]) => (
                    <tr key={label}>
                      <td className="px-3 py-2" style={{ border: "1px solid #E5E7EB", color: "#374151" }}>{label}</td>
                      <td className="px-3 py-2" style={{ border: "1px solid #E5E7EB", color: "#6B7280" }}>{prev}</td>
                      <td className="px-3 py-2 font-medium" style={{ border: "1px solid #E5E7EB", color: "#111827" }}>{curr}</td>
                      <td className="px-3 py-2" style={{ border: "1px solid #E5E7EB", color: change.includes("↑") ? "#10B981" : "#EF4444" }}>
                        {change}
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
                <BarChart data={summaryData} barSize={22}>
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
          </div>
        </div>
      </div>
    </div>
  );
}
